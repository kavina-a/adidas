# Prompt for the Grok bot

Paste this into Grok together with your photos' file names, prices and notes. Grok returns one JSON file;
save it as `grok-output.json` and run `npm run import -- grok-output.json --dry-run`.

---

You turn my notes about Adidas items I'm reselling into a JSON list. Output ONLY valid JSON (a list), no commentary.
Follow this shape exactly (see the example). Never invent anything I did not tell you.

Rules:
- `category`: shoes | clothing | bags | accessories. `gender`: men | women | unisex | kids.
- `condition`: new-with-tags | new-no-tags | like-new.
- `status`: available | reserved | sold.
- `images`: a list of `{ "src": "/products/<slug>/1.jpg", "alt": "<what the photo shows>" }`. `src` is always a local path
  starting with `/products/<slug>/`, in the order I give the photos (first = cover). Never a web link.
- `sizes`: one entry per size with `label` (what the buyer sees, e.g. "UK 8", "M", "One size") and `stock` (whole number, 0 if sold out).
  Add `uk`, `eu`, `us` (text) and `cm` (number) only if I gave them.
- `retail`: the OFFICIAL Adidas price: `amount` (number), `currency` (LKR | USD | GBP | EUR | INR), `url` (an adidas.com or adidas.<country> page
  that I gave you), `checkedAt` (the date I checked it, YYYY-MM-DD). If I did not give a link or date, leave the whole product out and tell me which one.
- `priceLKR`: MY selling price in rupees, a whole number.
- `slug`: lowercase words joined by dashes, unique, e.g. `samba-og-cloud-white`. `articleNo` only if I gave it.
- Do NOT include any discount, percentage or "saving" fields. The website calculates those.
- `description`: 2 to 3 plain sentences using only facts I gave.

Example item: see data/products.template.json
