import { Link } from 'react-router'
import QuantityPicker from '../product/QuantityPicker'
import { getProduct } from '../../data/products'
import { useCart } from '../../context/CartContext'
import { formatPrice } from '../../utils/format'
import { linePrice } from '../../utils/pricing'
import { site } from '../../config/site'
import Img from '../ui/Img'

export default function CartLine({ line, onNavigate }) {
  const { setQty, removeItem } = useCart()
  const product = getProduct(line.productId)
  if (!product) return null

  return (
    <li className="flex gap-4 py-5">
      <Link to={`/product/${product.id}`} onClick={onNavigate} className="shrink-0">
        <Img src={product.image} alt={product.alt} square sizes="96px" className="size-20 rounded-xl object-cover sm:size-24" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link to={`/product/${product.id}`} onClick={onNavigate} className="font-semibold leading-snug hover:text-forest">
              {product.name}
            </Link>
            <p className="text-sm text-stone">{product.sku} · {formatPrice(product.price)}</p>
            {product.status === 'pre-order' && <p className="text-sm font-medium text-hide">Pre-order, ships in {site.delivery.preorderLead}</p>}
            {line.engraving && (
              <p className="text-sm text-stone">
                Engraving: <span className="font-medium text-ink">“{line.engraving}”</span> (+{formatPrice(site.engraving.price)})
              </p>
            )}
          </div>
          <p className="shrink-0 font-semibold">{formatPrice(linePrice(line))}</p>
        </div>
        <div className="mt-auto flex items-center justify-between pt-3">
          <QuantityPicker small value={line.qty} onChange={(q) => setQty(line.key, q)} label={`Quantity of ${product.name}`} />
          <button type="button" onClick={() => removeItem(line.key)} className="text-sm font-medium text-stone underline underline-offset-4 hover:text-ink">
            Remove
          </button>
        </div>
      </div>
    </li>
  )
}
