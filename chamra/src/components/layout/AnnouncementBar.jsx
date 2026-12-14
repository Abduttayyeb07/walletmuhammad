import { site } from '../../config/site'
import { formatPrice } from '../../utils/format'

export default function AnnouncementBar() {
  return (
    <div className="bg-forest-deep text-center text-[0.8125rem] leading-snug text-paper/90">
      <p className="container-page py-2">
        <span className="text-thread">100% real leather, made by hand.</span>{' '}
        Free delivery on orders over {formatPrice(site.delivery.freeOver)}.
      </p>
    </div>
  )
}
