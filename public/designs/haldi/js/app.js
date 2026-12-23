/* "હલ્દી ઉત્સવ" design for the Kisan Sarthi kankotri builder.
   The page is built from window.KK_CFG (made by js/designs.js). Text goes in with textContent only. */
(function () {
  'use strict';
  var CFG = window.KK_CFG, main = document.getElementById('main');
  if (!CFG || !CFG.kk) { main.textContent = 'આ ડિઝાઇન કંકોત્રી બિલ્ડરમાંથી ખૂલે છે.'; return; }
  var K = CFG.kk, F = K.facts || {}, T = K.text || {}, M = F.main || {};
  var photos = CFG.photos || {};

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null && text !== '') e.textContent = text; return e; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function link(href, cls, text, blank) { var a = el('a', cls, text); a.href = href; if (blank) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } return a; }
  function img(src, alt) { var i = el('img'); i.src = src; i.alt = alt || ''; i.loading = 'lazy'; return i; }
  var GU = '૦૧૨૩૪૫૬૭૮૯';
  var LANG = K.lang || 'gu';
  /* numbers in Gujarati digits only for a Gujarati invitation */
  function gu(n) { return LANG === 'gu' ? String(n).replace(/[0-9]/g, function (d) { return GU[d]; }) : String(n); }
  /* a text with {0}, {1} … in the invitation's language */
  function L(s) { var a = arguments, I = window.KK && window.KK.i18n; s = I ? I.t(s, LANG) : s; return String(s).replace(/\{(\d+)\}/g, function (m, i) { return a[+i + 1] != null ? a[+i + 1] : m; }); }
  var MONTHS = ['જાન્યુઆરી', 'ફેબ્રુઆરી', 'માર્ચ', 'એપ્રિલ', 'મે', 'જૂન', 'જુલાઈ', 'ઑગસ્ટ', 'સપ્ટેમ્બર', 'ઑક્ટોબર', 'નવેમ્બર', 'ડિસેમ્બર'];
  var DAYS = ['રવિવાર', 'સોમવાર', 'મંગળવાર', 'બુધવાર', 'ગુરુવાર', 'શુક્રવાર', 'શનિવાર'];
  function dp(iso) {
    var d = iso ? new Date(iso) : null;
    if (!d || isNaN(d)) return null;
    var t = new Date(d.getTime() + (330 + d.getTimezoneOffset()) * 60000);
    return { day: gu(t.getDate()), month: MONTHS[t.getMonth()], year: gu(t.getFullYear()), week: DAYS[t.getDay()] };
  }
  function cal(title, iso, place) {
    var d = iso ? new Date(iso) : null;
    if (!d || isNaN(d)) return '';
    function f(x) { return x.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'; }
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) + '&dates=' + f(d) + '/' + f(new Date(d.getTime() + 3 * 3600e3)) + (place ? '&location=' + encodeURIComponent(place) : '');
  }
  function maps(q) { return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q); }
  function lines(t) { return String(t || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function paras(parent, t, cls) { lines(t).forEach(function (l) { parent.appendChild(el('p', cls, l)); }); return parent; }
  function head(small, title, sub) { return add(el('div', 'head'), small ? el('span', 'small', small) : null, el('h2', 'title', title), el('div', 'flower-line', '🌼'), sub ? el('p', 'sub', sub) : null); }
  function sec(id, cls) { var s = el('section', cls || ''); s.id = id; return s; }
  function wrap(narrow) { return el('div', 'wrap' + (narrow ? ' narrow' : '')); }
  function bandhani(child) { return add(el('div', 'card bandhani reveal'), add(el('div', 'inner'), child)); }

  var couples = F.couples && F.couples.length ? F.couples : [M];
  var s1 = M.short1 || M.name1 || '', s2 = M.short2 || M.name2 || '';
  var wd = dp(F.countdownISO);
  var parts = (K.parts || []).filter(function (p) { return p.on; });
  function has(id) { return parts.some(function (p) { return p.id === id; }); }
  var build = {};

  build.hero = function () {
    var s = sec('top', 'hero dots'), w = wrap(true);
    if (K.guest) w.appendChild(el('div', 'guest', '🙏 ' + K.guest));
    add(w, el('p', 'ganesh', T.ganesh), el('p', 'shloka', T.shloka), el('p', 'event', T.eventLine));
    var h = el('h1', 'names');
    add(h, document.createTextNode(s1), el('span', 'amp', '❀ સંગ ❀'), document.createTextNode(s2));
    w.appendChild(h);
    if (couples.length > 1) add(w, el('p', 'also', T.alsoLine + ': ' + couples.slice(1).map(function (c) { return (c.short1 || c.name1) + ' – ' + (c.short2 || c.name2); }).join(' • ')));
    if (F.family) w.appendChild(el('p', 'family', F.family));
    /* the date under a scratch disc */
    var box = el('div', 'scratch-box'), face = el('div', 'scratch-face');
    if (wd) add(face, el('span', 'd', wd.day), el('span', 'm', wd.month), el('span', 'y', wd.year), el('span', 'w', wd.week));
    else face.appendChild(el('span', 'full', F.weddingDate || ''));
    if (F.dateLine && wd) face.title = F.dateLine;
    var cv = el('canvas');
    add(box, face, cv);
    add(w, box, el('p', 'scratch-hint', T.scratchHint));
    if (F.dateLine && F.dateLine !== F.weddingDate) { /* several days */ }
    w.appendChild(link('#' + (parts[1] ? parts[1].id : 'top'), 'down', T.scrollHint + ' ↓'));
    s.appendChild(w);
    setTimeout(function () { scratch(box, cv); }, 0);
    return s;
  };

  function scratch(box, cv) {
    var ctx = cv.getContext('2d', { willReadFrequently: true }), size, done = false, drawing = false;
    function paint() {
      var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      size = r.width;
      cv.width = r.width * dpr; cv.height = r.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var g = ctx.createRadialGradient(size * 0.35, size * 0.3, size * 0.05, size / 2, size / 2, size * 0.6);
      g.addColorStop(0, '#fff3c4'); g.addColorStop(0.45, '#f6c24a'); g.addColorStop(1, '#d9871a');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
      /* rangoli dots */
      ctx.fillStyle = 'rgba(192,38,45,.55)';
      for (var a = 0; a < 16; a++) {
        var ang = a / 16 * Math.PI * 2;
        [0.22, 0.36].forEach(function (rr, k) { ctx.beginPath(); ctx.arc(size / 2 + Math.cos(ang + k * 0.2) * size * rr, size / 2 + Math.sin(ang + k * 0.2) * size * rr, size * (k ? 0.018 : 0.012), 0, Math.PI * 2); ctx.fill(); });
      }
      ctx.fillStyle = '#7a3b00'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '600 ' + Math.round(size * 0.075) + 'px "Hind Vadodara", sans-serif';
      ctx.fillText(T.scratchLabel, size / 2, size / 2 - size * 0.04);
      ctx.font = Math.round(size * 0.12) + 'px sans-serif';
      ctx.fillText('👆', size / 2, size / 2 + size * 0.1);
      ctx.globalCompositeOperation = 'destination-out';
    }
    function at(e) { var r = cv.getBoundingClientRect(), p = e.touches ? e.touches[0] : e; return [p.clientX - r.left, p.clientY - r.top]; }
    var last = null;
    function rub(e) {
      if (done || !(drawing || e.buttons)) return;
      e.preventDefault();
      var p = at(e);
      ctx.lineWidth = size * 0.16; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(last ? last[0] : p[0], last ? last[1] : p[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
      last = p;
      check();
    }
    var checks = 0;
    function check() {
      if (++checks % 6) return;
      var d = ctx.getImageData(0, 0, cv.width, cv.height).data, clear = 0, n = 0;
      for (var i = 3; i < d.length; i += 64) { n++; if (d[i] < 40) clear++; }
      if (clear / n > 0.45) finish();
    }
    function finish() {
      if (done) return;
      done = true; box.classList.add('done');
      var hint = box.nextSibling; if (hint) hint.textContent = T.scratchDone;
      shower(90);
    }
    paint();
    cv.addEventListener('pointerdown', function (e) { drawing = true; last = null; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); rub(e); });
    cv.addEventListener('pointermove', rub);
    window.addEventListener('pointerup', function () { drawing = false; last = null; });
    cv.addEventListener('dblclick', finish);
    cv.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') finish(); });
    cv.tabIndex = 0; cv.setAttribute('role', 'button'); cv.setAttribute('aria-label', T.scratchLabel);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!done) paint(); });
  }

  build.countdown = function () {
    if (!F.countdownISO) return null;
    var s = sec('countdown', 'alt'), w = add(wrap(true), head(T.countSmall, T.countHeading, ''));
    var grid = el('div', 'count reveal'), n = {};
    [['d', 'દિવસ'], ['h', 'કલાક'], ['m', 'મિનિટ'], ['s', 'સેકન્ડ']].forEach(function (u) { n[u[0]] = el('b', null, '--'); grid.appendChild(add(el('div'), n[u[0]], el('span', null, u[1]))); });
    var doneMsg = el('p', 'count-done');
    add(w, grid, doneMsg);
    var c = cal(F.title + ' — ' + L('{0} અને {1}', s1, s2), F.countdownISO, F.venue && F.venue.address);
    if (c) w.appendChild(add(el('div', 'btns'), link(c, 'btn ghost sm', '📅 ' + T.calendarButton, true)));
    var target = new Date(F.countdownISO).getTime();
    function two(x) { return gu(x < 10 ? '0' + x : x); }
    (function tick() {
      var left = target - Date.now();
      if (left <= 0) { grid.hidden = true; doneMsg.textContent = T.countDone; return; }
      n.d.textContent = gu(Math.floor(left / 864e5)); n.h.textContent = two(Math.floor(left / 36e5) % 24);
      n.m.textContent = two(Math.floor(left / 6e4) % 60); n.s.textContent = two(Math.floor(left / 1e3) % 60);
      setTimeout(tick, 1000);
    })();
    return add(s, w);
  };

  build.invite = function () {
    if (!F.invite && !F.host) return null;
    var inner = el('div', 'invite');
    paras(inner, F.invite);
    if (F.host) { inner.appendChild(el('p', 'host-label', 'નિમંત્રક')); paras(inner, F.host, 'host'); }
    return add(sec('invite'), add(wrap(true), head(T.inviteSmall, T.inviteHeading, ''), bandhani(inner)));
  };

  build.couples = function () {
    var w = add(wrap(), head(T.couplesSmall, T.couplesHeading, T.couplesSub));
    var grid = el('div', 'couples');
    couples.forEach(function (c) {
      var card = el('article', 'card couple reveal');
      var pic = el('div', 'pic');
      pic.appendChild(c.image ? img(c.image) : el('div', null, (c.short1 || '').charAt(0) + '❀' + (c.short2 || '').charAt(0)));
      add(card, pic, el('h3', null, c.name1), el('div', 'small', c.joiner || '💍'), el('h3', null, c.name2));
      if (c.date) card.appendChild(el('p', 'dt', c.date));
      if (c.description) card.appendChild(el('p', 'desc', c.description));
      grid.appendChild(card);
    });
    w.appendChild(grid);
    if (photos.story || T.storyQuote) {
      var st = el('div', 'story reveal' + (photos.story ? ' has-pic' : ''));
      if (photos.story) st.appendChild(img(photos.story));
      var tx = add(el('div', 'card'), el('p', 'q', T.storyQuote));
      paras(tx, T.storyText);
      st.appendChild(tx);
      w.appendChild(st);
    }
    return add(sec('couples', 'alt'), w);
  };

  build.events = function () {
    if (!F.events || !F.events.length) return null;
    var w = add(wrap(), head(T.eventsSmall, T.eventsHeading, T.eventsSub));
    var grid = el('div', 'events');
    F.events.forEach(function (e) {
      var d = dp(e.iso), mainEv = /લગ્ન|હસ્તમેળાપ/.test(e.title) && !/ભોજન|સત્કાર/.test(e.title);
      var card = el('article', 'card ev reveal');
      card.appendChild(add(el('div', 'date'), el('b', null, d ? d.day : '🌼'), el('span', null, d ? d.month : ''), el('span', null, d ? d.week : '')));
      var body = el('div');
      if (mainEv) body.appendChild(el('span', 'main-tag', T.mainTag));
      add(body, el('h3', null, e.title));
      if (e.samvat) body.appendChild(el('p', null, e.samvat));
      if (e.time) body.appendChild(el('p', null, '🕰️ ' + e.time));
      if (e.venue) body.appendChild(el('p', null, '📍 ' + e.venue));
      if (e.chips && e.chips.length) body.appendChild(el('p', 'who', e.chips.join(' • ')));
      var acts = el('div', 'acts');
      var c = cal(e.title + ' — ' + L('{0} અને {1}', s1, s2), e.iso, e.venue);
      if (c) acts.appendChild(link(c, null, '📅 કેલેન્ડર', true));
      if (e.venue || e.mapUrl) acts.appendChild(link(e.mapUrl || maps(e.venue), null, '🗺️ નકશો', true));
      if (acts.children.length) body.appendChild(acts);
      grid.appendChild(add(card, body));
    });
    w.appendChild(grid);
    if (F.eventsNote) w.appendChild(el('p', 'note', F.eventsNote));
    return add(sec('events', 'dots'), w);
  };

  build.family = function () {
    var groups = (F.groups || []).filter(function (g) { return g.items.length || g.note; });
    if (!groups.length && !F.poem) return null;
    var w = add(wrap(), head(T.familySmall, T.familyHeading, ''));
    var cols = el('div', 'groups');
    groups.forEach(function (g) {
      var c = add(el('article', 'card group reveal'), el('h3', null, g.heading));
      if (g.items.length) { var ul = el('ul', 'names-list'); g.items.forEach(function (n) { ul.appendChild(el('li', null, n)); }); c.appendChild(ul); }
      if (g.note) paras(c, g.note, 'host');
      cols.appendChild(c);
    });
    w.appendChild(cols);
    if (F.poem && F.poem.text) w.appendChild(bandhani(paras(add(el('div', 'poem'), el('span', 'small', F.poem.heading)), F.poem.text)));
    return add(sec('family'), w);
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
    return add(sec('gallery', 'alt'), add(wrap(), head(T.gallerySmall, T.galleryHeading, ''), g));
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
    var cntF = field('કેટલા લોકો આવશો?', cnt);
    add(f, field('આપનું નામ', name), field('મોબાઇલ નંબર', phone),
      add(el('div', 'choice'), add(el('label'), yes, el('span', null, '🙏 હા, જરૂર આવીશું')), add(el('label'), no, el('span', null, 'નહીં આવી શકાય'))),
      cntF, field('શુભેચ્છા સંદેશ (ઇચ્છા હોય તો)', note));
    [yes, no].forEach(function (r) { r.addEventListener('change', function () { cntF.hidden = !yes.checked; }); });
    var btn = el('button', 'btn', 'જવાબ મોકલો'); btn.type = 'submit';
    var msg = el('p', 'msg');
    add(f, btn, msg);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = { name: name.value.trim(), phone: phone.value.replace(/[૦-૯]/g, function (d) { return GU.indexOf(d); }).replace(/[^0-9+]/g, ''), attending: yes.checked, guests: yes.checked ? (parseInt(cnt.value, 10) || 1) : 0, message: note.value.trim() };
      if (data.name.length < 2) { msg.textContent = 'કૃપા કરી આપનું નામ લખો.'; return; }
      if (!K.rsvpUrl) { msg.textContent = 'આ નમૂનો છે. લિંક બન્યા પછી જવાબ યજમાનને પહોંચશે.'; return; }
      btn.disabled = true; msg.textContent = '⏳ મોકલાય છે…';
      fetch(K.rsvpUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }).then(function (r) {
        if (!r.ok) throw new Error();
        f.reset(); name.value = '';
        msg.textContent = data.attending ? L('આભાર, {0}! આપની રાહ જોઈશું. 🙏', data.name) : L('જાણ કરવા બદલ આભાર, {0}.', data.name);
        if (data.attending) shower(70);
      }).catch(function () { msg.textContent = 'જવાબ મોકલાયો નહીં. થોડી વાર પછી ફરી પ્રયત્ન કરો.'; }).then(function () { btn.disabled = false; });
    });
    return add(sec('rsvp', 'alt'), add(wrap(true), head(T.rsvpSmall, T.rsvpHeading, T.rsvpText), add(el('div', 'card rsvp reveal'), f)));
  };

  build.contact = function () {
    var cs = F.contacts || [], fs = F.firms || [];
    if (!cs.length && !fs.length) return null;
    var w = add(wrap(), head('', T.contactHeading, ''));
    if (cs.length) {
      var g = el('div', 'contacts');
      cs.forEach(function (c) {
        var ph = c.phone.replace(/^\+?91/, '');
        g.appendChild(add(el('div', 'card contact reveal'), el('b', null, c.label || 'સંપર્ક'), el('span', 'ph', gu(ph)),
          add(el('div', 'btns'), link('tel:+91' + ph, 'btn ghost sm', '📞 ફોન'), link('https://wa.me/91' + ph, 'btn sm', '💬 વોટ્સએપ', true))));
      });
      w.appendChild(g);
    }
    if (fs.length) {
      var fg = el('div', 'firms');
      fs.forEach(function (x) {
        fg.appendChild(add(el('div', 'card firm reveal'), x.logo ? img(x.logo) : null, el('b', null, x.name), x.address ? el('span', null, x.address) : null, x.mapUrl ? link(x.mapUrl, null, '📍 નકશો', true) : null));
      });
      w.appendChild(fg);
    }
    return add(sec('contact'), w);
  };

  build.venue = function () {
    if (!F.venue) return null;
    var v = F.venue, c = add(el('div', 'card venue reveal'), el('h3', null, v.name), v.address && v.address !== v.name ? el('p', null, v.address) : null);
    var m = el('div', 'map');
    if (K.preview) m.textContent = '🗺️ લિંકમાં અહીં નકશો દેખાશે';
    else { var fr = el('iframe'); fr.loading = 'lazy'; fr.title = 'નકશો'; fr.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(v.address || v.name) + '&output=embed'; m.appendChild(fr); }
    add(c, m, add(el('div', 'btns'), link(v.mapUrl || maps(v.address || v.name), 'btn', '📍 રસ્તો જુઓ', true)));
    return add(sec('venue', 'alt'), add(wrap(true), head(T.venueSmall, T.venueHeading, ''), c));
  };

  build.footer = function () {
    var f = add(el('footer', 'dots'), el('p', 'fn', s1 + ' ❀ ' + s2), el('p', null, F.weddingDate), el('p', null, F.footer1 || T.footerLine));
    if (K.brand && K.builderUrl) f.appendChild(link(K.builderUrl, 'brand', '💌 Kisan Sarthi • આપની કંકોત્રી પણ બનાવો', true));
    return f;
  };

  function extra(x) {
    var c = el('div', 'extra');
    paras(c, x.text);
    var items = (x.items || []).filter(Boolean);
    if (items.length) { var ul = el('ul', 'names-list'); items.forEach(function (n) { ul.appendChild(el('li', null, n)); }); c.appendChild(ul); }
    return add(sec(x.id), add(wrap(true), head(x.small, x.heading, ''), bandhani(c)));
  }

  parts.forEach(function (p) {
    var node = p.extra ? extra(p.extra) : (build[p.id] ? build[p.id]() : null);
    if (!node) return;
    node.setAttribute('data-part', p.id);
    main.appendChild(node);
  });

  /* show sections as they come into view */
  if (K.preview) document.documentElement.classList.add('kk-preview');
  else if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    Array.prototype.forEach.call(document.querySelectorAll('.reveal'), function (r) { io.observe(r); });
  } else Array.prototype.forEach.call(document.querySelectorAll('.reveal'), function (r) { r.classList.add('in'); });

  /* falling marigold petals */
  var cv = document.getElementById('petals'), ctx = cv.getContext('2d'), petals = [], calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fit() { cv.width = innerWidth; cv.height = innerHeight; }
  fit(); addEventListener('resize', fit);
  var COLORS = ['#f39a1e', '#ffcd3c', '#ffb000', '#e8641b', '#fff1c2', '#c0262d'];
  function petal(top) { return { x: Math.random() * cv.width, y: top ? -20 - Math.random() * cv.height * 0.5 : Math.random() * cv.height, r: Math.random() * 5 + 5, vy: Math.random() * 1 + 0.7, sway: Math.random() * 6.28, vs: Math.random() * 0.03 + 0.01, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.05, c: COLORS[Math.floor(Math.random() * COLORS.length)], once: !!top }; }
  for (var i = 0; i < (calm ? 0 : 16); i++) petals.push(petal(false));
  function shower(n) { if (calm) return; for (var i = 0; i < n; i++) petals.push(petal(true)); }
  (function loop() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    petals = petals.filter(function (p) {
      p.y += p.vy; p.sway += p.vs; p.x += Math.sin(p.sway) * 0.8; p.rot += p.vr;
      if (p.y > cv.height + 20) { if (p.once) return false; p.y = -20; p.x = Math.random() * cv.width; }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      return true;
    });
    requestAnimationFrame(loop);
  })();
  document.getElementById('shower').addEventListener('click', function () { shower(80); });

  if (CFG.music) {
    var au = new Audio(CFG.music), mb = document.getElementById('music'), on = false;
    au.loop = true; mb.hidden = false;
    mb.addEventListener('click', function () { on = !on; if (on) au.play().catch(function () { }); else au.pause(); mb.textContent = on ? '🔇' : '🎵'; });
  }
  document.title = CFG.meta && CFG.meta.title ? CFG.meta.title : (F.title + ' — ' + L('{0} અને {1}', s1, s2));
})();
