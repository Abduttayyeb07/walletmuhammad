import { useState } from 'react'
import { Link } from 'react-router'
import { site } from '../../config/site'
import { formatPrice } from '../../utils/format'

// Lets visitors try engraving text before choosing a product.
export default function EngravingBand() {
  const [text, setText] = useState('')
  const preview = text.trim() || 'Ayesha'

  return (
    <section aria-labelledby="engrave-title" className="container-page">
      <div className="grid overflow-hidden rounded-[1.75rem] bg-forest text-paper lg:grid-cols-2">
        <div className="p-8 sm:p-12">
          <h2 id="engrave-title" className="text-3xl font-bold tracking-tight sm:text-4xl">Put a name on it.</h2>
          <p className="mt-4 max-w-md font-serif text-lg leading-relaxed text-paper/80">
            Add a name or initials to any wallet, card holder or key fob for {formatPrice(site.engraving.price)}. It makes a
            good Eid, birthday or graduation gift, and adds about {site.engraving.extraDays} working days.
          </p>
          <label htmlFor="engrave-try" className="mt-8 block text-sm font-semibold text-thread">
            Try it, up to {site.engraving.maxLength} characters
          </label>
          <input
            id="engrave-try"
            value={text}
            maxLength={site.engraving.maxLength}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a name"
            className="mt-2 w-full max-w-sm rounded-full border-[1.5px] border-paper/30 bg-forest-deep px-5 py-3 text-paper placeholder:text-paper/40 focus:border-thread focus:outline-none"
          />
          <div className="mt-6">
            <Link to="/product/dutch-wallet" className="btn bg-paper text-forest hover:bg-thread">Engrave a Dutch Wallet</Link>
          </div>
        </div>

        <div className="relative grid min-h-72 place-items-center bg-[#6E3F22] p-10">
          <div
            className="stitch grid aspect-[11/9] w-full max-w-sm place-items-center rounded-2xl"
            style={{ background: 'radial-gradient(120% 90% at 30% 20%, #A9693B 0%, #7A4421 60%, #5E321A 100%)' }}
          >
            <p
              aria-live="polite"
              className="px-4 text-center font-serif text-3xl tracking-wide break-all sm:text-4xl"
              style={{ color: '#4A2512', textShadow: '0 1px 0 rgba(255,220,180,.35), 0 -1px 0 rgba(0,0,0,.35)' }}
            >
              {preview}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
