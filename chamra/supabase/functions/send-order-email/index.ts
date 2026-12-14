// Emails a customer that their order is confirmed. Called by the admin page.
//
// Needs two secrets (Supabase dashboard > Edge Functions > Secrets):
//   GMAIL_USER          the store's Gmail address
//   GMAIL_APP_PASSWORD  a 16-letter Google "app password", not the normal password
//
// Deployed with verify_jwt off because it checks the caller itself: it reads the order
// with the caller's own login, and the database only shows orders to admins.
import { createClient } from 'npm:@supabase/supabase-js@2'
import nodemailer from 'npm:nodemailer@6.9.16'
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

  const user = Deno.env.get('GMAIL_USER')
  const pass = Deno.env.get('GMAIL_APP_PASSWORD')?.replace(/\s/g, '')
  if (!user || !pass) return reply(503, { error: 'NOT_SET_UP' })

  const mail = confirmationEmail(order, String(delivery ?? '').slice(0, 80))
  try {
    await nodemailer
      .createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth: { user, pass } })
      .sendMail({ from: { name: 'Hide-N-Stitch', address: user }, to: order.email, ...mail })
  } catch (err) {
    const code = (err as { code?: string }).code
    console.error('Email failed', code, (err as Error).message)
    return reply(502, { error: code === 'EAUTH' ? 'GMAIL_LOGIN' : 'SEND_FAILED' })
  }

  const sentAt = new Date().toISOString()
  await db.from('orders').update({ confirmation_email_at: sentAt }).eq('id', order.id)
  return reply(200, { sentAt })
})
