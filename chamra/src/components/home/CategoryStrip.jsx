import { Link } from 'react-router'
import { categories, products } from '../../data/products'

export default function CategoryStrip() {
  return (
    <section aria-labelledby="cat-title" className="container-page">
      <h2 id="cat-title" className="text-3xl font-bold tracking-tight">Shop by what you carry</h2>
      <ul className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {categories.map((c) => {
          const count = products.filter((p) => p.category === c.slug).length
          return (
            <li key={c.slug}>
              <Link to={`/shop?category=${c.slug}`} className="group block">
                <div className="overflow-hidden rounded-2xl bg-mist">
                  <img src={c.image} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                </div>
                <h3 className="mt-3 flex items-baseline justify-between text-lg font-semibold">
                  {c.name}
                  <span className="text-sm font-normal text-stone">{count} items</span>
                </h3>
                <p className="font-serif text-stone">{c.blurb}</p>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
