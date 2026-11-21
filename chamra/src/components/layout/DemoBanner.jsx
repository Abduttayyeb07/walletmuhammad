import { site } from '../../config/site'
import { formatPrice } from '../../utils/format'

// Honest-claims notice required for the class build: checkout is simulated.
export default function DemoBanner() {
  return (
    <div className="bg-forest-deep text-center text-[0.8125rem] leading-snug text-paper/90">
      <p className="container-page py-2">
        Free delivery on orders over {formatPrice(site.delivery.freeOver)}.{' '}
        <span className="text-thread">Student project store: checkout is a simulation and no payment is taken.</span>
      </p>
    </div>
  )
}
