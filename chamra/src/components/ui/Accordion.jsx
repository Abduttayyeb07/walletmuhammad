import Icon from './Icon'

// Native <details> gives keyboard and screen-reader support for free.
export default function Accordion({ items }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <details key={item.q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left font-semibold [&::-webkit-details-marker]:hidden">
            {item.q}
            <Icon name="down" className="size-5 shrink-0 text-stone transition-transform group-open:rotate-180" />
          </summary>
          <p className="max-w-prose pb-5 font-serif text-[1.0625rem] leading-relaxed text-stone">{item.a}</p>
        </details>
      ))}
    </div>
  )
}
