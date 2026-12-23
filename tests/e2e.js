/* End-to-end test of the editor, the sharing server and the admin panel.
   Run the server first:  npx wrangler d1 migrations apply kankotri --local && npx wrangler dev --port 8787
   (with ADMIN_PASSWORD=test-admin-123 in .dev.vars), then:  node tests/e2e.js */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const os = require('os');

const BASE = process.env.BASE || 'http://127.0.0.1:8787';
const ADMIN = process.env.ADMIN_PASSWORD || 'test-admin-123';
const OUT = process.env.OUT || path.join(os.tmpdir(), 'kk-e2e');
fs.mkdirSync(OUT, { recursive: true });

let passed = 0, failed = 0;
function ok(cond, name) {
  if (cond) { passed++; console.log('  ✓ ' + name); } else { failed++; console.log('  ✗ ' + name); }
}

/* A test photo taken from the sample data. */
const sample = fs.readFileSync(path.join(__dirname, '../public/js/sample-images.js'), 'utf8');
const m = /data:image\/jpeg;base64,([A-Za-z0-9+/=]+)/.exec(sample);
const PHOTO = path.join(OUT, 'photo.jpg');
fs.writeFileSync(PHOTO, Buffer.from(m[1], 'base64'));

/* Gujarati website, and a new invitation in Gujarati without asking (the language tests ask). */
const GU = () => { if (!localStorage.getItem('kk_lang')) localStorage.setItem('kk_lang', 'gu'); sessionStorage.setItem('kk_newlang', 'gu'); };

