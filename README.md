# Ripped to Shreds

Proof of concept for a second-hand punk boutique web store. Not a live site.

## Layout

- `index.html`, `shop.html`, `product.html` Styled design (home, shop, product). Static HTML, CSS and JS.
- `site.css`, `design.js`, `tex-dark.png` Design styles, behavior and speckle texture.
- `wireframe/` Structure-only wireframe, 20 pages. Start at `wireframe/index.html`.
- `design-source/` Original Claude Design boards (`*.dc.html`). They need the Claude Design viewer to render.
- `404.html` Page not found.

Nav items on the styled pages that are not designed yet (drops, bands, trade, about, contact, cart, search) link to the matching wireframe page.

## Wireframe pages

`index`, `shop`, `product`, `cart`, `cart-empty`, `checkout`, `order-confirmation`, `search`, `account`, `drops`, `bands`, `spotlight`, `trade`, `guest-racks`, `popups`, `about`, `contact`, `faq`, `legal`, `404`

## Preview

Products load from `products.json`, so serve the folder locally (`python3 -m http.server`) instead of opening files directly. Or use GitHub Pages from the main branch root.


## Update
All pages now carry the styled design (site.css + pages.css). The structure-only wireframes remain in `wireframe/`.

## Data and fonts

- `products.json` Placeholder catalog (prices are test values). `store.js` is the only data layer: swap `getProducts()` and the cart functions for the Shopify Storefront API later.
- `render.js` Builds the home, shop (filters and sort), product and cart pages from that data. Cart is saved in localStorage.
- `fonts.css` Brand font tokens. Macabro Danger is licensed, so it is commented out until the web font file is added at `fonts/MacabroDanger-Regular.woff2`. Falls back to Anton.
