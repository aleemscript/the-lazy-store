# The Lazy Store — Starter Project

This is a **local demo starter**, not a finished or production-ready online shop.

## What is included
- Responsive storefront for mobile and desktop.
- Demo catalog with 12 sample listings and local SVG placeholder images.
- Basic product category filters and search.
- Admin login page at `/admin.html`.
- Add product with image upload, stock, sizes, color and price.
- JSON-file storage for demo products and orders.
- Basic order-record API endpoint.

## Requirements
- Node.js 20 LTS or newer
- VS Code (optional but recommended)

## Run on your laptop
1. Extract the ZIP.
2. Open the extracted `the-lazy-store-starter` folder in VS Code.
3. Open Terminal in VS Code.
4. Run `npm install`
5. Set your own admin password before starting:
   - Windows PowerShell: `$env:ADMIN_USER="yourname"`
   - Windows PowerShell: `$env:ADMIN_PASSWORD="a-long-unique-password"`
6. Run `npm start`
7. Open `http://localhost:3000` for the shop.
8. Open `http://localhost:3000/admin.html` for Admin.

Default local demo username: `admin`
Default local demo password: `ChangeThisPassword123!`
**Change this immediately. Never deploy with the default credentials.**

## Important limitations
- No real Razorpay payment processing is connected.
- No Shiprocket or courier booking/tracking is connected.
- The cart is a visual demo; checkout is not implemented.
- No production customer account system, password reset, role management, email/SMS, GST invoice, tax calculation, inventory locking, backups, or hardened security.
- JSON files are only for local demo/testing. Before launch, move to a managed database and secure hosting.
- Sample SVGs are generic placeholders, not real product photographs. Replace them with your own product photos or properly licensed images.
- No real orders or payments should be accepted from this demo.

## Planned delivery rule
The agreed policy is: orders **above ₹1,999** get free delivery; orders of **₹1,999 or less** have a ₹60 delivery charge. This is documented as the agreed rule but is not wired into checkout in this starter.

## Planned exchange policy
- Size exchange request within 7 days, subject to eligibility and stock.
- Customer pays courier cost for size-change requests.
- Store pays shipping for verified wrong/damaged item cases.
- Applicable consumer-law rights must be respected; do not promise "no refunds in all cases".

## Before public launch
1. Replace demo photos and products with real inventory.
2. Add secure admin authentication, HTTPS, rate limits, CSRF protections, validation and backups.
3. Move data to a production database.
4. Complete and test cart/checkout and Razorpay webhooks.
5. Integrate courier account, shipping rates, pickup address, tracking and RTO handling.
6. Publish accurate shipping, privacy, terms, contact and exchange/refund policies.
7. Test successful/failed payments, COD, stock changes, mobile layouts, returns and backups.
8. Only then connect domain and submit sitemap in Google Search Console.

## Project structure
- `server.js` — Express API and local server
- `public/index.html` — storefront
- `public/style.css` — responsive styling
- `public/app.js` — storefront interactions
- `public/admin.html` — demo admin panel
- `data/products.json` — sample products
- `data/orders.json` — demo order storage
- `public/assets/` — sample placeholder product visuals
