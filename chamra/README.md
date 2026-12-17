# Hide-N-Stitch: online leather goods store

React storefront with 25 products, a cart, engraving, checkout (cash on delivery, Easypaisa or NayaPay), payment screenshots, order tracking, and a private admin page. Orders are stored in Supabase.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Put it live (needed for Milestone 2)

**Vercel (easiest):** push this folder to GitHub, then import the repo at vercel.com. Vite is detected automatically. `vercel.json` already makes page refreshes work on routes like `/product/dutch-wallet`.

**Netlify:** drag the `dist/` folder onto app.netlify.com/drop, or connect the repo with build command `npm run build` and publish directory `dist`. `public/_redirects` handles routing.

## Orders and payments

1. The customer places an order. The database works out the price itself and refuses an order whose total doesn't match.
2. For Easypaisa or NayaPay, the order page shows the account number and exact amount, and the customer uploads a screenshot.
3. The team signs in at `/admin`, checks in the Easypaisa/NayaPay app that the money arrived, and confirms or rejects the payment. The customer sees the result on their order page or Track order.

**Admin login:** in the Supabase dashboard, open the `chamra-store` project, go to Authentication > Users > Add user, and create a user with an email listed in `private.admin_emails` (currently `hideandstitch259@gmail.com`). To allow another email, run `insert into private.admin_emails values ('name@example.com');` (lowercase) in the SQL editor, then add that user.

**Confirmation emails:** when an order is confirmed in `/admin`, the `send-order-email` Supabase function passes the email to a small Google script in the store's own account, which sends it from the store's Gmail (up to 100 a day, free). To set it up:

1. Signed in as the store's Gmail, open https://script.google.com, create a project and replace its code with `scripts/gmail-script.gs`. Save.
2. Choose `testEmail` next to Run, press Run and allow the permissions. A test email should arrive.
3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Copy the web app URL (it ends in `/exec`).
4. Save the URL in Supabase Vault with the SQL shown in `supabase/migrations/0005_email_script_url.sql`.

Keep the URL private and out of this repo: anyone who has it can send email as the store. The email's text and design are in `supabase/functions/send-order-email/email.js`.

**After changing a price, stock status, delivery fee, online discount or product:** deploy the site, then open `/admin` and press **Update prices**. Until then the database refuses orders at the new price.

Contact details, account numbers and fees are in `src/config/site.js`. The database setup is in `supabase/migrations/`.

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
    api.js                places orders, tracks them, uploads payment screenshots
    orders.js             remembers order numbers in this browser
    format.js             PKR and date formatting
  components/
    layout/               Layout, Header, Footer, AnnouncementBar
    product/              ProductCard, ProductGrid, Price, StockBadge, QuantityPicker
    cart/                 CartDrawer, CartLine, OrderSummary, FreeDeliveryMeter, OrderTimeline, OrderDetails, PaymentPanel
    home/                 Hero, CategoryStrip, Promises, EngravingBand
    ui/                   Seo, Logo, Icon, Accordion, Field, PageHeader
  pages/                  Home, Shop, ProductPage, Cart, Checkout, OrderConfirmation,
                          TrackOrder, About, Faq, Contact, Policy, Admin, NotFound
```

## Adding or changing a product

Add an entry to `src/data/products.js`, put the original photo in `images-src/` (for example `images-src/new-wallet.jpg`, with `image: '/images/new-wallet.jpg'` in the product), then run `npm run images`. `status` is `in-stock`, `pre-order` or `sold-out`. Set `engravable: true` to show the engraving option.

## How the rubric is covered

| Requirement | Where |
|---|---|
| 10+ listings with images, price, availability, FAQs | `/shop`, `/product/:id` (16 products) |
| Working conversion path | Add to cart, then cart drawer, `/checkout`, `/order/:id`, `/track` |
| Payment, no card data | COD, or Easypaisa/NayaPay transfer with a screenshot checked by the team; no card fields |
| Contact, delivery, returns, cancellation terms | `/contact`, `/policies/*`, footer |
| SEO | Per-page `<title>` and meta description, headings, alt text on every image |
| Honest claims, responsible assets | Terms of sale, image credits on the About page |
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

React 19, React Router 7, Vite, Tailwind CSS 4. Orders, payment screenshots and admin sign-in use Supabase; the cart is stored in the browser.
