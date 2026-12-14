import { Link } from 'react-router'
import { getProduct } from '../../data/products'
import { site } from '../../config/site'
import { formatPrice } from '../../utils/format'
import Img from '../ui/Img'

export default function Hero() {
  const hero = getProduct('dutch-wallet')

  return (
    <section className="container-page grid items-center gap-10 pt-8 pb-14 sm:pt-12 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:pb-20">
      <div className="animate-hero max-w-xl">
        <h1 className="text-[2.75rem] leading-[1.02] font-extrabold tracking-[-0.03em] text-forest sm:text-6xl lg:text-[4.5rem]">
          Genuine leather wallets, priced fairly.
        </h1>
        <p className="mt-6 max-w-[34rem] font-serif text-xl leading-relaxed text-stone">
          100% real leather, cut and stitched by hand, delivered anywhere in Pakistan. Pay cash on delivery, by Easypaisa or
          by NayaPay, and return it within {site.returnsDays} days if it isn’t right.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/shop?category=wallets" className="btn btn-primary">Shop wallets</Link>
          <Link to="/shop" className="btn btn-outline">See everything</Link>
        </div>
      </div>

      <div className="relative">
        <div className="rounded-[1.75rem] bg-forest p-2.5 sm:p-3">
          <div className="stitch overflow-hidden rounded-[1.25rem]">
            <Img
              src={hero.image}
              alt={hero.alt}
              priority
              width={1200}
              height={1500}
              sizes="(min-width: 1024px) 600px, calc(100vw - 32px)"
              className="aspect-[4/5] w-full object-cover sm:aspect-[5/5] lg:aspect-[4/5]"
            />
          </div>
        </div>

        {/* A hang-tag on the photo, linking straight to the product shown. */}
        <Link
          to={`/product/${hero.id}`}
          className="absolute bottom-6 left-6 rounded-xl bg-paper p-1.5 shadow-lg transition-transform hover:-translate-y-0.5 sm:bottom-8 sm:left-8"
        >
          <span className="stitch block rounded-lg px-4 py-2.5">
            <span className="block text-sm text-stone">The one we started with</span>
            <span className="block font-bold">{hero.name}</span>
            <span className="block font-semibold text-hide">{formatPrice(hero.price)}</span>
          </span>
        </Link>
      </div>
    </section>
  )
}
