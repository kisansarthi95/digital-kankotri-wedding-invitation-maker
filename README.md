# ડિજિટલ કંકોત્રી બિલ્ડર · Digital Kankotri Builder

A no-code builder for Gujarati (and multilingual) digital wedding invitations. Its maroon and gold design, Gujarati fonts
and animations come from a real invitation. The built-in sample uses a made-up family (“પટેલ પરિવાર”) with placeholder
photos, so no real family's details are stored in this repo. Every text, photo, color and animation can be edited.

## Designs and the front page

`public/index.html` is the website's front page. It lists every design with a sample preview (`demo.html?d=<id>`)
and a “આ ડિઝાઇનથી બનાવો” button that opens the editor (`editor.html?design=<id>`).

| Design | id | Highlights |
|---|---|---|
| મંગળ પરિણય | classic | Gate, falling flowers, auto scroll, many couples and long name lists |
| શુભ વિવાહ | suraj | Temple door, card coming out of an envelope, event cards, map |
| રાજવી કંકોત્રી | atelier | Door video cover, event pictures, gallery, wishes |
| ગુલાબી પત્રિકા | blush | Light blush stationery, countdown, timeline, confetti |
| હલ્દી ઉત્સવ | haldi | Scratch the disc to reveal the date, marigold petals |
| અંગ્રેજી શૈલી (Ivory & gold) | ivory | English-style stationery: sealed envelope, monogram, story, timeline, reply card |

The customer types the details once. Every design reads the same details (`public/js/designs.js`, `facts()`), so switching
design keeps names, dates, events, family lists and contacts. Each design can turn any of its parts on or off, reorder them,
add its own text or name-list parts, change its headings, pick its own photos, and keep, replace or remove its video.
Photos the customer uploads carry across designs; the sample's placeholder photos do not.

Every design has a “અમે આવીશું” form. Replies are stored in the Cloudflare D1 table `rsvps`. The customer sees their own
replies in the share window (with the edit key), the admin sees every invitation's replies, and both can download a CSV.

Licences of the designs that came from other projects are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Languages (ભાષાઓ)

The website, the builder and every design work in 23 languages: Gujarati, Hindi, English and the other languages of India
(`KK.i18n.LANGS` in `public/js/i18n.js`). There are two separate choices:

- **Website language.** Asked on the first visit (and from the ભાષા button at the top). Saved in the browser (`kk_lang`), or set with `?lang=hi`.
- **Invitation language.** Asked when a new invitation is started, and changeable in step 1 / the project tab. The sample text,
  the design's own words (headings, buttons, dates, “Days”, “Tap to open”…) and the fonts follow it. Whatever the customer
  types stays exactly as typed, in any language or script.

Gujarati is the source text. Each other language is a table from a short hash of the Gujarati text to its translation:

```bash
node tools/i18n.js extract     # collect every Gujarati text into i18n/keys.tsv
node tools/i18n.js todo mr     # texts still missing in Marathi
node tools/i18n.js build       # i18n/src/<lang>.tsv  ->  public/i18n/<lang>.js
node tools/i18n.js status      # how complete each language is
```

A missing text falls back along a chain (for example Marathi → Hindi → English), so every page always shows something readable.

The design pictures on the front page are screenshots of each sample in each language. After changing a design or a translation, make them again (serve `public/` first, for example with `cd public && python3 -m http.server 8811`):

```bash
node tools/thumbs.js             # every language
node tools/thumbs.js hi ks       # only some languages
```

Translations for Kashmiri, Manipuri, Bodo and Santali are a first draft and should be checked by a native speaker.

## Two modes

* **✨ સરળ (Simple, default):** 11 numbered steps that ask for one thing at a time, with a 👉 hint under every field:
  start, design (pick a design and turn its parts on or off), family, couples (added one by one), main photo, date, invitation message, events (one by one),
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
npm run db:init                          # creates the tables (invitations and replies)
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
node tests/e2e.js                      # 85 browser checks: editor, designs, payment, admin, shared link, front page, languages, phone layout
```

The editor can also be opened without the server, for example straight from `public/editor.html`. In that case everything works except sharing.

## Files

```
public/index.html          front page with all designs
public/editor.html         editor
public/demo.html           sample preview of one design
public/designs/<id>/       the other designs (suraj, atelier, blush, haldi, ivory)
public/js/i18n.js          languages: picker, translation, dates and digits
public/i18n/<lang>.js      translation tables (made by tools/i18n.js from i18n/src/<lang>.tsv)
public/js/designs.js       design list, shared details, per-design settings
public/js/design-ui.js     design picker, parts editor, design texts/photos/videos
designs-src/atelier/       source of the Atelier design (npm ci && npx vite build)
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
migrations/0001_init.sql   invitations table
migrations/0002_rsvp.sql   guests' replies table
tests/e2e.js               end-to-end tests
```
