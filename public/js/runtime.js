/* Kankotri invitation runtime.
   This one function renders the invitation from project data. The editor preview runs it inside an
   iframe, and the HTML export copies its source (KankotriRuntime.toString()) into the exported file,
   so the preview and the published invitation are built by exactly the same code.
   It must stay self-contained: no references to anything outside this function. */
function KankotriRuntime(win, doc) {
  'use strict';

  var FONTS = {
    'Noto Sans Gujarati': ['400;600;700', 'sans-serif'],
    'Noto Serif Gujarati': ['400;600;700;800', 'serif'],
    'Hind Vadodara': ['400;600;700', 'sans-serif'],
    'Mukta Vaani': ['400;600;700', 'sans-serif'],
    'Anek Gujarati': ['400;600;700', 'sans-serif'],
    'Baloo Bhai 2': ['400;600;700', 'sans-serif'],
    'Rasa': ['400;600;700', 'serif'],
    'Shrikhand': ['400', 'serif'],
    'Farsan': ['400', 'serif'],
    'Kumar One': ['400', 'serif'],
    'Noto Sans Devanagari': ['400;600;700', 'sans-serif'],
    'Tiro Devanagari Hindi': ['400', 'serif'],
    'Playfair Display': ['400;700', 'serif'],
    'Cormorant Garamond': ['400;600;700', 'serif'],
    'Poppins': ['400;600;700', 'sans-serif'],
    'Great Vibes': ['400', 'cursive'],
    'Noto Serif Devanagari': ['400;600;700', 'serif'],
    'Noto Sans Bengali': ['400;600;700', 'sans-serif'],
    'Noto Serif Bengali': ['400;600;700', 'serif'],
    'Noto Sans Tamil': ['400;600;700', 'sans-serif'],
    'Noto Serif Tamil': ['400;600;700', 'serif'],
    'Noto Sans Telugu': ['400;600;700', 'sans-serif'],
    'Noto Serif Telugu': ['400;600;700', 'serif'],
    'Noto Sans Kannada': ['400;600;700', 'sans-serif'],
    'Noto Serif Kannada': ['400;600;700', 'serif'],
    'Noto Sans Malayalam': ['400;600;700', 'sans-serif'],
    'Noto Serif Malayalam': ['400;600;700', 'serif'],
    'Noto Sans Gurmukhi': ['400;600;700', 'sans-serif'],
    'Noto Serif Gurmukhi': ['400;600;700', 'serif'],
    'Noto Sans Oriya': ['400;600;700', 'sans-serif'],
    'Noto Serif Oriya': ['400;600;700', 'serif'],
    'Noto Nastaliq Urdu': ['400;600;700', 'serif'],
    'Noto Sans Ol Chiki': ['400;600;700', 'sans-serif'],
    'Noto Sans Meetei Mayek': ['400;600;700', 'sans-serif'],
    'System': ['', 'sans-serif']
  };

  var S = { p: null, opts: {}, imgCache: {}, auto: false, pos: 0, raf: 0, last: 0, idleT: 0, cdT: 0, io: null, petalKey: '', fontUrl: '', booted: false, gateOpen: false };

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* Plain text with **bold** and line breaks. */
  function fmt(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  }
  function num(v, d) { v = parseFloat(v); return isNaN(v) ? d : v; }
  function asciiDigits(s) {
    return String(s || '').replace(/[\u0AE6-\u0AEF]/g, function (c) { return c.charCodeAt(0) - 0x0AE6; })
      .replace(/[\u0966-\u096F]/g, function (c) { return c.charCodeAt(0) - 0x0966; });
  }
  function phone(v, cc, intl) {
    var s = asciiDigits(v).trim(), plus = s.charAt(0) === '+';
    var d = s.replace(/\D/g, '');
    if (!intl) return (plus ? '+' : '') + d;
    if (plus) return d;
    if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
    if (d.length === 10 && cc) d = String(cc).replace(/\D/g, '') + d;
    return d;
  }
  function safeUrl(u) {
    u = String(u || '').trim();
    if (!u) return '';
    if (/^(https?:|tel:|mailto:|sms:|geo:|whatsapp:)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return ''; /* blocks javascript: and other schemes */
    return 'https://' + u.replace(/^\/+/, '');
  }
  function hexRgb(h) {
    h = String(h || '#000').replace('#', '');
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    var n = parseInt(h.slice(0, 6), 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(',');
  }
  function fontStack(name) {
    var f = FONTS[name];
    if (!f || name === 'System') return 'system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans Gujarati","Noto Sans Devanagari",sans-serif';
    return "'" + name + "'," + f[1];
  }
  function fontUrl(t) {
    var fam = [];
    [t.fonts.body, t.fonts.heading].forEach(function (n) {
      var f = FONTS[n];
      if (!f || !f[0]) return;
      var q = 'family=' + n.replace(/ /g, '+') + ':wght@' + f[0];
      if (fam.indexOf(q) < 0) fam.push(q);
    });
    return fam.length ? 'https://fonts.googleapis.com/css2?' + fam.join('&') + '&display=swap' : '';
  }
  function shareUrl(p) {
    var u = (p.share && p.share.publicUrl) || '';
    if (!u && /^https?:/.test(win.location.protocol) && !S.opts.preview) u = win.location.href.split('#')[0];
    return u;
  }
  function guestName() {
    var m = /[?#&]to=([^&#]+)/.exec(win.location.search + win.location.hash);
    if (!m) return '';
    try { return decodeURIComponent(m[1].replace(/\+/g, ' ')).slice(0, 60); } catch (e) { return ''; }
  }

  /* Image data URLs become blob URLs once, so live re-renders stay fast. */
  function srcFor(id, src) {
    if (!src) return '';
    var c = S.imgCache[id];
    if (c && c.src === src) return c.url;
    var url = src;
    try {
      if (/^data:/.test(src) && win.Blob && win.URL && URL.createObjectURL) {
        var parts = src.split(','), mime = /data:([^;]+)/.exec(parts[0])[1], bin = atob(parts[1]);
        var arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        url = URL.createObjectURL(new Blob([arr], { type: mime }));
      }
    } catch (e) { url = src; }
    if (c && c.url !== c.src) { try { URL.revokeObjectURL(c.url); } catch (e) { } }
    S.imgCache[id] = { src: src, url: url };
    return url;
  }

  var SHAPES = {
    arch: ['999px 999px 22px 22px', '999px 999px 18px 18px'],
    circle: ['50%', '50%'],
    rounded: ['22px', '18px'],
    square: ['4px', '0'],
    none: ['0', '0']
  };

  function imgHTML(im, p, extra) {
    if (!im || !im.id || !p.images[im.id]) return '';
    var rec = p.images[im.id];
    var shape = SHAPES[im.shape] || SHAPES.arch;
    var frame = im.frame && im.shape !== 'none';
    var w = num(im.w, 210), pct = num(im.pct, 75), z = num(im.zoom, 100) / 100;
    var pos = num(im.px, 50) + '% ' + num(im.py, 15) + '%';
    var align = im.align === 'left' ? 'margin-left:0;margin-right:auto;' : im.align === 'right' ? 'margin-left:auto;margin-right:0;' : '';
    var ar = im.ar && im.ar !== 'auto' ? 'aspect-ratio:' + im.ar + ';' : '';
    var imgStyle = 'object-position:' + pos + ';' + (z !== 1 ? 'transform:scale(' + z + ');transform-origin:' + pos + ';' : '') + (ar ? '' : 'height:auto;');
    return '<div class="kk-img' + (frame ? ' fr' : '') + (extra ? ' ' + extra : '') + '" style="width:min(' + w + 'px,' + pct + '%);' + align + (frame ? 'border-radius:' + shape[0] + ';' : '') + '">' +
      '<div class="kk-imc" style="' + ar + 'border-radius:' + shape[1] + '"><img src="' + esc(srcFor(im.id, rec.src)) + '" alt="' + esc(rec.name || '') + '" decoding="async" style="' + imgStyle + '"></div></div>';
  }

  var BTN_AUTO = { map: 'primary', instagram: 'insta', call: 'outline', whatsapp: 'green', facebook: 'fb', youtube: 'yt', web: 'primary', email: 'outline', share: 'green' };
  function btnHref(b, p) {
    var v = String(b.value || '').trim(), cc = p.share && p.share.countryCode;
    switch (b.type) {
      case 'call': return v ? 'tel:' + phone(v, cc, false) : '';
      case 'whatsapp': return v ? 'https://wa.me/' + phone(v, cc, true) : '';
      case 'map': return !v ? '' : /^https?:/i.test(v) ? v : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(v);
      case 'instagram': return !v ? '' : /^(https?:|www\.|instagram\.com)/i.test(v) ? safeUrl(v) : 'https://www.instagram.com/' + v.replace(/^@/, '');
      case 'email': return v ? 'mailto:' + v : '';
      case 'share': return '#kk-share';
      default: return safeUrl(v);
    }
  }
  function btnHTML(b, p, cls) {
    var href = btnHref(b, p);
    var st = b.style && b.style !== 'auto' ? b.style : (BTN_AUTO[b.type] || 'primary');
    return '<a class="btn bt-' + st + (cls ? ' ' + cls : '') + '" data-kk-link="1" href="' + esc(href || '#') + '"' +
      (/^https?:/.test(href) ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + esc(b.label || '') + '</a>';
  }

  function headHTML(s, first) {
    if (!s.small && !s.heading) return '';
    var hs = num(s.headingSize, 0) ? ' style="font-size:' + num(s.headingSize, 1.65) + 'rem"' : '';
    return '<div class="sh"' + (first ? '' : '') + '>' + (s.small ? '<small>' + fmt(s.small) + '</small>' : '') +
      (s.heading || s.prefix || s.suffix ? '<h2 class="serif"' + hs + '>' + (s.prefix ? '<span class="side">' + fmt(s.prefix) + '</span> ' : '') + fmt(s.heading) + (s.suffix ? ' <span class="side">' + fmt(s.suffix) + '</span>' : '') + '</h2>' : '') +
      '<i></i></div>';
  }

  /* ---------- section renderers ---------- */
  var R = {};

  R.hero = function (s, p) {
    var h = '';
    if (s.topLine) h += '<div class="top">' + fmt(s.topLine) + '</div>';
    if (s.orn1) h += '<div class="orn">' + fmt(s.orn1) + '</div>';
    if (s.title) h += '<h1 class="serif gold">' + fmt(s.title) + '</h1>';
    if (s.orn2) h += '<div class="orn">' + fmt(s.orn2) + '</div>';
    h += imgHTML(s.image, p, 'hero-img');
    if (s.showCouples) {
      (p.couples || []).forEach(function (c) {
        if (c.showInHero === false) return;
        h += '<div class="nm serif">' + fmt(c.name1) + ' ' + fmt(c.joiner) + ' ' + fmt(c.name2) + '</div>';
      });
    }
    (s.lines || []).forEach(function (l) { if (l) h += '<div class="nm serif">' + fmt(l) + '</div>'; });
    if (s.dateLine) h += '<div class="date">' + fmt(s.dateLine) + '</div>';
    if (s.showCountdown && p.countdown && p.countdown.enabled) h += '<div class="cd" id="kk-cd"></div>';
    if (s.hint) h += '<div class="hint">' + fmt(s.hint) + '</div>';
    return { tag: 'header', cls: 'hero', html: h, raw: true };
  };

  R.couples = function (s, p) {
    var h = headHTML(s), cs = p.couples || [];
    h += '<div class="kk-grid">';
    cs.forEach(function (c) {
      h += '<div class="wc" data-item="' + esc(c.id) + '">' + imgHTML(c.image, p) +
        '<h3 class="serif">' + fmt(c.name1) + ' ' + fmt(c.joiner) + ' ' + fmt(c.name2) + '</h3>' +
        (c.description ? '<p>' + fmt(c.description) + '</p>' : '') +
        (c.date ? '<span class="dt">' + fmt(c.date) + '</span>' : '') + '</div>';
    });
    return { html: h + '</div>', grid: true };
  };

  R.events = function (s, p) {
    var h = headHTML(s) + '<div class="tl">';
    (s.items || []).forEach(function (e) {
      h += '<div class="ev' + (s.reveal !== false && p.animation.reveal ? ' rv' : '') + '"><b>' + (e.icon ? fmt(e.icon) + ' ' : '') + fmt(e.title) + '</b>' +
        (e.details ? '<small>' + fmt(e.details) + '</small>' : '');
      var chips = (e.chips || []).filter(Boolean);
      if (chips.length) h += '<div class="chips">' + chips.map(function (c) { return '<span class="ch">' + fmt(c) + '</span>'; }).join('') + '</div>';
      if (e.mapUrl) h += '<a class="evmap" data-kk-link="1" href="' + esc(btnHref({ type: 'map', value: e.mapUrl }, p)) + '" target="_blank" rel="noopener noreferrer">' + esc(e.mapLabel || '📍') + '</a>';
      h += '</div>';
    });
    h += '</div>';
    if (s.note) h += '<div class="box note' + (p.animation.reveal ? ' rv' : '') + '">' + fmt(s.note) + '</div>';
    return { html: h };
  };

  R.blocks = function (s, p) {
    var h = headHTML(s), hadHead = !!h;
    (s.blocks || []).forEach(function (b, i) {
      var al = b.align ? ' style="text-align:' + esc(b.align) + '"' : '';
      if (b.heading && b.kind !== 'poem') h += '<div class="sh sub' + (hadHead || i ? '' : ' first') + '"><h2 class="serif">' + fmt(b.heading) + '</h2><i></i></div>';
      var items = (b.items || []).filter(function (x) { return String(x).trim(); });
      var list = '';
      if (items.length) {
        var ls = b.listStyle || 'bullets';
        list = '<ul class="ls-' + ls + (b.text ? ' after' : '') + '">' + items.map(function (x) { return '<li>' + fmt(x) + '</li>'; }).join('') + '</ul>';
      }
      if (b.kind === 'poem') {
        h += '<div class="kal' + (p.animation.reveal ? ' rv' : '') + '"' + al + '>' + (b.heading ? '<b class="serif kt">' + fmt(b.heading) + '</b><br>' : '') + fmt(b.text) + list + '</div>';
      } else if (b.kind === 'note') {
        h += '<div class="box note"' + al + '>' + fmt(b.text) + list + '</div>';
      } else if (b.kind === 'plain') {
        h += '<div class="plain"' + al + '>' + fmt(b.text) + list + '</div>';
      } else if (b.text || list) {
        h += '<div class="box"' + al + '>' + fmt(b.text) + list + '</div>';
      }
    });
    return { html: h };
  };

  R.business = function (s, p) {
    var h = headHTML(s) + '<div class="kk-grid">';
    (s.items || []).forEach(function (f) {
      h += '<div class="wc">' + imgHTML(f.logo, p, 'logo') + (f.name ? '<h3 class="serif">' + fmt(f.name) + '</h3>' : '') +
        (f.address ? '<p>' + fmt(f.address) + '</p>' : '') +
        (f.buttons || []).map(function (b) { return btnHTML(b, p); }).join('') + '</div>';
    });
    h += '</div>' + (s.buttons || []).map(function (b) { return btnHTML(b, p, 'big'); }).join('');
    return { html: h, grid: true };
  };

  R.contact = function (s, p) {
    return { html: headHTML(s) + (s.text ? '<div class="box" style="text-align:center">' + fmt(s.text) + '</div>' : '') + (s.items || []).map(function (b) { return btnHTML(b, p); }).join('') };
  };

  R.location = function (s, p) {
    var q = s.mapUrl && !/^https?:/i.test(s.mapUrl) ? s.mapUrl : (s.address || s.place || '');
    var h = headHTML(s) + '<div class="wc">' + (s.place ? '<h3 class="serif">' + fmt(s.place) + '</h3>' : '') + (s.address ? '<p>' + fmt(s.address) + '</p>' : '');
    if (s.embed && q) h += '<div class="mapf"><iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="map" src="https://maps.google.com/maps?q=' + encodeURIComponent(asciiDigits(q)) + '&z=15&output=embed"></iframe></div>';
    h += btnHTML({ type: 'map', value: s.mapUrl || q, label: s.buttonLabel || '📍', style: 'primary' }, p) + '</div>';
    return { html: h };
  };

  R.gallery = function (s, p) {
    var h = headHTML(s) + '<div class="gal" style="grid-template-columns:repeat(' + Math.max(1, Math.min(4, num(s.columns, 2))) + ',1fr)">';
    (s.items || []).forEach(function (g) {
      if (!g.image || !p.images[g.image.id]) return;
      var im = Object.assign({}, g.image, { w: 2000, pct: 100, shape: s.shape || 'rounded', ar: s.ar || '1/1', frame: false });
      if (im.shape === 'none') im.shape = 'square';
      h += '<figure data-full="' + esc(g.image.id) + '">' + imgHTML(im, p) + (g.caption ? '<figcaption>' + fmt(g.caption) + '</figcaption>' : '') + '</figure>';
    });
    return { html: h + '</div>' };
  };

  R.footer = function (s) {
    return { tag: 'footer', cls: 'ft', html: (s.line1 ? '<div class="serif gold l1">' + fmt(s.line1) + '</div>' : '') + (s.line2 ? '<div class="l2">' + fmt(s.line2) + '</div>' : ''), raw: true };
  };

  /* ---------- CSS ---------- */
  function css(p) {
    var t = p.theme, c = t.colors, f = t.fonts, L = t.layout, g = t.gate;
    var gr = hexRgb(c.gold), mr = hexRgb(c.maroon), sh = num(L.shadow, 12) / 100;
    var cols = Math.max(1, Math.min(3, num(L.desktopColumns, 1)));
    var v = ':root{--m:' + c.maroon + ';--md:' + c.maroonDark + ';--g:' + c.gold + ';--gs:' + c.goldSoft + ';--p:' + c.paper + ';--ink:' + c.ink + ';--mu:' + c.muted +
      ';--alt:' + c.altBg + ';--card:' + c.cardBg + ';--ct:' + c.cardText + ';--cr:' + c.cream + ';--h1:' + c.heroFrom + ';--h2:' + c.heroTo +
      ';--gt1:' + c.goldText1 + ';--gt2:' + c.goldText2 + ';--n1:' + c.noteFrom + ';--n2:' + c.noteTo + ';--chip:' + c.chipBg + ';--bb:' + c.boxBorder +
      ';--ga:' + gr + ';--ma:' + mr + ';--sh:' + sh + ';--r:' + num(L.radius, 20) + 'px;--bw:' + num(L.borderWidth, 1.5) + 'px;--cp:' + num(L.cardPadding, 18) + 'px' +
      ';--cw:' + num(L.contentWidth, 560) + 'px;--py:' + num(L.sectionPadY, 48) + 'px;--px:' + num(L.sectionPadX, 20) + 'px;--ta:' + (L.textAlign || 'center') +
      ';--fb:' + fontStack(f.body) + ';--fh:' + fontStack(f.heading) + ';--hw:' + num(f.headingWeight, 700) + ';--hs:' + num(f.headingScale, 1) +
      ';--d1:' + g.door1 + ';--d2:' + g.door2 + ';--s1:' + g.sealFrom + ';--s2:' + g.sealTo + ';--st:' + g.sealText + ';--gd:' + num(p.gate.duration, 1.6) + 's' +
      ';--ht:' + num(f.heroTitle, 2.8) + 'rem;--ns:' + num(f.nameSize, 1.7) + 'rem;--cols:' + cols + '}' +
      'html{font-size:' + num(f.baseSize, 16) + 'px}@media(max-width:600px){html{font-size:' + (num(f.baseSize, 16) * num(L.mobileScale, 100) / 100) + 'px}}' +
      (L.heroFrame === false ? '.hero:before{display:none}' : '') + (L.dividers === false ? '.sh i{display:none}' : '') +
      (cols > 1 ? '@media(min-width:900px){.in.has-grid{max-width:calc(var(--cw) * ' + (cols * 0.85).toFixed(2) + ')}.kk-grid{display:grid;grid-template-columns:repeat(' + cols + ',1fr);gap:16px;align-items:start}.kk-grid>.wc{margin-bottom:0}}' : '');
    return v;
  }

  var BASE_CSS = [
    ':root{color-scheme:light}*{box-sizing:border-box}',
    'html{scroll-padding-top:env(safe-area-inset-top,0px);background:var(--md);-webkit-text-size-adjust:100%}',
    'body{margin:0;font-family:var(--fb);color:var(--ink);background:var(--p);overflow-x:hidden;padding-top:env(safe-area-inset-top,0px)}',
    'body.lock{overflow:hidden;height:100%}',
    '.serif{font-family:var(--fh)}h1,h2,h3{font-weight:var(--hw)}',
    '.gold{background:linear-gradient(90deg,var(--gt1),var(--gt2),var(--gt1));-webkit-background-clip:text;background-clip:text;color:transparent}',
    /* gate */
    '#gate{position:fixed;inset:0;z-index:50;display:flex;cursor:pointer;background:var(--md);perspective:1400px}',
    '.door{flex:1;border:3px solid var(--g);transition:transform var(--gd) cubic-bezier(.7,0,.2,1),opacity var(--gd)}',
    '.ds-mandala .door{background:repeating-conic-gradient(from 0deg at 50% 50%,var(--d1) 0 10deg,var(--d2) 10deg 20deg)}',
    '.ds-stripes .door{background:repeating-linear-gradient(45deg,var(--d1) 0 14px,var(--d2) 14px 28px)}',
    '.ds-plain .door{background:linear-gradient(160deg,var(--d1),var(--d2))}',
    '.ds-royal .door{background:radial-gradient(circle at 50% 50%,transparent 0 30%,rgba(var(--ga),.35) 30.5% 31.5%,transparent 32%),radial-gradient(circle at 50% 50%,var(--d1),var(--d2))}',
    '.door.l{border-right-width:2px}.door.r{border-left-width:2px}',
    '#gate.open.an-doors .l{transform:translateX(-101%)}#gate.open.an-doors .r{transform:translateX(101%)}',
    '.an-swing .l{transform-origin:left center}.an-swing .r{transform-origin:right center}#gate.open.an-swing .l{transform:rotateY(-100deg)}#gate.open.an-swing .r{transform:rotateY(100deg)}',
    '#gate.open.an-curtain .door{transform:translateY(-101%)}',
    '#gate.open.an-fade .door{opacity:0}',
    '#gate.open.an-zoom .door{transform:scale(1.7);opacity:0}',
    '#gate.open{pointer-events:none;transition:opacity .6s calc(var(--gd) - .2s);opacity:0}',
    '.gc{position:absolute;inset:0;display:grid;place-content:center;text-align:center;color:var(--gs);padding:20px;transition:opacity .5s}',
    '#gate.open .gc{opacity:0}',
    '.gc .gt{font-size:.85rem}.gc .guest{font-size:1.05rem;margin-top:12px;color:var(--cr)}',
    '.gc h1{font-size:2.3rem;margin:10px 0 4px;color:var(--cr)}',
    '.seal{width:104px;height:104px;margin:18px auto;border-radius:50%;background:radial-gradient(circle at 35% 30%,var(--s1),var(--s2));display:grid;place-items:center;color:var(--st);font-weight:700;box-shadow:0 0 0 8px rgba(var(--ga),.25),0 0 40px rgba(var(--ga),.5)}',
    '.seal.pulse{animation:pu 2s infinite}@keyframes pu{50%{transform:scale(1.07)}}',
    '.gc .gh{font-size:.95rem}',
    /* hero */
    '.hero{min-height:100vh;min-height:100svh;background:radial-gradient(circle at 50% 30%,var(--h1),var(--h2) 75%);color:var(--gs);text-align:center;padding:60px 22px 40px;display:flex;flex-direction:column;justify-content:center;align-items:center;position:relative;overflow:hidden}',
    '.hero:before{content:"";position:absolute;inset:14px;border:2px solid var(--g);border-radius:22px;box-shadow:inset 0 0 0 6px var(--md),inset 0 0 0 7px var(--g);pointer-events:none}',
    '.hero>*{position:relative;z-index:1}.hero .top{font-size:.9rem}.hero .date{margin-top:8px}',
    '.hero h1{font-size:var(--ht);margin:6px 0;line-height:1.2}',
    '.hero .nm{font-size:var(--ns);line-height:1.5;margin:6px 0;color:var(--cr)}',
    '.orn{color:var(--g);letter-spacing:.5em;font-size:1.1rem;margin:10px 0}',
    '.cd{display:flex;gap:10px;margin-top:20px;flex-wrap:wrap;justify-content:center}',
    '.cd div{background:rgba(255,255,255,.08);border:1px solid var(--g);border-radius:14px;padding:10px 12px;min-width:64px}',
    '.cd b{display:block;font-size:1.5rem;color:var(--cr)}.cd span{font-size:.72rem}.cd .done{min-width:0;padding:10px 18px}',
    '.hint{margin-top:26px;font-size:.8rem;opacity:.8;animation:bn 1.6s infinite}@keyframes bn{50%{transform:translateY(7px)}}',
    /* images */
    '.kk-img{margin:6px auto 14px;position:relative;z-index:1}',
    '.kk-img.fr{padding:6px;background:linear-gradient(135deg,var(--gt2),var(--gt1));box-shadow:0 0 0 4px rgba(var(--ga),.25),0 16px 34px rgba(0,0,0,.5)}',
    '.kk-imc{overflow:hidden}.kk-imc img{display:block;width:100%;height:100%;object-fit:cover}',
    '.kk-img.logo{margin-bottom:6px}',
    /* sections */
    'section.s{padding:var(--py) var(--px);position:relative;background:var(--p);color:var(--ink)}',
    'section.s>.in{max-width:var(--cw);margin:0 auto;position:relative;z-index:1}',
    'section.bg-alt{background:var(--alt)}',
    'section.bg-dark{background:radial-gradient(circle at 50% 30%,var(--h1),var(--h2) 85%);color:var(--gs)}section.bg-dark .sh h2{color:var(--cr)}section.bg-dark .sh small{color:var(--gs)}',
    'section.s .bgimg{position:absolute;inset:0;background-size:cover;background-position:center;z-index:0}section.s .bgov{position:absolute;inset:0;z-index:0}',
    '.sh{text-align:center;margin-bottom:22px}.sh.sub{margin-top:34px}.sh.sub.first{margin-top:0}',
    '.sh small{color:var(--mu);font-size:.8rem;letter-spacing:.15em}',
    '.sh h2{margin:4px 0 0;font-size:calc(1.65rem * var(--hs));color:var(--m)}.sh .side{font-size:.62em;color:var(--gt1)}',
    '.sh i{display:block;width:90px;height:3px;margin:10px auto 0;background:linear-gradient(90deg,transparent,var(--g),transparent)}',
    '.wc{background:var(--card);border:var(--bw) solid var(--g);border-radius:var(--r);padding:var(--cp);margin-bottom:16px;text-align:center;box-shadow:0 10px 26px rgba(var(--ma),var(--sh));position:relative}',
    '.wc h3{margin:0 0 6px;font-size:calc(1.35rem * var(--hs));color:var(--m)}',
    '.wc p{margin:0 0 10px;font-size:.93rem;line-height:1.7;color:var(--ct)}',
    '.dt{display:inline-block;background:var(--m);color:var(--gs);padding:6px 16px;border-radius:999px;font-weight:700;font-size:.9rem}',
    '.tl{position:relative;padding-left:26px;border-left:3px solid var(--g);margin-left:8px}',
    '.ev{position:relative;margin-bottom:16px;background:var(--card);border-radius:calc(var(--r) * .7);padding:11px 14px;box-shadow:0 4px 14px rgba(var(--ma),calc(var(--sh) * .8));text-align:left}',
    '.ev:before{content:"";position:absolute;left:-36px;top:16px;width:14px;height:14px;border-radius:50%;background:var(--m);border:3px solid var(--g)}',
    '.ev b{color:var(--m)}.ev small{display:block;color:var(--mu);margin-top:2px}',
    '.chips{margin-top:7px;display:flex;flex-wrap:wrap;gap:6px}',
    '.ch{background:var(--chip);border:1px solid var(--g);color:var(--m);border-radius:999px;padding:2px 10px;font-size:.78rem;font-weight:600}',
    '.evmap{display:inline-block;margin-top:8px;background:var(--m);color:var(--cr);padding:8px 16px;border-radius:999px;font-weight:700;font-size:.85rem;text-decoration:none}',
    '.box{background:var(--card);border:1px solid var(--bb);border-radius:calc(var(--r) * .8);padding:14px 16px;margin-bottom:12px;line-height:1.75;font-size:.93rem;text-align:left;color:var(--ink)}',
    '.box b{color:var(--m)}.plain{line-height:1.8;margin-bottom:12px}',
    '.box ul{margin:6px 0 0;padding-left:18px}.box ul.ls-center{list-style:none;padding:0;margin:0;line-height:1.9;text-align:center}.box ul.ls-plain{list-style:none;padding:0;margin:0}.box ul.after{margin-top:8px}',
    '.kal ul{list-style:none;padding:0;margin:6px 0 0}',
    '.note{background:linear-gradient(135deg,var(--n1),var(--n2));text-align:center;font-weight:600;color:var(--md)}',
    '.kal{background:radial-gradient(circle,var(--h1),var(--h2));color:var(--gs);text-align:center;border-radius:var(--r);padding:24px 18px;line-height:1.9;border:2px solid var(--g);margin-bottom:12px}',
    '.kal b{color:var(--cr)}.kal .kt{font-size:1.3rem}',
    '.btn{display:block;text-align:center;text-decoration:none;padding:14px;border-radius:14px;font-weight:700;margin-bottom:10px}',
    '.bt-primary{background:var(--m);color:var(--cr)}.bt-insta{background:linear-gradient(45deg,#f09433,#dc2743,#bc1888);color:#fff}',
    '.bt-outline{background:var(--card);color:var(--m);border:2px solid var(--g)}.bt-green{background:#1fa855;color:#fff}.bt-fb{background:#1877f2;color:#fff}.bt-yt{background:#e62117;color:#fff}.bt-gold{background:linear-gradient(135deg,var(--gt2),var(--gt1));color:var(--md)}',
    '.btn.big{font-size:1.05rem}',
    '.mapf{border-radius:14px;overflow:hidden;border:1px solid var(--bb);margin:6px 0 12px;aspect-ratio:4/3}.mapf iframe{width:100%;height:100%;border:0;display:block}',
    '.gal{display:grid;gap:10px}.gal figure{margin:0;cursor:zoom-in}.gal .kk-img{margin:0}.gal figcaption{font-size:.8rem;color:var(--mu);text-align:center;margin-top:4px}',
    '#kk-lb{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.88);display:grid;place-items:center;padding:16px;cursor:zoom-out}#kk-lb img{max-width:100%;max-height:100%;border-radius:10px}',
    '.kk-brand{background:var(--md);text-align:center;padding:0 16px calc(84px + env(safe-area-inset-bottom,0px));margin-top:-70px;position:relative}.kk-brand a{display:inline-block;padding:10px 20px;border-radius:999px;border:1.5px solid var(--g);color:var(--cr);text-decoration:none;font-weight:700;font-size:.92rem;background:rgba(var(--ga),.12)}',
    'footer.ft{background:var(--md);color:var(--gs);text-align:center;padding:30px 20px calc(80px + env(safe-area-inset-bottom,0px));font-size:.9rem}footer.ft .l1{font-size:1.5rem}footer.ft .l2{margin-top:6px}',
    /* reveal, petals, player */
    '.rv{opacity:0;transform:translateY(34px);transition:opacity .9s,transform .9s}.rv.in{opacity:1;transform:none}',
    '.kk-instant .rv{transition:none!important}',
    '.pt{position:fixed;top:-30px;z-index:5;pointer-events:none;animation:fall linear infinite}@keyframes fall{to{transform:translateY(110vh) rotate(360deg)}}',
    '#pl,#kk-wa{position:fixed;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:40;border:2px solid var(--g);border-radius:999px;padding:11px 18px;font:700 .9rem var(--fb);box-shadow:0 8px 20px rgba(0,0,0,.4);cursor:pointer}',
    '#pl{right:14px;background:var(--m);color:var(--gs);display:none}#kk-wa{left:14px;background:#1fa855;color:#fff;text-decoration:none}',
    '.kk-pv [data-sec]{cursor:pointer}.kk-pv [data-sec]:hover{outline:2px dashed rgba(var(--ga),.9);outline-offset:-4px}.kk-pv [data-sec].kk-sel{outline:3px solid var(--g);outline-offset:-4px}',
    '@media (prefers-reduced-motion:reduce){.pt{display:none}.hint,.seal.pulse{animation:none}}'
  ].join('\n');

  /* ---------- rendering ---------- */
  function sectionHTML(s, p) {
    var r = R[s.type];
    if (!r) return '';
    var o = r(s, p);
    var bg = s.bg || 'default', style = '', inner = '';
    if (bg === 'custom' && s.bgColor) style += 'background:' + esc(s.bgColor) + ';';
    if (s.textColor) style += 'color:' + esc(s.textColor) + ';';
    if (num(s.padY, 0)) style += 'padding-top:' + num(s.padY, 0) + 'px;padding-bottom:' + num(s.padY, 0) + 'px;';
    if (s.align) style += 'text-align:' + esc(s.align) + ';';
    if (s.bgImage && s.bgImage.id && p.images[s.bgImage.id]) {
      inner += '<div class="bgimg" style="background-image:url(\'' + esc(srcFor(s.bgImage.id, p.images[s.bgImage.id].src)) + '\')"></div>' +
        '<div class="bgov" style="background:' + (bg === 'dark' ? 'var(--h2)' : bg === 'alt' ? 'var(--alt)' : bg === 'custom' && s.bgColor ? esc(s.bgColor) : 'var(--p)') + ';opacity:' + (num(s.bgOverlay, 60) / 100) + '"></div>';
    }
    var rv = s.reveal !== false && p.animation.reveal && !o.raw ? ' rv' : '';
    if (o.raw) {
      return '<' + o.tag + ' class="' + o.cls + '" id="sec-' + esc(s.id) + '" data-sec="' + esc(s.id) + '" style="' + style + '">' + inner + o.html + '</' + o.tag + '>';
    }
    return '<section class="s bg-' + esc(bg) + rv + '" id="sec-' + esc(s.id) + '" data-sec="' + esc(s.id) + '" style="' + style + '">' + inner +
      '<div class="in' + (o.grid ? ' has-grid' : '') + '">' + o.html + '</div></section>';
  }

  function bodyHTML(p) {
    var h = (p.sections || []).filter(function (s) { return s.visible !== false; }).map(function (s) { return sectionHTML(s, p); }).join('\n');
    /* "Make my kankotri" link, added by the sharing server */
    if (p.brand && p.brand.url) h += '<div class="kk-brand"><a href="' + esc(safeUrl(p.brand.url)) + '" target="_blank" rel="noopener">' + esc(p.brand.label || '💌 મારી કંકોત્રી બનાવો') + '</a></div>';
    return h;
  }

  function gateHTML(p) {
    var g = p.gate, gn = guestName();
    return '<div id="gate" class="ds-' + esc(g.style || 'mandala') + ' an-' + esc(g.animation || 'doors') + '" role="button" tabindex="0" aria-label="open">' +
      '<div class="door l"></div><div class="door r"></div><div class="gc">' +
      (g.topLine ? '<div class="gt">' + fmt(g.topLine) + '</div>' : '') +
      (gn ? '<div class="guest">' + esc(g.guestPrefix || '') + ' ' + esc(gn) + '</div>' : '') +
      (g.title ? '<h1 class="serif">' + fmt(g.title) + '</h1>' : '') + (g.subtitle ? '<div>' + fmt(g.subtitle) + '</div>' : '') +
      '<div class="seal' + (g.sealPulse !== false ? ' pulse' : '') + '">' + fmt(g.sealText) + '</div>' + (g.hint ? '<div class="gh">' + fmt(g.hint) + '</div>' : '') +
      '</div></div>';
  }

  function ensureHead(p) {
    var st = doc.getElementById('kk-base');
    if (!st) { st = doc.createElement('style'); st.id = 'kk-base'; st.textContent = BASE_CSS; doc.head.appendChild(st); }
    var tv = doc.getElementById('kk-theme');
    if (!tv) { tv = doc.createElement('style'); tv.id = 'kk-theme'; doc.head.appendChild(tv); }
    tv.textContent = css(p).replace(/</g, '\\3C ');
    var fu = fontUrl(p.theme);
    if (fu !== S.fontUrl) {
      S.fontUrl = fu;
      var ln = doc.getElementById('kk-fonts');
      if (!ln) { ln = doc.createElement('link'); ln.id = 'kk-fonts'; ln.rel = 'stylesheet'; doc.head.appendChild(ln); }
      if (fu) ln.href = fu; else ln.removeAttribute('href');
    }
    if (p.meta && p.meta.title) doc.title = p.meta.title;
    doc.documentElement.lang = p.lang || 'gu';
  }

  function petals(p) {
    var a = p.animation.petals || {};
    var key = JSON.stringify(a);
    if (key === S.petalKey) return;
    S.petalKey = key;
    Array.prototype.slice.call(doc.querySelectorAll('.pt')).forEach(function (e) { e.remove(); });
    if (!a.enabled) return;
    var sym = String(a.symbols || '🌸').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    if (!sym.length) sym = ['🌸'];
    var n = Math.max(0, Math.min(80, num(a.count, 14))), sp = Math.max(10, num(a.speed, 100)) / 100, sz = num(a.size, 100) / 100;
    for (var i = 0; i < n; i++) {
      var e = doc.createElement('span');
      e.className = 'pt';
      e.textContent = sym[i % sym.length];
      e.style.left = (Math.random() * 100) + 'vw';
      e.style.fontSize = ((12 + Math.random() * 12) * sz) + 'px';
      e.style.animationDuration = ((9 + Math.random() * 9) / sp) + 's';
      e.style.animationDelay = (-Math.random() * 12 / sp) + 's';
      doc.body.appendChild(e);
    }
  }

  function countdown(p) {
    clearInterval(S.cdT);
    var el = doc.getElementById('kk-cd'), c = p.countdown;
    if (!el || !c || !c.enabled) return;
    var m = /(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(c.target || '');
    if (!m) { el.innerHTML = ''; return; }
    var target = new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), 0);
    var L = c.labels || {};
    function tick() {
      var t = target - new Date();
      if (t <= 0) { el.innerHTML = c.doneText ? '<div class="done"><b style="font-size:1rem">' + fmt(c.doneText) + '</b></div>' : ''; clearInterval(S.cdT); return; }
      var parts = [[Math.floor(t / 864e5), L.d], [Math.floor(t % 864e5 / 36e5), L.h]];
      if (c.showMinutes || c.showSeconds) parts.push([Math.floor(t % 36e5 / 6e4), L.m]);
      if (c.showSeconds) parts.push([Math.floor(t % 6e4 / 1e3), L.s]);
      el.innerHTML = parts.map(function (x) { return '<div><b>' + x[0] + '</b><span>' + esc(x[1] || '') + '</span></div>'; }).join('');
    }
    tick();
    S.cdT = setInterval(tick, c.showSeconds ? 1000 : 30000);
  }

  function reveal(instant) {
    if (S.io) S.io.disconnect();
    var els = doc.querySelectorAll('.rv');
    if (instant || !('IntersectionObserver' in win)) {
      doc.body.classList.add('kk-instant');
      Array.prototype.forEach.call(els, function (e) { e.classList.add('in'); });
      setTimeout(function () { doc.body.classList.remove('kk-instant'); }, 50);
      return;
    }
    S.io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); S.io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    Array.prototype.forEach.call(els, function (e) { S.io.observe(e); });
  }

  /* ---------- auto scroll ---------- */
  function pl() { return doc.getElementById('pl'); }
  function as() { return (S.p && S.p.animation.autoScroll) || {}; }
  function step(ts) {
    if (!S.auto) return;
    var dt = S.last ? Math.min(ts - S.last, 50) : 16;
    S.last = ts;
    S.pos += dt * num(as().speed, 45) / 1000;
    win.scrollTo(0, S.pos);
    var max = doc.documentElement.scrollHeight - win.innerHeight;
    if (S.pos >= max) { stopAuto(); return; }
    S.raf = win.requestAnimationFrame(step);
  }
  function startAuto() {
    if (S.auto) return;
    clearTimeout(S.idleT);
    S.auto = true; S.pos = win.scrollY; S.last = 0;
    var b = pl(); if (b) b.textContent = as().pauseLabel || '⏸';
    S.raf = win.requestAnimationFrame(step);
  }
  function stopAuto(byUser) {
    S.auto = false;
    win.cancelAnimationFrame(S.raf);
    var b = pl(); if (b) b.textContent = as().playLabel || '▶';
    clearTimeout(S.idleT);
    var ra = num(as().resumeAfter, 0);
    if (byUser && ra > 0 && as().enabled) S.idleT = setTimeout(startAuto, ra * 1000);
  }
  function toggleAuto() { if (S.auto) stopAuto(); else startAuto(); }
  function userInput() { if (S.auto) stopAuto(true); else if (S.idleT) { clearTimeout(S.idleT); var ra = num(as().resumeAfter, 0); if (ra > 0) S.idleT = setTimeout(startAuto, ra * 1000); } }

  function afterOpen() {
    var a = as();
    var b = pl();
    if (a.enabled && a.showButton !== false && b) { b.style.display = 'block'; b.textContent = a.pauseLabel || '⏸'; }
    if (a.enabled && (!S.opts.preview || S.opts.play)) setTimeout(startAuto, num(a.startDelay, 1.8) * 1000);
  }

  function openGate() {
    var g = doc.getElementById('gate');
    if (!g || g.classList.contains('open')) return;
    g.classList.add('open');
    var d = num(S.p.gate.duration, 1.6) * 1000;
    setTimeout(function () {
      doc.body.classList.remove('lock');
      g.style.display = 'none';
      S.gateOpen = true;
      afterOpen();
    }, d + 400);
  }

  function share() {
    var p = S.p, u = shareUrl(p), text = (p.share.whatsappText || p.meta.title || '') + (u ? '\n' + u : '');
    if (navigator.share && !S.opts.preview) {
      navigator.share({ title: p.meta.title || '', text: p.share.whatsappText || '', url: u || undefined }).catch(function () { });
      return;
    }
    openLink('https://wa.me/?text=' + encodeURIComponent(text));
  }

  /* Opens links even when the invitation is shown inside a sandboxed frame. */
  function openLink(h) {
    if (h.indexOf('tel:') === 0 || h.indexOf('mailto:') === 0) {
      try { win.top.location.href = h; } catch (e) { win.location.href = h; }
      return;
    }
    var w = null;
    try { w = win.open(h, '_blank', 'noopener'); } catch (e) { }
    if (w) return;
    try { win.top.location.href = h; } catch (e) { win.location.href = h; }
  }

  function onClick(e) {
    var a = e.target.closest ? e.target.closest('a[data-kk-link],#kk-wa') : null;
    if (a) {
      var h = a.getAttribute('href') || '';
      e.preventDefault();
      if (h === '#kk-share' || a.id === 'kk-wa') { share(); return; }
      if (h && h !== '#') openLink(h);
      return;
    }
    var fig = e.target.closest ? e.target.closest('figure[data-full]') : null;
    if (fig && S.p.images[fig.getAttribute('data-full')]) {
      var lb = doc.createElement('div');
      lb.id = 'kk-lb';
      lb.innerHTML = '<img alt="" src="' + esc(srcFor(fig.getAttribute('data-full'), S.p.images[fig.getAttribute('data-full')].src)) + '">';
      lb.onclick = function () { lb.remove(); };
      doc.body.appendChild(lb);
      return;
    }
    if (S.opts.preview && win.parent !== win) {
      var sec = e.target.closest ? e.target.closest('[data-sec]') : null;
      if (sec) win.parent.postMessage({ kk: 'select', id: sec.getAttribute('data-sec') }, '*');
    }
  }

  function render(p, opts) {
    var first = !S.booted;
    S.p = p;
    S.opts = opts || S.opts || {};
    ensureHead(p);
    var root = doc.getElementById('kk-root');
    if (!root) { root = doc.createElement('div'); root.id = 'kk-root'; doc.body.insertBefore(root, doc.body.firstChild); }
    var y = win.scrollY;
    root.innerHTML = bodyHTML(p);
    doc.body.classList.toggle('kk-pv', !!S.opts.preview);

    /* floating buttons */
    var b = pl();
    if (!b) {
      b = doc.createElement('button'); b.id = 'pl'; b.type = 'button';
      b.onclick = toggleAuto;
      doc.body.appendChild(b);
    }
    b.textContent = S.auto ? (as().pauseLabel || '⏸') : (as().playLabel || '▶');
    if (!as().enabled || as().showButton === false) b.style.display = 'none';
    else if (S.gateOpen) b.style.display = 'block';
    var wa = doc.getElementById('kk-wa');
    if (p.share && p.share.floatingWhatsApp) {
      if (!wa) { wa = doc.createElement('a'); wa.id = 'kk-wa'; wa.href = '#kk-share'; doc.body.appendChild(wa); }
      wa.textContent = p.share.floatingLabel || '💬';
    } else if (wa) wa.remove();

    petals(p);
    countdown(p);
    reveal(!first && !S.opts.animateReveal);
    if (!first) win.scrollTo(0, y);
    if (S.opts.selected) select(S.opts.selected, false);
    S.booted = true;
  }

  function select(id, scroll) {
    Array.prototype.forEach.call(doc.querySelectorAll('.kk-sel'), function (e) { e.classList.remove('kk-sel'); });
    var el = doc.getElementById('sec-' + id);
    if (!el) return;
    el.classList.add('kk-sel');
    if (scroll) { if (S.auto) stopAuto(); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }

  function boot(p, opts) {
    opts = opts || {};
    S.opts = opts;
    render(p, Object.assign({ animateReveal: true }, opts));
    S.opts.animateReveal = false;
    doc.addEventListener('click', onClick);
    ['touchstart', 'wheel', 'mousedown', 'keydown'].forEach(function (ev) {
      win.addEventListener(ev, function (e) { if (e.target && e.target.id === 'pl') return; userInput(); }, { passive: true });
    });
    var useGate = p.gate.enabled && (!opts.preview || opts.play);
    if (useGate) {
      doc.body.classList.add('lock');
      var w = doc.createElement('div');
      w.innerHTML = gateHTML(p);
      var g = w.firstChild;
      g.addEventListener('click', openGate);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') openGate(); });
      doc.body.appendChild(g);
    } else {
      doc.body.classList.remove('lock');
      S.gateOpen = true;
      afterOpen();
    }
    if (opts.preview) {
      win.addEventListener('message', function (e) {
        var d = e.data || {};
        if (d.kk === 'render') render(d.project, Object.assign({}, S.opts, d.opts || {}));
        if (d.kk === 'select') { S.opts.selected = d.id; select(d.id, d.scroll); }
      });
      if (win.parent !== win) win.parent.postMessage({ kk: 'ready' }, '*');
    }
  }

  /* A complete standalone HTML document for this project. */
  function documentHTML(p, runtimeSource, o) {
    o = o || {};
    var data = JSON.stringify(p).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    var fu = fontUrl(p.theme), m = p.meta || {};
    var firstImg = o.ogImage ? '<meta property="og:image" content="' + esc(o.ogImage) + '">\n<meta property="og:type" content="website">\n<meta name="twitter:card" content="summary_large_image">\n' : '';
    if (o.url) firstImg += '<meta property="og:url" content="' + esc(o.url) + '">\n';
    return '<!DOCTYPE html>\n<html lang="' + esc(p.lang || 'gu') + '">\n<head>\n<meta charset="UTF-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' +
      '<title>' + esc(m.title || '') + '</title>\n' +
      '<meta property="og:title" content="' + esc(m.ogTitle || m.title || '') + '">\n' +
      '<meta property="og:description" content="' + esc(m.description || '') + '">\n<meta name="description" content="' + esc(m.description || '') + '">\n' + firstImg +
      '<meta name="theme-color" content="' + esc(p.theme.colors.maroonDark) + '">\n' +
      '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
      (fu ? '<link id="kk-fonts" rel="stylesheet" href="' + esc(fu) + '">\n' : '') +
      '<style id="kk-base">' + BASE_CSS + '</style>\n<style id="kk-theme">' + css(p).replace(/</g, '\\3C ') + '</style>\n</head>\n' +
      '<body class="lock">\n<div id="kk-root"></div>\n<noscript><p style="padding:20px;text-align:center">' + esc(m.title || '') + ' — JavaScript ચાલુ કરો.</p></noscript>\n' +
      '<script>\n(' + runtimeSource + ')(window,document).boot(' + data + ');\n<\/script>\n</body>\n</html>\n';
  }

  var api = { boot: boot, render: render, select: select, documentHTML: documentHTML, FONTS: FONTS, fmt: fmt, esc: esc, btnHref: btnHref, phone: phone, fontUrl: fontUrl };
  win.Kankotri = api;
  return api;
}
/* Lets the sharing server (Cloudflare Worker) import the same renderer. */
if (typeof module === 'object' && module && module.exports) module.exports = KankotriRuntime;
