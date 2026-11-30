// Used only at build time (scripts/prerender.mjs) to turn each page into finished HTML,
// so visitors see content before any JavaScript has loaded.
import { StrictMode } from 'react'
import { prerenderToNodeStream } from 'react-dom/static'
import { StaticRouter } from 'react-router'
import { CartProvider } from './context/CartContext'
import App from './App'
import { products } from './data/products'
import { policies } from './data/policies'

// Every page that looks the same for every visitor. Cart, checkout and order pages
// depend on the visitor's own cart, so they stay browser-rendered.
export const routes = [
  '/',
  '/shop',
  '/about',
  '/faq',
  '/contact',
  '/track',
  ...Object.keys(policies).map((slug) => `/policies/${slug}`),
  ...products.map((p) => `/product/${p.id}`),
]

export async function render(url) {
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <StaticRouter location={url}>
        <CartProvider>
          <App />
        </CartProvider>
      </StaticRouter>
    </StrictMode>,
  )
  let html = ''
  for await (const chunk of prelude) html += chunk
  return html
}
