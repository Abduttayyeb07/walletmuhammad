import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import Seo from '../components/ui/Seo'
import Icon from '../components/ui/Icon'
import OrderDetails from '../components/cart/OrderDetails'
import PaymentPanel from '../components/cart/PaymentPanel'
import { rememberedPhone } from '../utils/orders'
import { trackOrder } from '../utils/api'
import { site } from '../config/site'
import { formatPrice } from '../utils/format'

export default function OrderConfirmation() {
  const { id } = useParams()
  const { state } = useLocation()
  const [order, setOrder] = useState(state?.order?.id === id ? state.order : null)
  const [loading, setLoading] = useState(!order)
  const [error, setError] = useState('')

  // Always ask for the latest status, so a refresh shows whether payment was confirmed.
  useEffect(() => {
    const phone = rememberedPhone(id)
    if (!phone) return setLoading(false)
    let current = true
    trackOrder(id, phone)
      .then((latest) => current && latest && setOrder(latest))
      .catch((err) => current && setError(err.message))
      .finally(() => current && setLoading(false))
    return () => { current = false }
  }, [id])

  if (!order && loading) {
    return <div className="container-page min-h-dvh py-20"><Seo title={`Order ${id}`} /><p role="status">Loading your order…</p></div>
  }

  if (!order) {
    return (
      <div className="container-page py-20 text-center">
        <Seo title="Find your order" />
        <h1 className="text-3xl font-bold">{error ? 'We couldn’t load your order.' : 'Find your order'}</h1>
        <p className="mx-auto mt-3 max-w-md font-serif text-lg text-stone">
          {error || 'Enter your order number and phone number on the Track order page to see this order.'}
        </p>
        <Link to="/track" className="btn btn-primary mt-6">Track an order</Link>
      </div>
    )
  }

  const online = order.paymentMethod !== 'cod'
  const needsPayment = online && ['awaiting', 'rejected'].includes(order.paymentStatus)
  const whatsappText = `Hi ${site.name}, I placed order ${order.id} (${formatPrice(order.totals.total)}, ${online ? site.payments[order.paymentMethod].name : 'cash on delivery'}).`

  return (
    <>
      <Seo title={`Order ${order.id}`} />
      <div className="container-page pt-10 pb-4 sm:pt-14">
        <h1 className="text-4xl font-bold tracking-tight text-forest sm:text-5xl">
          {needsPayment ? 'One more step: payment' : `Thank you, ${order.customer.name.split(' ')[0]}.`}
        </h1>
        <p className="mt-3 max-w-2xl font-serif text-xl leading-relaxed text-stone">
          Your order number is <strong className="font-display text-ink">{order.id}</strong>. Keep it to track your order
          {online ? '.' : `. We’ll contact you on ${order.customer.phone} to confirm it.`}
        </p>
      </div>

      <div className="container-page mt-4 space-y-8">
        {online && <PaymentPanel key={order.paymentStatus} order={order} onUpdate={setOrder} />}
        <OrderDetails order={order} />
        <div className="flex flex-wrap gap-3">
          <a href={`${site.contact.whatsappLink}?text=${encodeURIComponent(whatsappText)}`} target="_blank" rel="noreferrer" className="btn btn-primary">
            <Icon name="chat" /> Message us about this order
          </a>
          <Link to="/shop" className="btn btn-outline">Continue shopping</Link>
        </div>
      </div>
    </>
  )
}
