import Icon from '../ui/Icon'
import { formatDate } from '../../utils/format'

// Order stages are a real sequence, so they are numbered.
export default function OrderTimeline({ order }) {
  const steps = [
    { title: 'Order placed', text: formatDate(order.createdAt), done: true },
    { title: 'Confirmed by phone or WhatsApp', text: 'Usually within a few working hours', done: false },
    { title: 'Handed to courier', text: 'You get a courier tracking number on WhatsApp', done: false },
    { title: 'Delivered', text: `Expected ${formatDate(order.estimate.from)} to ${formatDate(order.estimate.to)}`, done: false },
  ]

  return (
    <ol className="space-y-0">
      {steps.map((s, i) => (
        <li key={s.title} className="relative flex gap-4 pb-6 last:pb-0">
          {i < steps.length - 1 && <span aria-hidden="true" className="absolute top-9 left-[17px] h-[calc(100%-2.25rem)] border-l-2 border-dashed border-line" />}
          <span className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold ${s.done ? 'bg-forest text-paper' : 'border-2 border-line bg-white text-stone'}`}>
            {s.done ? <Icon name="check" className="size-4" strokeWidth={2.5} /> : i + 1}
          </span>
          <div className="pt-1.5">
            <p className="font-semibold">{s.title}{s.done && <span className="sr-only"> (done)</span>}</p>
            <p className="text-sm text-stone">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
