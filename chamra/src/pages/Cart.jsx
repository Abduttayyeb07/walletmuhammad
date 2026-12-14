import { Link } from 'react-router'
import Seo from '../components/ui/Seo'
import PageHeader from '../components/ui/PageHeader'
import CartLine from '../components/cart/CartLine'
import OrderSummary from '../components/cart/OrderSummary'
import FreeDeliveryMeter from '../components/cart/FreeDeliveryMeter'
import { useCart } from '../context/CartContext'
import { site } from '../config/site'

export default function Cart() {
  const { lines, totals, ready } = useCart()

  return (
    <>
      <Seo title="Your cart" />
      <PageHeader title="Your cart" />

      <div className="container-page">
        {!ready ? (
          <div className="min-h-[50vh]" aria-busy="true" />
        ) : lines.length === 0 ? (
          <div className="rounded-2xl bg-mist p-10 text-center">
            <p className="text-lg font-semibold">Your cart is empty.</p>
            <p className="mt-1 font-serif text-stone">Add a wallet, card holder or bag to get started.</p>
            <Link to="/shop" className="btn btn-primary mt-5">Browse the shop</Link>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
            <div>
              <FreeDeliveryMeter subtotal={totals.subtotal} />
              <ul className="mt-2 divide-y divide-line border-b border-line">
                {lines.map((line) => (
                  <CartLine key={line.key} line={line} />
                ))}
              </ul>
              <Link to="/shop" className="mt-6 inline-block font-semibold text-forest underline underline-offset-4">Continue shopping</Link>
            </div>
            <div className="lg:sticky lg:top-24 lg:self-start">
              <OrderSummary totals={totals}>
                <Link to="/checkout" className="btn btn-primary mt-5 w-full">Go to checkout</Link>
                <p className="mt-3 text-center text-sm text-stone">Cash on delivery, or {site.onlineDiscountPct}% off with Easypaisa or NayaPay.</p>
              </OrderSummary>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
