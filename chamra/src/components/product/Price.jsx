import { formatPrice } from '../../utils/format'

export default function Price({ product, size = 'md' }) {
  const big = size === 'lg'
  return (
    <p className="flex flex-wrap items-baseline gap-x-2.5">
      <span className={`font-semibold text-hide ${big ? 'text-3xl' : 'text-lg'}`}>{formatPrice(product.price)}</span>
      {product.compareAt && (
        <span className={`text-stone ${big ? 'text-base' : 'text-sm'}`}>
          <s>{formatPrice(product.compareAt)}</s> {product.compareLabel}
        </span>
      )}
    </p>
  )
}
