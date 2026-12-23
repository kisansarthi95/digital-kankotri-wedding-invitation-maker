/* "Ivory & gold" English-style design for the Kisan Sarthi kankotri builder.
   The page is built from window.KK_CFG (made by js/designs.js). Text goes in with textContent only. */
(function () {
  'use strict';
  var CFG = window.KK_CFG, main = document.getElementById('main');
  if (!CFG || !CFG.kk) { main.textContent = 'આ ડિઝાઇન કંકોત્રી બિલ્ડરમાંથી ખૂલે છે.'; return; }
  var K = CFG.kk, F = K.facts || {}, T = K.text || {}, M = F.main || {};
  var photos = CFG.photos || {};
  var LANG = K.lang || 'gu', I = window.KK && window.KK.i18n;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null && text !== '') e.textContent = text; return e; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function link(href, cls, text, blank) { var a = el('a', cls, text); a.href = href; if (blank) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } return a; }
  function img(src, alt) { var i = el('img'); i.src = src; i.alt = alt || ''; i.loading = 'lazy'; return i; }
  function L(s) { var a = arguments; s = I ? I.t(s, LANG) : s; return String(s).replace(/\{(\d+)\}/g, function (m, i) { return a[+i + 1] != null ? a[+i + 1] : m; }); }
  function num(n) { return I ? I.num(n, LANG) : String(n); }
  /* script letters only suit Latin text */
  function latin(node) { if (/^[\x00-\u024f\s&.'’,-]+$/.test(node.textContent)) node.classList.add('latin'); return node; }
  function date(iso, o) { return I && iso ? I.date(iso, LANG, o) : ''; }
  function cal(title, iso, place) {
    var d = iso ? new Date(iso) : null;
    if (!d || isNaN(d)) return '';
    function f(x) { return x.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'; }
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) + '&dates=' + f(d) + '/' + f(new Date(d.getTime() + 3 * 3600e3)) + (place ? '&location=' + encodeURIComponent(place) : '');
  }
  function maps(q) { return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q); }
  function lines(t) { return String(t || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function paras(parent, t, cls) { lines(t).forEach(function (l) { parent.appendChild(el('p', cls, l)); }); return parent; }
  var NS = 'http://www.w3.org/2000/svg';
  function svg(cls, view, d) {
    var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', view); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '1'); p.setAttribute('stroke-linecap', 'round');
    s.appendChild(p); return s;
  }
  /* a small leafy line under headings, and a flourish for the card corners */
  function sprig() { return svg('sprig', '0 0 120 24', 'M10 12H52M68 12H110M60 4c-3 4-3 12 0 16 3-4 3-12 0-16zM52 12c-4-4-9-5-13-3 4 3 9 4 13 3zM68 12c4-4 9-5 13-3-4 3-9 4-13 3zM44 12c-3 3-7 4-10 3 3-3 7-4 10-3zM76 12c3 3 7 4 10 3-3-3-7-4-10-3z'); }
  function corner(pos) { return svg('corner ' + pos, '0 0 56 56', 'M2 54V18C2 9 9 2 18 2h36M8 54V22c0-8 6-14 14-14h32M14 40c6 0 10-4 10-10M24 30c4-6 10-8 16-6M2 30c6 2 10 6 10 12'); }
  function head(small, title, sub) { return add(el('div', 'head'), small ? el('span', 'eyebrow', small) : null, el('h2', 'title', title), sprig(), sub ? el('p', 'sub', sub) : null); }
  function sec(id, cls) { var s = el('section', cls || ''); s.id = id; return s; }
  function wrap(narrow) { return el('div', 'wrap' + (narrow ? ' narrow' : '')); }

  var couples = F.couples && F.couples.length ? F.couples : [M];
  var s1 = M.short1 || M.name1 || '', s2 = M.short2 || M.name2 || '';
  /* first letter with its vowel signs: "રા", "पू", "R" */
  function first(n) { var m = /^[^\s.]\p{M}*/u.exec(String(n || '').trim()); return m ? m[0] : ''; }
  var mono = /^[A-Za-z]/.test(s1) && /^[A-Za-z]/.test(s2) ? (s1.charAt(0) + s2.charAt(0)).toUpperCase() : first(s1) + '·' + first(s2);
  var parts = (K.parts || []).filter(function (p) { return p.on; });
  function has(id) { return parts.some(function (p) { return p.id === id; }); }
  var build = {};

  build.envelope = function () { return null; /* shown over the page, see below */ };

  build.hero = function () {
    var s = sec('top', 'hero'), card = el('div', 'invite-card reveal');
    add(card, corner('tl'), corner('tr'), corner('bl'), corner('br'));
    if (K.guest) card.appendChild(el('p', 'guest', L('પ્રિય {0}', K.guest)));
    if (F.topLine) card.appendChild(el('p', 'top-line', F.topLine));
    card.appendChild(el('p', 'together', T.together));
    var h = el('h1', 'names');
    add(h, latin(el('span', 'n', s1)), el('span', 'amp', '&'), latin(el('span', 'n', s2)));
    card.appendChild(h);
    if (photos.hero) card.appendChild(add(el('div', 'photo-arch'), img(photos.hero, L('{0} અને {1}', s1, s2))));
    card.appendChild(el('p', 'request', T.request));
    if (F.countdownISO) {
      var row = el('div', 'date-row');
      add(row, el('span', null, date(F.countdownISO, { weekday: 'long' })), el('b', null, num(date(F.countdownISO, { day: 'numeric' }))), el('span', null, date(F.countdownISO, { month: 'long', year: 'numeric' })));
      card.appendChild(row);
      if (F.dateLine) card.appendChild(el('p', 'date-full', F.dateLine));
    } else if (F.weddingDate) card.appendChild(el('p', 'date-full', F.weddingDate));
    if (F.city) card.appendChild(el('div', 'city', F.city));
    if (couples.length > 1) card.appendChild(el('p', 'also', T.alsoLine + ': ' + couples.slice(1).map(function (c) { return L('{0} અને {1}', c.short1 || c.name1, c.short2 || c.name2); }).join(' • ')));
    if (F.family) card.appendChild(el('p', 'also', F.family));
    var next = parts.filter(function (p) { return p.id !== 'envelope' && p.id !== 'hero'; })[0];
    if (next) { var d = link('#' + next.id, 'down', T.scrollHint); d.appendChild(el('i', null, '↓')); card.appendChild(d); }
    return add(s, add(wrap(), card));
  };

  build.countdown = function () {
    if (!F.countdownISO) return null;
    var w = add(wrap(true), head(T.countSmall, T.countHeading, ''));
    var grid = el('div', 'count reveal'), n = {};
    [['d', 'દિવસ'], ['h', 'કલાક'], ['m', 'મિનિટ'], ['s', 'સેકન્ડ']].forEach(function (u) { n[u[0]] = el('b', null, '--'); grid.appendChild(add(el('div'), n[u[0]], el('span', null, L(u[1])))); });
    var doneMsg = el('p', 'count-done');
    add(w, grid, doneMsg);
    var c = cal(F.title + ' — ' + L('{0} અને {1}', s1, s2), F.countdownISO, F.venue && F.venue.address);
    if (c) w.appendChild(add(el('div', 'btns'), link(c, 'btn sm', T.calendarButton, true)));
    var target = new Date(F.countdownISO).getTime();
    function two(x) { return num(x < 10 ? '0' + x : x); }
    (function tick() {
      var left = target - Date.now();
      if (left <= 0) { grid.hidden = true; doneMsg.textContent = T.countDone; return; }
      n.d.textContent = num(Math.floor(left / 864e5)); n.h.textContent = two(Math.floor(left / 36e5) % 24);
      n.m.textContent = two(Math.floor(left / 6e4) % 60); n.s.textContent = two(Math.floor(left / 1e3) % 60);
      setTimeout(tick, 1000);
    })();
    return add(sec('countdown', 'paper'), w);
  };

  build.story = function () {
    if (!F.invite && !F.host && !T.storyQuote) return null;
    var w = add(wrap(), head(T.storySmall, T.storyHeading, ''));
    var st = el('div', 'story reveal' + (photos.story ? ' has-pic' : ''));
    if (photos.story) st.appendChild(add(el('div', 'pic'), img(photos.story)));
    var tx = el('div', 'txt');
    if (T.storyQuote) tx.appendChild(latin(el('p', 'quote', T.storyQuote)));
    paras(tx, F.invite);
    if (F.host) { tx.appendChild(el('p', 'host-label', T.hostLabel)); paras(tx, F.host, 'host'); }
    st.appendChild(tx);
    if (!photos.story) st.style.textAlign = 'center';
    w.appendChild(st);
    return add(sec('story'), w);
  };

  build.couples = function () {
    var w = add(wrap(), head(T.couplesSmall, T.couplesHeading, T.couplesSub));
    var grid = el('div', 'couples');
    couples.forEach(function (c) {
      var card = el('article', 'couple reveal');
      var ph = el('div', 'ph');
      if (c.image) ph.appendChild(img(c.image)); else ph.textContent = (first(c.short1) + '&' + first(c.short2)).toUpperCase();
      add(card, ph, el('h3', null, c.name1), el('div', 'j', '&'), el('h3', null, c.name2));
      if (c.date) card.appendChild(el('p', 'dt', c.date));
      if (c.description) card.appendChild(el('p', 'desc', c.description));
      grid.appendChild(card);
    });
    w.appendChild(grid);
    return add(sec('couples', 'paper'), w);
  };

  build.events = function () {
    if (!F.events || !F.events.length) return null;
    var w = add(wrap(), head(T.eventsSmall, T.eventsHeading, T.eventsSub));
    var tl = el('div', 'timeline');
    F.events.forEach(function (e) {
      var mainEv = /લગ્ન|હસ્તમેળાપ|विवाह|शादी|फेरे|wedding|ceremony/i.test(e.title) && !/ભોજન|સત્કાર|भोज|reception|dinner/i.test(e.title);
      var card = el('article', 'ev reveal');
      var when = [e.iso ? date(e.iso, { weekday: 'short', day: 'numeric', month: 'short' }) : e.date, e.time].filter(Boolean).join(' · ');
      if (mainEv) card.appendChild(el('span', 'main-tag', T.mainTag));
      add(card, el('div', 'when', when), el('h3', null, e.title));
      if (e.samvat) card.appendChild(el('p', null, e.samvat));
      if (e.venue) card.appendChild(el('p', null, e.venue));
      if (e.chips && e.chips.length) card.appendChild(el('p', null, e.chips.join(' • ')));
      var acts = el('div', 'acts');
      var c = cal(e.title + ' — ' + L('{0} અને {1}', s1, s2), e.iso, e.venue);
      if (c) acts.appendChild(link(c, null, L('કેલેન્ડર'), true));
      if (e.venue || e.mapUrl) acts.appendChild(link(e.mapUrl || maps(e.venue), null, L('નકશો'), true));
      if (acts.children.length) card.appendChild(acts);
      tl.appendChild(card);
    });
    w.appendChild(tl);
    if (F.eventsNote) w.appendChild(el('p', 'note', F.eventsNote));
    return add(sec('events'), w);
  };

  build.family = function () {
    var groups = (F.groups || []).filter(function (g) { return g.items.length || g.note; });
    if (!groups.length && !F.poem) return null;
    var w = add(wrap(), head(T.familySmall, T.familyHeading, ''));
    var cols = el('div', 'groups');
    groups.forEach(function (g) {
      var c = add(el('article', 'group reveal'), el('h3', null, g.heading));
      if (g.items.length) { var ul = el('ul', 'names-list'); g.items.forEach(function (n) { ul.appendChild(el('li', null, n)); }); c.appendChild(ul); }
      if (g.note) paras(c, g.note, 'host');
      cols.appendChild(c);
    });
    w.appendChild(cols);
    if (F.poem && F.poem.text) w.appendChild(paras(add(el('div', 'poem reveal'), el('span', 'eyebrow', F.poem.heading)), F.poem.text));
    return add(sec('family', 'paper'), w);
  };

  build.gallery = function () {
    var pics = K.gallery || [];
    if (!pics.length) return null;
    var g = el('div', 'gallery');
    pics.forEach(function (p) {
      var f = add(el('figure', 'reveal'), img(p.src, p.caption), p.caption ? el('figcaption', null, p.caption) : null);
      f.addEventListener('click', function () { var z = add(el('div', 'zoom'), img(p.src)); z.addEventListener('click', function () { z.remove(); }); document.body.appendChild(z); });
      g.appendChild(f);
    });
    return add(sec('gallery'), add(wrap(), head(T.gallerySmall, T.galleryHeading, ''), g));
  };

  build.rsvp = function () {
    var f = el('form');
    function field(l, i) { return add(el('label', 'field'), el('span', null, l), i); }
    var name = el('input'); name.required = true; name.maxLength = 80; name.autocomplete = 'name'; name.value = K.guest || '';
    var phone = el('input'); phone.type = 'tel'; phone.maxLength = 15; phone.inputMode = 'tel'; phone.autocomplete = 'tel';
    var yes = el('input'); yes.type = 'radio'; yes.name = 'a'; yes.checked = true;
    var no = el('input'); no.type = 'radio'; no.name = 'a';
    var cnt = el('input'); cnt.type = 'number'; cnt.min = 1; cnt.max = 50; cnt.value = 2;
    var note = el('textarea'); note.rows = 2; note.maxLength = 500;
    var cntF = field(L('કેટલા લોકો આવશો?'), cnt);
    add(f, field(L('આપનું નામ'), name), field(L('મોબાઇલ નંબર'), phone),
      add(el('div', 'choice'), add(el('label'), yes, el('span', null, T.rsvpYes)), add(el('label'), no, el('span', null, T.rsvpNo))),
      cntF, field(L('શુભેચ્છા સંદેશ (ઇચ્છા હોય તો)'), note));
    [yes, no].forEach(function (r) { r.addEventListener('change', function () { cntF.hidden = !yes.checked; }); });
    var btn = el('button', 'btn solid', L('જવાબ મોકલો')); btn.type = 'submit';
    var msg = el('p', 'msg');
    add(f, btn, msg);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = { name: name.value.trim(), phone: (I ? I.latin(phone.value) : phone.value).replace(/[^0-9+]/g, ''), attending: yes.checked, guests: yes.checked ? (parseInt(cnt.value, 10) || 1) : 0, message: note.value.trim() };
      if (data.name.length < 2) { msg.textContent = L('કૃપા કરી આપનું નામ લખો.'); return; }
      if (!K.rsvpUrl) { msg.textContent = L('આ નમૂનો છે. લિંક બન્યા પછી જવાબ યજમાનને પહોંચશે.'); return; }
      btn.disabled = true; msg.textContent = L('⏳ મોકલાય છે…');
      fetch(K.rsvpUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }).then(function (r) {
        if (!r.ok) throw new Error();
        f.reset(); name.value = '';
        msg.textContent = data.attending ? L('આભાર, {0}! આપની રાહ જોઈશું. 🙏', data.name) : L('જાણ કરવા બદલ આભાર, {0}.', data.name);
      }).catch(function () { msg.textContent = L('જવાબ મોકલાયો નહીં. થોડી વાર પછી ફરી પ્રયત્ન કરો.'); }).then(function () { btn.disabled = false; });
    });
    return add(sec('rsvp', 'paper'), add(wrap(true), head(T.rsvpSmall, T.rsvpHeading, T.rsvpText), add(el('div', 'reply reveal'), f)));
  };

  build.contact = function () {
    var cs = F.contacts || [], fs = F.firms || [];
    if (!cs.length && !fs.length) return null;
    var w = add(wrap(), head('', T.contactHeading, ''));
    if (cs.length) {
      var g = el('div', 'contacts');
      cs.forEach(function (c) {
        var ph = c.phone.replace(/^\+?91/, '');
        g.appendChild(add(el('div', 'contact reveal'), el('b', null, c.label || L('સંપર્ક')), el('span', 'ph', num(ph)),
          add(el('div', 'btns'), link('tel:+91' + ph, 'btn sm', L('ફોન')), link('https://wa.me/91' + ph, 'btn sm', L('વોટ્સએપ'), true))));
      });
      w.appendChild(g);
    }
    if (fs.length) {
      var fg = el('div', 'firms');
      fs.forEach(function (x) {
        fg.appendChild(add(el('div', 'firm reveal'), x.logo ? img(x.logo) : null, el('b', null, x.name), x.address ? el('span', null, x.address) : null, x.mapUrl ? link(x.mapUrl, null, L('નકશો'), true) : null));
      });
      w.appendChild(fg);
    }
    return add(sec('contact'), w);
  };

  build.venue = function () {
    if (!F.venue) return null;
    var v = F.venue, c = add(el('div', 'venue reveal'), el('h3', null, v.name), v.address && v.address !== v.name ? el('p', null, v.address) : el('p'));
    var m = el('div', 'map');
    if (K.preview) m.textContent = L('🗺️ લિંકમાં અહીં નકશો દેખાશે');
    else { var fr = el('iframe'); fr.loading = 'lazy'; fr.title = L('નકશો'); fr.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(v.address || v.name) + '&output=embed'; m.appendChild(fr); }
    add(c, m, add(el('div', 'btns'), link(v.mapUrl || maps(v.address || v.name), 'btn', L('રસ્તો જુઓ'), true)));
    return add(sec('venue', 'paper'), add(wrap(true), head(T.venueSmall, T.venueHeading, ''), c));
  };

  build.footer = function () {
    var f = add(el('footer'), el('div', 'mono', mono), latin(el('p', 'fn', s1 + ' & ' + s2)), el('p', null, F.weddingDate), el('p', null, F.footer1 || T.footerLine));
    if (K.brand && K.builderUrl) f.appendChild(link(K.builderUrl, 'brand', L('💌 Kisan Sarthi • આપની કંકોત્રી પણ બનાવો'), true));
    return f;
  };

  function extra(x) {
    var c = el('div', 'extra reveal');
    paras(c, x.text);
    var items = (x.items || []).filter(Boolean);
    if (items.length) { var ul = el('ul', 'names-list'); items.forEach(function (n) { ul.appendChild(el('li', null, n)); }); c.appendChild(ul); }
    return add(sec(x.id), add(wrap(true), head(x.small, x.heading, ''), c));
  }

  parts.forEach(function (p) {
    var node = p.extra ? extra(p.extra) : (build[p.id] ? build[p.id]() : null);
    if (!node) return;
    node.setAttribute('data-part', p.id);
    main.appendChild(node);
  });

  /* the sealed envelope over the page */
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (has('envelope') && !K.preview) {
    var env = document.getElementById('envelope');
    var e = el('div', 'env');
    add(e, el('div', 'back'), add(el('div', 'card'), el('small', null, T.cardSmall), latin(el('b', null, s1 + ' & ' + s2))), el('div', 'front'), el('div', 'flap'), el('div', 'seal', mono));
    add(env, e, el('p', 'env-hint', T.tapHint));
    env.hidden = false;
    env.setAttribute('role', 'button'); env.tabIndex = 0; env.setAttribute('aria-label', T.tapHint);
    document.documentElement.style.overflow = 'hidden';
    var opened = false;
    var open = function () {
      if (opened) return; opened = true;
      env.classList.add('open');
      if (audio) { audio.play().catch(function () { }); playing = true; mb.textContent = '❚❚'; }
      setTimeout(function () { document.documentElement.style.overflow = ''; env.remove(); }, calm ? 50 : 1800);
    };
    env.addEventListener('click', open);
    env.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(); } });
  }

  /* show sections as they come into view */
  if (K.preview) document.documentElement.classList.add('kk-preview');
  else if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    Array.prototype.forEach.call(document.querySelectorAll('.reveal'), function (r) { io.observe(r); });
  } else Array.prototype.forEach.call(document.querySelectorAll('.reveal'), function (r) { r.classList.add('in'); });

  document.getElementById('top').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); });
  var audio = null, playing = false, mb = document.getElementById('music');
  if (CFG.music) {
    audio = new Audio(CFG.music); audio.loop = true; mb.hidden = false;
    mb.addEventListener('click', function () { playing = !playing; if (playing) audio.play().catch(function () { }); else audio.pause(); mb.textContent = playing ? '❚❚' : '♪'; });
  }
  document.title = CFG.meta && CFG.meta.title ? CFG.meta.title : (F.title + ' — ' + L('{0} અને {1}', s1, s2));
})();
