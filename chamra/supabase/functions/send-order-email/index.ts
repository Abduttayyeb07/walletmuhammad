// Emails a customer that their order is confirmed. Called by the admin page.
//
// Needs one secret (Supabase dashboard > Edge Functions > Secrets):
//   GMAIL_SCRIPT_URL   the web app address of scripts/gmail-script.gs, which runs in the
//                      store's Google account and sends the email. Keep it private: anyone
//                      who has it can send email as the store.
//
// Deployed with verify_jwt off because it checks the caller itself: it reads the order
// with the caller's own login, and the database only shows orders to admins.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { confirmationEmail } from './email.js'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return reply(405, { error: 'NOT_ALLOWED' })

  const auth = req.headers.get('Authorization') ?? ''
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false },
  })
  const { data: login } = await db.auth.getUser(auth.replace(/^Bearer\s+/i, ''))
  if (!login?.user) return reply(401, { error: 'SIGN_IN' })

  const { orderId, delivery } = await req.json().catch(() => ({}))
  const { data: order } = await db.from('orders').select('*').eq('id', String(orderId ?? '')).maybeSingle()
  if (!order) return reply(404, { error: 'NO_ORDER' })
  if (!['confirmed', 'dispatched', 'delivered'].includes(order.order_status)) return reply(409, { error: 'NOT_CONFIRMED' })
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(order.email)) return reply(422, { error: 'NO_EMAIL' })

  const scriptUrl = Deno.env.get('GMAIL_SCRIPT_URL')?.trim()
  if (!scriptUrl) return reply(503, { error: 'NOT_SET_UP' })
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(scriptUrl)) return reply(503, { error: 'BAD_SCRIPT_URL' })

  const mail = confirmationEmail(order, String(delivery ?? '').slice(0, 80))
  try {
    const res = await fetch(scriptUrl, { method: 'POST', body: JSON.stringify({ to: order.email, ...mail }) })
    // The script answers with JSON. A web page instead means Google didn't let us in.
    const result = await res.json().catch(() => ({ ok: false, error: 'NO_ACCESS' }))
    if (!result.ok) {
      console.error('Email failed', res.status, result.error)
      return reply(502, { error: result.error === 'NO_ACCESS' ? 'SCRIPT_ACCESS' : 'SEND_FAILED' })
    }
  } catch (err) {
    console.error('Email failed', (err as Error).message)
    return reply(502, { error: 'SEND_FAILED' })
  }

  const sentAt = new Date().toISOString()
  await db.from('orders').update({ confirmation_email_at: sentAt }).eq('id', order.id)
  return reply(200, { sentAt })
})
