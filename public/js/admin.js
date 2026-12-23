/* Admin panel: see payments, check the screenshot, approve or reject invitations. */
(function (KK) {
  'use strict';
  var h = KK.h, app = document.getElementById('app');
  var base = String((window.KK_CONFIG && window.KK_CONFIG.apiBase) || '').replace(/\/+$/, '');
  var pass = sessionStorage.getItem('kk_admin') || '';
  var filter = 'pending';

  function call(path, opts) {
    opts = opts || {};
    opts.headers = Object.assign({ authorization: 'Bearer ' + pass }, opts.headers || {});
    return fetch(base + path, opts).then(function (r) {
      if (r.status === 401) { logout(); throw new Error('પાસવર્ડ ખોટો છે'); }
      if (!r.ok) return r.json().catch(function () { return {}; }).then(function (d) { throw new Error(d.error || ('error ' + r.status)); });
      return r;
    });
  }
  function logout() { pass = ''; sessionStorage.removeItem('kk_admin'); login(); }
  document.getElementById('logout').onclick = logout;

  function login() {
    document.getElementById('logout').hidden = true;
    app.innerHTML = '';
    var i = h('input', { type: 'password', placeholder: 'એડમિન પાસવર્ડ', autocomplete: 'current-password' });
    function go() {
      pass = i.value.trim(); if (!pass) return;
      call('/api/admin/invites?status=pending').then(function () { sessionStorage.setItem('kk_admin', pass); list(); })
        .catch(function (e) { KK.toast(e.message === 'Failed to fetch' ? 'સર્વર સાથે જોડાણ નથી' : e.message, true); });
    }
    i.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    app.appendChild(h('div.login', null, h('h3', '🔐 એડમિન લૉગિન'), i, h('button.btn2.primary', { type: 'button', onclick: go }, 'ખોલો')));
    i.focus();
  }

  function fmtDate(t) { return t ? new Date(t).toLocaleString('gu-IN') : ''; }
  function wa(phone, text) {
    var d = String(phone).replace(/\D/g, ''); if (d.length === 10) d = '91' + d;
    return 'https://wa.me/' + d + '?text=' + encodeURIComponent(text);
  }
  function linkFor(slug) { return (base || location.origin) + '/k/' + slug; }

  function list() {
    document.getElementById('logout').hidden = false;
    app.innerHTML = '';
    var filters = h('div.filters', null, [['pending', '⏳ બાકી'], ['approved', '✅ મંજૂર'], ['rejected', '❌ નામંજૂર'], ['', 'બધા']].map(function (f) {
      return h('button' + (f[0] === filter ? '.on' : ''), { type: 'button', onclick: function () { filter = f[0]; list(); } }, f[1]);
    }));
    var box = h('div', null, h('p.help', '⏳ …'));
    app.appendChild(filters);
    app.appendChild(h('button.btn2.sm', { type: 'button', onclick: list }, '🔄 તાજું કરો'));
    app.appendChild(box);
    call('/api/admin/invites' + (filter ? '?status=' + filter : '')).then(function (r) { return r.json(); }).then(function (d) {
      box.innerHTML = '';
      if (!d.invites.length) box.appendChild(h('p.help', 'કોઈ કંકોત્રી નથી.'));
      d.invites.forEach(function (v) { box.appendChild(card(v)); });
    }).catch(function (e) { box.innerHTML = ''; box.appendChild(h('p.help', '⚠ ' + e.message)); });
  }

  function act(v, a, done) {
    return call('/api/admin/invites/' + v.slug + '/' + a, { method: 'POST' }).then(function () { done && done(); list(); })
      .catch(function (e) { KK.toast(e.message, true); });
  }

  function card(v) {
    var img = h('img.ss', { alt: 'screenshot' });
    call('/api/admin/invites/' + v.slug + '/screenshot').then(function (r) { return r.blob(); }).then(function (b) {
      img.src = URL.createObjectURL(b);
      img.onclick = function () { var z = h('div.zoom', { onclick: function () { z.remove(); } }, h('img', { src: img.src, alt: '' })); document.body.appendChild(z); };
    }).catch(function () { });
    var url = linkFor(v.slug);
    var acts = h('div.acts', null,
      h('button.btn2.sm', { type: 'button', onclick: function () {
        call('/api/admin/invites/' + v.slug + '/preview').then(function (r) { return r.text(); }).then(function (html) {
          var u = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
          if (!window.open(u, '_blank')) KK.toast('પૉપ-અપ અટક્યું', true);
        }).catch(function (e) { KK.toast(e.message, true); });
      } }, '👁️ કંકોત્રી જુઓ'),
      v.status !== 'approved' ? h('button.btn2.sm.green', { type: 'button', onclick: function () {
        act(v, 'approve', function () {
          KK.toast('✅ મંજૂર થયું');
          var msg = 'નમસ્તે ' + v.name + ' 🙏\nતમારું પેમેન્ટ મળી ગયું છે. તમારી કંકોત્રી તૈયાર છે:\n' + url;
          KK.confirm('ગ્રાહકને WhatsApp પર જાણ કરવી છે?', '💬 WhatsApp', false).then(function (ok) { if (ok) window.open(wa(v.phone, msg), '_blank'); });
        });
      } }, '✅ મંજૂર કરો') : null,
      v.status !== 'rejected' ? h('button.btn2.sm.danger', { type: 'button', onclick: function () {
        KK.confirm('આ પેમેન્ટ નામંજૂર કરવું છે? લિંક બંધ થશે.', 'નામંજૂર').then(function (ok) { if (ok) act(v, 'reject'); });
      } }, '❌ નામંજૂર') : null,
      v.status !== 'pending' ? h('button.btn2.sm', { type: 'button', onclick: function () { act(v, 'pending'); } }, '⏳ બાકીમાં મૂકો') : null,
      h('button.btn2.sm', { type: 'button', onclick: function () {
        KK.rsvpModal(KK.f('🙋 {0} — જવાબો', v.title || v.slug), function () { return call('/api/admin/invites/' + v.slug + '/rsvps').then(function (r) { return r.json(); }).then(function (d) { return d.rsvps; }); });
      } }, v.rsvps ? KK.f('🙋 જવાબો ({0})', v.rsvps) : '🙋 જવાબો'),
      h('a.btn2.sm', { href: wa(v.phone, 'નમસ્તે ' + v.name + ' 🙏\n'), target: '_blank', rel: 'noopener' }, '💬 ગ્રાહક'),
      h('a.btn2.sm', { href: 'tel:' + v.phone }, '📞'),
      h('button.btn2.sm.danger', { type: 'button', onclick: function () {
        KK.confirm(KK.f('“{0}” કાયમ માટે કાઢી નાખવી છે? ફોટા અને લિંક બંને જશે.', v.title || v.slug), 'કાઢી નાખો').then(function (ok) {
          if (ok) call('/api/admin/invites/' + v.slug + '/delete', { method: 'POST' }).then(list).catch(function (e) { KK.toast(e.message, true); });
        });
      } }, '🗑'));
    return h('div.inv', null, img, h('div', null,
      h('h3', v.title || '(શીર્ષક નથી)'),
      h('span.badge.b-' + v.status, { pending: '⏳ બાકી', approved: '✅ મંજૂર', rejected: '❌ નામંજૂર' }[v.status] || v.status),
      h('div.meta', null, h('div', '👤 ' + v.name + ' • 📱 ' + v.phone), h('div', '🕒 ' + fmtDate(v.created_at) + (v.approved_at ? ' • મંજૂર ' + fmtDate(v.approved_at) : '')),
        h('div', null, '🔗 ', h('a', { href: url, target: '_blank', rel: 'noopener' }, url))),
      acts));
  }

  if (pass) list(); else login();
})(window.KK = window.KK || {});
