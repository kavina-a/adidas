# The Marketplace (Sri Lanka)

A mobile-first shop for a one-person reseller of mixed, one-off stock. Visitors browse, pick sizes, and land in WhatsApp with a ready-written message.
No checkout, no accounts, no backend. Next.js (App Router) + TypeScript (strict) + Tailwind, deployed to Vercel.

```bash
npm install
npm run dev          # http://localhost:3000
npm run check        # lint + typecheck + unit tests + data validation
npm run test:e2e     # Playwright journeys (builds the site first)
```

## One-page owner guide

### Add or edit a product
1. Open `data/products.json`. Copy an existing product block (or `data/products.template.json`), change the values.
2. Drop its photos in `public/products/<slug>/` (e.g. `1.jpg`, `2.jpg`). The first photo is the cover. Use your own photos only.
3. Run `npm run images` (makes the blur previews) then `npm run check`. A mistake stops with a message naming the product and the field.

**Using the Grok bot:** give it your notes plus `docs/GROK_PROMPT.md`, save its JSON as `grok-output.json`, then
`npm run import -- grok-output.json --dry-run` (checks everything, writes nothing) and again without `--dry-run` to merge.
Add `--drop-seed` the first time to remove the demo products. Add `--replace` to make the file the whole catalogue.

### Mark an item sold / reserved
Set `"status": "sold"` (or `"reserved"`) on its block. Setting every size's `stock` to 0 also counts as sold. Sold items stay visible, greyed, with a SOLD stamp, sorted last.

### Change the number, prices and exchange rates
Everything you decide is in `site.config.ts`: store name, `whatsappNumber` (94 + number without the leading 0, no plus), `fxRates`,
delivery fees and days, payment methods, privacy text, reply time, `claimGenuine`. Item prices are `priceLKR` in `data/products.json`.
Discounts are never typed in: the site works out the saving from the original / comparison price (`retail`) and yours.
Re-check original prices every month: the build warns about prices checked more than 30 days ago.

### Deploy to Vercel and connect a domain
1. Push the project to a GitHub repo, then import it at vercel.com/new (framework is detected automatically).
2. Environment variables: `SITE_MODE=production` and `NEXT_PUBLIC_SITE_URL=https://your-domain`.
3. Project, Settings, Domains: add your domain and follow the DNS steps.
4. With `SITE_MODE=production` the build **fails** if any demo product or the placeholder WhatsApp number is still present.

### Checklist: replace the seed data
- [ ] Set your real store name, `whatsappNumber`, reply time, owner name and photo (`siteConfig.owner`)
- [ ] Set real `fxRates`, delivery fees, payment text, policies; then set `needsOwnerReview: false`
- [ ] Confirm the size guide in `lib/sizeGuide.ts`
- [x] Import your real products (`npm run ingest`), with original prices and comparisons where known
- [ ] Replace `public/icons/icon-192.png` and `icon-512.png` with your logo
- [ ] Set `claimGenuine: true` only if every item is genuine and you can show proof
- [ ] `npm run check`, then deploy with `SITE_MODE=production`

## How it is built
| Area | Where |
|---|---|
| Catalogue (the only place that reads the JSON) | `lib/catalog.ts` (swap for Sheets/Supabase/CMS here only) |
| Prices, savings, badge rules | `lib/pricing.ts` (tested) |
| WhatsApp message + length handling | `lib/whatsapp.ts` (tested) |
| List merge/cap/stale items | `lib/list.ts` (tested) |
| Filters, search, sort, URL state | `lib/filters.ts` (tested) |
| Data rules | `lib/schema.ts` (Zod; fails the build with readable errors) |
| Every UI string | `lib/copy.ts` (ready for Sinhala/Tamil later) |
| Design tokens | `app/globals.css` (`@theme`); dev-only `/styleguide` |
| Public hostnames (retired aliases 404) | `lib/hosts.ts` (enforced by `proxy.ts`) |

Dependencies, and why: `next`/`react` (framework), `zod` (data validation), `lucide-react` (icons), `@vercel/analytics` (cookieless analytics),
dev: `vitest` (unit tests), `@playwright/test` (journeys), `sharp` (placeholder/blur images, OG photos), `tsx` (scripts).
Framer Motion was deliberately left out: CSS transitions cover every animation, and it keeps the first load light.

## Assumptions and notes
- Photos: use only your own or ones you have rights to. Never hotlink brand imagery (the schema rejects web image links).
- Shop identity is "The Marketplace". Product names may still include a brand when that is what the item is.
- No service worker, so a price is never served stale.
- Analytics: custom events (`add_to_list`, `whatsapp_click`, ...) are sent with counts only, never names or message text. Vercel may only record custom events on a paid plan; page views work on free.
- Vercel's free (Hobby) plan is for personal, non-commercial use under their terms. A shop that earns money should check that, or use a paid plan or another host.
- The catalogue is bundled into the page for the list/price logic, so very large catalogues (hundreds of items) would want paging or a real database behind `lib/catalog.ts`.
