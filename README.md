# Pixel Invoice Pro
### by PixelProTech Solutions

A browser-based invoicing platform. No backend, no signup, no data leaves the device — everything lives in `localStorage` in the browser it's opened in.

---

## Files

```
pixel-invoice-pro/
├── index.html      # the entire app — UI, logic, styling
├── manifest.json   # PWA metadata (name, colors, icons)
├── sw.js           # service worker — offline caching
├── icon-192.png    # app icon (home screen / install prompt)
└── icon-512.png    # app icon (larger / splash)
```

## Running it

**Quick look:** open `index.html` directly in a browser. Everything works except installing it as a PWA (see below).

**Proper hosting (needed for install / offline / "Add to Home Screen"):**
Service workers refuse to register on `file://` — the app has to be served from a real origin. Any static host works, all free:

- **Netlify Drop** — [app.netlify.com/drop](https://app.netlify.com/drop) — drag the `pixel-invoice-pro` folder in, done in ~30 seconds, no account needed for a one-off deploy.
- **Vercel** — `vercel deploy` from inside the folder, or drag-and-drop via their dashboard.
- **GitHub Pages** — push this folder to a repo, enable Pages in repo settings, point it at the branch/folder.

Once hosted over `https://`, open it, and browsers will offer "Install" / "Add to Home Screen."

## What's in it

- **Invoices & Quotes** — line items with qty/price/tax, discount, shipping, auto-numbering (`PIX-000001…`), quote → invoice conversion, 13 distinct PDF export templates (pick per-document or set a default in Settings)
- **Receipts** — standalone or linked to a specific invoice
- **Clients & Products** — full CRUD, per-client revenue/outstanding tracking
- **Expenses** — categorized, totaled
- **Reports** — paid/outstanding/overdue totals, top clients by revenue, 6-month revenue chart
- **Learning Center** — 6 written lessons on invoicing fundamentals, with completion tracking
- **Calculators** — VAT, discount, profit, markup, margin, hourly rate, loan/payment-plan
- **Settings** — business info, logo, default currency, default tax rate, invoice prefix, default PDF template
- **Backups** — export/import the entire dataset as JSON
- **Dark / light mode**, autosave on every change

## AI Assistant (new)

An **AI Assistant** page that knows your clients, invoices and quotes, answers invoicing/VAT/cash-flow questions, and can act: create invoices and quotes, add clients, record payments (with receipts), log expenses (even from a photo), and write payment reminders with one-tap email / WhatsApp buttons. Changes need your approval unless you turn on auto-approve. It can never delete anything.

**Free-only.** The assistant uses Google Gemini's free tier — no card, no paid providers. **Setup (secure, recommended):** deploy `worker/worker.js` as a Cloudflare Worker named `pixel-ai`, add secrets `GEMINI_API_KEY` (free key from aistudio.google.com) and `APP_TOKEN` (any long random string, e.g. `openssl rand -hex 24`), then open `https://…/Pixel-Invoice-Pro/#ai=YOUR_TOKEN` once to connect. **Manual mode:** paste a Gemini key into AI Assistant → ⚙ Connection (stored only in that browser, excluded from backups). Free-tier limits apply (per-minute and daily); the app waits and retries once on a rate limit.

## The 13 PDF templates

Minimal · Corporate · Luxury Black · Business Signature · Black Executive · Repair Shop · Construction · Medical · Legal · Agency · Freelancer · Creative Studio · Technology

Each has a structurally different layout (header arrangement, table style, totals placement, accent treatment) — not a palette swap of the same design. All use only the brand palette: near-black `#0A0A0F`, purple `#7B2FFF`, teal `#00D4AA`, white, and neutral grays.

## Data & privacy

All data — clients, invoices, settings, everything — is stored in the browser's `localStorage`. Nothing is sent to a server. This also means:

- Data is per-browser, per-device. It won't sync across devices on its own.
- Clearing browser data / site data wipes it. **Export a JSON backup regularly** (Backups tab).
- Switching browsers or computers requires exporting from the old one and importing into the new one.

## Known limitations (honest list, not hidden)

- **No live currency conversion.** Currency selectors change the displayed symbol/formatting only; there's no exchange-rate lookup.
- **Learning Center has 6 lessons**, not the full 22-topic curriculum from the original spec — written as real content, not placeholders, but not yet exhaustive.
- **PDF export uses the browser's print dialog** ("Save as PDF"), not a dedicated PDF library — this keeps the app dependency-free and fully offline, but layout fidelity depends on the browser's print engine.
- **No barcode scanning, command palette, or achievement/streak system** from the original full spec — not built in this pass.

## Updating this README

If features get added or removed, update the relevant section above in the same commit/pass — keep this file in sync with what's actually in `index.html`, not what was originally planned.
