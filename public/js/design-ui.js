/* Editor controls for choosing a design and changing its parts.
   Used by both Simple mode (wizard) and Advanced mode. */
(function (KK) {
  'use strict';
  var h = KK.h, D = KK.designs;

  function p() { return KK.app.project; }
  function ch() { KK.changed(); }
  KK.designId = function () { return (p() && p().design) || 'classic'; };

  /* Cards to pick a design. All details stay the same; only the look changes. */
  KK.designPicker = function (el) {
    var cur = KK.designId();
    el.appendChild(h('div.dgrid', null, D.LIST.map(function (d) {
      return h('button.dcard' + (d.id === cur ? '.on' : ''), { type: 'button', 'data-design': d.id, onclick: function () { KK.setDesign(d.id); } },
        h('img', { src: D.thumbFor(d), alt: '', loading: 'lazy', onerror: function () { if (this.dataset.fb) return; this.dataset.fb = '1'; this.src = d.thumb; } }),
        h('span.dname', null, h('b', d.name), d.id === cur ? h('i', '✓ પસંદ') : null),
        h('small', d.tag));
    })));
    el.appendChild(h('small.hint', '👉 ડિઝાઇન બદલવાથી નામ, તારીખ, પ્રસંગો, પરિવારનાં નામ કંઈ ફરી ભરવું નહીં પડે. બધું આપોઆપ નવી ડિઝાઇનમાં આવી જશે.'));
  };

  KK.setDesign = function (id) {
    if (id === KK.designId()) return;
    p().design = id;
    if (id !== 'classic') D.opts(p(), id);
    ch();
    KK.renderTab();
    if (KK.reloadPreview) KK.reloadPreview();
    KK.toast(KK.f('🎨 ડિઝાઇન: {0}', KK.f(D.get(id).name)));
  };

  /* Parts of the current design: show/hide, order, add your own. */
  KK.partsEditor = function (el, opts) {
    opts = opts || {};
    var id = KK.designId();
    if (id === 'classic') return;
    var o = D.opts(p(), id);
    var names = {};
    (D.PARTS[id] || []).forEach(function (x) { names[x[0]] = x; });
    var extras = {};
    o.extras.forEach(function (x) { extras[x.id] = x; });
    var list = h('div.plist2');
    function redraw() { KK.renderTab(); }
    o.parts.forEach(function (pt, i) {
      var meta = names[pt.id], ex = extras[pt.id];
      var label = meta ? meta[1] : (ex ? '✍️ ' + (ex.heading || 'મારો વિભાગ') : pt.id);
      var help = meta ? meta[2] : 'તમે ઉમેરેલો વિભાગ';
      var row = h('div.prow2' + (pt.on === false ? '.off' : ''), { 'data-part': pt.id },
        h('label.ptog', null,
          h('input', { type: 'checkbox', checked: pt.on !== false, onchange: function (e) { pt.on = e.target.checked; ch(); redraw(); } }),
          h('span', null, h('b', label), h('small', pt.on === false ? KK.f('છુપાયેલ · {0}', KK.f(help)) : help))),
        h('span.sctl', null,
          h('button.ib', { type: 'button', title: 'ઉપર', disabled: i === 0, onclick: function () { o.parts.splice(i - 1, 0, o.parts.splice(i, 1)[0]); ch(); redraw(); } }, '▲'),
          h('button.ib', { type: 'button', title: 'નીચે', disabled: i === o.parts.length - 1, onclick: function () { o.parts.splice(i + 1, 0, o.parts.splice(i, 1)[0]); ch(); redraw(); } }, '▼'),
          ex ? h('button.ib.danger', { type: 'button', title: 'કાઢો', onclick: function () {
            KK.confirm(KK.f('“{0}” કાઢી નાખવો છે?', ex.heading || KK.f('આ વિભાગ')), 'કાઢી નાખો').then(function (ok) {
              if (!ok) return;
              o.extras.splice(o.extras.indexOf(ex), 1);
              o.parts.splice(o.parts.indexOf(pt), 1);
              ch(); redraw();
            });
          } }, '🗑') : null));
      list.appendChild(row);
      if (ex) {
        var d = h('details.grp.exed', null, h('summary', KK.f('✏️ “{0}” નું લખાણ', ex.heading || KK.f('મારો વિભાગ'))));
        var body = h('div.gbody');
        d.appendChild(body);
        KK.form(body, ex, [
          { t: 'text', k: 'small', label: 'નાનું શીર્ષક (વૈકલ્પિક)', hint: 'ઉદાહરણ: ખાસ નોંધ' },
          { t: 'text', k: 'heading', label: 'શીર્ષક', hint: 'ઉદાહરણ: મોસાળ પક્ષ' },
          { t: 'textarea', k: 'text', label: 'લખાણ', rows: 3, hint: 'ખાલી રાખી શકો' },
          { t: 'lines', k: 'items', label: 'નામોની યાદી (એક લીટીમાં એક નામ)', hint: 'ખાલી રાખી શકો' }
        ], ch);
        list.appendChild(d);
      }
    });
    el.appendChild(list);
    el.appendChild(h('div.row', null,
      h('button.add', { type: 'button', onclick: function () { var x = D.newExtra('text'); o.extras.push(x); D.opts(p(), id); ch(); redraw(); KK.toast('＋ નવો વિભાગ ઉમેરાયો'); } }, '＋ લખાણ વાળો વિભાગ ઉમેરો'),
      h('button.add', { type: 'button', onclick: function () { var x = D.newExtra('list'); o.extras.push(x); D.opts(p(), id); ch(); redraw(); KK.toast('＋ નામોની યાદી ઉમેરાઈ'); } }, '＋ નામોની યાદી ઉમેરો')));
    el.appendChild(h('small.hint', '👉 સગાઈ જેવો કોઈ પ્રસંગ ન જોઈતો હોય તો તે “કાર્યક્રમ” માંથી કાઢી નાખો. અહીં આખો વિભાગ ચાલુ/બંધ થાય છે.'));
  };

  /* Design-only extras: headings, own photos, event pictures and wishes. */

  /* One video slot: the design's own video, the customer's video, or none. */
  function videoField(x, o, ch) {
    var key = x[0], wrap = h('div.fld');
    var file = h('input', { type: 'file', accept: 'video/mp4,video/webm', style: 'display:none' });
    function proj() { return KK.app.project; }
    function draw() {
      wrap.innerHTML = '';
      var v = o.videos[key], mine = v && v.id && proj().videos && proj().videos[v.id];
      var mode = v === 'none' ? 'none' : mine ? 'own' : 'def';
      wrap.appendChild(h('span.lb', x[1]));
      var opts = [['def', x[2] ? '🎞️ ડિઝાઇનનો વિડીયો' : '— વિડીયો નહીં (ડિઝાઇન મુજબ)'], ['own', '📤 મારો વિડીયો'], ['none', '✖ વિડીયો નહીં']];
      if (!x[2]) opts.splice(2, 1);
      var sel = h('select', { onchange: function (e) {
        var val = e.target.value;
        if (val === 'own') { file.click(); e.target.value = mode; return; }
        if (val === 'none') o.videos[key] = 'none'; else delete o.videos[key];
        ch(); draw();
      } }, opts.map(function (c) { return h('option', { value: c[0], selected: c[0] === mode }, c[1]); }));
      wrap.appendChild(sel);
      if (mine) {
        wrap.appendChild(h('div.imgrow', null, h('span', '🎬 ' + (mine.name || 'વિડીયો')),
          h('button.btn2.sm', { type: 'button', onclick: function () { file.click(); } }, '📤 બદલો'),
          h('button.btn2.sm.danger', { type: 'button', onclick: function () { delete proj().videos[v.id]; delete o.videos[key]; ch(); draw(); } }, '✖ દૂર')));
      }
      wrap.appendChild(file);
    }
    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      file.value = '';
      if (!f) return;
      if (!/^video\/(mp4|webm)$/.test(f.type)) { KK.toast('ફક્ત MP4 કે WebM વિડીયો ચાલશે', true); return; }
      if (f.size > 20 * 1024 * 1024) { KK.toast('વિડીયો ૨૦ MB થી નાનો રાખો', true); return; }
      KK.toast('⏳ વિડીયો ઉમેરાય છે…');
      var r = new FileReader();
      r.onload = function () {
        var p = proj(), old = o.videos[key];
        p.videos = p.videos || {};
        if (old && old.id) delete p.videos[old.id];
        var vid = 'vid_' + Math.random().toString(36).slice(2, 8);
        p.videos[vid] = { id: vid, name: f.name.slice(0, 80), src: r.result };
        o.videos[key] = { id: vid };
        ch(); draw();
        KK.toast('✓ વિડીયો ઉમેરાયો');
      };
      r.onerror = function () { KK.toast('વિડીયો ખૂલ્યો નહીં', true); };
      r.readAsDataURL(f);
    });
    draw();
    return wrap;
  }

  KK.designExtras = function (el) {
    var id = KK.designId();
    if (id === 'classic') return;
    var o = D.opts(p(), id);
    var texts = h('details.grp', null, h('summary', '🔤 આ ડિઝાઇનનાં શીર્ષક અને લીટીઓ'));
    var tb = h('div.gbody');
    texts.appendChild(tb);
    var fields = (D.TEXTS[id] || []).map(function (t) {
      if (o.text[t[0]] === undefined) o.text[t[0]] = t[2];
      return { t: t[2].length > 60 ? 'textarea' : 'text', k: 'text.' + t[0], label: t[1], rows: 2 };
    });
    KK.form(tb, o, fields, ch);
    el.appendChild(texts);

    var ph = h('details.grp', null, h('summary', '🖼️ આ ડિઝાઇનના ફોટા'));
    var pb = h('div.gbody');
    ph.appendChild(pb);
    pb.appendChild(h('small.hint', '👉 ખાલી રાખો તો ડિઝાઇનનું પોતાનું ચિત્ર દેખાશે. તમે યુગલમાં મૂકેલો ફોટો આપોઆપ વપરાશે.'));
    KK.form(pb, o, (D.PHOTOS[id] || []).map(function (x) { return { t: 'image', k: 'photos.' + x[0], label: x[1], noStyle: true }; }), ch);
    el.appendChild(ph);

    if ((D.VIDEOS[id] || []).length) {
      var vp = h('details.grp', null, h('summary', '🎬 વિડીયો'));
      var vb = h('div.gbody');
      vp.appendChild(vb);
      vb.appendChild(h('small.hint', '👉 ડિઝાઇનનો વિડીયો રાખો, તમારો પોતાનો MP4 વિડીયો મૂકો (૨૦ MB સુધી), અથવા વિડીયો કાઢી નાખો.'));
      o.videos = o.videos || {};
      (D.VIDEOS[id] || []).forEach(function (x) { vb.appendChild(videoField(x, o, ch)); });
      el.appendChild(vp);
    }

    if (id === 'atelier') {
      var evs = D.facts(p()).events;
      var ep = h('details.grp', null, h('summary', '🎨 દરેક પ્રસંગનું ચિત્ર'));
      var eb = h('div.gbody');
      ep.appendChild(eb);
      eb.appendChild(h('small.hint', '👉 અમુક ચિત્રોમાં ગુજરાતી શબ્દો લખેલા છે (દા.ત. “સગાઈ”). પ્રસંગ બદલો તો ચિત્ર પણ બદલજો.'));
      evs.forEach(function (e) {
        var cur = o.eventPics[e.id];
        var sel = h('select', { onchange: function (ev) { if (ev.target.value) o.eventPics[e.id] = ev.target.value; else delete o.eventPics[e.id]; ch(); } },
          D.ATELIER_PIC_CHOICES.map(function (c) { return h('option', { value: c[0], selected: (typeof cur === 'string' ? cur : '') === c[0] }, c[1]); }));
        eb.appendChild(h('label.fld', null, h('span.lb', e.title), sel));
      });
      el.appendChild(ep);

      var wp = h('details.grp', null, h('summary', '💌 શુભેચ્છા સંદેશ'));
      var wb = h('div.gbody');
      wp.appendChild(wb);
      wb.appendChild(h('small.hint', '👉 સ્નેહીજનોના સંદેશ. ન જોઈતા હોય તો “ભાગો” માં “શુભેચ્છા સંદેશ” બંધ કરો.'));
      KK.form(wb, o, [{ t: 'list', k: 'wishes', label: 'સંદેશ', addLabel: 'સંદેશ ઉમેરો', title: function (w) { return w.name || 'સંદેશ'; }, make: function () { return { name: 'નામ', message: 'શુભેચ્છા' }; },
        fields: [{ t: 'text', k: 'name', label: 'નામ' }, { t: 'textarea', k: 'message', label: 'સંદેશ', rows: 2 }] }], ch);
      el.appendChild(wp);
    }
  };
})(window.KK = window.KK || {});
