import { Link } from 'react-router'
import Seo from '../components/ui/Seo'
import Hero from '../components/home/Hero'
import CategoryStrip from '../components/home/CategoryStrip'
import Promises from '../components/home/Promises'
import EngravingBand from '../components/home/EngravingBand'
import ProductGrid from '../components/product/ProductGrid'
import Accordion from '../components/ui/Accordion'
import { products } from '../data/products'
import { productFaqs } from '../data/faqs'

export default function Home() {
  const featured = products.filter((p) => p.featured).slice(0, 8)

  return (
    <>
      <Seo description="Wallets, card holders and bags made by hand from 100% real leather. Cash on delivery, Easypaisa or NayaPay, tracked delivery across Pakistan and 7-day returns." />
      <Hero />

      <section aria-labelledby="best-title" className="container-page pb-20">
        <div className="flex items-end justify-between gap-4">
          <h2 id="best-title" className="text-3xl font-bold tracking-tight">Our picks to start with</h2>
          <Link to="/shop" className="shrink-0 font-semibold text-forest underline underline-offset-4">See all {products.length}</Link>
        </div>
        <div className="mt-6">
          <ProductGrid products={featured} />
        </div>
      </section>

      <Promises />

      <div className="space-y-20 pt-20">
        <CategoryStrip />
        <EngravingBand />

        <section aria-labelledby="home-faq" className="container-page grid gap-8 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 id="home-faq" className="text-3xl font-bold tracking-tight">Before you order</h2>
            <p className="mt-3 max-w-sm font-serif text-lg text-stone">
              The questions people ask us most. There are more answers on the <Link to="/faq" className="text-forest underline underline-offset-4">FAQ page</Link>.
            </p>
          </div>
          <Accordion items={productFaqs} />
        </section>
      </div>
    </>
  )
}
