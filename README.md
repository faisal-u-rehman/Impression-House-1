# IMPRESSION HOUSE — Luxury Perfume Storefront

A complete, static, zero-backend luxury e-commerce storefront built with HTML5, CSS3, Bootstrap 5, and Vanilla JavaScript.

## Folder Structure
- `index.html` — Homepage with hero slider, best sellers carousel, featured grid, live filter/sort catalog, signature creations, and customer reviews
- `products/index.html` — Dynamic product detail page supporting clean `/products/<slug>` URLs
- `cart.html` — Full cart management & WhatsApp checkout flow
- `about.html`, `contact.html`, `shipping-policy.html`, `refund-policy.html`, `privacy-policy.html`, `terms.html`
- `assets/css/style.css` — Custom obsidian & gold luxury theme
- `assets/js/` — Product catalog (`products.js`), cart (`cart.js`), search (`search.js`), checkout (`checkout.js`), product detail (`product-detail.js`), and main controller (`main.js`)
- `assets/images/` — Local SVG hero banners and perfume bottle artwork
- `netlify.toml` & `vercel.json` — Clean URL rewrite rules for `/products/:slug`

## Quick Local Run
Serve with any static HTTP server (e.g., `npx serve .` or VS Code Live Server) or deploy directly to Netlify / Vercel.
