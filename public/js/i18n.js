/* Languages of the website, the builder and the invitations.
   The site is written in Gujarati. Every other language is a table that maps a short
   hash of the Gujarati text to its translation (public/i18n/<code>.js). Text the
   customer types is never translated: an invitation typed in English stays English.

   - KK.i18n.t(text, lang)       translate one text (digits become {0}, {1} … in the key)
   - KK.i18n.ui                  the language of the website and the builder
   - KK.i18n.deep(obj, lang)     translate every known text inside an object (the sample)
   - KK.i18n.picker(opts)        the "choose your language" window
   Works in the browser (window.KK.i18n) and in the Cloudflare Worker (module.exports). */
(function (root) {
  'use strict';
  var I = {};

  /* [code, own name, English name, language to fall back to, right-to-left] */
  I.LANGS = [
    ['gu', 'ગુજરાતી', 'Gujarati'],
    ['hi', 'हिन्दी', 'Hindi'],
    ['en', 'English', 'English'],
    ['mr', 'मराठी', 'Marathi', 'hi'],
    ['bn', 'বাংলা', 'Bengali'],
    ['ta', 'தமிழ்', 'Tamil'],
    ['te', 'తెలుగు', 'Telugu'],
    ['kn', 'ಕನ್ನಡ', 'Kannada'],
    ['ml', 'മലയാളം', 'Malayalam'],
    ['pa', 'ਪੰਜਾਬੀ', 'Punjabi'],
    ['or', 'ଓଡ଼ିଆ', 'Odia'],
    ['ur', 'اردو', 'Urdu', 'en', 1],
    ['as', 'অসমীয়া', 'Assamese', 'bn'],
    ['ne', 'नेपाली', 'Nepali', 'hi'],
    ['kok', 'कोंकणी', 'Konkani', 'mr'],
    ['mai', 'मैथिली', 'Maithili', 'hi'],
    ['sa', 'संस्कृतम्', 'Sanskrit', 'hi'],
    ['doi', 'डोगरी', 'Dogri', 'hi'],
    ['brx', 'बड़ो', 'Bodo', 'hi'],
    ['sd', 'سنڌي', 'Sindhi', 'ur', 1],
    ['ks', 'کٲشُر', 'Kashmiri', 'ur', 1],
    ['mni', 'মৈতৈলোন্', 'Manipuri', 'bn'],
    ['sat', 'ᱥᱟᱱᱛᱟᱲᱤ', 'Santali', 'hi']
  ];
  I.SOURCE = 'gu';
  /* the fonts an invitation in each language starts with: [body, headings] */
  I.FONTS = {
    gu: ['Noto Sans Gujarati', 'Noto Serif Gujarati'], en: ['Poppins', 'Playfair Display'],
    hi: ['Noto Sans Devanagari', 'Tiro Devanagari Hindi'], mr: ['Noto Sans Devanagari', 'Tiro Devanagari Hindi'],
    ne: ['Noto Sans Devanagari', 'Noto Serif Devanagari'], kok: ['Noto Sans Devanagari', 'Noto Serif Devanagari'],
    mai: ['Noto Sans Devanagari', 'Noto Serif Devanagari'], sa: ['Noto Sans Devanagari', 'Tiro Devanagari Hindi'],
    doi: ['Noto Sans Devanagari', 'Noto Serif Devanagari'], brx: ['Noto Sans Devanagari', 'Noto Serif Devanagari'],
    bn: ['Noto Sans Bengali', 'Noto Serif Bengali'], as: ['Noto Sans Bengali', 'Noto Serif Bengali'], mni: ['Noto Sans Bengali', 'Noto Serif Bengali'],
    ta: ['Noto Sans Tamil', 'Noto Serif Tamil'], te: ['Noto Sans Telugu', 'Noto Serif Telugu'], kn: ['Noto Sans Kannada', 'Noto Serif Kannada'],
    ml: ['Noto Sans Malayalam', 'Noto Serif Malayalam'], pa: ['Noto Sans Gurmukhi', 'Noto Serif Gurmukhi'], or: ['Noto Sans Oriya', 'Noto Serif Oriya'],
    ur: ['Noto Nastaliq Urdu', 'Noto Nastaliq Urdu'], sd: ['Noto Nastaliq Urdu', 'Noto Nastaliq Urdu'], ks: ['Noto Nastaliq Urdu', 'Noto Nastaliq Urdu'],
    sat: ['Noto Sans Ol Chiki', 'Noto Sans Ol Chiki']
  };
  I.dict = {};
  I.add = function (lang, table) { I.dict[lang] = Object.assign(I.dict[lang] || {}, table); };
  I.info = function (lang) { return I.LANGS.filter(function (l) { return l[0] === lang; })[0] || null; };
  I.valid = function (lang) { return !!I.info(lang); };
  I.rtl = function (lang) { var l = I.info(lang); return !!(l && l[4]); };
  /* gu → nothing; mr → mr, hi, en; ta → ta, en */
  I.chain = function (lang) {
    var out = [];
    while (lang && lang !== I.SOURCE && out.indexOf(lang) < 0) { out.push(lang); var l = I.info(lang); lang = l && l[3]; }
    if (out.length && out.indexOf('en') < 0) out.push('en');
    return out;
  };

  /* FNV-1a, 32 bit, base 36. */
  function hash(s) {
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(36);
  }
  I.hash = hash;

  var DIGITS = /[0-9\u0AE6-\u0AEF\u0966-\u096F]+/g;
  var PRE = /^[\s\uff0b\u2022\u00b7\u2713\u2714\u2192\u2190\u2191\u2193\u2026\u21b6\u21b7\u25b6\u25c0\u2715\u2716\u29c9\u26f6\u2197\u2b06\u2b07\u2795\u2796\u2728\u2764\ufe0f\u200d\u20e3*#+\-–—|:]*(?:[\ud800-\udbff][\udc00-\udfff][\ufe0f\u200d\s]*|[\u2600-\u27bf][\ufe0f\u200d\s]*)*/;
  var POST = /(?:[\s\ufe0f\u200d]*(?:[\ud800-\udbff][\udc00-\udfff]|[\u2600-\u27bf\u2190-\u21ff\u2b00-\u2bff]))*[\s\ufe0f\u200d]*$/;
  /* "🙋 જવાબો (૫)" → { pre: "🙋 ", core: "જવાબો ({0})", post: "", nums: ["૫"] } */
  function split(s) {
    s = String(s);
    var pre = (PRE.exec(s) || [''])[0];
    var rest = s.slice(pre.length);
    var post = (POST.exec(rest) || [''])[0];
    var core = rest.slice(0, rest.length - post.length);
    var nums = [];
    /* a template that already has {0}, {1} … keeps its digits as they are */
    if (!/\{\d+\}/.test(core)) core = core.replace(DIGITS, function (d) { nums.push(d); return '{' + (nums.length - 1) + '}'; });
    return { pre: pre, core: core, post: post, nums: nums };
  }
  I.split = split;
  I.key = function (s) { return split(s).core; };

  var GU = '૦૧૨૩૪૫૬૭૮૯', DEV = '०१२३४५६७८९';
  function latin(s) { return String(s).replace(/[\u0AE6-\u0AEF]/g, function (d) { return GU.indexOf(d); }).replace(/[\u0966-\u096F]/g, function (d) { return DEV.indexOf(d); }); }
  /* Numbers inside invitations: Gujarati digits in Gujarati, plain digits elsewhere. */
  I.num = function (n, lang) {
    var s = latin(n);
    return (lang || 'gu') === 'gu' ? s.replace(/[0-9]/g, function (d) { return GU.charAt(+d); }) : s;
  };
  I.latin = latin;

  function hasSource(s) { return /[\u0A80-\u0AFF]/.test(s); }
  I.hasSource = hasSource;

  function byHash(h, lang) {
    var c = I.chain(lang);
    for (var i = 0; i < c.length; i++) { var d = I.dict[c[i]]; if (d && d[h] != null) return d[h]; }
    return null;
  }
  function lookup(core, lang) { return byHash(hash(core), lang); }
  I.byHash = byHash;
  I.lookup = lookup;

  function words(core, lang) {
    var toks = core.split(/(\s+)/);
    if (toks.length > 11) return null;
    var ok = true, any = false;
    var out = toks.map(function (w) {
      if (!/[\u0A80-\u0AE5\u0AF0-\u0AFF]/.test(w)) return w;
      var m = /^(.*?)([:,.!?।]*)$/.exec(w), tr = lookup(m[1], lang);
      if (tr == null) { ok = false; return w; }
      any = true; return tr + m[2];
    }).join('');
    return ok && any ? out : null;
  }

  /* t(text, lang) — lang defaults to the website language. Extra arguments fill {0}, {1} … */
  I.t = function (s, lang) {
    if (s == null || s === '') return s;
    var args = Array.prototype.slice.call(arguments, 2);
    lang = lang || I.ui;
    var out = String(s);
    if (lang !== I.SOURCE && hasSource(out)) {
      var p = split(out), tr = lookup(p.core, lang);
      /* only numbers and signs: just change the digits */
      if (tr == null && !/[\u0A80-\u0AE5\u0AF0-\u0AFF]/.test(p.core)) tr = p.core;
      /* a few words put together by a page ("10 ફેબ્રુઆરી 2027", "સમય:"): word by word, if every word is known */
      if (tr == null) tr = words(p.core, lang);
      if (tr != null) out = p.pre + tr.replace(/\{(\d+)\}/g, function (m, i) { return p.nums[i] != null ? I.num(p.nums[i], lang) : m; }) + p.post;
    }
    if (args.length) out = out.replace(/\{(\d+)\}/g, function (m, i) { return args[i] != null ? args[i] : m; });
    return out;
  };
  /* f(template, a, b …) in the website language */
  I.f = function (tpl) { return I.t.apply(null, [tpl, I.ui].concat(Array.prototype.slice.call(arguments, 1))); };

  /* Translate every string inside an object that has a known translation (the sample invitation). */
  I.deep = function (o, lang) {
    if (!lang || lang === I.SOURCE) return o;
    (function walk(x) {
      if (Array.isArray(x)) { for (var i = 0; i < x.length; i++) { if (typeof x[i] === 'string') x[i] = tr(x[i]); else if (x[i] && typeof x[i] === 'object') walk(x[i]); } return; }
      Object.keys(x).forEach(function (k) {
        if (k === 'src' || k === 'id') return;
        var v = x[k];
        if (typeof v === 'string') x[k] = tr(v); else if (v && typeof v === 'object') walk(v);
      });
    })(o);
    function tr(s) {
      if (!hasSource(s)) return s;
      var whole = I.t(s, lang);
      if (whole !== s) return whole;
      /* several lines: each line on its own */
      if (s.indexOf('\n') >= 0) return s.split('\n').map(function (l) { return I.t(l, lang); }).join('\n');
      return s;
    }
    return o;
  };

  /* Dates in words: "10 ફેબ્રુઆરી 2027, બુધવાર" in any language. */
  I.date = function (iso, lang, o) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    lang = lang || 'gu';
    o = o || { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' };
    try {
      var out = new Intl.DateTimeFormat(lang + '-IN' + (lang === 'gu' ? '-u-nu-gujr' : '-u-nu-latn'), Object.assign({ timeZone: 'Asia/Kolkata' }, o)).format(d);
      if (lang === 'gu') out = I.num(out, 'gu');
      return out;
    } catch (e) { return d.toDateString(); }
  };

  /* ---------- browser only ---------- */
  var isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined' && !(typeof module === 'object' && module && module.exports);
  I.ui = I.SOURCE;
  if (isBrowser) (function () {
    var KEY = 'kk_lang';
    /* inside an invitation the language and its words come with the invitation */
    var inv = window.KK_CFG && window.KK_CFG.kk && window.KK_CFG.kk.lang ? window.KK_CFG.kk : null;
    var q = /[?&]lang=([a-z]{2,3})\b/.exec(location.search);
    var saved = null;
    if (!inv) {
      try { saved = localStorage.getItem(KEY); } catch (e) { }
      if (q && I.valid(q[1])) { saved = q[1]; try { localStorage.setItem(KEY, saved); } catch (e) { } }
    }
    I.chosen = !!(saved && I.valid(saved));
    I.ui = inv ? (I.valid(inv.lang) ? inv.lang : I.SOURCE) : (I.chosen ? saved : I.SOURCE);
    I.invitation = !!inv;
    if (inv && inv.tr) I.add(I.ui, inv.tr);
    var me = document.currentScript && document.currentScript.src;
    I.base = me ? me.replace(/js\/i18n\.js(\?.*)?$/, 'i18n/') : 'i18n/';
    var loaded = {};
    /* load the tables the website language needs before the rest of the page runs */
    if (!inv) I.chain(I.ui).forEach(function (l) {
      loaded[l] = true;
      if (document.readyState === 'loading') document.write('<script src="' + I.base + l + '.js"><\/script>');
    });
    /* load the tables of another language (the invitation's) later */
    I.load = function (lang) {
      var need = I.chain(lang).filter(function (l) { return !I.dict[l] && !loaded[l + '!']; });
      return Promise.all(need.map(function (l) {
        loaded[l + '!'] = true;
        return new Promise(function (res) {
          var s = document.createElement('script');
          s.src = I.base + l + '.js'; s.onload = res; s.onerror = res;
          document.head.appendChild(s);
        });
      }));
    };
    I.keep = function (lang) { try { localStorage.setItem(KEY, lang); } catch (e) { } I.chosen = true; };
    I.setUI = function (lang) {
      I.keep(lang);
      var u = new URL(location.href);
      u.searchParams.delete('lang');
      location.replace(u.href);
    };
    var html = document.documentElement;
    html.lang = I.ui;
    if (I.rtl(I.ui)) html.dir = 'rtl';
    html.classList.add('lang-' + I.ui);

    /* Translate the page as it is built: text, and placeholder/title/aria-label/alt. */
    var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, IFRAME: 1, NOSCRIPT: 1, CODE: 1, PRE: 1 };
    var ATTRS = ['placeholder', 'title', 'aria-label', 'alt', 'data-label'];
    function skip(el) {
      for (var e = el; e && e.nodeType === 1; e = e.parentNode) {
        if (SKIP[e.tagName] || e.isContentEditable || (e.hasAttribute && (e.hasAttribute('data-raw') || e.getAttribute('translate') === 'no'))) return true;
      }
      return false;
    }
    function text(n) {
      var v = n.nodeValue;
      if (!v || !hasSource(v) || skip(n.parentNode)) return;
      var t = I.t(v);
      if (t !== v) n.nodeValue = t; else if (I.missing) I.missing(v);
    }
    function attrs(el) {
      if (el.hasAttribute('data-raw') || el.getAttribute('translate') === 'no' || skip(el.parentNode)) return;
      ATTRS.forEach(function (a) {
        var v = el.getAttribute(a);
        if (v && hasSource(v)) { var t = I.t(v); if (t !== v) el.setAttribute(a, t); else if (I.missing) I.missing(v); }
      });
      if (el.tagName === 'INPUT' && /^(button|submit)$/i.test(el.type) && hasSource(el.value)) el.value = I.t(el.value);
    }
    function walk(node) {
      if (node.nodeType === 3) return text(node);
      if (node.nodeType !== 1 || SKIP[node.tagName]) return;
      attrs(node);
      var w = document.createTreeWalker(node, 5 /* elements and text */, null), n;
      while ((n = w.nextNode())) { if (n.nodeType === 3) text(n); else attrs(n); }
    }
    I.apply = walk;
    if (I.ui !== I.SOURCE) {
      var start = function () {
        walk(document.body);
        if (hasSource(document.title)) document.title = I.t(document.title);
        new MutationObserver(function (ms) {
          ms.forEach(function (m) {
            if (m.type === 'characterData') text(m.target);
            else if (m.type === 'attributes') attrs(m.target);
            else m.addedNodes.forEach(walk);
          });
        }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
      ['alert', 'confirm', 'prompt'].forEach(function (f) {
        var o = window[f];
        window[f] = function (msg) { var a = Array.prototype.slice.call(arguments); if (typeof msg === 'string') a[0] = I.t(msg); return o.apply(window, a); };
      });
    }

    /* The "choose your language" window. opts: { title, onPick(lang), closable } */
    I.picker = function (opts) {
      opts = opts || {};
      var ov = document.createElement('div');
      ov.className = 'kk-lang';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('translate', 'no');
      var box = document.createElement('div');
      box.className = 'kk-lang-box';
      var h = document.createElement('h2');
      h.textContent = opts.title || 'ભાષા પસંદ કરો • भाषा चुनें • Choose language';
      box.appendChild(h);
      if (opts.sub) { var p = document.createElement('p'); p.textContent = opts.sub; box.appendChild(p); }
      var grid = document.createElement('div');
      grid.className = 'kk-lang-grid';
      I.LANGS.forEach(function (l) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'kk-lang-btn' + (l[0] === (opts.current || I.ui) ? ' on' : '');
        b.setAttribute('data-lang', l[0]);
        b.setAttribute('lang', l[0]);
        if (l[4]) b.dir = 'rtl';
        var n = document.createElement('b'); n.textContent = l[1];
        var e = document.createElement('small'); e.textContent = l[2];
        b.appendChild(n); if (l[1] !== l[2]) b.appendChild(e);
        b.addEventListener('click', function () { ov.remove(); (opts.onPick || I.setUI)(l[0]); });
        grid.appendChild(b);
      });
      box.appendChild(grid);
      if (opts.closable !== false) {
        var x = document.createElement('button');
        x.type = 'button'; x.className = 'kk-lang-x'; x.textContent = '✕'; x.setAttribute('aria-label', 'Close');
        x.addEventListener('click', function () { ov.remove(); if (opts.onClose) opts.onClose(); });
        box.appendChild(x);
      }
      ov.appendChild(box);
      document.body.appendChild(ov);
      var on = grid.querySelector('.on');
      if (on) on.focus();
      return ov;
    };
    /* the button that shows the current language and opens the window */
    I.button = function (cls) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = cls || 'kk-lang-open';
      b.setAttribute('translate', 'no');
      b.textContent = '🌐 ' + (I.info(I.ui) || I.LANGS[0])[1];
      b.title = I.t('ભાષા · Language');
      b.addEventListener('click', function () { I.picker(); });
      return b;
    };
  })();

  if (typeof module === 'object' && module && module.exports) module.exports = I;
  else { root.KK = root.KK || {}; root.KK.i18n = I; }
})(typeof window !== 'undefined' ? window : this);
