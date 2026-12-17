import { useLocation } from 'react-router'
import BrandIcon from '../ui/BrandIcon'
import { site } from '../../config/site'
import { getProduct } from '../../data/products'

// Floating button that opens a WhatsApp chat. On a product page the message already
// names the product, so the team knows what the customer is asking about.
export default function WhatsAppButton() {
  const { pathname } = useLocation()
  if (pathname.startsWith('/admin')) return null

  const product = getProduct(pathname.match(/^\/product\/([^/]+)/)?.[1])
  const text = product
    ? `Hi ${site.name}, I have a question about the ${product.name} (${product.sku}).`
    : `Hi ${site.name}, I have a question.`

  return (
    <a
      href={`${site.contact.whatsappLink}?text=${encodeURIComponent(text)}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg hover:bg-[#1EBE5A] sm:right-6 sm:bottom-6"
    >
      <BrandIcon name="whatsapp" className="size-8" />
    </a>
  )
}
