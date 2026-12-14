import { Link } from 'react-router'
import Icon from '../ui/Icon'
import { site } from '../../config/site'
import { formatPrice } from '../../utils/format'

const promises = [
  {
    icon: 'shield',
    title: '100% leather, 100% handmade',
    text: 'Every piece is cut, stitched and finished by hand from real leather. We never use rexine or PU.',
  },
  {
    icon: 'truck',
    title: 'Pay your way, tracked delivery',
    text: `Cash on delivery, or ${site.onlineDiscountPct}% off when you pay by Easypaisa or NayaPay. Delivery is ${formatPrice(site.delivery.fee)} anywhere in Pakistan and free over ${formatPrice(site.delivery.freeOver)}.`,
  },
  {
    icon: 'return',
    title: `${site.returnsDays}-day returns`,
    text: 'Not happy with it? Send it back unused within a week and we refund or exchange it. We arrange the pickup.',
  },
]

export default function Promises() {
  return (
    <section aria-labelledby="promise-title" className="bg-mist py-16">
      <div className="container-page">
        <h2 id="promise-title" className="max-w-xl text-3xl font-bold tracking-tight">
          Buying leather online shouldn’t feel like a gamble.
        </h2>
        <ul className="mt-10 grid gap-10 md:grid-cols-3">
          {promises.map((p) => (
            <li key={p.title}>
              <Icon name={p.icon} className="size-8 text-hide" />
              <h3 className="mt-4 text-lg font-semibold">{p.title}</h3>
              <p className="mt-2 font-serif text-[1.0625rem] leading-relaxed text-stone">{p.text}</p>
            </li>
          ))}
        </ul>
        <Link to="/policies/returns" className="mt-10 inline-block font-semibold text-forest underline underline-offset-4">
          Read the full returns policy
        </Link>
      </div>
    </section>
  )
}
