# CLAUDE.md

E-commerce site for **Mynds (มายด์)**, a Thai "Hot Weather Apparel" clothing brand. Built from the Google Sheet "Website Brief - Mynds". The owners are Thai and non-technical: reply to them in Thai, plainly. See `HANDOVER.md` for history, decisions and the open-items list, and `README.md` for setup.

## Commands

- `npm run dev` — dev server (http://localhost:3000, admin at `/admin`, needs `ADMIN_PASSWORD` in `.env`)
- `npm run lint` — `tsc --noEmit` (there is no ESLint)
- `npm test` — Node test runner on `tests/*.test.ts` (pricing, catalog import, order creation)
- `npm run build && npm start` — production
- `npm run import:products -- file.csv` — import/update products from a CSV export of sheet 03_Product_Master

Run `npm run lint && npm test && npx next build` before pushing.

## Stack and constraints

- Next.js 16 App Router, React 19, Tailwind CSS 4 (`@theme` tokens and `@utility` classes in `app/globals.css`), TypeScript.
- Database: **`node:sqlite`** (built into Node ≥ 22.13), with no ORM. The schema and migrations are in `lib/db.ts` (`CREATE TABLE IF NOT EXISTS`, applied on open). On first boot the catalog is seeded from `data/product-master.csv`.
- Deployed on **Railway** with a Volume (`DATABASE_PATH=/data/mynds.db`). It must not move to serverless (Vercel), because the DB file would be lost, and it runs as a single instance.
- Files under `lib/` import each other with explicit `.ts` extensions (`allowImportingTsExtensions`). This lets `node` run `scripts/` and `tests/` directly with type stripping. Keep that, and avoid TS-only runtime syntax (enums, parameter properties) in `lib/`, because Node's strip-only mode rejects it.
- `next/font` is not used. The IBM Plex Sans Thai font comes from a Google Fonts `<link>` in `app/layout.tsx`.

## Layout

- `app/`: storefront pages, `app/api/*` route handlers, `app/admin/*`. Admin pages sit under `(panel)` and are guarded by the `isAdmin()` cookie check; mutations go through server actions in `app/admin/actions.ts`.
- `lib/catalog.ts`: converts the sheet CSV into products and variants. It normalises sizes and colours and infers category, gender and collection from the product name when the sheet is blank.
- `lib/products.ts`: listing, filters, facets, search and related products. Filtering runs in memory, which is fine for ~60 products.
- `lib/pricing.ts`: pure totals, shipping and coupon logic, shared by the cart preview (`/api/cart`) and order creation.
- `lib/orders.ts`: validation, `createOrder` (one transaction that decrements stock with a guard and recomputes prices server-side) and status changes (cancelled/refunded restocks automatically). `lib/order-export.ts` builds the admin CSV export (`/admin/orders/export`): it has one row per line item, order-level money only on the first row, a UTF-8 BOM for Excel, and formula-injection escaping.
- `lib/articles.ts`: blog articles stored in the DB (admin CRUD at `/admin/articles`, public `/blog`). Bodies are plain text (`## ` headings, `- ` lists) rendered by `components/RichText.tsx`, never as raw HTML. The brand story (`/about`) is the `brand_story` setting, rendered the same way. Three starter articles are seeded once, guarded by the `articles_seeded` setting.
- `lib/jst.ts` + `lib/stock-sync.ts`: stock sync from JST (Jushuitan open API v2: form POST, `sign = md5(secret + sorted key+value)`). It is not yet verified against JST's real docs, so the base URL, path and warehouse are env-configurable. Available = `qty - order_lock`; quantities in web orders still `pending_payment/paid/processing` are subtracted because JST doesn't know about them. SKUs missing from JST are left untouched. It runs every `JST_SYNC_MINUTES` via `instrumentation.ts`, and on demand from `/admin/stock-sync` (which also has a raw-response connection test). Every run is logged in `stock_sync_log`. Because the JST API licence is expensive, the main path is **file upload** (`lib/stock-file.ts`, using `read-excel-file` for .xlsx; CSV is decoded as UTF-8, then GB18030, then windows-874). It finds the SKU and quantity columns by known Chinese/English/Thai header names (or names typed by the admin) and sums rows per SKU across warehouses. It then runs `syncStock(..., { dryRun: true })` to build a preview, kept in the `jst_pending_upload` setting for 30 minutes, and writes only when the admin confirms. Don't build JST login scraping: it risks a ToS breach or account ban. Server-action bodies are capped at 20mb in `next.config.ts`.
- **Ordering via LINE**: the `web_order_enabled` setting (default `"0"`, toggled in admin › ตั้งค่าร้าน) switches the web cart off. While it is off, the header bag icon links to `/cart` (LINE notice) instead of opening the drawer, the quick-view dialog (`components/store/QuickView.tsx`, opened from product-card images) shows "สั่งซื้อทาง LINE" instead of "เพิ่มในตะกร้า", `CartDrawer` isn't rendered, `/cart` and `/checkout` show `LineOrderNotice`, and `POST /api/orders` returns 403. The product page button "สั่งซื้อทาง LINE" copies the product/colour/size/qty text synchronously (before opening LINE, which would steal focus) and then opens the lin.ee link.
- `lib/analytics.ts` + `app/api/track` + `components/SiteTracker.tsx`: first-party, cookieless stats (admin › สถิติ). Events are `pageview`, `line_click` (any lin.ee/line.me link; tag links with `data-line="place"`) and `line_order` (the product-page order button). Each visitor is counted once per day as `sha256(daily salt + IP + UA)`; the salt rotates daily and the old salt is discarded, so no IP is stored. Bots, `/admin` and `/api` are skipped, there is a cap of 300 events per visitor per day, and data is kept for 400 days. Actual LINE friend adds are only visible in LINE OA Manager.
- `lib/site.ts`: brand and company info and contact (LINE @mynds.brand — basic ID @693ppazy, add-friend link https://lin.ee/5tuCkXQF, QR at `public/brand/line-qr.png`). `lib/policies.ts` holds the policy texts, which are **drafts pending legal review**.
- `lib/reviews.ts` + `app/api/reviews` + admin › รีวิว: real customer reviews. Web submissions start `pending`; only `approved` reviews count toward `products.rating`/`review_count` (computed in the product SELECT). Admin can enter reviews received elsewhere (source + verified badge). Never seed sample or invented reviews.
- Routes added for the prototype: `/innovations`, `/innovations/[slug]?gender=`, `/sale?upto=&gender=&sort=`, `/search?q=`, `/compare?items=a,b,c`, `/lookbook` (fit advisor in `lib/fit.ts` + `components/store/Lookbook.tsx`: size/colour advice from profile, customer photo stays in the browser as an object URL and is never uploaded, up to 3 outfits compared in localStorage; free SVG cartoon mannequin `components/store/Mannequin.tsx` drawn from the profile, with body metrics and garment shape from category/fit in `lib/mannequin.ts`; round SVG numbers so SSR and hydration match). Optional AI try-on via FASHN (`lib/tryon.ts`, `app/api/tryon`): off unless `FASHN_API_KEY` is set and admin ticks `ai_tryon_enabled`; explicit consent per run; customer photo sent as base64 and never stored; garment image chosen server-side from slug+colour; per-visitor and daily caps counted in `tryon_log` (daily visitor hash, no images). "ผู้ชาย" means gender UNISEX (the sheet has no MEN).
- `components/`: client UI. `CartProvider` keeps the cart in localStorage. Analytics in `analytics.ts`/`Tracking.tsx` fire GA4 and Meta Pixel only after cookie consent. The GA4 measurement ID is the `ga_id` setting (admin › ตั้งค่าร้าน, validated by `lib/ga.ts`, falls back to `NEXT_PUBLIC_GA_ID`).
- `public/brand/`: logos (the blue logo is the CI colour #1F62AF), favicon and OG image.

## Rules

- Never trust client prices or stock. Totals must be computed by `lib/pricing.ts` from DB values.
- Never import or expose the cost column ("ต้นทุน") from the product sheet.
- Admin edits to product `status` and `featured` must survive CSV re-imports (`importProducts` only updates catalogue fields, price and stock). The admin import keeps existing variant stock unless "update stock" is ticked (`keepStock`), because stock now comes from JST.
- The storefront follows the Figma Make prototype "Innovation Clothing Store": `components/store/*` (header mega menu, campaign slider, compare tray) and `app/store.css` (ported prototype CSS, plain class names). The header menu is built from live product data in `lib/store-menu.ts`. Products link to an innovation through the sheet column หมวดหมู่ย่อย → `products.technology` (normalised by `lib/innovations.ts`). Client components must not import runtime values from `lib/products.ts`/`lib/db.ts` (node:sqlite), and server components must not import constants from `"use client"` files (they arrive as client references).
- UI copy is Thai. Prices are THB and shown VAT-inclusive.
- Don't commit `.env` or `data/*.db`.
- The header uses `backdrop-blur`, so any `fixed` overlay (drawer, modal) must be rendered outside `<header>`.
