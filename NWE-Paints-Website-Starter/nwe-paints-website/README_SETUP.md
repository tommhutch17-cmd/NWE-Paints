# NWE Paints website — setup guide

This folder contains a complete static website that can be uploaded to GitHub and deployed on Netlify. Shopify provides the real product catalogue and checkout. Supabase receives contact, colour-match and trade-account enquiries.

## What already works

- Responsive home, shop, services, about and contact pages
- Search, category filters and product sorting
- Demo products until Shopify is connected
- Shopify Storefront API product loading
- Contact, colour match and trade enquiry forms
- Google map, telephone links and opening hours
- No build command or npm installation required

## Before publishing

Confirm all business details with the owner, especially:
- Logo and approved brand colours
- Email address
- Exact opening hours
- Delivery areas and qualifying order value
- Returns, privacy, cookies and terms
- Product prices, stock, VAT and shipping restrictions
- Permission to reuse existing catalogue descriptions and images

## 1. Open the website locally

Double-click `index.html`.

The site uses demo products until Shopify is connected. Forms remain in demo mode until Supabase is connected.

## 2. Create the GitHub repository

1. Sign in to GitHub.
2. Click **New repository**.
3. Name it `nwe-paints-website`.
4. Choose **Private** while developing.
5. Click **Create repository**.
6. Use **uploading an existing file**.
7. Drag every file and the `assets` folder into GitHub.
8. Click **Commit changes**.

Do not upload a Shopify Admin API secret or a Supabase service-role key. This site only uses public browser-safe tokens.

## 3. Create and configure Shopify

1. Create a Shopify development or paid store.
2. In Shopify Admin, open **Settings > Apps and sales channels**.
3. Open **Develop apps** or install Shopify's Headless channel, depending on the available admin interface.
4. Create a Storefront API access token with public product-reading permission.
5. Copy the store domain, for example `nwe-paints.myshopify.com`.
6. Open `config.js` and enter:
   - `domain`
   - `storefrontToken`
7. Keep the API version already provided unless Shopify requires a newer supported version.
8. Add products manually or use `shopify-products-template.csv` as the starting import format.
9. Publish each product to the relevant online/headless sales channel.

Product categories on this site are inferred from Shopify product type, tags and title. Use these tags where relevant:
`interior`, `exterior`, `wood`, `metal`, `floor`, `marine`, `industrial`, `specialist`, `tools`.

The View button sends customers to the Shopify product page and Shopify checkout. This keeps payment data inside Shopify.

## 4. Move the old catalogue into Shopify

Best order of preference:
1. Export a CSV from the current shop system.
2. Obtain current supplier spreadsheets and approved product images.
3. Manually clean and import only active products.
4. Use the old public catalogue only as a reference, with the owner's permission.

For every product check:
- Product title and SKU
- Current price and VAT
- Size and colour variants
- Stock level
- Shipping eligibility
- Hazard or courier restrictions
- Product image rights
- Technical and safety data sheets

Do not bulk-import the old catalogue without owner approval and a price/availability check.

## 5. Create Supabase

1. Sign in to Supabase and click **New project**.
2. Wait for the project dashboard to open.
3. Open **SQL Editor > New query**.
4. Paste all of `supabase-schema.sql`.
5. Click **Run**.
6. Open **Project Settings > API**.
7. Copy:
   - Project URL
   - anon/public key
8. Open `config.js`.
9. Paste them into `supabase.url` and `supabase.anonKey`.

Never use the Supabase service-role key in this website.

Test each form, then check:
- Table Editor > `contact_enquiries`
- Table Editor > `colour_match_requests`
- Table Editor > `trade_applications`

## 6. Deploy through Netlify

1. Sign in to Netlify.
2. Click **Add new site > Import an existing project**.
3. Choose GitHub.
4. Select `nwe-paints-website`.
5. Leave **Build command** blank.
6. Set **Publish directory** to `/` or leave the root default.
7. Click **Deploy**.

Every future GitHub commit will trigger a new deployment automatically. GitHub and Supabase do not need to remain open for the website to run.

## 7. Connect the final domain

When the owner approves the site:
1. Add `nwepaints.co.uk` in Netlify's Domain management.
2. Follow Netlify's DNS instructions.
3. Do not change the live domain until the new catalogue, checkout, email notifications and policies have been fully tested.
4. Keep a backup of the old website and DNS records.

## 8. Important launch checks

- Test mobile, tablet and desktop
- Make a real low-value Shopify test order
- Test delivery and collection settings
- Check VAT and receipts
- Check every form
- Add Privacy Policy, Cookie Policy, Terms and Returns pages
- Add a cookie consent tool if analytics/marketing cookies are used
- Confirm colours are approximate on screens
- Confirm hazardous and restricted products are handled correctly
- Replace demo reviews with approved wording or an authorised review widget
- Add the business email address
- Replace the concept logo with the official logo

## File guide

- `index.html` — homepage
- `shop.html` — product catalogue
- `services.html` — colour matching, trade and delivery
- `about.html` — business story
- `contact.html` — contact form and map
- `styles.css` — all design and mobile styling
- `app.js` — Shopify, filters and Supabase forms
- `config.js` — paste public connection details here
- `supabase-schema.sql` — creates form tables and safe insert policies
- `shopify-products-template.csv` — starter Shopify import format
