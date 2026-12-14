import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router'
import CartLine from './CartLine'
import FreeDeliveryMeter from './FreeDeliveryMeter'
import Icon from '../ui/Icon'
import { useCart } from '../../context/CartContext'
import { getProduct } from '../../data/products'
import { formatPrice } from '../../utils/format'
import { site } from '../../config/site'

export default function CartDrawer() {
  const { lines, totals, drawerOpen, closeDrawer, lastAdded } = useCart()
  const closeRef = useRef(null)
  const location = useLocation()

  // Close on route change and on Escape; lock page scroll while open.
  useEffect(() => closeDrawer(), [location.pathname]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!drawerOpen) return
    const onKey = (e) => e.key === 'Escape' && closeDrawer()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [drawerOpen, closeDrawer])

  if (!drawerOpen) return null

  const justAdded = lastAdded && Date.now() - lastAdded.at < 1500 ? getProduct(lastAdded.productId) : null

  return (
    <div className="fixed inset-0 z-50">
      <div className="animate-fade absolute inset-0 bg-ink/45" onClick={closeDrawer} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        className="animate-drawer absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper shadow-2xl"
      >
        <div className="stitch-b flex items-center justify-between px-5 py-4">
          <h2 id="cart-title" className="text-xl font-bold">Your cart</h2>
          <button ref={closeRef} type="button" onClick={closeDrawer} className="grid size-11 place-items-center rounded-full hover:bg-mist" aria-label="Close cart">
            <Icon name="close" className="size-6" />
          </button>
        </div>

        {justAdded && (
          <p role="status" className="flex items-center gap-2 bg-forest px-5 py-2.5 text-sm font-medium text-paper">
            <Icon name="check" className="size-4 text-thread" strokeWidth={2.5} /> Added {justAdded.name} to your cart
          </p>
        )}

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <p className="text-lg font-semibold">Your cart is empty.</p>
            <p className="font-serif text-stone">Start with the Dutch Wallet, or browse everything.</p>
            <Link to="/shop" onClick={closeDrawer} className="btn btn-primary">Browse the shop</Link>
          </div>
        ) : (
          <>
            <div className="px-5 pt-4">
              <FreeDeliveryMeter subtotal={totals.subtotal} />
            </div>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {lines.map((line) => (
                <CartLine key={line.key} line={line} onNavigate={closeDrawer} />
              ))}
            </ul>
            <div className="border-t border-line px-5 py-5">
              <div className="flex justify-between text-lg font-bold">
                <span>Subtotal</span>
                <span>{formatPrice(totals.subtotal)}</span>
              </div>
              <p className="mt-1 text-sm text-stone">Delivery is calculated at checkout. {site.onlineDiscountPct}% off when you pay by Easypaisa or NayaPay.</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {/* Close explicitly: if you're already on this page, the route doesn't change. */}
                <Link to="/cart" onClick={closeDrawer} className="btn btn-outline">View cart</Link>
                <Link to="/checkout" onClick={closeDrawer} className="btn btn-primary">Checkout</Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
