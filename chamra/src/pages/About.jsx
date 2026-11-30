import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import Seo from '../components/ui/Seo'
import { imageCredits } from '../data/credits'
import { site } from '../config/site'
import Img from '../components/ui/Img'

const steps = [
  { title: 'We source the leather', text: 'We are getting quotes from leather workshops and tanneries in Pakistan. Each hide is checked for thickness, grain and colour before cutting.' },
  { title: 'A partner workshop makes each piece', text: 'Cut, stitched with waxed thread and edge-finished by hand. Each batch is checked before it reaches us.' },
  { title: 'We pack and ship from Karachi', text: 'Orders are confirmed on WhatsApp, packed the same or next working day and handed to a tracked courier.' },
  { title: 'You check it at your door', text: `Pay cash on delivery. If it isn’t right, return it within ${site.returnsDays} days and we arrange the pickup.` },
]

export default function About() {
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView()
  }, [hash])

  return (
    <>
      <Seo title="About us" description="Why we started Chamra, how our leather goods are made and how orders are fulfilled." />

      <section className="container-page grid items-center gap-10 pt-10 sm:pt-14 lg:grid-cols-2 lg:gap-16">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-forest sm:text-5xl">Leather you can trust, at a price that makes sense.</h1>
          <div className="prose-serif mt-6 max-w-xl text-ink/85">
            <p>
              We are four students at SZABIST who kept running into the same problem. Imported wallets cost too much,
              cheap ones fall apart in a few months, and buying from Instagram sellers means guessing whether the leather is real.
            </p>
            <p>
              {site.name} (Urdu for leather) sells genuine leather wallets, card holders and bags straight to you. We aim to price about
              30% below comparable local brands by selling only through our own store and WhatsApp, and by keeping
              packaging simple.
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

      <section aria-labelledby="honest-title" className="container-page mt-20 grid gap-8 rounded-[1.5rem] bg-mist p-8 sm:p-10 lg:grid-cols-[1fr_1.5fr]">
        <h2 id="honest-title" className="text-3xl font-bold tracking-tight">What we’re honest about</h2>
        <ul className="space-y-3 font-serif text-[1.0625rem] leading-relaxed">
          <li>This store is a student project for AF4711 (E-Commerce and MIS). Checkout is simulated and no payment is taken.</li>
          <li>Prices are approximate until our manufacturer confirms rates. Stock levels shown are planning assumptions.</li>
          <li>We don’t show customer reviews yet, because we don’t have real customers yet. We won’t invent them.</li>
          <li>Product photos are stand-in images from Unsplash until we photograph our own samples. They are credited below.</li>
        </ul>
      </section>

      <section id="image-credits" aria-labelledby="credits-title" className="container-page mt-20 scroll-mt-24">
        <h2 id="credits-title" className="text-2xl font-bold">Image credits</h2>
        <p className="mt-2 max-w-2xl text-stone">
          All photos are from <a href="https://unsplash.com" className="underline underline-offset-4" target="_blank" rel="noreferrer">Unsplash</a> and used under the{' '}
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
