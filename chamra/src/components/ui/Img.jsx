// Responsive image. Serves WebP (JPEG for very old browsers) at the size the screen
// actually needs. Files come from `npm run images` (scripts/optimize-images.mjs).
//
// Why WebP and not AVIF, and why no lazy loading: AVIF files are a little smaller, but
// phones (especially iPhones) take much longer to unpack them, and Safari repeats that
// work every time a page is shown again. Together with lazy loading, that made photos
// blink when going Back/Forward on phones. The photos are only a few KB each, so loading
// them straight away costs almost nothing.
//
// Props:
//   src       photo path or name, e.g. "/images/dutch-wallet.jpg" or "dutch-wallet"
//   square    true for square crops (product cards, product page, thumbnails)
//   sizes     how wide the image is shown, so the browser picks the right file
//   priority  true for the main image at the top of a page (downloads first)

const SQUARE = [320, 640, 960]
const FULL = [480, 800, 1200]

export function imageName(src) {
  return src.replace(/^.*\//, '').replace(/\.\w+$/, '')
}

export function imageSet(src, { square = false } = {}) {
  const name = imageName(src)
  const widths = square ? SQUARE : FULL
  const base = square ? `${name}-sq` : name
  return widths.map((w) => `/images/${base}-${w}.webp ${w}w`).join(', ')
}

export default function Img({ src, alt, square = false, sizes = '100vw', priority = false, className = '', width, height, ...rest }) {
  const name = imageName(src)
  const fallback = square ? `/images/${name}-sq-640.jpg` : `/images/${name}-800.jpg`
  const w = width ?? (square ? 640 : 800)
  const h = height ?? (square ? 640 : undefined)

  return (
    <picture>
      <source type="image/webp" srcSet={imageSet(src, { square })} sizes={sizes} />
      <img
        src={fallback}
        alt={alt}
        width={w}
        height={h}
        fetchPriority={priority ? 'high' : 'low'}
        className={className}
        {...rest}
      />
    </picture>
  )
}
