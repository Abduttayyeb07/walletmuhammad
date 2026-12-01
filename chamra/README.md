# Chamra: online leather goods store (AF4711 Milestone 2)

React storefront for the leather wallets business from the Milestone 1 blueprint. It has 16 products, a working cart, engraving, a simulated checkout (cash on delivery or test payment), order confirmation and order tracking.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Put it live (needed for Milestone 2)

**Vercel (easiest):** push this folder to GitHub, then import the repo at vercel.com. Vite is detected automatically. `vercel.json` already makes page refreshes work on routes like `/product/dutch-wallet`.

**Netlify:** drag the `dist/` folder onto app.netlify.com/drop, or connect the repo with build command `npm run build` and publish directory `dist`. `public/_redirects` handles routing.

## Before you submit

Edit `src/config/site.js`:
- WhatsApp number and link, support email
- Instagram, Facebook and TikTok links (the course requires real social handles)

Everything else (delivery fee, free-delivery threshold, engraving price, return days) is also set in that file.

## Folder structure

```
src/
  config/site.js          business settings: contact, delivery, engraving
  data/
    products.js           catalogue: SKU, price, status, description, image
    faqs.js               FAQ content
    policies.js           delivery, returns, privacy, terms
    credits.js            image sources
  context/CartContext.jsx cart state (useReducer), saved in localStorage
  utils/
    pricing.js            line totals, delivery fee, delivery estimate
    orders.js             simulated order storage and lookup
    format.js             PKR and date formatting
  components/
    layout/               Layout, Header, Footer, DemoBanner
    product/              ProductCard, ProductGrid, Price, StockBadge, QuantityPicker
    cart/                 CartDrawer, CartLine, OrderSummary, FreeDeliveryMeter, OrderTimeline, OrderDetails
    home/                 Hero, CategoryStrip, Promises, EngravingBand
    ui/                   Seo, Logo, Icon, Accordion, Field, PageHeader
  pages/                  Home, Shop, ProductPage, Cart, Checkout, OrderConfirmation,
                          TrackOrder, About, Faq, Contact, Policy, NotFound
```

## Adding or changing a product

Add an entry to `src/data/products.js`, put the original photo in `images-src/` (for example `images-src/new-wallet.jpg`, with `image: '/images/new-wallet.jpg'` in the product), then run `npm run images`. `status` is `in-stock`, `pre-order` or `sold-out`. Set `engravable: true` to show the engraving option.

## How the rubric is covered

| Requirement | Where |
|---|---|
| 10+ listings with images, price, availability, FAQs | `/shop`, `/product/:id` (16 products) |
| Working conversion path | Add to cart, then cart drawer, `/checkout`, `/order/:id`, `/track` |
| Simulated payment, no real card data | Checkout offers COD or test payment and asks for no card fields |
| Contact, delivery, returns, cancellation terms | `/contact`, `/policies/*`, footer |
| SEO | Per-page `<title>` and meta description, headings, alt text on every image |
| Honest claims, responsible assets | Demo banner, About page "What we're honest about", image credits |
| Accessibility | Skip link, labelled fields, keyboard-friendly drawer (Esc closes it), visible focus, reduced-motion support |
| Mobile | Responsive layout down to 360px |

## Speed

- **Prebuilt pages:** `npm run build` also renders the home, shop, product, About, FAQ, contact, tracking and policy pages to finished HTML (`src/entry-server.jsx` + `scripts/prerender.mjs`), with the stylesheet inline. Visitors see the page before any JavaScript loads; React then attaches to it. Cart, checkout and order pages depend on the visitor's cart, so they use `dist/app.html` and render in the browser.
- **Images:** `npm run images` turns each photo in `images-src/` into WebP at three sizes, plus square crops for product cards. The `<Img>` component (`src/components/ui/Img.jsx`) lets each browser download only the size it needs. Photos load straight away rather than lazily, and AVIF isn't used: phones (especially iPhones) unpack AVIF slowly, and together with lazy loading that made photos blink on Back/Forward. If a square crop cuts off a product, set it in `CROP` in `scripts/optimize-images.mjs`.
- **Fonts:** self-hosted in `public/fonts/` and trimmed to the characters and weights the site uses (`python scripts/subset-fonts.py`, originals in `fonts-src/`).
- **Code:** each page except the homepage is its own file, loaded on demand; the shop and product pages are fetched in the background once the homepage is idle.
- **Caching:** `vercel.json` lets browsers keep code and fonts for a year and photos for 30 days.

Lighthouse, mobile (simulated slow 4G):

| Page | Score | First paint | Main image | Page weight |
|---|---|---|---|---|
| Home, original | 73 | 2.9 s | 5.8 s | 1,568 KB |
| Home, now | 97 | 0.7 s | 2.5 s | 310 KB |
| Shop | 97 | 0.7 s | 2.7 s | 295 KB |
| Product | 97 | 0.7 s | 2.5 s | 225 KB |
| About | 100 | 0.7 s | 1.1 s | 223 KB |

## Tech

React 19, React Router 7, Vite, Tailwind CSS 4. No backend: cart and demo orders are stored in the browser's localStorage.
