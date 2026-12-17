import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import Seo from '../components/ui/Seo'
import Field from '../components/ui/Field'
import { site } from '../config/site'
import { products } from '../data/products'
import { formatDate, formatPrice } from '../utils/format'
import { deliveryEstimate } from '../utils/pricing'

// Private page for the Hide-N-Stitch team: check payments and update orders.
// The database itself refuses anyone who isn't on the admin list.
const db = createClient(site.backend.url, site.backend.publicKey)

const paymentLabels = { cod: 'Cash on delivery', awaiting: 'Waiting for payment', review: 'Check payment', paid: 'Paid', rejected: 'Payment rejected' }
const orderLabels = { placed: 'Placed', confirmed: 'Confirmed', dispatched: 'Handed to courier', delivered: 'Delivered', cancelled: 'Cancelled' }

const emailProblems = {
  NOT_SET_UP: 'Email isn’t set up yet: save the Google script’s address in Supabase (see the README).',
  BAD_SCRIPT_URL: 'The saved Google script address isn’t right. It should start with https://script.google.com/macros/s/ and end with /exec.',
  SCRIPT_ACCESS: 'Google blocked the email script. Deploy it again with access set to “Anyone”.',
  NO_EMAIL: 'This customer’s email address isn’t valid. Tell them on WhatsApp instead.',
  SIGN_IN: 'Your sign-in has expired. Sign out and sign in again.',
}

// Sends the "your order is confirmed" email. Resolves to the time sent, or throws a readable error.
async function sendConfirmation(order) {
  const days = deliveryEstimate(order.items, order.city, new Date(order.created_at))
  const { data, error } = await db.functions.invoke('send-order-email', {
    body: { orderId: order.id, delivery: `${formatDate(days.from)} to ${formatDate(days.to)}` },
  })
  if (!error) return data.sentAt
  const reason = await error.context?.json?.().catch(() => null)
  throw new Error(emailProblems[reason?.error] || 'The email couldn’t be sent. Try again in a minute.')
}

const filters = {
  review: { label: 'Payments to check', test: (o) => o.payment_status === 'review' && o.order_status !== 'cancelled' },
  open: { label: 'Open orders', test: (o) => !['delivered', 'cancelled'].includes(o.order_status) },
  all: { label: 'All orders', test: () => true },
}

function SignIn() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setBusy(true)
    const { error: failed } = await db.auth.signInWithPassword({ email: email.trim(), password })
    if (failed) setError('That email and password didn’t work.')
    setBusy(false)
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-sm space-y-5 py-16">
      <h1 className="text-3xl font-bold text-forest">Team sign in</h1>
      <Field id="a-email" label="Email">
        {(p) => <input {...p} className="field" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />}
      </Field>
      <Field id="a-password" label="Password" error={error}>
        {(p) => <input {...p} className="field" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />}
      </Field>
      <button type="submit" disabled={busy} className="btn btn-primary w-full">{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  )
}

