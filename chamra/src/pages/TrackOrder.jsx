import { useState } from 'react'
import Seo from '../components/ui/Seo'
import PageHeader from '../components/ui/PageHeader'
import Field from '../components/ui/Field'
import OrderDetails from '../components/cart/OrderDetails'
import PaymentPanel from '../components/cart/PaymentPanel'
import { normalisePhone, rememberOrder } from '../utils/orders'
import { trackOrder } from '../utils/api'

export default function TrackOrder() {
  const [orderId, setOrderId] = useState('')
  const [phone, setPhone] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setResult(null)
    setError('')
    if (!orderId.trim() || !phone.trim()) {
      setError('Enter both your order number and the phone number you ordered with.')
      return
    }
    setLoading(true)
    try {
      const order = await trackOrder(orderId, normalisePhone(phone))
      if (order) {
        rememberOrder(order.id, order.customer.phone)
        setResult(order)
      } else {
        setError('No order matches that number and phone. Check both, or message us on WhatsApp.')
      }
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  return (
    <>
      <Seo title="Track your order" />
      <PageHeader title="Track your order" intro="Enter your order number and the phone number you used at checkout. You can also upload your payment screenshot here." />
      <div className="container-page">
        <form onSubmit={handleSubmit} noValidate className="flex max-w-3xl flex-col gap-4 sm:flex-row sm:items-end">
          <Field id="order-id" label="Order number" className="flex-1">
            {(p) => <input {...p} className="field uppercase" placeholder="CH-7K4M9Q2" autoComplete="off" value={orderId} onChange={(e) => setOrderId(e.target.value)} />}
          </Field>
          <Field id="track-phone" label="Phone number" className="flex-1">
            {(p) => <input {...p} className="field" type="tel" autoComplete="tel" placeholder="0300 1234567" value={phone} onChange={(e) => setPhone(e.target.value)} />}
          </Field>
          <button type="submit" disabled={loading} className="btn btn-primary">{loading ? 'Looking…' : 'Track order'}</button>
        </form>
        {error && <p role="alert" className="mt-4 font-medium text-[#B3261E]">{error}</p>}
        {result && (
          <div className="mt-10 space-y-6">
            <h2 className="text-2xl font-bold">Order {result.id}</h2>
            {result.paymentMethod !== 'cod' && <PaymentPanel key={result.paymentStatus} order={result} onUpdate={setResult} />}
            <OrderDetails order={result} />
          </div>
        )}
      </div>
    </>
  )
}
