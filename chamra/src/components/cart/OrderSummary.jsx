import { formatPrice } from '../../utils/format'
import { site } from '../../config/site'

export default function OrderSummary({ totals, children }) {
  return (
    <div className="rounded-2xl bg-mist p-5 sm:p-6">
      <h2 className="text-lg font-bold">Order summary</h2>
      <dl className="mt-4 space-y-2.5 text-[0.9375rem]">
        <div className="flex justify-between">
          <dt>Subtotal ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})</dt>
          <dd>{formatPrice(totals.subtotal)}</dd>
        </div>
        {totals.discount > 0 && (
          <div className="flex justify-between font-semibold text-forest">
            <dt>Online payment discount ({site.onlineDiscountPct}%)</dt>
            <dd>-{formatPrice(totals.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt>Delivery</dt>
          <dd>{totals.delivery === 0 ? 'Free' : formatPrice(totals.delivery)}</dd>
        </div>
        <div className="flex justify-between border-t border-line pt-3 text-lg font-bold">
          <dt>Total</dt>
          <dd>{formatPrice(totals.total)}</dd>
        </div>
      </dl>
      {children}
    </div>
  )
}