(async () => {
  const browser = await chromium.launch();
  const guPage = async (o) => { const c = await browser.newContext(o); await c.addInitScript(GU); return c.newPage(); };
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 }, acceptDownloads: true });
  await ctx.addInitScript(GU);
  await ctx.addInitScript(() => { if (!sessionStorage.getItem('kk_test')) { sessionStorage.setItem('kk_test', '1'); localStorage.setItem('kk_mode', 'advanced'); } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => { if (msg.type() === 'error' && !/fonts\.g|ERR_|net::/.test(msg.text())) errors.push(msg.text()); });

  const pv = () => page.frameLocator('#pv');
  const pvEval = fn => page.evaluate(`(${fn})(document.getElementById('pv').contentDocument)`);

  console.log('Editor');
  await page.goto(BASE + '/editor.html');
  await page.waitForTimeout(2000);
  ok(await pv().locator('section.s, header.hero, footer.ft').count() === 8, 'preview shows the 8 original sections');
  ok((await pv().locator('.hero .nm').count()) === 3, 'cover shows 3 couples');
  ok(await pv().locator('.kk-img img').count() >= 6, 'all 6 sample photos are in the preview');

  /* edit a text and see it live */
  await page.locator('details.sec').first().locator('summary').click();
  const title = page.locator('details.sec[open] input[data-k="title"]');
  await title.fill('શુભ વિવાહ ટેસ્ટ');
  await page.waitForTimeout(400);
  ok((await pv().locator('.hero h1').textContent()) === 'શુભ વિવાહ ટેસ્ટ', 'text edit appears in live preview');

  /* couples */
  await page.click('.tabs button[data-tab="couples"]');
  await page.click('text=યુગલ ઉમેરો');
  await page.locator('.li.open input[data-k="name1"]').fill('ચિ. રાજ');
  await page.waitForTimeout(400);
  ok((await pv().locator('.hero .nm').count()) === 4, 'added couple appears on cover');
  ok((await pv().locator('.wc h3', { hasText: 'ચિ. રાજ' }).count()) === 1, 'added couple gets a card');

  /* sections */
  await page.click('.tabs button[data-tab="sections"]');
  const rows = page.locator('.srow');
  ok(await rows.count() === 8, 'section manager lists 8 sections');
  await rows.nth(1).locator('button[title^="બતાવો"]').click();
  await page.waitForTimeout(400);
  ok(await pv().locator('section.s').count() === 5, 'hide section removes it from preview');
  await page.locator('.srow').nth(1).locator('button[title^="બતાવો"]').click();
  await page.locator('.srow').nth(2).locator('button[title^="ડુપ્લિકેટ"]').click();
  await page.click('.tabs button[data-tab="sections"]');
  ok(await page.locator('.srow').count() === 9, 'duplicate adds a section');
  await page.locator('.srow').nth(3).locator('button[title^="કાઢી"]').click();
  await page.click('.mbtns .btn2.danger');
  ok(await page.locator('.srow').count() === 8, 'delete (after confirm) removes a section');
  const firstLabel = await page.locator('.srow').nth(1).locator('b').textContent();
  await page.locator('.srow').nth(1).locator('button[title^="નીચે"]').click();
  ok((await page.locator('.srow').nth(2).locator('b').textContent()) === firstLabel, 'move down reorders sections');
  await page.click('.add.big');
  await page.click('.addit:has-text("ગેલેરી")');
  await page.waitForTimeout(500);
  ok(await pv().locator('.gal').count() === 1, 'add section (gallery) works');

  /* design */
  await page.click('.tabs button[data-tab="design"]');
  await page.click('.theme:has-text("Emerald")');
  await page.waitForTimeout(400);
  ok((await pvEval(d => getComputedStyle(d.documentElement).getPropertyValue('--m').trim())) === '#0f4d3a', 'theme preset changes colors');
  await page.click('summary:has-text("ફૉન્ટ")');
  await page.selectOption('select[data-k="heading"]', 'Hind Vadodara');
  await page.waitForTimeout(400);
  ok(/Hind Vadodara/.test(await pvEval(d => getComputedStyle(d.documentElement).getPropertyValue('--fh'))), 'font change applies');
  await page.click('#undo');
  await page.click('#undo');
  await page.waitForTimeout(400);
  ok((await pvEval(d => getComputedStyle(d.documentElement).getPropertyValue('--m').trim())) === '#5a0a10', 'undo restores the original maroon');

  /* animation */
  await page.click('.tabs button[data-tab="animation"]');
  await page.locator('input[data-k="animation.petals.count"]').fill('0');
  await page.locator('input[data-k="animation.petals.count"]').dispatchEvent('input');
  await page.waitForTimeout(400);
  ok(await pv().locator('.pt').count() === 0, 'petal quantity 0 removes petals');
  await page.locator('input[data-k="animation.petals.count"]').fill('20');
  await page.locator('input[data-k="animation.petals.count"]').dispatchEvent('input');
  await page.waitForTimeout(400);
  ok(await pv().locator('.pt').count() === 20, 'petal quantity 20 shows 20 petals');
  await page.locator('label:has(input[data-k="countdown.showSeconds"])').click();
  await page.waitForTimeout(400);
  ok(await pv().locator('#kk-cd > div').count() === 4, 'countdown with seconds shows 4 boxes');

  /* photos: upload with crop */
  await page.click('.tabs button[data-tab="photos"]');
  const before = await page.locator('.pcard').count();
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.click('text=ફોટો અપલોડ (કાપો')]);
  await chooser.setFiles(PHOTO);
  await page.waitForSelector('.cropcv');
  await page.click('.chipsel button:has-text("1:1")');
  await page.click('.mbtns .btn2.primary');
  await page.waitForTimeout(400);
  ok(await page.locator('.pcard').count() === before + 1, 'photo upload with crop adds to library');

  /* full preview */
  await page.click('.top button:has-text("પૂર્ણ પ્રિવ્યૂ")');
  await page.waitForTimeout(800);
  ok(await page.frameLocator('.fsf').locator('#gate').count() === 1, 'full screen preview shows the opening gate');
  await page.click('.fsx');

  /* JSON export and import */
  await page.click('.tabs button[data-tab="project"]');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('text=JSON બેકઅપ')]);
  const jsonPath = path.join(OUT, 'backup.json');
  await dl.saveAs(jsonPath);
  const backup = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  ok(backup.sections.length === 9 && Object.keys(backup.images).length === 7, 'JSON export includes sections and photos');

  /* autosave survives reload */
  await page.waitForTimeout(1200);
  await page.reload();
  await page.waitForTimeout(1500);
  ok((await pv().locator('.hero h1').textContent()) === 'શુભ વિવાહ ટેસ્ટ', 'autosave keeps changes after reload');
  ok(errors.length === 0, 'no JavaScript errors in editor' + (errors.length ? ': ' + errors.join(' | ') : ''));

  console.log('Share and payment');
  await page.click('.top button:has-text("શેર કરો")');
  await page.waitForSelector('.pay');
  ok(await page.locator('.pay a[href^="upi://pay"]').count() === 1, 'UPI payment button is shown');
  await page.fill('.pay input[type=text]', 'ટેસ્ટ ગ્રાહક');
  await page.fill('.pay input[type=tel]', '9876543210');
  const [c2] = await Promise.all([page.waitForEvent('filechooser'), page.click('.shotbtn')]);
  await c2.setFiles(PHOTO);
  await page.waitForSelector('.shot img');
  await page.click('.pay .btn2.primary.lg');
  await page.waitForSelector('.linkbox input');
  const link = await page.locator('.linkbox input').inputValue();
  ok(/\/k\/[a-z0-9]{8}$/.test(link), 'payment form returns a link: ' + link);
  await page.waitForTimeout(600);
  ok((await page.locator('.mbox').textContent()).includes('તપાસમાં'), 'status shows pending');
  ok(await page.locator('.mbox a[href^="https://wa.me/919999999999"]').count() === 1, 'WhatsApp alert to admin is offered');

  const guest = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await guest.goto(link);
  ok((await guest.textContent('h1')).includes('જલ્દી'), 'link shows "waiting" page before approval');

  console.log('Admin');
  const admin = await browser.newPage({ viewport: { width: 412, height: 915 } });
  await admin.goto(BASE + '/admin');
  await admin.fill('input[type=password]', 'wrong');
  await admin.click('.login button');
  await admin.waitForTimeout(600);
  ok(await admin.locator('.inv').count() === 0, 'wrong admin password is refused');
  await admin.fill('input[type=password]', ADMIN);
  await admin.click('.login button');
  await admin.waitForSelector('.inv');
  ok(await admin.locator('.inv').count() >= 1, 'admin sees the pending payment');
  await admin.waitForTimeout(800);
  ok(await admin.locator('.inv img.ss').first().evaluate(i => i.naturalWidth > 0), 'admin sees the payment screenshot');
  await admin.screenshot({ path: path.join(OUT, 'admin.png') });
  await admin.locator('.inv').first().locator('button:has-text("મંજૂર કરો")').click();
  await admin.click('.mbtns .btn2:not(.primary)');
  await admin.waitForTimeout(600);
  ok(await admin.locator('.inv').count() === 0 || !(await admin.locator('.inv').first().textContent()).includes(link.slice(-8)), 'approved invite leaves the pending list');

  console.log('Shared link');
  const gErr = [];
  guest.on('pageerror', e => gErr.push(e.message));
  guest.on('console', msg => { if (msg.type() === 'error' && !/fonts\.g|net::/.test(msg.text())) gErr.push(msg.text()); });
  await guest.goto(link);
  await guest.waitForTimeout(1000);
  const og = await guest.getAttribute('meta[property="og:image"]', 'content');
  ok(/\/i\/[a-z0-9]{8}\/img_hero/.test(og || ''), 'WhatsApp preview image (og:image) is the first photo');
  const ogRes = await guest.request.get(og);
  ok(ogRes.ok() && /image/.test(ogRes.headers()['content-type']), 'preview image loads');
  ok((await guest.getAttribute('meta[property="og:title"]', 'content')).length > 0, 'og:title present');
  await guest.screenshot({ path: path.join(OUT, 'link-gate.png') });
  await guest.click('#gate');
  await guest.waitForTimeout(2800);
  ok(await guest.locator('#gate').isHidden(), 'gate opens on tap');
  ok((await guest.locator('.hero h1').textContent()) === 'શુભ વિવાહ ટેસ્ટ', 'link shows the edited invitation');
  ok(await guest.locator('.kk-brand a').count() === 1, '"મારી કંકોત્રી બનાવો" button is on the invitation');
  const y1 = await guest.evaluate(() => scrollY);
  await guest.waitForTimeout(1500);
  ok((await guest.evaluate(() => scrollY)) > y1, 'auto scroll runs');
  await guest.mouse.wheel(0, 50);
  await guest.waitForTimeout(300);
  const y2 = await guest.evaluate(() => scrollY);
  await guest.waitForTimeout(800);
  ok((await guest.evaluate(() => scrollY)) === y2, 'manual scroll stops auto scroll');
  ok(await guest.locator('.kk-img img').evaluateAll(a => a.every(i => i.complete)), 'all photos load from the server');
  ok(gErr.length === 0, 'no JavaScript errors on shared link' + (gErr.length ? ': ' + gErr.join(' | ') : ''));

  /* update after approval */
  await page.click('.mbtns.col button:has-text("ફરી તપાસો")').catch(() => { });
  await page.locator('.mbox button:has-text("બંધ")').click();
  await page.click('.tabs button[data-tab="content"]');
  await page.locator('details.sec').first().locator('summary').click();
  await page.locator('details.sec[open] input[data-k="title"]').fill('મંગળ પરિણય');
  await page.waitForTimeout(500);
  await page.click('.top button:has-text("શેર કરો")');
  await page.waitForSelector('.mbox button:has-text("નવા ફેરફાર")');
  ok((await page.locator('.mbox').textContent()).includes('તૈયાર'), 'editor shows approved status');
  await page.click('.mbox button:has-text("નવા ફેરફાર")');
  await page.waitForTimeout(1200);
  await guest.goto(link);
  await guest.waitForTimeout(800);
  ok((await guest.locator('.hero h1').textContent()) === 'મંગળ પરિણય', 'sending changes updates the same link');
  await page.locator('.mbox button:has-text("બંધ")').click();

  /* simple step-by-step mode on a phone (fresh browser) */
  console.log('Simple mode');
  const sctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
  await sctx.addInitScript(GU);
  const simple = await sctx.newPage();
  const sErr = [];
  simple.on('pageerror', e => sErr.push(e.message));
  await simple.goto(BASE + '/editor.html');
  await simple.waitForTimeout(1500);
  ok(await simple.locator('.wsteps button').count() === 11, 'simple mode is the default and shows 11 numbered steps');
  ok(await simple.locator('.tabs').isHidden(), 'advanced tabs are hidden in simple mode');
  await simple.tap('.wnav .btn2.primary');
  ok((await simple.locator('.whead h2').textContent()).includes('ડિઝાઇન'), 'next goes to step 2, the design');
  ok(await simple.locator('.dcard').count() >= 5, 'all designs are offered');
  const srcdoc = () => simple.locator('#pv').getAttribute('srcdoc');
  for (const d of ['suraj', 'atelier', 'blush', 'haldi', 'ivory']) {
    await simple.tap('.dcard[data-design="' + d + '"]');
    await simple.waitForTimeout(1500);
    const html = (await srcdoc()) || '';
    ok(html.includes('KK_CFG') && html.includes('રાહુલ'), d + ': preview shows the same details');
  }
  await simple.tap('.dcard[data-design="haldi"]');
  await simple.waitForTimeout(1500);
  ok(await simple.frameLocator('#pv').locator('[data-part="countdown"]').count() === 1, 'haldi shows the countdown part');
  await simple.locator('.prow2[data-part="countdown"] .ptog input').uncheck();
  await simple.waitForTimeout(1200);
  ok(await simple.frameLocator('#pv').locator('[data-part="countdown"]').count() === 0, 'a part can be turned off');
  await simple.locator('.prow2[data-part="countdown"] .ptog input').check();
  await simple.tap('.dcard[data-design="classic"]');
  await simple.waitForTimeout(1200);
  await simple.tap('.wnav .btn2.primary');
  ok((await simple.locator('.whead h2').textContent()).includes('પરિવાર'), 'next goes to step 3');
  ok(await simple.locator('small.hint').count() >= 3, 'each field has a hint');
  await simple.locator('input[data-k="gate.subtitle"]').fill('શાહ પરિવાર • સુરત');
  await simple.tap('.wnav .btn2.primary');
  const chipsBefore = await simple.locator('.wchips button').count();
  await simple.tap('.wbody button.add');
  await simple.waitForTimeout(300);
  ok(await simple.locator('.wchips button').count() === chipsBefore + 1, 'adds a couple one at a time');
  await simple.locator('.wcard input[data-k="name1"]').fill('ચિ. મીત');
  await simple.waitForTimeout(400);
  ok((await simple.frameLocator('#pv').locator('.hero .nm', { hasText: 'ચિ. મીત' }).count()) === 1, 'new couple shows in preview');
  ok((await simple.frameLocator('#pv').locator('footer.ft').textContent()).includes('શાહ પરિવાર'), 'family name fills the footer');
  await simple.tap('.wsteps button:nth-child(11)');
  ok(await simple.locator('.wdone').count() === 1, 'last step shows the finish page');
  await simple.tap('.wsteps button:nth-child(1)');
  await simple.tap('.wbig:has-text("નમૂનાની")');
  await simple.tap('.mbtns .btn2.primary');
  await simple.waitForTimeout(800);
  ok((await simple.frameLocator('#pv').locator('footer.ft').textContent()).includes('પટેલ પરિવાર'), 'sample invitation can be restored');
  await simple.tap('#mode');
  ok(await simple.locator('.tabs').isVisible(), 'mode button switches to advanced');
  ok(sErr.length === 0, 'no JavaScript errors in simple mode' + (sErr.length ? ': ' + sErr.join(' | ') : ''));
  await sctx.close();

  /* front page and demos */
  console.log('Front page');
  const land = await guPage({ viewport: { width: 390, height: 844 } });
  const lErr = [];
  land.on('pageerror', e => lErr.push(e.message));
  await land.goto(BASE + '/');
  ok(await land.locator('.grid .card').count() >= 6, 'front page lists every design');
  ok(await land.locator('.card a[href^="editor.html?design="]').count() >= 6, 'each design has a make button');
  for (const d of ['classic', 'suraj', 'atelier', 'blush', 'haldi', 'ivory']) {
    await land.goto(BASE + '/demo.html?d=' + d);
    await land.waitForTimeout(1500);
    ok(lErr.length === 0, d + ' demo opens without errors' + (lErr.length ? ': ' + lErr.join(' | ') : ''));
  }
  await land.close();

  /* languages: asked on the first visit, the website and the invitation each in their own language */
  console.log('Languages');
  const lctx = await browser.newContext({ viewport: { width: 1200, height: 860 } });
  const lp = await lctx.newPage();
  const lgErr = [];
  lp.on('pageerror', e => lgErr.push(e.message));
  await lp.goto(BASE + '/');
  await lp.waitForTimeout(800);
  ok(await lp.locator('.kk-lang .kk-lang-btn').count() === 23, 'first visit asks the language, 23 to choose from');
  await lp.click('.kk-lang-btn[data-lang="hi"]');
  await lp.waitForLoadState('load');
  await lp.waitForTimeout(800);
  ok((await lp.locator('.nav nav').textContent()).includes('डिज़ाइन') && await lp.locator('.kk-lang').count() === 0, 'website shows in Hindi after choosing it');
  const guLeft = async () => lp.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n, c = 0; while ((n = w.nextNode())) if (/[\u0A80-\u0AFF]/.test(n.nodeValue) && !/SCRIPT|STYLE/.test(n.parentNode.tagName) && !n.parentNode.closest('[translate=no],[data-raw]')) c++; return c; });
  ok(await guLeft() === 0, 'no Gujarati left on the Hindi front page');
  await lp.goto(BASE + '/editor.html');
  await lp.waitForTimeout(1000);
  ok(await lp.locator('.kk-lang .kk-lang-btn').count() === 23, 'making a new invitation asks its language');
  await lp.click('.kk-lang-btn[data-lang="en"]');
  await lp.waitForTimeout(2500);
  ok((await lp.frameLocator('#pv').locator('body').innerText()).includes('Rahul'), 'the sample invitation is filled in English');
  ok(/[\u0900-\u097F]/.test(await lp.locator('.whead').textContent()), 'the builder stays in Hindi');
  ok(await guLeft() === 0, 'no Gujarati left in the Hindi builder');
  await lp.goto(BASE + '/demo.html?d=ivory&lang=en');
  await lp.waitForTimeout(1500);
  ok((await lp.locator('.env-hint').textContent()).trim() === 'Tap the seal to open', 'English-style design shows in English');
  await lp.click('#envelope');
  await lp.waitForTimeout(2200);
  ok(await lp.locator('.invite-card .names .n.latin').count() === 2, 'English names use the script letters');
  ok(lgErr.length === 0, 'no JavaScript errors with languages' + (lgErr.length ? ': ' + lgErr.join(' | ') : ''));
  await lctx.close();

  /* mobile editor */
  const phone = await guPage({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
  await phone.goto(BASE + '/editor.html');
  await phone.waitForTimeout(1500);
  ok(await phone.locator('.mnav').isVisible(), 'phone layout shows bottom bar');
  await phone.screenshot({ path: path.join(OUT, 'phone-edit.png') });
  await phone.tap('.mnav button[data-mv="preview"]');
  await phone.waitForTimeout(800);
  ok(await phone.locator('#pv').isVisible(), 'phone preview view works');
  await phone.screenshot({ path: path.join(OUT, 'phone-preview.png') });

  /* reset */
  await page.click('.tabs button[data-tab="project"]');
  await page.click('text=રીસેટ · Reset…');
  await page.click('text=નમૂનાની કંકોત્રી પર રીસેટ');
  await page.waitForTimeout(800);
  ok(await pv().locator('.hero .nm').count() === 3, 'reset brings back the sample invitation');

  await browser.close();
  console.log(`\n${passed} passed, ${failed} failed. Screenshots in ${OUT}`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
