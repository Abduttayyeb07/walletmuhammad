import { useState } from 'react'
import StockBadge from './StockBadge'
import Img from '../ui/Img'

export default function ProductGallery({ product }) {
  const photos = [{ image: product.image, alt: product.alt }, ...(product.gallery || [])]
  const [current, setCurrent] = useState(0)
  const photo = photos[current]

  return (
    <>
      <div className="relative overflow-hidden rounded-[1.5rem] bg-mist">
        <Img src={photo.image} alt={photo.alt} square priority sizes="(min-width: 1024px) 620px, 100vw" className={`aspect-square w-full object-cover ${product.status === 'sold-out' ? 'opacity-70' : ''}`} />
        <StockBadge status={product.status} className="absolute top-4 left-4" />
      </div>
      {photos.length > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-3">
          {photos.map((p, i) => (
            <li key={p.image}>
              <button
                type="button"
                onClick={() => setCurrent(i)}
                aria-label={`Show photo ${i + 1} of ${photos.length}`}
                aria-current={i === current}
                className={`block w-full overflow-hidden rounded-xl border-2 ${i === current ? 'border-forest' : 'border-transparent hover:border-line'}`}
              >
                <Img src={p.image} alt="" square sizes="(min-width: 1024px) 145px, 25vw" className="aspect-square w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
