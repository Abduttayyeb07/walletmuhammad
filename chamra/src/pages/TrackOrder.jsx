import { useState } from 'react'
import Seo from '../components/ui/Seo'
import PageHeader from '../components/ui/PageHeader'
import Field from '../components/ui/Field'
import OrderDetails from '../components/cart/OrderDetails'
import { findOrder, normalisePhone } from '../utils/orders'

export default function TrackOrder() {
  const [orderId, setOrderId] = useState('')
  const [phone, setPhone] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    setResult(null)
    if (!orderId.trim() || !phone.trim()) {
      setError('Enter both your order number and the phone number you ordered with.')
      return
    }
    const order = findOrder(orderId)
    if (!order || order.customer.phone !== normalisePhone(phone)) {
      setError('No order matches that number and phone on this device. Check both, or message us on WhatsApp.')
      return
    }
    setError('')
    setResult(order)
  }

  return (
    <>
      <Seo title="Track your order" />
      <PageHeader title="Track your order" intro="Enter the order number from your confirmation and the phone number you used at checkout." />
      <div className="container-page">
        <form onSubmit={handleSubmit} noValidate className="flex max-w-3xl flex-col gap-4 sm:flex-row sm:items-end">
          <Field id="order-id" label="Order number" className="flex-1">
            {(p) => <input {...p} className="field uppercase" placeholder="CH-123456" value={orderId} onChange={(e) => setOrderId(e.target.value)} />}
          </Field>
          <Field id="track-phone" label="Phone number" className="flex-1">
            {(p) => <input {...p} className="field" type="tel" placeholder="0300 1234567" value={phone} onChange={(e) => setPhone(e.target.value)} />}
          </Field>
          <button type="submit" className="btn btn-primary">Track order</button>
        </form>
        {error && <p role="alert" className="mt-4 font-medium text-[#B3261E]">{error}</p>}
        <p className="mt-4 max-w-2xl text-sm text-stone">
          Demo note: orders in this class project are stored only in the browser where they were placed.
        </p>
        {result && (
          <div className="mt-10">
            <h2 className="mb-5 text-2xl font-bold">Order {result.id}</h2>
            <OrderDetails order={result} />
          </div>
        )}
      </div>
    </>
  )
}
