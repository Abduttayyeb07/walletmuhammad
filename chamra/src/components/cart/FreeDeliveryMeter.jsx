import { site } from '../../config/site'
import { formatPrice } from '../../utils/format'

export default function FreeDeliveryMeter({ subtotal }) {
  const target = site.delivery.freeOver
  const pct = Math.min(100, Math.round((subtotal / target) * 100))
  const left = target - subtotal

  return (
    <div>
      <p className="text-sm">
        {left > 0 ? (
          <>Add <strong>{formatPrice(left)}</strong> more for free delivery.</>
        ) : (
          <strong className="text-forest">Your order has free delivery.</strong>
        )}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div className="h-full rounded-full bg-forest transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
