import { useSearchParams } from 'react-router'
import Seo from '../components/ui/Seo'
import PageHeader from '../components/ui/PageHeader'
import ProductGrid from '../components/product/ProductGrid'
import { categories, getCategory, products } from '../data/products'

// If one colour is featured, its other colours count as featured too, so they stay together.
const isFeatured = (p) => p.featured || (p.group && products.some((o) => o.group === p.group && o.featured))

const sorts = {
  featured: { label: 'Featured', fn: (a, b) => Number(Boolean(isFeatured(b))) - Number(Boolean(isFeatured(a))) },
  'price-asc': { label: 'Price, low to high', fn: (a, b) => a.price - b.price },
  'price-desc': { label: 'Price, high to low', fn: (a, b) => b.price - a.price },
  name: { label: 'Name, A to Z', fn: (a, b) => a.name.localeCompare(b.name) },
}

const statusOrder = { 'in-stock': 0, 'pre-order': 1, 'sold-out': 2 }

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const category = getCategory(params.get('category'))
  const sort = sorts[params.get('sort')] ? params.get('sort') : 'featured'
  const inStockOnly = params.get('stock') === '1'

  const update = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const list = products
    .filter((p) => !category || p.category === category.slug)
    .filter((p) => !inStockOnly || p.status === 'in-stock')
    .sort((a, b) => statusOrder[a.status] - statusOrder[b.status] || sorts[sort].fn(a, b))

  const chip = (active) =>
    `shrink-0 rounded-full border-[1.5px] px-4 py-2 text-sm font-semibold transition-colors ${
      active ? 'border-forest bg-forest text-paper' : 'border-line bg-white hover:border-ink'
    }`

  return (
    <>
      <Seo
        title={category ? `Leather ${category.name.toLowerCase()}` : 'Shop all leather goods'}
        description={category ? `${category.blurb} Genuine leather ${category.name.toLowerCase()} delivered across Pakistan.` : 'Browse all Hide-N-Stitch wallets, card holders, bags and accessories.'}
      />
      <PageHeader
        title={category ? category.name : 'Shop all'}
        intro={category ? category.blurb : 'Every product we make, all in genuine leather. Most wallets and card holders can be engraved.'}
      />

      <div className="container-page">
        <div className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-center md:justify-between">
          <nav aria-label="Categories" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
            <button type="button" className={chip(!category)} onClick={() => update('category', null)} aria-pressed={!category}>
              All
            </button>
            {categories.map((c) => (
              <button key={c.slug} type="button" className={chip(category?.slug === c.slug)} onClick={() => update('category', c.slug)} aria-pressed={category?.slug === c.slug}>
                {c.name}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" className="size-4 accent-forest" checked={inStockOnly} onChange={(e) => update('stock', e.target.checked ? '1' : null)} />
              In stock only
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <span className="sr-only sm:not-sr-only">Sort</span>
              <select value={sort} onChange={(e) => update('sort', e.target.value === 'featured' ? null : e.target.value)} className="field min-h-0 w-auto py-2 text-sm">
                {Object.entries(sorts).map(([key, s]) => (
                  <option key={key} value={key}>{s.label}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <p className="mt-5 mb-6 text-sm text-stone" aria-live="polite">
          Showing {list.length} {list.length === 1 ? 'product' : 'products'}
        </p>

        {list.length > 0 ? (
          <ProductGrid products={list} />
        ) : (
          <div className="rounded-2xl bg-mist p-10 text-center">
            <p className="font-semibold">Nothing in stock in this category right now.</p>
            <button type="button" className="btn btn-outline mt-4" onClick={() => update('stock', null)}>Show pre-order items too</button>
          </div>
        )}
      </div>
    </>
  )
}
