import { useState } from 'react'
import { Link, useParams } from 'react-router'
import Seo from '../components/ui/Seo'
import Icon from '../components/ui/Icon'
import Accordion from '../components/ui/Accordion'
import Price from '../components/product/Price'
import StockBadge from '../components/product/StockBadge'
import QuantityPicker from '../components/product/QuantityPicker'
import ProductGrid from '../components/product/ProductGrid'
import NotFound from './NotFound'
import { getCategory, getProduct, products } from '../data/products'
import { productFaqs } from '../data/faqs'
import { useCart } from '../context/CartContext'
import { site } from '../config/site'
import { formatPrice } from '../utils/format'
import Img from '../components/ui/Img'

export default function ProductPage() {
  const { id } = useParams()
  const product = getProduct(id)
  if (!product) return <NotFound />
  // key resets the form state when moving between products.
  return <ProductView key={product.id} product={product} />
}

function ProductView({ product }) {
  const { addItem } = useCart()
  const [qty, setQty] = useState(1)
  const [engrave, setEngrave] = useState(false)
  const [engraving, setEngraving] = useState('')
  const [error, setError] = useState('')

  const category = getCategory(product.category)
  const soldOut = product.status === 'sold-out'
  const preorder = product.status === 'pre-order'
  const unitPrice = product.price + (engrave && engraving.trim() ? site.engraving.price : 0)
  const related = products.filter((p) => p.category === product.category && p.id !== product.id && p.status !== 'sold-out').slice(0, 4)

  const handleAdd = (e) => {
    e.preventDefault()
    if (engrave && !engraving.trim()) {
      setError('Type the name or initials to engrave, or untick engraving.')
      return
    }
    if (engrave && !/^[\p{L}\p{N} .&'-]+$/u.test(engraving.trim())) {
      setError('Use letters, numbers, spaces and . & \' - only.')
      return
    }
    setError('')
    addItem(product.id, { qty, engraving: engrave ? engraving : '' })
  }

  return (
    <>
      <Seo title={`${product.name}, genuine leather ${category.name.toLowerCase().replace(/s$/, '')}`} description={`${product.short} ${formatPrice(product.price)}. Cash on delivery across Pakistan.`} />

      <nav aria-label="Breadcrumb" className="container-page pt-6 text-sm text-stone">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link to="/shop" className="hover:text-ink">Shop</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link to={`/shop?category=${category.slug}`} className="hover:text-ink">{category.name}</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">{product.name}</li>
        </ol>
      </nav>

      <div className="container-page grid gap-10 pt-6 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative overflow-hidden rounded-[1.5rem] bg-mist">
            <Img src={product.image} alt={product.alt} square priority sizes="(min-width: 1024px) 620px, 100vw" className={`aspect-square w-full object-cover ${soldOut ? 'opacity-70' : ''}`} />
            <StockBadge status={product.status} className="absolute top-4 left-4" />
          </div>
        </div>

        <div>
          <p className="text-sm text-stone">{category.name} · SKU {product.sku}</p>
          <h1 className="mt-1 text-4xl font-bold tracking-tight text-forest sm:text-5xl">{product.name}</h1>
          <div className="mt-4"><Price product={product} size="lg" /></div>
          <p className="mt-2 text-sm text-stone">
            {preorder
              ? `Pre-order: ships in ${site.delivery.preorderLead}. Pay on delivery.`
              : soldOut
                ? 'Sold out. Message us on WhatsApp to hear when it’s back.'
                : `In stock. Delivery in ${site.delivery.majorCities} to major cities.`}
          </p>

          <div className="prose-serif mt-6 text-ink/90">
            <p>{product.description}</p>
          </div>

          <form onSubmit={handleAdd} className="mt-8 space-y-5 border-t border-line pt-6" noValidate>
            {product.engravable && !soldOut && (
              <div className="rounded-2xl border-[1.5px] border-line bg-white p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input type="checkbox" className="mt-1 size-4 accent-forest" checked={engrave} onChange={(e) => { setEngrave(e.target.checked); setError('') }} />
                  <span>
                    <span className="flex items-center gap-2 font-semibold"><Icon name="pen" className="size-4 text-hide" /> Add engraving (+{formatPrice(site.engraving.price)})</span>
                    <span className="block text-sm text-stone">Up to {site.engraving.maxLength} characters. Adds about {site.engraving.extraDays} working days. Engraved items can’t be returned unless faulty.</span>
                  </span>
                </label>
                {engrave && (
                  <div className="mt-3 pl-7">
                    <label htmlFor="engraving" className="sr-only">Text to engrave</label>
                    <input
                      id="engraving"
                      className="field"
                      maxLength={site.engraving.maxLength}
                      value={engraving}
                      onChange={(e) => { setEngraving(e.target.value); setError('') }}
                      placeholder="Name or initials"
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? 'engrave-error' : 'engrave-count'}
                      autoFocus
                    />
                    <p id="engrave-count" className="mt-1 text-right text-xs text-stone">{engraving.length}/{site.engraving.maxLength}</p>
                  </div>
                )}
                {error && <p id="engrave-error" role="alert" className="mt-2 pl-7 text-sm font-medium text-[#B3261E]">{error}</p>}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {!soldOut && <QuantityPicker value={qty} onChange={setQty} />}
              <button type="submit" disabled={soldOut} className="btn btn-tan min-h-[3.25rem] flex-1 text-base">
                {soldOut ? 'Sold out' : `${preorder ? 'Pre-order' : 'Add to cart'} · ${formatPrice(unitPrice * qty)}`}
              </button>
            </div>
            {soldOut && (
              <a href={site.contact.whatsappLink} target="_blank" rel="noreferrer" className="btn btn-outline w-full">
                <Icon name="chat" /> Ask on WhatsApp when it’s back
              </a>
            )}
          </form>

          <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
            <li className="flex items-center gap-2"><Icon name="truck" className="size-5 text-hide" /> {site.delivery.fee ? `${formatPrice(site.delivery.fee)} delivery, free over ${formatPrice(site.delivery.freeOver)}` : 'Free delivery'}</li>
            <li className="flex items-center gap-2"><Icon name="return" className="size-5 text-hide" /> {site.returnsDays}-day returns</li>
            <li className="flex items-center gap-2"><Icon name="shield" className="size-5 text-hide" /> COD, Easypaisa or NayaPay</li>
          </ul>

          <section aria-labelledby="details-title" className="mt-10">
            <h2 id="details-title" className="text-xl font-bold">Details</h2>
            <dl className="mt-3 divide-y divide-line border-y border-line text-[0.9375rem]">
              <div className="flex justify-between gap-4 py-2.5"><dt className="text-stone">Size</dt><dd>{product.size}</dd></div>
              <div className="flex justify-between gap-4 py-2.5"><dt className="text-stone">Colour</dt><dd>{product.colour}</dd></div>
              <div className="flex justify-between gap-4 py-2.5"><dt className="text-stone">SKU</dt><dd>{product.sku}</dd></div>
            </dl>
            <ul className="mt-4 space-y-1.5">
              {product.details.map((d) => (
                <li key={d} className="flex items-start gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-forest" strokeWidth={2.5} />{d}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="pfaq-title" className="mt-10">
            <h2 id="pfaq-title" className="mb-2 text-xl font-bold">Questions</h2>
            <Accordion items={productFaqs} />
          </section>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="container-page mt-20">
          <h2 id="related-title" className="mb-6 text-3xl font-bold tracking-tight">More {category.name.toLowerCase()}</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </>
  )
}
