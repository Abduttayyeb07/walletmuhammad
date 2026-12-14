import { Link } from 'react-router'
import { products } from '../../data/products'

// Each colour is its own product page, so these are links.
export default function ColourPicker({ product }) {
  const colours = products.filter((p) => p.group === product.group)

  return (
    <nav aria-label="Colours" className="mt-6">
      <p className="text-sm">Colour: <strong>{product.colour}</strong></p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {colours.map((c) => (
          <li key={c.id}>
            <Link
              to={`/product/${c.id}`}
              aria-label={c.status === 'sold-out' ? `${c.colour}, sold out` : c.colour}
              aria-current={c.id === product.id ? 'page' : undefined}
              title={c.colour}
              className={`grid size-11 place-items-center rounded-full border-2 ${c.id === product.id ? 'border-forest' : 'border-transparent hover:border-line'}`}
            >
              <span className="size-8 rounded-full" style={{ background: c.swatch }} />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
