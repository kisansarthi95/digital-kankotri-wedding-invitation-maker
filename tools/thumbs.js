/* Makes the front-page picture of every design in every language.
   Serve the public folder first, for example:  cd public && python3 -m http.server 8811
   Then:  node tools/thumbs.js [http://localhost:8811] [lang ...]
   Writes public/img/designs/<lang>/<design>.jpg (Gujarati keeps public/img/designs/<design>.jpg). */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const I = require('../public/js/i18n.js');

const BASE = (process.argv[2] && /^https?:/.test(process.argv[2])) ? process.argv[2] : 'http://localhost:8811';
const only = process.argv.slice(2).filter(a => !/^https?:/.test(a));
const LANGS = (only.length ? only : I.LANGS.map(l => l[0])).filter(l => l !== 'gu');
const OUT = path.join(__dirname, '..', 'public', 'img', 'designs');

/* how each design is opened before the picture is taken */
const SHOTS = {
  classic: { width: 312 },
  suraj: { width: 312, tap: true },
  atelier: { width: 312 },
  blush: { width: 390, tap: true, hideFloating: true },
  haldi: { width: 312, tap: true, scroll: 170, hideFloating: true },
  ivory: { width: 312, tap: true, hideFloating: true }
};

(async () => {
  const browser = await chromium.launch();
  for (const lang of LANGS) {
    fs.mkdirSync(path.join(OUT, lang), { recursive: true });
    for (const [id, s] of Object.entries(SHOTS)) {
      const height = Math.round(s.width * 1.25);
      const ctx = await browser.newContext({ viewport: { width: s.width, height }, deviceScaleFactor: 468 / s.width });
      await ctx.addInitScript(l => { localStorage.setItem('kk_lang', l); }, lang);
      const page = await ctx.newPage();
      await page.goto(BASE + '/demo.html?d=' + id);
      await page.waitForTimeout(3000);
      if (s.tap) { await page.mouse.click(s.width / 2, height / 2); await page.waitForTimeout(3500); }
      /* the design runs in the page or in a same-origin frame inside it */
      await page.evaluate(o => {
        const wins = [window].concat([...document.querySelectorAll('iframe')].map(f => { try { return f.contentWindow; } catch (e) { return null; } }).filter(Boolean));
        wins.forEach(w => {
          try {
            if (o.scroll) w.scrollBy(0, o.scroll);
            if (o.hideFloating) w.document.querySelectorAll('button, a').forEach(e => {
              let fixed = false;
              for (let n = e; n && n.nodeType === 1; n = n.parentElement) if (w.getComputedStyle(n).position === 'fixed') { fixed = true; break; }
              if (fixed && e.getBoundingClientRect().top > w.innerHeight * 0.6) e.style.setProperty('display', 'none', 'important');
            });
          } catch (e) { }
        });
      }, s);
      await page.waitForTimeout(600);
      await page.screenshot({ path: path.join(OUT, lang, id + '.jpg'), type: 'jpeg', quality: 68 });
      await ctx.close();
    }
    console.log('✓ ' + lang);
  }
  await browser.close();
})();