function OrderCard({ order, onSave, onEmailed }) {
  const [tracking, setTracking] = useState(order.tracking_no)
  const [proof, setProof] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [emailNote, setEmailNote] = useState('')
  const confirmed = ['confirmed', 'dispatched', 'delivered'].includes(order.order_status)

  const save = async (changes) => {
    setBusy(true)
    const failed = await onSave(order, changes)
    setError(failed || '')
    setBusy(false)
    // Tell the customer the first time their order is confirmed.
    if (!failed && changes.order_status === 'confirmed' && order.email && !order.confirmation_email_at) await email()
  }

  const email = async () => {
    setEmailNote('Sending confirmation email…')
    try {
      onEmailed(order, await sendConfirmation(order))
      setEmailNote('')
    } catch (err) {
      setEmailNote(`The order is confirmed, but the customer hasn’t been emailed. ${err.message}`)
    }
  }

  // The screenshot is private, so ask for a link that works for a few minutes.
  const toggleProof = async () => {
    if (proof) return setProof('')
    const { data, error: failed } = await db.storage.from('payment-proofs').createSignedUrl(order.proof_path, 600)
    if (failed) setError('Couldn’t open the screenshot. Try again.')
    else setProof(data.signedUrl)
  }

  const account = site.payments[order.payment_method]
  return (
    <li className="rounded-2xl border-[1.5px] border-line bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold">{order.id}</h2>
        <p className="text-sm text-stone">{new Date(order.created_at).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })}</p>
      </div>
      <p className="mt-1 font-semibold text-hide">
        {formatPrice(order.total)}, {account ? account.name : 'cash on delivery'}. {paymentLabels[order.payment_status]}. {orderLabels[order.order_status]}.
      </p>
      {order.discount > 0 && <p className="text-sm text-stone">Includes {formatPrice(order.discount)} online payment discount.</p>}

      <ul className="mt-3 text-sm">
        {order.items.map((i) => <li key={`${i.productId}-${i.engraving}`}>{i.qty} × {i.name} ({i.sku}){i.engraving && `, engrave “${i.engraving}”`}</li>)}
      </ul>
      <p className="mt-3 text-sm break-words">
        <strong>{order.customer_name}</strong>, <a className="text-forest underline" href={`https://wa.me/92${order.phone.slice(1)}`} target="_blank" rel="noreferrer">{order.phone}</a>
        {order.email && `, ${order.email}`}<br />{order.address}, {order.city}
        {order.notes && <><br />Note: {order.notes}</>}
      </p>

      {order.proof_path && (
        <div className="mt-4">
          <button type="button" onClick={toggleProof} aria-expanded={Boolean(proof)} className="btn btn-outline">{proof ? 'Hide payment screenshot' : 'View payment screenshot'}</button>
          {proof && <img src={proof} alt={`Payment screenshot for order ${order.id}`} onError={() => setError('Couldn’t open the screenshot. Hide it and try again.')} className="mt-3 max-h-[80vh] max-w-full rounded-xl border border-line" />}
        </div>
      )}

      {order.payment_status === 'review' && order.order_status !== 'cancelled' && (
        <div className="mt-4 rounded-xl bg-mist p-4">
          <p className="text-sm">Open your {account.name} app and check that <strong>{formatPrice(order.total)}</strong> really arrived. Screenshots can be edited, so don’t rely on the picture alone.</p>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <button type="button" disabled={busy} onClick={() => save({ payment_status: 'paid', order_status: 'confirmed', customer_message: '' })} className="btn btn-primary">Money arrived, confirm order</button>
            <Field id={`msg-${order.id}`} label="Reason the customer will see" className="min-w-52 flex-1">
              {(p) => <input {...p} className="field" maxLength={200} placeholder="For example: amount is Rs. 200 short" value={message} onChange={(e) => setMessage(e.target.value)} />}
            </Field>
            <button type="button" disabled={busy} onClick={() => save({ payment_status: 'rejected', customer_message: message.trim() })} className="btn btn-outline">Reject payment</button>
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-line pt-4">
        <Field id={`st-${order.id}`} label="Order status">
          {(p) => (
            <select {...p} className="field" disabled={busy} value={order.order_status} onChange={(e) => save({ order_status: e.target.value })}>
              {Object.entries(orderLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          )}
        </Field>
        <Field id={`tr-${order.id}`} label="Courier tracking number" className="min-w-44 flex-1">
          {(p) => <input {...p} className="field" maxLength={60} value={tracking} onChange={(e) => setTracking(e.target.value)} />}
        </Field>
        <button type="button" disabled={busy || tracking === order.tracking_no} onClick={() => save({ tracking_no: tracking.trim() })} className="btn btn-outline">Save tracking number</button>
      </div>
      {confirmed && (
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <p role="status">
            {emailNote || (!order.email
              ? 'No email address given. Tell the customer on WhatsApp.'
              : order.confirmation_email_at
                ? `Confirmation emailed to ${order.email} on ${new Date(order.confirmation_email_at).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })}.`
                : 'Confirmation email not sent yet.')}
          </p>
          {order.email && emailNote !== 'Sending confirmation email…' && (
            <button type="button" onClick={email} className="font-semibold text-forest underline underline-offset-4">
              {order.confirmation_email_at ? 'Send again' : 'Send confirmation email'}
            </button>
          )}
        </div>
      )}
      {error && <p role="alert" className="mt-3 text-sm font-medium text-[#B3261E]">{error}</p>}
    </li>
  )
}

export default function Admin() {
  const [session, setSession] = useState(undefined)
  const [orders, setOrders] = useState(null)
  const [filter, setFilter] = useState('review')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    db.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = db.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const load = useCallback(async () => {
    const { data, error } = await db.from('orders').select('*').order('created_at', { ascending: false }).limit(300)
    if (error) setNotice('Couldn’t load orders. Check your internet and refresh.')
    else setOrders(data)
  }, [])

  const userId = session?.user.id
  useEffect(() => {
    if (userId) load()
    else setOrders(null)
  }, [userId, load])

  const saveOrder = async (order, changes) => {
    const { data, error } = await db.from('orders').update(changes).eq('id', order.id).select()
    if (error || !data.length) return 'That change wasn’t saved. Refresh and try again.'
    setOrders((list) => list.map((o) => (o.id === order.id ? data[0] : o)))
  }

  const markEmailed = (order, sentAt) =>
    setOrders((list) => list.map((o) => (o.id === order.id ? { ...o, confirmation_email_at: sentAt } : o)))

  // Copies prices, stock status and fees from the website into the database.
  const updatePrices = async () => {
    const rows = products.map(({ id, sku, name, image, price, status, engravable }) => ({ id, sku, name, image, price, status, engravable }))
    const saved = await db.from('store_products').upsert(rows).select('id')
    const fees = await db.from('store_settings')
      .upsert({ id: 1, delivery_fee: site.delivery.fee, free_over: site.delivery.freeOver, engraving_price: site.engraving.price, online_discount_pct: site.onlineDiscountPct }).select('id')
    const removed = await db.from('store_products').delete().not('id', 'in', `(${rows.map((r) => r.id).join(',')})`)
    setNotice(saved.error || fees.error || removed.error ? 'Prices weren’t updated. This account may not be an admin.' : `Prices updated for ${rows.length} products.`)
  }

  const shown = orders?.filter(filters[filter].test)

  return (
    <div className="container-page min-h-dvh py-8">
      <Seo title="Orders" />
      <meta name="robots" content="noindex" />
      {session === null && <SignIn />}
      {session && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-3xl font-bold text-forest">Orders</h1>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={load} className="btn btn-outline">Refresh</button>
              <button type="button" onClick={updatePrices} className="btn btn-outline">Update prices</button>
              <button type="button" onClick={() => db.auth.signOut()} className="btn btn-outline">Sign out</button>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {Object.entries(filters).map(([key, f]) => (
              <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)} className={`rounded-full border-[1.5px] px-4 py-2 text-sm font-semibold ${filter === key ? 'border-forest bg-forest text-paper' : 'border-line bg-white'}`}>
                {f.label} ({orders?.filter(f.test).length ?? 0})
              </button>
            ))}
          </div>
          {notice && <p role="status" className="mt-4 rounded-xl bg-mist px-4 py-3 text-sm">{notice}</p>}
          {shown?.length === 0 && <p className="mt-8 text-stone">{filter === 'review' ? 'No payments to check right now.' : 'No orders here yet.'}</p>}
          <ul className="mt-6 space-y-4">{shown?.map((o) => <OrderCard key={o.id} order={o} onSave={saveOrder} onEmailed={markEmailed} />)}</ul>
        </>
      )}
    </div>
  )
}
