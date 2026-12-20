# ડિજિટલ કંકોત્રી બિલ્ડર · Digital Kankotri Builder

A no-code builder for Gujarati (and multilingual) digital wedding invitations. Its maroon and gold design, Gujarati fonts
and animations come from a real invitation. The built-in sample uses a made-up family (“પટેલ પરિવાર”) with placeholder
photos, so no real family's details are stored in this repo. Every text, photo, color and animation can be edited.

## Two modes

* **✨ સરળ (Simple, default):** 10 numbered steps that ask for one thing at a time, with a 👉 hint under every field:
  start, family, couples (added one by one), main photo, date, invitation message, events (one by one),
  family name lists (one by one), business and contact, and done. Design and animations stay as they are.
  Step 1 can also reopen the built-in sample at any time.
* **⚙️ એડવાન્સ (Advanced):** the full editor described below. The button in the top bar switches between the modes.

* **Editor** (`public/`): plain HTML, CSS and JavaScript with no build step and no libraries. It works on Android phones and on desktop.
* **Sharing server** (`worker/`): a small Cloudflare Worker that stores finished invitations and serves them as links,
  with the first photo as the WhatsApp preview. It also handles the UPI payment form and the admin approval panel.

## What the editor does

| Tab | Features |
|---|---|
| ✏️ સામગ્રી / Content | Edit every section: cover, message, couples, events, family lists, blessings, poem, business, contact, venue map, gallery, footer, gate text, page title and share text. Show, hide, reorder, duplicate or delete any section, or add a new one. |
| 💍 યુગલ / Couples | Add as many couples as you need, each with a photo, names, details and a date badge. |
| 🧩 વિભાગો / Sections | Section manager. Drag rows or use ▲▼ to reorder, plus show/hide, duplicate, delete and add. |
| 🖼️ ફોટા / Photos | Upload, crop, rotate, resize and compress photos in the browser, with a preview before saving. Replace a photo everywhere it is used, rename, download or delete it, and see where each photo is used. Each photo use also has its own size, position, zoom, frame shape and alignment. |
| 🎨 ડિઝાઇન / Design | Six theme presets plus your own saved themes. Edit every color and gradient, the fonts (16 Gujarati, Hindi and English fonts), sizes, spacing, corner radius, borders, shadows, desktop columns, mobile text scale and the gate design. |
| ✨ એનિમેશન / Animation | Gate animation (slide, swing, curtain, fade, zoom) and its speed. Falling petals: on/off, quantity, speed, size and symbols. Auto scroll: on/off, speed, start delay, resume after idle, and play/pause button labels. Section fade-in. Countdown with date and time, minutes and seconds, and labels. |
| 🔗 શેર / Share | WhatsApp message, guest list (bulk add) with a personal WhatsApp message per guest. The link opens with “પ્રિય <name>” on the gate. |
| 💾 પ્રોજેક્ટ / Project | Autosave in the browser (IndexedDB), multiple projects, new blank or from the sample, duplicate, JSON backup and import, and reset with confirmation. |

There is also a live preview in mobile, tablet and desktop sizes. Tap a section in the preview to edit it.
The editor has a full-screen preview, “▶ શરૂઆતથી” to play the gate and auto scroll, undo/redo (Ctrl+Z / Ctrl+Y), and Ctrl+S to save.

The preview and the shared link are drawn by the same code (`public/js/runtime.js`), so the preview looks exactly like the final invitation.

## How sharing works (પેમેન્ટ અને લિંક)

1. The customer makes the invitation, taps **📤 શેર કરો**, pays the one-time price by UPI, and enters their name and
   mobile number. They upload a screenshot of the payment.
2. The invitation is saved on the server as **pending**. The customer taps “📲 WhatsApp પર જાણ કરો”, which sends you a WhatsApp message with their details.
3. You open **`/admin`**, check the screenshot, and press **✅ મંજૂર કરો**. You can then send the customer a WhatsApp message with their link.
4. The link `…/k/<code>` now opens on iPhone and Android. WhatsApp shows the invitation's first photo as the preview.
   Every invitation ends with a **💌 મારી કંકોત્રી બનાવો** button that leads to the builder.
5. Later edits: the customer presses “⬆️ નવા ફેરફાર લિંકમાં મોકલો”. The link stays the same.

No OTP is needed: you approve each payment yourself in the admin panel.

## Setup (એક વખત કરવાનું)

You need a free Cloudflare account and Node.js 18+ on a computer.

```bash
npm install
npx wrangler login
npx wrangler d1 create kankotri          # copy the database_id it prints into wrangler.toml
npx wrangler r2 bucket create kankotri   # R2 asks you to add a payment card once; small use stays free
npm run db:init                          # creates the table
npx wrangler secret put ADMIN_PASSWORD   # choose a strong admin password
```

Edit `wrangler.toml` → `[vars]`:

* `UPI_ID`: your UPI ID (for example `name@okaxis`)
* `UPI_NAME`: the name shown in UPI apps
* `PRICE`: the price in rupees
* `ADMIN_WHATSAPP`: your WhatsApp number with country code (for example `919876543210`)
* `BUILDER_URL`: where the “મારી કંકોત્રી બનાવો” button should go

Then deploy:

```bash
npm run deploy     # prints https://kankotri.<your-subdomain>.workers.dev
```

That address already serves everything: the editor at `/`, the admin panel at `/admin`, and invitations at `/k/<code>`.

### Optional: the editor on GitHub Pages

1. Put the Worker address in `public/js/config.js` → `apiBase: 'https://kankotri.<your-subdomain>.workers.dev'`.
2. In the repo, go to **Settings → Pages → Source: GitHub Actions**. Every push to `main` then publishes `public/` (see `.github/workflows/pages.yml`).
3. Invitation links still come from the Worker, because only a server can give each invitation its own WhatsApp preview photo.

### Costs

| Item | Cost |
|---|---|
| Cloudflare Workers, D1, R2 (free plans) | ₹0 for normal use (100,000 requests a day, 10 GB of photo storage) |
| GitHub Pages | ₹0 |
| Your own domain (optional) | about ₹800–1,000 a year |
| OTP or automatic payment checks | not used, so ₹0 (Razorpay would charge about 2% per payment) |

## Local development and tests

```bash
echo "ADMIN_PASSWORD=test-admin-123" > .dev.vars
npm run db:init:local
npx wrangler dev --port 8787          # open http://127.0.0.1:8787 and http://127.0.0.1:8787/admin
node tests/e2e.js                      # 58 browser checks: editor, payment, admin, shared link, phone layout
```

The editor can also be opened without the server, for example straight from `public/index.html`. In that case everything works except sharing.

## Files

```
public/index.html          editor
public/admin.html          admin panel
public/js/runtime.js       invitation renderer (preview and shared link)
public/js/sample-project.js sample invitation (made-up family), blank template, themes
public/js/wizard.js        simple step-by-step mode
public/js/sample-images.js placeholder photos for the sample
public/js/editor.js        tabs, live preview, autosave, undo, import/export
public/js/forms.js         form builder and dialogs
public/js/schemas.js       fields for every section and setting
public/js/images.js        upload, crop, compress, photo library
public/js/publish.js       UPI payment and share link
public/js/admin.js         admin panel
public/js/store.js         browser storage (IndexedDB)
worker/index.js            Cloudflare Worker (API, invitation pages, photos)
migrations/0001_init.sql   database table
tests/e2e.js               end-to-end tests
```
