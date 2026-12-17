// Turns each photo in images-src/ into small, fast, responsive versions in public/images/.
// Run with: npm run images  (only needed when you add or change a photo)
//
// For every photo it makes two sets in WebP, plus a JPEG fallback:
//   name-sq-320/640/960   square crops, used for product cards, product pages and thumbnails
//   name-480/800/1200     original shape, used for the hero, category tiles and About page
// The <Img> component (src/components/ui/Img.jsx) picks the right file for each screen.
// (No AVIF: phones, especially iPhones, unpack it slowly, which made photos blink.)

import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const SRC = 'images-src'
const OUT = 'public/images'
const SQUARE = [320, 640, 960]
const FULL = [480, 800, 1200]

// Square crops pick the most interesting area automatically. Override it here when that
// cuts off the product (values: 'north', 'south', 'east', 'west', 'centre').
const CROP = { 'key-fob': 'north', 'long-zip-wallet': 'east', 'gift-set': 'centre' }

// Photos only ever shown as squares, so they don't need the original-shape set.
// (The dark brown Dutch Wallet is also the homepage photo, so it needs both sets.)
const SQUARE_ONLY = /^(dapper-bag-|dutch-wallet-(?!dark-brown$))/

fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })

const files = fs.readdirSync(SRC).filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
let before = 0
let after = 0

for (const file of files) {
  const name = path.parse(file).name
  const input = path.join(SRC, file)
  before += fs.statSync(input).size

  const position = CROP[name] || sharp.strategy.attention
  const jobs = []
  const make = (pipeline, base) => {
    jobs.push(pipeline.clone().webp({ quality: 72, effort: 6 }).toFile(`${OUT}/${base}.webp`))
  }

  for (const w of SQUARE) {
    const p = sharp(input).resize(w, w, { fit: 'cover', position, withoutEnlargement: true })
    make(p, `${name}-sq-${w}`)
  }
  for (const w of SQUARE_ONLY.test(name) ? [] : FULL) {
    make(sharp(input).resize({ width: w, withoutEnlargement: true }), `${name}-${w}`)
  }
  // JPEG fallbacks for very old browsers (one size each).
  jobs.push(sharp(input).resize(640, 640, { fit: 'cover', position }).jpeg({ quality: 72, mozjpeg: true }).toFile(`${OUT}/${name}-sq-640.jpg`))
  if (!SQUARE_ONLY.test(name)) jobs.push(sharp(input).resize({ width: 800 }).jpeg({ quality: 72, mozjpeg: true }).toFile(`${OUT}/${name}-800.jpg`))

  await Promise.all(jobs)
  console.log('done', name)
}

for (const f of fs.readdirSync(OUT)) after += fs.statSync(path.join(OUT, f)).size
const kb = (b) => `${Math.round(b / 1024)} KB`
console.log(`\n${files.length} photos. Originals ${kb(before)}; all generated sizes together ${kb(after)}.`)
