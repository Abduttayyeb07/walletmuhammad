// Responsive, modern-format image. Serves AVIF, then WebP, then JPEG, at the size the
// screen actually needs. Files come from `npm run images` (scripts/optimize-images.mjs).
//
// Props:
//   src       photo path or name, e.g. "/images/dutch-wallet.jpg" or "dutch-wallet"
//   square    true for square crops (product cards, product page, thumbnails)
//   sizes     how wide the image is shown, so the browser picks the right file
//   priority  true for the main image at the top of a page (loads first, not lazily)

const SQUARE = [320, 640, 960]
const FULL = [480, 800, 1200]

export function imageName(src) {
  return src.replace(/^.*\//, '').replace(/\.\w+$/, '')
}

export function imageSet(src, { square = false, format = 'webp' } = {}) {
  const name = imageName(src)
  const widths = square ? SQUARE : FULL
  const base = square ? `${name}-sq` : name
  return widths.map((w) => `/images/${base}-${w}.${format} ${w}w`).join(', ')
}

export default function Img({ src, alt, square = false, sizes = '100vw', priority = false, className = '', width, height, ...rest }) {
  const name = imageName(src)
  const fallback = square ? `/images/${name}-sq-640.jpg` : `/images/${name}-800.jpg`
  const w = width ?? (square ? 640 : 800)
  const h = height ?? (square ? 640 : undefined)

  return (
    <picture>
      <source type="image/avif" srcSet={imageSet(src, { square, format: 'avif' })} sizes={sizes} />
      <source type="image/webp" srcSet={imageSet(src, { square, format: 'webp' })} sizes={sizes} />
      <img
        src={fallback}
        alt={alt}
        width={w}
        height={h}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding={priority ? 'auto' : 'async'}
        className={className}
        {...rest}
      />
    </picture>
  )
}
