import Icon from '../ui/Icon'
import { formatDate } from '../../utils/format'
import { deliveryEstimate } from '../../utils/pricing'

const stages = ['placed', 'confirmed', 'dispatched', 'delivered']

// Order stages are a real sequence, so they are numbered.
export default function OrderTimeline({ order }) {
  if (order.orderStatus === 'cancelled') {
    return <p className="font-semibold">This order was cancelled.{order.message && <span className="mt-1 block font-normal text-stone">{order.message}</span>}</p>
  }

  const reached = stages.indexOf(order.orderStatus)
  const online = order.paymentMethod !== 'cod'
  const estimate = deliveryEstimate(order.items, order.customer.city, new Date(order.createdAt))
  const confirmText = online
    ? { awaiting: 'Waiting for your payment', rejected: 'We need a new payment screenshot', review: 'We’re checking your payment', paid: 'Payment received' }[order.paymentStatus]
    : 'We call or WhatsApp you to confirm'

  const steps = [
    { title: 'Order placed', text: formatDate(order.createdAt) },
    { title: online ? 'Payment checked and order confirmed' : 'Order confirmed', text: confirmText },
    { title: 'Handed to courier', text: order.trackingNo ? `Tracking number: ${order.trackingNo}` : 'We send you the courier tracking number' },
    { title: 'Delivered', text: reached >= 3 ? 'Enjoy it' : `Expected ${formatDate(estimate.from)} to ${formatDate(estimate.to)}` },
  ]

  return (
    <ol>
      {steps.map((s, i) => {
        const done = i <= reached
        return (
          <li key={s.title} className="relative flex gap-4 pb-6 last:pb-0">
            {i < steps.length - 1 && <span aria-hidden="true" className="absolute top-9 left-[17px] h-[calc(100%-2.25rem)] border-l-2 border-dashed border-line" />}
            <span className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold ${done ? 'bg-forest text-paper' : 'border-2 border-line bg-white text-stone'}`}>
              {done ? <Icon name="check" className="size-4" strokeWidth={2.5} /> : i + 1}
            </span>
            <div className="pt-1.5">
              <p className="font-semibold">{s.title}{done && <span className="sr-only"> (done)</span>}</p>
              <p className="text-sm text-stone">{s.text}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
