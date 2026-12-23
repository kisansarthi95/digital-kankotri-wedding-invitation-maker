/* "ગુલાબી પત્રિકા" design for the Kisan Sarthi kankotri builder.
   Builds every part of the page from window.KK_CFG (made by js/designs.js in the builder).
   All text is put in with textContent, never as HTML. */
(function () {
  'use strict';
  var CFG = window.KK_CFG;
  var main = document.getElementById('main-content');
  if (!CFG || !CFG.kk) {
    main.appendChild(el('p', 'kk-empty', 'આ ડિઝાઇન કંકોત્રી બિલ્ડરમાંથી ખૂલે છે.'));
    return;
  }
  var K = CFG.kk, F = K.facts || {}, T = K.text || {}, M = F.main || {};

  /* ---------- small helpers ---------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null && text !== '') e.textContent = text;
    return e;
  }
  function add(parent) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]); return parent; }
  function link(href, cls, text, blank) {
    var a = el('a', cls, text);
    a.href = href;
    if (blank) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    return a;
  }
  var SVGNS = 'http://www.w3.org/2000/svg';
  function svg(markup, cls) {
    var wrap = document.createElement('div');
    wrap.innerHTML = markup; /* fixed drawing from this file, no customer text */
    var s = wrap.firstChild;
    if (cls) s.setAttribute('class', cls);
    return s;
  }
  var GU = '૦૧૨૩૪૫૬૭૮૯';
  var LANG = K.lang || 'gu';
  /* numbers in Gujarati digits only for a Gujarati invitation */
  function gu(n) { return LANG === 'gu' ? String(n).replace(/[0-9]/g, function (d) { return GU[d]; }) : String(n); }
  /* a text with {0}, {1} … in the invitation's language */
  function L(s) { var a = arguments, I = window.KK && window.KK.i18n; s = I ? I.t(s, LANG) : s; return String(s).replace(/\{(\d+)\}/g, function (m, i) { return a[+i + 1] != null ? a[+i + 1] : m; }); }
  var MONTHS = ['જાન્યુઆરી', 'ફેબ્રુઆરી', 'માર્ચ', 'એપ્રિલ', 'મે', 'જૂન', 'જુલાઈ', 'ઑગસ્ટ', 'સપ્ટેમ્બર', 'ઑક્ટોબર', 'નવેમ્બર', 'ડિસેમ્બર'];
  var DAYS = ['રવિવાર', 'સોમવાર', 'મંગળવાર', 'બુધવાર', 'ગુરુવાર', 'શુક્રવાર', 'શનિવાર'];
  function dateParts(iso) {
    var d = iso ? new Date(iso) : null;
    if (!d || isNaN(d)) return null;
    var ist = new Date(d.getTime() + (330 + d.getTimezoneOffset()) * 60000);
    return { day: gu(ist.getDate()), month: MONTHS[ist.getMonth()], year: gu(ist.getFullYear()), weekday: DAYS[ist.getDay()] };
  }
  function calUrl(title, iso, place) {
    var d = iso ? new Date(iso) : null;
    if (!d || isNaN(d)) return '';
    function f(x) { return x.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'; }
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) + '&dates=' + f(d) + '/' + f(new Date(d.getTime() + 3 * 3600e3)) + (place ? '&location=' + encodeURIComponent(place) : '');
  }
  function mapsUrl(q) { return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q); }

  var MANDALA = '<svg viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><circle cx="100" cy="100" r="95" stroke-dasharray="3,4"/><circle cx="100" cy="100" r="80"/><circle cx="100" cy="100" r="64" stroke-dasharray="2,3"/><circle cx="100" cy="100" r="48"/><circle cx="100" cy="100" r="32"/><circle cx="100" cy="100" r="16" fill="rgba(34,115,179,0.06)"/><circle cx="100" cy="100" r="5" fill="currentColor"/><path d="M 100,20 C 112,46 124,58 152,68 C 124,80 112,92 100,120 C 88,92 76,80 48,68 C 76,58 88,46 100,20 Z"/><path d="M 100,80 C 112,108 124,120 152,132 C 124,144 112,156 100,180 C 88,156 76,144 48,132 C 76,120 88,108 100,80 Z"/><path d="M 20,100 C 46,88 58,76 68,48 C 80,76 92,88 120,100 C 92,112 80,124 68,152 C 58,124 46,112 20,100 Z"/><path d="M 80,100 C 108,88 120,76 132,48 C 144,76 156,88 180,100 C 156,112 144,124 132,152 C 120,124 108,112 80,100 Z"/></svg>';
  var CORNER = '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M 0,0 L 40,0 C 40,25 25,40 0,40 Z"/><circle cx="15" cy="15" r="8"/><path d="M 0,60 C 35,60 60,35 60,0"/><path d="M 0,80 C 45,80 80,45 80,0"/></svg>';
  var LOTUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c-1.5 3-4 5.5-4 9 0 2.2 1.8 4 4 4s4-1.8 4-4c0-3.5-2.5-6-4-9zm-6 9c0 3.3 2.7 6 6 6s6-2.7 6-6c0-2-1-4-2-5.5.8 2.2 0 4.5-2 5.5-1.5.8-3.5.5-4.5-.5-1-1-1.2-2.5-.5-4-1 1.5-2 3.5-2 4.5z"/></svg>';
  var MANDALA_SM = '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="50" cy="50" r="46" stroke-dasharray="2,3"/><circle cx="50" cy="50" r="38"/><circle cx="50" cy="50" r="26"/><circle cx="50" cy="50" r="14" fill="rgba(34,115,179,0.12)"/><circle cx="50" cy="50" r="5" fill="currentColor"/><path d="M 50,12 C 54,26 62,34 76,38 C 62,42 54,50 50,64 C 46,50 38,42 24,38 C 38,34 46,26 50,12 Z"/><path d="M 50,36 C 58,40 60,42 64,50 C 60,58 58,60 50,64 C 42,60 40,58 36,50 C 40,42 42,40 50,36 Z"/></svg>';
  var ICON_CLOCK = '<svg class="event-detail-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7V7z"/></svg>';
  var ICON_PIN = '<svg class="event-detail-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>';
  var ICON_CAL = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 002 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10z"/></svg>';

  function lotusDivider() { return add(el('div', 'ornament-divider'), svg(LOTUS, 'ornament-lotus')); }
  function header(small, title, sub) {
    return add(el('div', 'section-header'), small ? el('span', 'eyebrow', small) : null, el('h2', 'section-title', title),
      add(el('div', 'mandala-divider'), svg(MANDALA_SM, 'mandala-icon-sm')), sub ? el('p', 'section-subtitle', sub) : null);
  }
  function section(id, cls, labelForNav) {
    var s = el('section', cls || 'section-padding');
    s.id = id;
    if (labelForNav) s.setAttribute('data-nav', labelForNav);
    return s;
  }
  function container(narrow) { return el('div', 'container' + (narrow ? ' container-narrow' : '')); }
  function splitLines(t) { return String(t || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function paragraphs(parent, text, cls) { splitLines(text).forEach(function (l) { parent.appendChild(el('p', cls, l)); }); return parent; }

  var couples = F.couples && F.couples.length ? F.couples : [M];
  var short1 = M.short1 || M.name1 || '', short2 = M.short2 || M.name2 || '';
  var wedding = dateParts(F.countdownISO);
  var photos = CFG.photos || {};

  /* ---------- parts ---------- */
  var build = {};

  build.hero = function () {
    var s = section('invitation', 'hero-section');
    var card = el('article', 'hero-card');
    add(card, svg(MANDALA, 'mandala-bg-watermark'));
    ['top-left', 'top-right', 'bottom-left', 'bottom-right'].forEach(function (c) { card.appendChild(svg(CORNER, 'corner-ornament corner-' + c)); });
    var inner = el('div', 'hero-inner'), text = el('div', 'hero-text-block');
    add(text, add(el('div', 'auspicious-shloka'), el('span', 'shloka-main', T.shloka), el('span', 'shloka-sub', T.subShloka)));
    add(text, el('p', 'invitation-intro', T.introLine));
    var h1 = el('h1', 'hero-couple-names');
    add(h1, document.createTextNode(short1 + ' '), el('span', 'ampersand', '&'), document.createTextNode(' ' + short2));
    add(text, h1);
    if (couples.length > 1) {
      var more = el('p', 'hero-formal-names');
      more.textContent = couples.slice(1).map(function (c) { return (c.short1 || c.name1) + ' – ' + (c.short2 || c.name2); }).join('  •  ');
      add(text, el('p', 'kk-also', T.alsoLine), more);
    } else add(text, el('p', 'hero-formal-names', [M.name1, M.name2].filter(Boolean).join('  ❋  ')));
    add(text, lotusDivider());
    if (F.family) add(text, el('p', 'hero-family-statement', F.family));
    add(text, add(el('div'), add(el('div', 'hero-date-banner'), el('span', 'gradient-badge', T.dateBadge), el('span', 'date-text', F.weddingDate))));
    var cta = el('div', 'hero-cta-group');
    if (has('events')) add(cta, link('#celebrations', 'btn btn-primary', T.ctaEvents));
    if (has('venue') && F.venue) add(cta, link('#venue', 'btn btn-secondary', T.ctaVenue));
    add(text, cta);
    add(inner, text);
    if (photos.hero) {
      var img = el('img'); img.src = photos.hero; img.alt = L('{0} અને {1}', short1, short2); img.loading = 'eager';
      add(inner, add(el('div', 'hero-photo-wrapper'), add(el('div', 'hero-photo-frame'), img, T.photoBadge ? el('div', 'hero-photo-badge', T.photoBadge) : null)));
    }
    add(card, inner);
    return add(s, add(container(), card));
  };

  build.countdown = function () {
    if (!F.countdownISO) return null;
    var s = section('countdown', 'countdown-section', T.navCountdown);
    var card = el('div', 'countdown-card');
    var label = [F.weddingDate, F.venue && F.venue.name].filter(Boolean).join('  •  ');
    add(card, add(el('div', 'countdown-header'), el('span', 'eyebrow', T.countSmall), el('h2', 'countdown-title', T.countHeading), el('p', 'countdown-target-label', label)));
    var grid = el('div', 'countdown-timer-grid'), nums = {};
    [['d', 'દિવસ'], ['h', 'કલાક'], ['m', 'મિનિટ'], ['s', 'સેકન્ડ']].forEach(function (u, i) {
      if (i) grid.appendChild(el('div', 'countdown-separator', ':'));
      nums[u[0]] = el('span', 'countdown-number', '--');
      add(grid, add(el('div', 'countdown-unit'), nums[u[0]], el('span', 'countdown-label', u[1])));
    });
    var past = el('div', 'countdown-past-msg'); past.style.display = 'none';
    add(card, grid, past);
    var cal = calUrl(F.title + ' — ' + L('{0} અને {1}', short1, short2), F.countdownISO, F.venue && F.venue.address);
    if (cal) { var a = link(cal, 'btn btn-secondary btn-sm', '', true); a.appendChild(svg(ICON_CAL)); a.appendChild(document.createTextNode(' ' + T.calendarButton)); add(card, add(el('div', 'countdown-actions'), a)); }
    var target = new Date(F.countdownISO).getTime();
    function pad(n) { return gu(n < 10 ? '0' + n : n); }
    function tick() {
      var left = target - Date.now();
      if (left <= 0) { grid.style.display = 'none'; past.style.display = ''; past.textContent = T.countDone; return; }
      nums.d.textContent = gu(Math.floor(left / 864e5)); nums.h.textContent = pad(Math.floor(left / 36e5) % 24);
      nums.m.textContent = pad(Math.floor(left / 6e4) % 60); nums.s.textContent = pad(Math.floor(left / 1e3) % 60);
      setTimeout(tick, 1000);
    }
    tick();
    return add(s, add(container(true), card));
  };

  build.invite = function () {
    if (!F.invite && !F.host) return null;
    var s = section('invite-note', 'section-padding kk-tight', T.navInvite);
    var card = add(el('article', 'kk-card kk-invite'), svg(MANDALA, 'mandala-bg-watermark'), el('span', 'eyebrow', T.inviteSmall));
    paragraphs(card, F.invite, 'kk-invite-text');
    if (F.host) { add(card, lotusDivider(), el('p', 'kk-host-label', 'નિમંત્રક')); paragraphs(card, F.host, 'kk-host'); }
    return add(s, add(container(true), card));
  };

  build.couples = function () {
    var s = section('couple', 'section-padding', T.navCouples);
    var c = add(container(), header(T.couplesSmall, T.couplesHeading, T.couplesSub));
    var grid = el('div', 'couple-grid' + (couples.length === 1 ? ' kk-one' : ''));
    couples.forEach(function (cp, i) {
      var card = el('article', 'profile-card');
      var frame = el('div', 'profile-photo-frame');
      if (cp.image) { var im = el('img'); im.src = cp.image; im.alt = ''; im.loading = 'lazy'; frame.appendChild(im); }
      else frame.appendChild(el('div', 'kk-monogram', (cp.short1 || '').charAt(0) + ' ❋ ' + (cp.short2 || '').charAt(0)));
      add(card, add(el('div', 'profile-photo-wrapper'), frame));
      add(card, el('div', 'profile-role-tag', couples.length > 1 ? T.coupleTag + ' ' + gu(i + 1) : T.coupleTag));
      add(card, el('h3', 'profile-name', [cp.name1, cp.name2].filter(Boolean).join('  ' + (cp.joiner || '❋') + '  ')));
      if (cp.date) add(card, el('p', 'profile-relation', cp.date));
      if (cp.description) add(card, el('p', 'profile-parents', cp.description));
      grid.appendChild(card);
    });
    return add(s, add(c, grid));
  };

  build.story = function () {
    var s = section('story', 'section-padding kk-tight');
    var art = el('article', 'couple-feature-card'), g = el('div', 'couple-feature-grid' + (photos.story ? '' : ' kk-nophoto'));
    if (photos.story) { var im = el('img'); im.src = photos.story; im.alt = ''; im.loading = 'lazy'; add(g, add(el('div', 'couple-feature-photo'), im)); }
    var ct = add(el('div', 'couple-feature-content'), el('span', 'eyebrow', T.storySmall), el('h3', 'section-title kk-story-title', T.storyHeading), el('p', 'story-quote', T.storyQuote));
    paragraphs(ct, T.storyText, 'kk-story-text');
    if (has('events')) add(ct, add(el('div', 'kk-mt'), link('#celebrations', 'btn btn-outline-gold', T.ctaEvents)));
    return add(s, add(container(), add(art, add(g, ct))));
  };

  build.events = function () {
    if (!F.events || !F.events.length) return null;
    var s = section('celebrations', 'section-padding', T.navEvents);
    var c = add(container(), header(T.eventsSmall, T.eventsHeading, T.eventsSub));
    var tl = add(el('div', 'timeline-container'), el('div', 'timeline-connector'));
    var list = el('div');
    F.events.forEach(function (ev, i) {
      var dp = dateParts(ev.iso);
      var principal = /લગ્ન|હસ્તમેળાપ/.test(ev.title) && !/ભોજન|સત્કાર/.test(ev.title);
      var item = el('div', 'timeline-item' + (principal ? ' principal-event' : ''));
      add(item, add(el('div', 'timeline-marker-node'), svg('<svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>')));
      add(item, add(el('div', 'timeline-date-side'), el('div', 'date-number', dp ? dp.day : gu(i + 1)), el('div', 'date-month-year', dp ? dp.month + ' ' + dp.year : ev.date), el('div', 'date-day', dp ? dp.weekday : '')));
      var card = el('div', 'timeline-card');
      add(card, add(el('div', 'timeline-mobile-date-strip'), el('span', null, dp ? dp.weekday : ''), el('span', null, dp ? dp.day + ' ' + dp.month + ' ' + dp.year : ev.date)));
      add(card, principal ? add(el('div', 'event-category-badge'), el('span', 'gradient-badge', T.mainBadge)) : el('div', 'event-category-badge', ev.samvat || (dp ? dp.weekday : '')));
      add(card, el('h3', 'event-title', ev.title));
      var ul = el('ul', 'event-details-list');
      function row(icon, label, value) {
        if (!value) return;
        var li = el('li', 'event-detail-row'); li.appendChild(svg(icon));
        var sp = el('span'); sp.appendChild(el('strong', null, label + ': ')); sp.appendChild(document.createTextNode(value));
        ul.appendChild(add(li, sp));
      }
      row(ICON_CLOCK, 'સમય', ev.time);
      row(ICON_PIN, 'સ્થળ', ev.venue);
      if (principal && ev.samvat) row(ICON_CAL.replace('width="14" height="14"', 'class="event-detail-icon"'), 'તિથિ', ev.samvat);
      add(card, ul);
      if (ev.chips && ev.chips.length) add(card, el('p', 'kk-chips', ev.chips.join(' • ')));
      var acts = el('div', 'event-actions');
      var cal = calUrl(ev.title + ' — ' + L('{0} અને {1}', short1, short2), ev.iso, ev.venue);
      if (cal) { var a = link(cal, 'btn btn-secondary btn-sm', '', true); a.appendChild(svg(ICON_CAL)); a.appendChild(document.createTextNode(' કેલેન્ડરમાં ઉમેરો')); acts.appendChild(a); }
      if (ev.venue || ev.mapUrl) { var m = link(ev.mapUrl || mapsUrl(ev.venue), 'btn btn-outline-gold btn-sm', '📍 નકશો ખોલો ↗', true); acts.appendChild(m); }
      if (acts.children.length) add(card, acts);
      add(item, card);
      list.appendChild(item);
    });
    add(tl, list);
    if (F.eventsNote) add(c, tl, el('p', 'kk-note', F.eventsNote)); else add(c, tl);
    return add(s, c);
  };

  build.family = function () {
    var groups = (F.groups || []).filter(function (g) { return g.items.length || g.note; });
    if (!groups.length && !F.poem) return null;
    var s = section('family', 'section-padding', T.navFamily);
    var c = add(container(), header(T.familySmall, T.familyHeading, ''));
    var grid = el('div', 'kk-groups');
    groups.forEach(function (g) {
      var card = add(el('article', 'kk-card kk-group'), el('h3', 'kk-group-title', g.heading));
      if (g.items.length) { var ul = el('ul', 'kk-names'); g.items.forEach(function (n) { ul.appendChild(el('li', null, n)); }); card.appendChild(ul); }
      if (g.note) paragraphs(card, g.note, 'kk-group-note');
      grid.appendChild(card);
    });
    add(c, grid);
    if (F.poem && F.poem.text) {
      var poem = add(el('article', 'kk-card kk-poem'), el('span', 'eyebrow', F.poem.heading));
      paragraphs(poem, F.poem.text, 'story-quote kk-poem-line');
      add(c, poem);
    }
    return add(s, c);
  };

  build.gallery = function () {
    var pics = K.gallery || [];
    if (!pics.length) return null;
    var s = section('gallery', 'section-padding kk-tight', T.navGallery);
    var c = add(container(), header(T.gallerySmall, T.galleryHeading, ''));
    var grid = el('div', 'kk-gallery');
    pics.forEach(function (p) {
      var fig = el('figure'); var im = el('img'); im.src = p.src; im.alt = p.caption || ''; im.loading = 'lazy';
      add(fig, im, p.caption ? el('figcaption', null, p.caption) : null);
      fig.addEventListener('click', function () {
        var z = el('div', 'kk-zoom'); var big = el('img'); big.src = p.src; big.alt = '';
        add(z, big); z.addEventListener('click', function () { z.remove(); }); document.body.appendChild(z);
      });
      grid.appendChild(fig);
    });
    return add(s, add(c, grid));
  };

  build.rsvp = function () {
    var s = section('rsvp-form', 'section-padding kk-tight', T.navRsvp);
    var card = add(el('article', 'kk-card kk-rsvp'), el('span', 'eyebrow', T.rsvpSmall), el('h2', 'section-title', T.rsvpHeading), el('p', 'section-subtitle', T.rsvpText));
    var f = el('form', 'kk-rsvp-form');
    function field(label, input) { return add(el('label', 'kk-field'), el('span', null, label), input); }
    var name = el('input'); name.name = 'name'; name.required = true; name.maxLength = 80; name.autocomplete = 'name'; name.value = K.guest || '';
    var phone = el('input'); phone.name = 'phone'; phone.type = 'tel'; phone.maxLength = 15; phone.inputMode = 'tel'; phone.autocomplete = 'tel';
    var yes = el('input'); yes.type = 'radio'; yes.name = 'attending'; yes.value = 'yes'; yes.checked = true;
    var no = el('input'); no.type = 'radio'; no.name = 'attending'; no.value = 'no';
    var count = el('input'); count.type = 'number'; count.name = 'guests'; count.min = 1; count.max = 50; count.value = 2;
    var msg = el('textarea'); msg.name = 'message'; msg.rows = 2; msg.maxLength = 500;
    var countField = field('કેટલા લોકો આવશો?', count);
    add(f, field('આપનું નામ', name), field('મોબાઇલ નંબર', phone),
      add(el('div', 'kk-radio'), add(el('label'), yes, el('span', null, 'હા, જરૂર આવીશું')), add(el('label'), no, el('span', null, 'નહીં આવી શકાય'))),
      countField, field('શુભેચ્છા સંદેશ (ઇચ્છા હોય તો)', msg));
    [yes, no].forEach(function (r) { r.addEventListener('change', function () { countField.style.display = yes.checked ? '' : 'none'; }); });
    var btn = el('button', 'btn btn-primary', 'જવાબ મોકલો'); btn.type = 'submit';
    var out = el('p', 'kk-rsvp-msg');
    add(f, btn, out);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = { name: name.value.trim(), phone: phone.value.replace(/[૦-૯]/g, function (d) { return GU.indexOf(d); }).replace(/[^0-9+]/g, ''), attending: yes.checked, guests: yes.checked ? (parseInt(count.value, 10) || 1) : 0, message: msg.value.trim() };
      if (data.name.length < 2) { out.textContent = 'કૃપા કરી આપનું નામ લખો.'; return; }
      if (!K.rsvpUrl) { out.textContent = 'આ નમૂનો છે. લિંક બન્યા પછી જવાબ યજમાનને પહોંચશે.'; return; }
      btn.disabled = true; out.textContent = '⏳ મોકલાય છે…';
      fetch(K.rsvpUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }).then(function (r) {
        if (!r.ok) throw new Error();
        f.reset(); name.value = '';
        out.textContent = data.attending ? L('આભાર, {0}! આપની રાહ જોઈશું. 🙏', data.name) : L('જાણ કરવા બદલ આભાર, {0}.', data.name);
        if (data.attending && window.KKConfetti && window.KKConfetti.burst) window.KKConfetti.burst();
      }).catch(function () { out.textContent = 'જવાબ મોકલાયો નહીં. થોડી વાર પછી ફરી પ્રયત્ન કરો.'; }).then(function () { btn.disabled = false; });
    });
    add(card, f);
    return add(s, add(container(true), card));
  };

  build.contact = function () {
    var contacts = F.contacts || [], firms = F.firms || [];
    if (!contacts.length && !firms.length) return null;
    var s = section('contact', 'section-padding kk-tight', T.navContact);
    var c = add(container(), header(T.contactSmall, T.contactHeading, ''));
    if (contacts.length) {
      var grid = el('div', 'kk-contacts');
      contacts.forEach(function (p) {
        var ph = p.phone.replace(/^\+?91/, '');
        var card = add(el('div', 'kk-card kk-contact'), el('b', null, p.label || 'સંપર્ક'), el('span', 'kk-phone', gu(ph)));
        add(card, add(el('div', 'kk-contact-btns'), link('tel:+91' + ph, 'btn btn-secondary btn-sm', '📞 ફોન'), link('https://wa.me/91' + ph, 'btn btn-primary btn-sm', '💬 વોટ્સએપ', true)));
        grid.appendChild(card);
      });
      add(c, grid);
    }
    if (firms.length) {
      var fg = el('div', 'kk-firms');
      firms.forEach(function (fm) {
        var card = el('div', 'kk-card kk-firm');
        if (fm.logo) { var im = el('img'); im.src = fm.logo; im.alt = ''; im.loading = 'lazy'; card.appendChild(im); }
        add(card, el('b', null, fm.name));
        if (fm.address) card.appendChild(el('span', null, fm.address));
        if (fm.mapUrl) card.appendChild(link(fm.mapUrl, 'kk-link', '📍 નકશો ↗', true));
        fg.appendChild(card);
      });
      add(c, fg);
    }
    return add(s, c);
  };

  build.venue = function () {
    if (!F.venue) return null;
    var v = F.venue;
    var s = section('venue', 'section-padding kk-tight', T.navVenue);
    var c = add(container(true), header(T.venueSmall, T.venueHeading, ''));
    var card = add(el('article', 'kk-card kk-venue'), el('h3', 'kk-group-title', v.name), v.address && v.address !== v.name ? el('p', 'kk-venue-addr', v.address) : null);
    if (!K.preview) {
      var fr = el('iframe'); fr.loading = 'lazy'; fr.title = 'નકશો'; fr.referrerPolicy = 'no-referrer-when-downgrade';
      fr.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(v.address || v.name) + '&output=embed';
      card.appendChild(add(el('div', 'kk-map'), fr));
    } else card.appendChild(el('div', 'kk-map kk-map-ph', '🗺️ લિંકમાં અહીં નકશો દેખાશે'));
    add(card, add(el('div', 'kk-contact-btns'), link(v.mapUrl || mapsUrl(v.address || v.name), 'btn btn-primary', '📍 રસ્તો જુઓ ↗', true)));
    return add(s, add(c, card));
  };

  build.closing = function () {
    var s = section('closing', 'rsvp-section');
    var card = add(el('article', 'rsvp-card'), svg(MANDALA, 'mandala-bg-watermark'),
      add(el('div', 'auspicious-shloka'), el('span', 'shloka-main', T.closingShloka1), el('span', 'shloka-main', T.closingShloka2), el('span', 'shloka-sub', T.subShloka)),
      el('h2', 'section-title', T.closingHeading), lotusDivider(), el('p', 'rsvp-statement', T.closingText),
      el('p', 'kk-closing-date', [F.weddingDate, T.subShloka].filter(Boolean).join('  •  ')));
    var acts = el('div', 'rsvp-actions');
    if (has('events')) acts.appendChild(link('#celebrations', 'btn btn-primary', T.ctaEvents));
    if (has('rsvp')) acts.appendChild(link('#rsvp-form', 'btn btn-secondary', T.rsvpHeading));
    if (acts.children.length) card.appendChild(acts);
    return add(s, add(container(true), card));
  };

  build.footer = function () {
    var ft = el('footer', 'site-footer');
    ft.setAttribute('data-kk-footer', '1');
    var c = add(container(), el('p', 'footer-couple-name', short1 + ' & ' + short2), el('p', 'footer-date', F.weddingDate),
      add(el('div', 'ornament-divider kk-small-div'), svg(LOTUS, 'ornament-lotus')), el('p', 'footer-blessing', F.footer1 || T.footerLine));
    if (K.brand && K.builderUrl) {
      var b = link(K.builderUrl, 'kk-brand', '💌 Kisan Sarthi • આપની કંકોત્રી પણ બનાવો', true);
      c.appendChild(b);
    }
    return add(ft, c);
  };

  /* customer-made parts */
  function buildExtra(x) {
    var s = section(x.id, 'section-padding kk-tight', x.heading);
    var card = add(el('article', 'kk-card kk-extra'), x.small ? el('span', 'eyebrow', x.small) : null, x.heading ? el('h2', 'section-title kk-extra-title', x.heading) : null);
    if (x.text) paragraphs(card, x.text, 'kk-extra-text');
    var items = (x.items || []).filter(Boolean);
    if (items.length) { var ul = el('ul', 'kk-names'); items.forEach(function (n) { ul.appendChild(el('li', null, n)); }); card.appendChild(ul); }
    return add(s, add(container(true), card));
  }

  /* ---------- put the parts on the page in the chosen order ---------- */
  var parts = (K.parts || []).filter(function (p) { return p.on; });
  function has(id) { return parts.some(function (p) { return p.id === id; }); }
  var footer = null;
  parts.forEach(function (p) {
    var node = p.extra ? buildExtra(p.extra) : (build[p.id] ? build[p.id]() : null);
    if (!node) return;
    node.setAttribute('data-part', p.id);
    if (p.id === 'footer') footer = node; else main.appendChild(node);
  });
  if (footer) document.body.insertBefore(footer, main.nextSibling);

  /* ---------- navigation ---------- */
  document.getElementById('nav-monogram').textContent = short1.charAt(0) + '❋' + short2.charAt(0);
  var bt = document.getElementById('nav-brand-text');
  add(bt, document.createTextNode(short1 + ' '), el('span', null, '&'), document.createTextNode(' ' + short2));
  var navL = document.getElementById('nav-links'), mobL = document.getElementById('mobile-links');
  Array.prototype.forEach.call(document.querySelectorAll('[data-nav]'), function (s, i) {
    var label = s.getAttribute('data-nav');
    if (!label) return;
    if (i < 6) navL.appendChild(add(el('li'), link('#' + s.id, 'nav-link', label)));
    mobL.appendChild(add(el('li'), link('#' + s.id, null, label)));
  });
  if (!has('countdown') || !F.countdownISO) document.getElementById('nav-cta').style.display = 'none';
  else document.getElementById('nav-cta').textContent = T.navCta;
  var drawer = document.getElementById('mobile-drawer'), toggle = document.querySelector('.mobile-nav-toggle');
  toggle.addEventListener('click', function () { var o = drawer.classList.toggle('open'); toggle.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  drawer.addEventListener('click', function (e) { if (e.target.tagName === 'A') { drawer.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); } });
  var head = document.getElementById('top-nav');
  function onScroll() { head.classList.toggle('scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* guest name from ?to= */
  if (K.guest) {
    var chip = el('div', 'kk-guest', '🙏 ' + K.guest);
    var heroText = document.querySelector('.hero-text-block');
    if (heroText) heroText.insertBefore(chip, heroText.firstChild);
  }

  /* music (only when the customer adds a song) */
  if (CFG.music) {
    var audio = new Audio(CFG.music); audio.loop = true;
    var mb = document.getElementById('music-btn'); mb.hidden = false;
    var on = false;
    mb.addEventListener('click', function () { on = !on; if (on) audio.play().catch(function () { }); else audio.pause(); mb.lastChild.textContent = on ? 'સંગીત બંધ' : 'સંગીત'; });
  }

  /* the editor preview keeps the page still */
  if (K.preview) document.documentElement.classList.add('kk-preview');
  if (window.KKPetals) window.KKPetals();
  if (window.KKConfetti) window.KKConfetti();
  if (K.focus) { var fp = document.querySelector('[data-part="' + K.focus + '"]'); if (fp) fp.scrollIntoView({ block: 'start' }); }
  document.title = CFG.meta && CFG.meta.title ? CFG.meta.title : (F.title + ' — ' + L('{0} અને {1}', short1, short2));
})();
