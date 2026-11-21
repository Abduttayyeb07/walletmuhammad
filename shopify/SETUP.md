# Putting Chamra live on Shopify

This folder has everything needed for the Shopify store described in the Milestone 1 blueprint:

| File | What it is |
|---|---|
| `theme/` | The store theme: Shopify's Dawn theme with Chamra's design and extra sections |
| `products.csv` | All 16 products with prices, SKUs, stock, engraving options, photos and SEO text |
| `POLICIES.md` | Shipping, refund, privacy and terms text to paste into Shopify |

Allow about an hour. One person should do steps 1 to 4; the rest can be split.

---

## 1. Create a free development store

1. Sign up at **partners.shopify.com** (free).
2. Go to **Stores > Add store > Create development store**. Choose "Create a store to test and build".
3. Store name: `chamra` (or similar). Country: Pakistan.

A development store is free with no time limit and lets you place **test orders**. It is password protected: give the instructor the store URL and the storefront password (Online Store > Preferences > Password protection). If you'd rather have no password, start a regular Shopify trial instead.

## 2. Basic settings

In the store admin:

- **Settings > General**: store name `Chamra`, currency **PKR (Rs.)**, time zone Karachi.
- **Settings > Shipping and delivery > General shipping rates**: create a zone **Pakistan** with two rates:
  - "Standard delivery (2 to 6 working days)": Rs. 250, condition: order price Rs. 0 to Rs. 4,999.99
  - "Free delivery": Rs. 0, condition: order price Rs. 5,000 and up
- **Settings > Payments**:
  - Under **Manual payment methods**, add **Cash on Delivery (COD)**.
  - On a development store, turn on the **(for testing) Bogus Gateway**. Test cards: card number `1` = approved, `2` = declined. No real card details are ever needed.
- **Settings > Checkout**: set phone number to **Required** (you need it to confirm COD orders).
- **Settings > Policies**: paste each policy from `POLICIES.md`.

## 3. Import products

**Products > Import > Add file > `products.csv`**. Tick "Publish new products to all sales channels". Photos import automatically from Unsplash.

Each engravable product has two variants, "No engraving" and "Add engraving" (+Rs. 300). Pre-order products keep selling at zero stock. The City Satchel is set to sold out.

## 4. Create the collections

**Products > Collections > Create collection**. Make each one **Automated** with the condition shown. The handle (in the URL / SEO section) must match exactly, because the theme links to these handles.

| Title | Handle | Condition |
|---|---|---|
| Wallets | `wallets` | Product type is equal to `Wallets` |
| Card holders | `card-holders` | Product type is equal to `Card holders` |
| Bags | `bags` | Product type is equal to `Bags` |
| Accessories | `accessories` | Product type is equal to `Accessories` |
| Our picks | `our-picks` | Product tag is equal to `our-picks` |

Add a collection image to each one (open any product in it, download its photo, upload it as the collection image). The homepage "Shop by what you carry" tiles use these images.

## 5. Upload the theme

Option A, no tools: use the ready-made **`chamra-theme.zip`** in this folder. Go to **Online Store > Themes > Add theme > Upload zip file**. When it finishes, click **Publish**. (If you change the theme, re-zip the *contents* of `theme/` so `layout/`, `sections/` and so on sit at the top of the zip.)

Option B, Shopify CLI:

```bash
npm install -g @shopify/cli
cd shopify/theme
shopify theme push --store your-store.myshopify.com --unpublished
```

Then publish it from Online Store > Themes.

## 6. Create the pages

**Online Store > Pages > Add page**. For each, set the **Theme template** (right-hand side) as shown:

| Page title | Template | Content |
|---|---|---|
| About | `page.about` | Leave empty; the template has the content |
| FAQ | `page.faq` | Optional one-line intro |
| Contact | `page.contact` | Leave empty |

Check the handles are `about`, `faq` and `contact`.

## 7. Menus

**Online Store > Navigation**:

- **Main menu** (`main-menu`): Shop all (`/collections/all`), Wallets, Card holders, Bags, Accessories, About, FAQ, Contact.
- **Footer menu** (`footer`): FAQ, Contact, Shipping policy, Refund policy, Privacy policy, Terms of service.
- Create a new menu **Shop** with handle `shop`: Wallets, Card holders, Bags, Accessories.

## 8. Put in your real details

Search the theme for the placeholder WhatsApp number `923001234567` / `+92 300 1234567` and `hello@chamra.pk`, and replace them. They appear in:

- `theme/templates/page.contact.json`
- `theme/sections/footer-group.json`

You can also edit them in the theme editor (Online Store > Themes > Customize). Social links are in **Customize > Theme settings > Social media**.

## 9. Test the full journey

1. Open the store, add a Dutch Wallet with engraving "Test", and a pre-order bag.
2. Check the cart drawer shows the engraving text.
3. Check out with the Bogus Gateway (card number `1`) once, and with Cash on Delivery once.
4. Confirm both orders appear in **Orders** with the engraving shown as a line item property.
5. Open the site on a phone, and in a second browser, to check links and layout.

Take screenshots of each step for your QA checklist.

---

## What was customised in Dawn

New files:

- `sections/chamra-hero.liquid`: headline and product photo in a stitched frame with a price tag
- `sections/chamra-promises.liquid`: trust points (genuine leather, COD, returns)
- `sections/chamra-engraving-band.liquid`: live engraving preview on the homepage
- `sections/chamra-steps.liquid`: "how an order reaches you" steps on the About page
- `snippets/chamra-engraving.liquid` + `assets/chamra-engraving.js`: engraving text field on product pages, sent to the cart as a line item property, and required when "Add engraving" is chosen
- `snippets/chamra-icon.liquid`: small icon set
- `assets/chamra.css`: brand colours, fonts and the dashed saddle-stitch motif
- `assets/chamra-bricolage.woff2`, `assets/chamra-newsreader.woff2`: self-hosted fonts
- `templates/page.about.json`, `templates/page.faq.json`

Edited Dawn files:

- `layout/theme.liquid`: loads the Chamra stylesheet and fonts
- `sections/main-product.liquid`: adds the "Engraving" block type
- `snippets/buy-buttons.liquid`: button says "Pre-order" for products tagged `preorder`
- `snippets/card-product.liquid`: "Pre-order" badge on product cards
- `config/settings_data.json`, `templates/index.json`, `templates/product.json`, `templates/page.contact.json`, `sections/header-group.json`, `sections/footer-group.json`: colours, layout and content
