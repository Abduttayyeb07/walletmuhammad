import { Link } from 'react-router'
import Logo from '../ui/Logo'
import BrandIcon from '../ui/BrandIcon'
import { site } from '../../config/site'
import { categories } from '../../data/products'

const help = [
  { to: '/track', label: 'Track your order' },
  { to: '/faq', label: 'FAQ' },
  { to: '/policies/shipping', label: 'Delivery' },
  { to: '/policies/returns', label: 'Returns and exchanges' },
  { to: '/contact', label: 'Contact us' },
]

const legal = [
  { to: '/policies/privacy', label: 'Privacy policy' },
  { to: '/policies/terms', label: 'Terms of sale' },
  { to: '/about#image-credits', label: 'Image credits' },
]

function Column({ title, children }) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-thread">{title}</h2>
      <ul className="mt-3 space-y-2 text-[0.9375rem] text-paper/80">{children}</ul>
    </div>
  )
}

export default function Footer() {
  return (
    <footer className="mt-20 bg-forest text-paper">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="max-w-xs">
          <Logo light />
          <p className="mt-4 font-serif text-[1.0625rem] leading-relaxed text-paper/80">
            Wallets, card holders and bags in 100% real leather, made by hand and delivered across Pakistan.
          </p>
          <ul className="mt-5 space-y-3 text-sm font-medium">
            <li><a className="inline-flex items-center gap-2.5 underline-offset-4 hover:underline" href={site.social.instagram} target="_blank" rel="noreferrer"><BrandIcon name="instagram" /> {site.social.instagramHandle}<span className="sr-only"> on Instagram</span></a></li>
            <li><a className="inline-flex items-center gap-2.5 underline-offset-4 hover:underline" href={site.social.facebook} target="_blank" rel="noreferrer"><BrandIcon name="facebook" /> {site.social.facebookHandle}<span className="sr-only"> on Facebook</span></a></li>
          </ul>
        </div>

        <Column title="Shop">
          {categories.map((c) => (
            <li key={c.slug}><Link className="hover:text-paper" to={`/shop?category=${c.slug}`}>{c.name}</Link></li>
          ))}
        </Column>

        <Column title="Help">
          {help.map((l) => (
            <li key={l.to}><Link className="hover:text-paper" to={l.to}>{l.label}</Link></li>
          ))}
        </Column>

        <Column title="Talk to us">
          <li><a className="hover:text-paper" href={site.contact.whatsappLink} target="_blank" rel="noreferrer">WhatsApp {site.contact.whatsapp}</a></li>
          <li className="break-words"><a className="hover:text-paper" href={`mailto:${site.contact.email}`}>{site.contact.email}</a></li>
          <li>{site.contact.hours}</li>
        </Column>
      </div>

      <div className="border-t border-paper/15">
        <div className="container-page flex flex-col gap-3 py-5 pb-24 text-sm sm:pb-24 lg:pb-5 lg:pr-24 text-paper/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {site.legalName.replace(/\.$/, '')}. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {legal.map((l) => (
              <li key={l.to}><Link className="hover:text-paper" to={l.to}>{l.label}</Link></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
