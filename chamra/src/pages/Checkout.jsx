import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Seo from '../components/ui/Seo'
import Field from '../components/ui/Field'
import OrderSummary from '../components/cart/OrderSummary'
import { useCart } from '../context/CartContext'
import { cities, site } from '../config/site'
import { getProduct } from '../data/products'
import { formatDate, formatPrice } from '../utils/format'
import { cartTotals, deliveryEstimate, linePrice } from '../utils/pricing'
import { normalisePhone, rememberOrder } from '../utils/orders'
import { placeOrder } from '../utils/api'
import Img from '../components/ui/Img'

const empty = { name: '', phone: '', email: '', city: '', address: '', notes: '', payment: 'cod', agree: false }

function validate(f) {
  const e = {}
  if (f.name.trim().length < 3) e.name = 'Enter your full name.'
  if (!/^03\d{9}$/.test(normalisePhone(f.phone))) e.phone = 'Enter a Pakistani mobile number, for example 0300 1234567.'
  if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Check the email address, or leave it blank.'
  if (!f.city) e.city = 'Choose your city.'
  if (f.address.trim().length < 10) e.address = 'Enter your full address, with house number, street and area.'
  if (!f.agree) e.agree = 'Tick this box to place your order.'
  return e
}

export default function Checkout() {
  const { lines, clearCart, ready } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const formRef = useRef(null)
  const totals = cartTotals(lines, form.payment)

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }))
  }

  // Wait until the saved cart has been restored before deciding it's empty.
  if (!ready) return <div className="min-h-dvh" aria-busy="true" />

  if (lines.length === 0 && !submitting) {
    return (
      <div className="container-page py-20 text-center">
        <Seo title="Checkout" />
        <h1 className="text-3xl font-bold">Your cart is empty.</h1>
        <p className="mt-2 font-serif text-lg text-stone">Add something to your cart before checking out.</p>
        <Link to="/shop" className="btn btn-primary mt-6">Browse the shop</Link>
      </div>
    )
  }

  const estimate = deliveryEstimate(lines, form.city)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) {
      // Move focus to the first field with a problem.
      const first = formRef.current?.querySelector('[aria-invalid="true"]')
      first?.focus()
      return
    }

    setSubmitting(true)
    setServerError('')
    try {
      const order = await placeOrder({
        name: form.name.trim(),
        phone: normalisePhone(form.phone),
        email: form.email.trim(),
        city: form.city,
        address: form.address.trim(),
        notes: form.notes.trim(),
        paymentMethod: form.payment,
        items: lines.map(({ productId, qty, engraving }) => ({ productId, qty, engraving })),
        // The server works out the price itself and refuses if it differs from this.
        expectedTotal: totals.total,
      })
      rememberOrder(order.id, order.customer.phone)
      clearCart()
      navigate(`/order/${order.id}`, { state: { order } })
    } catch (err) {
      setServerError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <>
      <Seo title="Checkout" />
      <div className="container-page pt-10 sm:pt-14">
        <h1 className="text-4xl font-bold tracking-tight text-forest sm:text-5xl">Checkout</h1>
        <p className="mt-2 font-serif text-lg text-stone">We confirm every order before it ships.</p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="container-page mt-8 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-10">
          <fieldset className="space-y-5">
            <legend className="mb-4 text-xl font-bold">Your details</legend>
            <Field id="name" label="Full name" error={errors.name}>
              {(p) => <input {...p} className="field" autoComplete="name" value={form.name} onChange={set('name')} />}
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="phone" label="Mobile number" error={errors.phone} hint="For delivery and order confirmation.">
                {(p) => <input {...p} className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder="0300 1234567" value={form.phone} onChange={set('phone')} />}
              </Field>
              <Field id="email" label="Email" optional error={errors.email} hint="We email you when your order is confirmed.">
                {(p) => <input {...p} className="field" type="email" autoComplete="email" value={form.email} onChange={set('email')} />}
              </Field>
            </div>
          </fieldset>

          <fieldset className="space-y-5">
            <legend className="mb-4 text-xl font-bold">Delivery address</legend>
            <Field id="city" label="City" error={errors.city}>
              {(p) => (
                <select {...p} className="field" value={form.city} onChange={set('city')} autoComplete="address-level2">
                  <option value="">Choose a city</option>
                  {cities.map((c) => <option key={c}>{c}</option>)}
                </select>
              )}
            </Field>
            <Field id="address" label="Address" error={errors.address}>
              {(p) => <textarea {...p} className="field min-h-24" autoComplete="street-address" placeholder="House number, street, area" value={form.address} onChange={set('address')} />}
            </Field>
            <Field id="notes" label="Order notes" optional hint="For example belt size, a gift message or a landmark.">
              {(p) => <textarea {...p} className="field min-h-20" value={form.notes} onChange={set('notes')} />}
            </Field>
          </fieldset>

          <fieldset>
            <legend className="mb-4 text-xl font-bold">Payment</legend>
            <div className="space-y-3">
              {[
                { value: 'cod', title: 'Cash on delivery', text: 'Pay the courier in cash when your parcel arrives.' },
                { value: 'easypaisa', title: 'Easypaisa', online: true, text: 'Send the money from your app, then upload a screenshot.' },
                { value: 'nayapay', title: 'NayaPay', online: true, text: 'Send the money from your app, then upload a screenshot.' },
              ].map((opt) => (
                <label key={opt.value} className={`flex cursor-pointer gap-3 rounded-2xl border-[1.5px] bg-white p-4 ${form.payment === opt.value ? 'border-forest' : 'border-line'}`}>
                  <input type="radio" name="payment" value={opt.value} checked={form.payment === opt.value} onChange={set('payment')} className="mt-1 size-4 accent-forest" />
                  <span>
                    <span className="flex flex-wrap items-center gap-2 font-semibold">
                      {opt.title}
                      {opt.online && site.onlineDiscountPct > 0 && <span className="rounded-full bg-thread px-2.5 py-0.5 text-xs text-ink">{site.onlineDiscountPct}% off</span>}
                    </span>
                    <span className="block text-sm text-stone">{opt.text}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label className="flex cursor-pointer items-start gap-3">
              <input type="checkbox" checked={form.agree} onChange={set('agree')} className="mt-1 size-4 accent-forest" aria-invalid={Boolean(errors.agree)} aria-describedby={errors.agree ? 'agree-error' : undefined} />
              <span className="text-[0.9375rem]">
                I agree to the <Link to="/policies/terms" target="_blank" className="underline underline-offset-4">terms of sale</Link> and{' '}
                <Link to="/policies/returns" target="_blank" className="underline underline-offset-4">returns policy</Link>.
              </span>
            </label>
            {errors.agree && <p id="agree-error" className="mt-1 pl-7 text-sm font-medium text-[#B3261E]">{errors.agree}</p>}
          </div>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <OrderSummary totals={totals}>
            <ul className="mt-5 space-y-3 border-t border-line pt-4">
              {lines.map((l) => {
                const p = getProduct(l.productId)
                return (
                  <li key={l.key} className="flex items-center gap-3 text-sm">
                    <Img src={p.image} alt="" square sizes="48px" className="size-12 rounded-lg object-cover" />
                    <span className="flex-1">
                      <span className="block font-medium">{p.name} × {l.qty}</span>
                      {l.engraving && <span className="block text-stone">Engraved “{l.engraving}”</span>}
                    </span>
                    <span>{formatPrice(linePrice(l))}</span>
                  </li>
                )
              })}
            </ul>
            <p className="mt-4 rounded-xl bg-white p-3 text-sm">
              {form.city ? (
                <>Estimated delivery: <strong>{formatDate(estimate.from)} to {formatDate(estimate.to)}</strong>{estimate.hasPreorder && ' (includes pre-order items)'}.</>
              ) : (
                <>Choose your city to see a delivery estimate. Delivery is {formatPrice(site.delivery.fee)}, free over {formatPrice(site.delivery.freeOver)}.</>
              )}
            </p>
            <button type="submit" disabled={submitting} className="btn btn-tan mt-5 w-full min-h-[3.25rem] text-base">
              {submitting ? 'Placing order…' : `Place order · ${formatPrice(totals.total)}`}
            </button>
            {serverError && <p role="alert" className="mt-3 text-sm font-medium text-[#B3261E]">{serverError}</p>}
            <p className="mt-3 text-center text-xs text-stone">
              {form.payment === 'cod' ? 'You pay the courier when your order arrives.' : `We show you the ${site.payments[form.payment].name} number on the next page.`}
            </p>
          </OrderSummary>
        </div>
      </form>
    </>
  )
}
