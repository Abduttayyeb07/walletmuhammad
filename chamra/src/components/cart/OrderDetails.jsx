import OrderTimeline from './OrderTimeline'
import { formatPrice } from '../../utils/format'
import Img from '../ui/Img'
import { site } from '../../config/site'

export default function OrderDetails({ order }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
      <section aria-labelledby="track-title" className="rounded-2xl border-[1.5px] border-line bg-white p-6">
        <h2 id="track-title" className="mb-5 text-xl font-bold">Order status</h2>
        <OrderTimeline order={order} />
      </section>

      <section aria-labelledby="items-title" className="rounded-2xl bg-mist p-6">
        <h2 id="items-title" className="text-xl font-bold">What you ordered</h2>
        <ul className="mt-4 space-y-3">
          {order.items.map((it) => (
            <li key={`${it.productId}-${it.engraving}`} className="flex items-center gap-3 text-sm">
              <Img src={it.image} alt="" square sizes="48px" className="size-12 rounded-lg object-cover" />
              <span className="flex-1">
                <span className="block font-medium">{it.name} × {it.qty}</span>
                <span className="block text-stone">{it.sku}{it.engraving && `, engraved “${it.engraving}”`}</span>
              </span>
              <span>{formatPrice(it.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1.5 border-t border-line pt-4 text-[0.9375rem]">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.totals.subtotal)}</dd></div>
          {order.totals.discount > 0 && <div className="flex justify-between"><dt>Online payment discount</dt><dd>-{formatPrice(order.totals.discount)}</dd></div>}
          <div className="flex justify-between"><dt>Delivery</dt><dd>{order.totals.delivery ? formatPrice(order.totals.delivery) : 'Free'}</dd></div>
          <div className="flex justify-between text-lg font-bold"><dt>Total</dt><dd>{formatPrice(order.totals.total)}</dd></div>
        </dl>
        <dl className="mt-4 space-y-1 border-t border-line pt-4 text-sm">
          <div><dt className="inline font-semibold">Payment: </dt><dd className="inline">{order.paymentMethod === 'cod' ? 'Cash on delivery' : site.payments[order.paymentMethod].name}</dd></div>
          <div><dt className="inline font-semibold">Deliver to: </dt><dd className="inline">{order.customer.name}, {order.customer.address}, {order.customer.city}</dd></div>
        </dl>
      </section>
    </div>
  )
}
