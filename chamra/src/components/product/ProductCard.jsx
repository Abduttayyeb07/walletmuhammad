import { Link } from 'react-router'
import Price from './Price'
import StockBadge from './StockBadge'
import { useCart } from '../../context/CartContext'
import Img from '../ui/Img'

export default function ProductCard({ product }) {
  const { addItem } = useCart()
  const soldOut = product.status === 'sold-out'

  return (
    <article className="group flex flex-col">
      <Link to={`/product/${product.id}`} className="relative block overflow-hidden rounded-2xl bg-mist">
        <Img
          src={product.image}
          alt={product.alt}
          square
          sizes="(min-width: 1024px) 290px, calc(50vw - 24px)"
          className={`aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${soldOut ? 'opacity-60 grayscale-[40%]' : ''}`}
        />
        {product.status !== 'in-stock' && <StockBadge status={product.status} className="absolute top-3 left-3" />}
      </Link>

      <div className="mt-3 flex flex-1 flex-col">
        <h3 className="text-[1.0625rem] font-semibold leading-snug">
          <Link to={`/product/${product.id}`} className="hover:text-forest">{product.name}</Link>
        </h3>
        <p className="mt-1 line-clamp-2 font-serif text-[0.975rem] leading-snug text-stone">{product.short}</p>
        <div className="mt-2 flex flex-1 items-end justify-between gap-3">
          <Price product={product} />
          <button
            type="button"
            disabled={soldOut}
            onClick={() => addItem(product.id)}
            className="shrink-0 rounded-full border-[1.5px] border-forest px-3.5 py-1.5 text-sm font-semibold text-forest transition-colors hover:bg-forest hover:text-paper disabled:border-line disabled:text-stone disabled:hover:bg-transparent"
            aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to cart`}
          >
            {soldOut ? 'Sold out' : product.status === 'pre-order' ? 'Pre-order' : 'Add'}
          </button>
        </div>
      </div>
    </article>
  )
}
