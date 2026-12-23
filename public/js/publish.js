/* Share: one-time UPI payment, then a link that the admin approves. */
(function (KK) {
  'use strict';
  var h = KK.h;
  var cfg = null;

  function base() { return String((window.KK_CONFIG && window.KK_CONFIG.apiBase) || '').replace(/\/+$/, ''); }
  function api(path, opts) {
    return fetch(base() + path, opts).then(function (r) {
      var ct = r.headers.get('content-type') || '';
      if (ct.indexOf('json') < 0) throw new Error('no server');
      return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || 'error'); return d; });
    });
  }
  KK.api = api;
  function config() {
    if (cfg) return Promise.resolve(cfg);
    return api('/api/config').then(function (c) { cfg = c; return c; });
  }
  function linkFor(slug) { return (base() || location.origin) + '/k/' + slug; }

  /* Project data and its photos, sent separately so the server can store photos as files. */
  function payload() {
    var p = JSON.parse(JSON.stringify(KK.app.project));
    var images = {};
    Object.keys(p.images).forEach(function (id) { images[id] = p.images[id].src; p.images[id].src = ''; });
    var videos = {};
    Object.keys(p.videos || {}).forEach(function (id) { if (/^data:/.test(p.videos[id].src)) videos[id] = p.videos[id].src; p.videos[id].src = ''; });
    delete p.publish;
    return { project: p, images: images, videos: videos };
  }

  function compress(file) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () {
        var im = new Image();
        im.onload = function () {
          var s = Math.min(1, 1400 / Math.max(im.naturalWidth, im.naturalHeight));
          var c = document.createElement('canvas');
          c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
          x.drawImage(im, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', 0.8));
        };
        im.onerror = rej;
        im.src = r.result;
      };
      r.onerror = rej;
      r.readAsDataURL(file);
    });
  }

  function waText(p, url) { return (p.share.whatsappText || p.meta.title || '') + '\n' + url; }

  function noServer(close) {
    return h('div', null, h('h3', '📤 શેર કરો'),
      h('p.mmsg', 'શેર સર્વર હજી જોડાયેલું નથી. સેટઅપ પૂરું થયા પછી અહીંથી લિંક બનશે. ત્યાં સુધી “⛶ પૂર્ણ પ્રિવ્યૂ” માં કંકોત્રી જુઓ.'),
      h('p.help', 'Admin: README માં Cloudflare સેટઅપ જુઓ અને js/config.js માં apiBase લખો.'),
      h('div.mbtns', null, h('button.btn2', { type: 'button', onclick: function () { close(); } }, 'બંધ કરો · Close')));
  }

  /* Already sent: show status, link and update button. */
  function statusView(close, c) {
    var p = KK.app.project, pub = p.publish, url = linkFor(pub.slug);
    var box = h('div');
    var st = h('p.mmsg', '⏳ સ્થિતિ જોઈ રહ્યા છીએ…');
    function adminMsg() {
      return 'https://wa.me/' + String(c.adminWhatsApp || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(KK.f('🙏 કંકોત્રી પેમેન્ટ કર્યું છે.') + '\n' + KK.f('નામ: {0}', pub.name || '') + '\n' + KK.f('મોબાઇલ: {0}', pub.phone || '') + '\n' + KK.f('કંકોત્રી: {0}', p.meta.title || '') + '\n' + KK.f('કોડ: {0}', pub.slug) + '\n' + KK.f('લિંક: {0}', url));
    }
    var actions = h('div.mbtns.col');
    function draw(status) {
      pub.status = status;
      actions.innerHTML = '';
      if (status === 'approved') {
        st.innerHTML = '';
        st.appendChild(h('span', '✅ તમારી કંકોત્રી તૈયાર છે! આ લિંક બધાને મોકલો:'));
        actions.appendChild(h('a.btn2.green', { href: 'https://wa.me/?text=' + encodeURIComponent(waText(p, url)), target: '_blank', rel: 'noopener' }, '💬 WhatsApp પર શેર કરો'));
        actions.appendChild(h('button.btn2', { type: 'button', onclick: function () { navigator.clipboard.writeText(url).then(function () { KK.toast('✓ લિંક કૉપી થઈ'); }); } }, '📋 લિંક કૉપી કરો'));
        actions.appendChild(h('a.btn2', { href: url, target: '_blank', rel: 'noopener' }, '👁️ લિંક ખોલો'));
        actions.appendChild(h('button.btn2', { type: 'button', onclick: function () {
          KK.rsvpModal('🙋 મહેમાનોના જવાબો', function () { return api('/api/invites/' + pub.slug + '/rsvps', { headers: { 'x-edit-key': pub.editKey } }).then(function (d) { return d.rsvps; }); });
        } }, '🙋 “અમે આવીશું” જવાબો જુઓ'));
      } else if (status === 'rejected') {
        st.textContent = '❌ પેમેન્ટ મંજૂર થયું નથી. કૃપા કરી અમારો સંપર્ક કરો.';
        actions.appendChild(h('a.btn2.green', { href: adminMsg(), target: '_blank', rel: 'noopener' }, '💬 સંપર્ક કરો'));
      } else {
        st.textContent = '⏳ તમારું પેમેન્ટ તપાસમાં છે. મંજૂર થતાં જ લિંક ચાલુ થશે.';
        actions.appendChild(h('a.btn2.green', { href: adminMsg(), target: '_blank', rel: 'noopener' }, '📲 WhatsApp પર જાણ કરો'));
        actions.appendChild(h('button.btn2', { type: 'button', onclick: check }, '🔄 ફરી તપાસો'));
      }
      if (status !== 'rejected') actions.appendChild(h('button.btn2', { type: 'button', onclick: update }, '⬆️ નવા ફેરફાર લિંકમાં મોકલો'));
      actions.appendChild(h('button.btn2', { type: 'button', onclick: function () { close(); } }, 'બંધ કરો · Close'));
    }
    function check() { api('/api/invites/' + pub.slug + '/status').then(function (d) { draw(d.status); KK.changed(); }).catch(function () { st.textContent = '⚠ સર્વર સાથે જોડાણ ન થયું.'; }); }
    function update(e) {
      var b = e.currentTarget; b.disabled = true; b.textContent = '⏳ મોકલાય છે…';
      api('/api/invites/' + pub.slug, { method: 'PUT', headers: { 'content-type': 'application/json', 'x-edit-key': pub.editKey }, body: JSON.stringify(payload()) })
        .then(function () { KK.toast('✓ લિંકમાં ફેરફાર થઈ ગયા'); b.textContent = '✓ અપડેટ થયું'; })
        .catch(function (x) { KK.toast(KK.f('અપડેટ ન થયું: {0}', x.message), true); b.disabled = false; b.textContent = '⬆️ નવા ફેરફાર લિંકમાં મોકલો'; });
    }
    box.appendChild(h('h3', '📤 તમારી કંકોત્રીની લિંક'));
    box.appendChild(st);
    box.appendChild(h('div.linkbox', null, h('input', { type: 'text', readOnly: true, value: url, onclick: function (e) { e.target.select(); } })));
    box.appendChild(h('p.help', 'લિંક પર ક્લિક કરવાથી કંકોત્રી iPhone અને Android બંનેમાં ખૂલશે. એડિટરમાં ફેરફાર કર્યા પછી “નવા ફેરફાર લિંકમાં મોકલો” દબાવો.'));
    box.appendChild(actions);
    check();
    return box;
  }

  /* First time: UPI payment form. */
  function payView(close, c) {
    var p = KK.app.project;
    var shot = null;
    var upi = 'upi://pay?pa=' + encodeURIComponent(c.upiId) + '&pn=' + encodeURIComponent(c.upiName || '') + (c.price ? '&am=' + encodeURIComponent(c.price) : '') + '&cu=INR&tn=' + encodeURIComponent('Kankotri');
    var name = h('input', { type: 'text', placeholder: 'તમારું નામ', autocomplete: 'name' });
    var phone = h('input', { type: 'tel', placeholder: 'મોબાઇલ નંબર', autocomplete: 'tel', inputMode: 'tel' });
    var thumb = h('div.shot', null, h('span', '📷 સ્ક્રીનશોટ પસંદ કરો'));
    var file = h('input', { type: 'file', accept: 'image/*', style: { display: 'none' } });
    file.addEventListener('change', function () {
      var f = file.files[0]; if (!f) return;
      compress(f).then(function (d) { shot = d; thumb.innerHTML = ''; thumb.appendChild(h('img', { src: d, alt: '' })); thumb.appendChild(h('span', '✓ ' + f.name)); })
        .catch(function () { KK.toast('ફોટો ખૂલ્યો નહીં', true); });
    });
    var send = h('button.btn2.primary.lg', { type: 'button', onclick: submit }, '✓ મોકલો');
    function submit() {
      var n = name.value.trim(), ph = phone.value.trim();
      if (!n) { KK.toast('નામ લખો', true); name.focus(); return; }
      if (ph.replace(/\D/g, '').length < 10) { KK.toast('સાચો મોબાઇલ નંબર લખો', true); phone.focus(); return; }
      if (!shot) { KK.toast('પેમેન્ટનો સ્ક્રીનશોટ અપલોડ કરો', true); return; }
      send.disabled = true; send.textContent = '⏳ મોકલાય છે…';
      var body = payload(); body.name = n; body.phone = ph; body.screenshot = shot;
      api('/api/invites', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(function (d) {
        p.publish = { slug: d.slug, editKey: d.editKey, status: d.status, name: n, phone: ph, at: Date.now() };
        p.share.publicUrl = linkFor(d.slug);
        KK.changed();
        close();
        KK.openShare();
      }).catch(function (x) { KK.toast(KK.f('મોકલી ન શકાયું: {0}', x.message), true); send.disabled = false; send.textContent = '✓ મોકલો'; });
    }
    return h('div.pay', null,
      h('h3', '📤 કંકોત્રી શેર કરો'),
      h('p.mmsg', KK.f('લિંક બનાવવા માટે એક વખતનો ચાર્જ {0} છે. પેમેન્ટ પછી તમને WhatsApp માં ફોટા સાથે ખૂલતી લિંક મળશે.', c.price ? '₹' + c.price : '')),
      h('div.step', null, h('b', '૧. UPI થી પેમેન્ટ કરો'),
        h('a.btn2.primary', { href: upi }, KK.f('💳 UPI એપથી {0} ચૂકવો', c.price ? '₹' + c.price : '')),
        h('div.upi', null, h('span', 'UPI ID: '), h('b', c.upiId), h('button.ib', { type: 'button', title: 'કૉપી', onclick: function () { navigator.clipboard.writeText(c.upiId).then(function () { KK.toast('✓ UPI ID કૉપી થયું'); }); } }, '📋'))),
      h('div.step', null, h('b', '૨. તમારી માહિતી'), name, phone),
      h('div.step', null, h('b', '૩. પેમેન્ટનો સ્ક્રીનશોટ'), h('button.shotbtn', { type: 'button', onclick: function () { file.click(); } }, thumb), file),
      send,
      h('p.help', 'મોકલ્યા પછી અમે પેમેન્ટ તપાસીને લિંક ચાલુ કરીશું. તમારી કંકોત્રી પણ સાથે સેવ થશે.'),
      h('div.mbtns', null, h('button.btn2', { type: 'button', onclick: function () { close(); } }, 'રદ કરો · Cancel')));
  }

  KK.openShare = function () {
    var wait = h('p.mmsg', '⏳ …');
    var ready = config().then(function (c) { return c; }).catch(function () { return null; });
    KK.modal(function (close) {
      var box = h('div', null, wait);
      ready.then(function (c) {
        box.innerHTML = '';
        if (!c || !c.enabled) box.appendChild(noServer(close));
        else if (KK.app.project.publish && KK.app.project.publish.slug) box.appendChild(statusView(close, c));
        else box.appendChild(payView(close, c));
      });
      return box;
    }, { wide: true, sticky: true });
  };
})(window.KK = window.KK || {});
