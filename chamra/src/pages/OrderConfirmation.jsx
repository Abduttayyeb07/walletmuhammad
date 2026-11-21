import { Link, useLocation, useParams } from 'react-router'
import Seo from '../components/ui/Seo'
import Icon from '../components/ui/Icon'
import OrderDetails from '../components/cart/OrderDetails'
import { findOrder } from '../utils/orders'
import { site } from '../config/site'

export default function OrderConfirmation() {
  const { id } = useParams()
  const { state } = useLocation()
  const order = state?.order?.id === id ? state.order : findOrder(id)

  if (!order) {
    return (
      <div className="container-page py-20 text-center">
        <Seo title="Order not found" />
        <h1 className="text-3xl font-bold">We can’t find order {id} on this device.</h1>
        <p className="mx-auto mt-3 max-w-md font-serif text-lg text-stone">
          Demo orders are saved only in the browser they were placed in. Try the Track order page from that browser.
        </p>
        <Link to="/track" className="btn btn-primary mt-6">Track an order</Link>
      </div>
    )
  }

  return (
    <>
      <Seo title={`Order ${order.id} placed`} />
      <div className="container-page pt-10 pb-4 sm:pt-14">
        <span className="grid size-14 place-items-center rounded-full bg-forest text-thread">
          <Icon name="check" className="size-7" strokeWidth={2.5} />
        </span>
        <h1 className="mt-5 text-4xl font-bold tracking-tight text-forest sm:text-5xl">Thank you, {order.customer.name.split(' ')[0]}.</h1>
        <p className="mt-3 max-w-2xl font-serif text-xl leading-relaxed text-stone">
          Your order number is <strong className="font-display text-ink">{order.id}</strong>. We’ll contact you on {order.customer.phone} to
          confirm it. Keep this number to track your order.
        </p>
        <p className="mt-4 inline-block rounded-xl bg-thread/25 px-4 py-2 text-sm">
          This is a simulated order for a class project. Nothing will be shipped and no payment was taken.
        </p>
      </div>

      <div className="container-page mt-8">
        <OrderDetails order={order} />
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/shop" className="btn btn-primary">Continue shopping</Link>
          <a href={site.contact.whatsappLink} target="_blank" rel="noreferrer" className="btn btn-outline">
            <Icon name="chat" /> Questions? WhatsApp us
          </a>
        </div>
      </div>
    </>
  )
}
