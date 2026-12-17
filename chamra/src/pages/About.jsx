import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import Seo from '../components/ui/Seo'
import { imageCredits } from '../data/credits'
import { site } from '../config/site'
import Img from '../components/ui/Img'

const steps = [
  { title: 'We choose the leather', text: 'We use 100% real leather and check the thickness, grain and colour of each hide before cutting.' },
  { title: 'We make it by hand', text: 'Each piece is cut, stitched with waxed thread and edge-finished by hand, then checked before it is packed.' },
  { title: 'We confirm and ship', text: 'We confirm your order or your payment, pack it and hand it to a tracked courier.' },
  { title: 'You check it at your door', text: `If it isn’t right, return it within ${site.returnsDays} days and we arrange the pickup.` },
]

export default function About() {
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView()
  }, [hash])

  return (
    <>
      <Seo title="About us" description="Hide-N-Stitch makes wallets, card holders and bags by hand from 100% real leather. See how each piece is made and delivered." />

      <section className="container-page grid items-center gap-10 pt-10 sm:pt-14 lg:grid-cols-2 lg:gap-16">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-forest sm:text-5xl">Real leather, made by hand.</h1>
          <div className="prose-serif mt-6 max-w-xl text-ink/85">
            <p>
              At {site.name}, leather is all we do. We make wallets, card holders, bags and
              accessories from 100% real leather. No rexine, no PU and no bonded leather sold as the real thing.
            </p>
            <p>
              Every product is 100% handmade. Our craftsmen cut each piece, stitch it with waxed thread and finish the
              edges by hand. That takes longer than a machine, but the stitching holds, and the leather looks better
              the more you use it.
            </p>
            <p>
              We sell straight to you through this website and WhatsApp, with no shop rent or middlemen to pay for.
              That’s how we keep handmade leather at a fair price.
            </p>
          </div>
        </div>
        <Img src="workshop" sizes="(min-width: 1024px) 600px, 100vw" alt="A leather card holder on a workbench beside a hammer, stitching chisel, knife and a spool of thread" className="aspect-[4/3] w-full rounded-[1.5rem] object-cover" />
      </section>

      <section aria-labelledby="how-title" className="container-page mt-20">
        <h2 id="how-title" className="text-3xl font-bold tracking-tight">How an order reaches you</h2>
        <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t-2 border-forest pt-4">
              <span className="text-sm font-bold text-hide">Step {i + 1}</span>
              <h3 className="mt-1 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 font-serif text-[1.0625rem] leading-relaxed text-stone">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="image-credits" aria-labelledby="credits-title" className="container-page mt-20 scroll-mt-24">
        <h2 id="credits-title" className="text-2xl font-bold">Image credits</h2>
        <p className="mt-2 max-w-2xl text-stone">
          The Dutch Wallet and Dapper Bag photos are our own. The other photos are from <a href="https://unsplash.com" className="underline underline-offset-4" target="_blank" rel="noreferrer">Unsplash</a> and used under the{' '}
          <a href="https://unsplash.com/license" className="underline underline-offset-4" target="_blank" rel="noreferrer">Unsplash License</a>. Some are cropped.
        </p>
        <ul className="mt-5 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {imageCredits.map((c) => (
            <li key={c.file}>
              {c.used}: <a href={c.source} target="_blank" rel="noreferrer" className="text-forest underline underline-offset-4">source</a>
            </li>
          ))}
        </ul>
        <Link to="/shop" className="btn btn-primary mt-10">Shop the collection</Link>
      </section>
    </>
  )
}
