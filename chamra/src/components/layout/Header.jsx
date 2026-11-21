import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import Logo from '../ui/Logo'
import Icon from '../ui/Icon'
import { useCart } from '../../context/CartContext'

const nav = [
  { to: '/shop', label: 'Shop all' },
  { to: '/shop?category=wallets', label: 'Wallets' },
  { to: '/shop?category=card-holders', label: 'Card holders' },
  { to: '/shop?category=bags', label: 'Bags' },
  { to: '/about', label: 'About' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
]

export default function Header() {
  const { totals, openDrawer } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => setMenuOpen(false), [location])

  const isActive = (to) => {
    const [path, query] = to.split('?')
    if (location.pathname !== path) return false
    return query ? location.search === `?${query}` : location.search === ''
  }

  return (
    <header className="stitch-b sticky top-0 z-30 bg-paper/95 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4 sm:h-[4.5rem]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="-ml-2 grid size-11 place-items-center rounded-full lg:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} className="size-6" />
          </button>
          <Logo />
        </div>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={`rounded-full px-3.5 py-2 text-[0.9375rem] font-medium transition-colors hover:bg-mist ${isActive(item.to) ? 'bg-mist text-forest' : 'text-ink'}`}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <NavLink to="/track" className="hidden rounded-full px-3.5 py-2 text-[0.9375rem] font-medium hover:bg-mist sm:block">
            Track order
          </NavLink>
          <button
            type="button"
            onClick={openDrawer}
            className="relative grid size-11 place-items-center rounded-full hover:bg-mist"
            aria-label={`Open cart, ${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'}`}
          >
            <Icon name="bag" className="size-6" />
            {totals.itemCount > 0 && (
              <span className="absolute top-1 right-0.5 grid min-w-5 place-items-center rounded-full bg-hide px-1 text-xs font-bold text-white">
                {totals.itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-nav" aria-label="Mobile" className="animate-fade border-t border-line bg-paper lg:hidden">
          <ul className="container-page flex flex-col py-3">
            {[...nav, { to: '/track', label: 'Track order' }].map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} className="flex items-center justify-between py-3 text-lg font-medium">
                  {item.label}
                  <Icon name="chevron" className="size-4 text-stone" />
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
