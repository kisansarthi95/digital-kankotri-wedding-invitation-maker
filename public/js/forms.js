/* A small schema-driven form builder. Each field reads and writes one key of a data object,
   and calls onChange so the editor can refresh the preview and save. */
(function (KK) {
  'use strict';

  /* h('div.cls', {attrs}, children...) */
  /* KK.f('… {0} …', a) — a text with values, in the website's language */
  KK.f = function () { return KK.i18n ? KK.i18n.f.apply(null, arguments) : String(arguments[0]); };
  KK.locale = function () { return ((KK.i18n && KK.i18n.ui) || 'gu') + '-IN'; };
  var h = KK.h = function (sel, attrs) {
    var m = sel.split('.'), tag = m[0].split('#'), el = document.createElement(tag[0] || 'div');
    if (tag[1]) el.id = tag[1];
    if (m.length > 1) el.className = m.slice(1).join(' ');
    var kids = Array.prototype.slice.call(arguments, 2);
    if (attrs && (typeof attrs !== 'object' || attrs.nodeType || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k in el && k !== 'list' && k !== 'type') { try { el[k] = v; } catch (e) { el.setAttribute(k, v); } }
      else el.setAttribute(k, v === true ? '' : v);
    });
    (function add(list) {
      list.forEach(function (c) {
        if (c == null || c === false) return;
        if (Array.isArray(c)) add(c);
        else el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
      });
    })(kids);
    return el;
  };

  function get(o, k) { return k.split('.').reduce(function (a, p) { return a == null ? undefined : a[p]; }, o); }
  function set(o, k, v) {
    var ps = k.split('.'), last = ps.pop();
    ps.forEach(function (p) { if (o[p] == null || typeof o[p] !== 'object') o[p] = {}; o = o[p]; });
    o[last] = v;
  }
  KK.get = get; KK.set = set;

  var ICON = { up: '▲', down: '▼', dup: '⧉', del: '🗑', open: '▸', close: '▾' };

  function label(f, input, extra) {
    return h('label.fld' + (f.wide ? '.wide' : '') + (f.cls ? '.' + f.cls : ''), null,
      h('span.lb', f.label || ''), input, f.help ? h('small.help', f.help) : null, extra || null, f.hint ? h('small.hint', '👉 ' + f.hint) : null);
  }

  var T = {};

  T.text = function (f, o, ch) {
    var i = h('input', { type: f.inputType || 'text', value: get(o, f.k) == null ? '' : get(o, f.k), placeholder: f.ph || '', 'data-k': f.k });
    i.addEventListener('input', function () { set(o, f.k, i.value); ch(f); });
    return label(f, i);
  };
  T.url = function (f, o, ch) { f.inputType = 'url'; return T.text(f, o, ch); };
  T.textarea = function (f, o, ch) {
    var i = h('textarea', { rows: f.rows || 3, placeholder: f.ph || '', 'data-k': f.k });
    i.value = get(o, f.k) || '';
    i.addEventListener('input', function () { set(o, f.k, i.value); ch(f); });
    return label(f, i);
  };
  /* An array of strings, one per line. */
  T.lines = function (f, o, ch) {
    var i = h('textarea', { rows: f.rows || 4, placeholder: f.ph || 'એક લીટીમાં એક નામ', 'data-k': f.k });
    i.value = (get(o, f.k) || []).join('\n');
    i.addEventListener('input', function () { set(o, f.k, i.value.split('\n')); ch(f); });
    i.addEventListener('change', function () { set(o, f.k, i.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean)); ch(f); });
    return label(f, i, f.hint ? null : h('small.help', f.help ? '' : 'એક લીટીમાં એક · one per line'));
  };
  T.number = function (f, o, ch) {
    var i = h('input', { type: 'number', value: get(o, f.k), min: f.min, max: f.max, step: f.step || 1, 'data-k': f.k });
    i.addEventListener('input', function () { if (i.value !== '') { set(o, f.k, parseFloat(i.value)); ch(f); } });
    return label(f, i);
  };
  T.range = function (f, o, ch) {
    var v = get(o, f.k);
    var out = h('output', String(v == null ? '' : v) + (f.unit || ''));
    var i = h('input', { type: 'range', min: f.min, max: f.max, step: f.step || 1, value: v, 'data-k': f.k });
    i.addEventListener('input', function () { set(o, f.k, parseFloat(i.value)); out.textContent = i.value + (f.unit || ''); ch(f); });
    return h('label.fld.range' + (f.wide ? '.wide' : ''), null, h('span.lb', f.label, ' ', out), i);
  };
  T.color = function (f, o, ch) {
    var v = get(o, f.k) || '#000000';
    var i = h('input', { type: 'color', value: /^#[0-9a-f]{6}$/i.test(v) ? v : '#000000', 'data-k': f.k });
    var t = h('input.hex', { type: 'text', value: v, maxLength: 9 });
    i.addEventListener('input', function () { t.value = i.value; set(o, f.k, i.value); ch(f); });
    t.addEventListener('change', function () { if (/^#[0-9a-f]{3,8}$/i.test(t.value)) { set(o, f.k, t.value); if (t.value.length === 7) i.value = t.value; ch(f); } });
    var clr = f.clear ? h('button.ib', { type: 'button', title: 'ખાલી કરો · Clear', onclick: function (e) { e.preventDefault(); t.value = ''; set(o, f.k, ''); ch(f); } }, '✖') : null;
    if (f.clear && !get(o, f.k)) t.value = '';
    return h('label.fld.color', null, h('span.lb', f.label), h('span.cw', i, t, clr));
  };
  T.toggle = function (f, o, ch) {
    var i = h('input', { type: 'checkbox', checked: get(o, f.k) === undefined ? !!f.def : !!get(o, f.k), 'data-k': f.k });
    i.addEventListener('change', function () { set(o, f.k, i.checked); ch(f); if (f.rerender) f.rerender(); });
    return h('label.fld.tg' + (f.wide ? '.wide' : ''), null, i, h('span.sw'), h('span.lb', f.label), f.help ? h('small.help', f.help) : null);
  };
  T.select = function (f, o, ch) {
    var cur = get(o, f.k);
    var opts = typeof f.options === 'function' ? f.options() : f.options;
    var i = h('select', { 'data-k': f.k }, opts.map(function (x) {
      var v = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : x;
      return h('option', { value: v, selected: String(v) === String(cur) }, l);
    }));
    i.addEventListener('change', function () { var v = i.value; if (f.numeric) v = parseFloat(v); set(o, f.k, v); ch(f); if (f.rerender) f.rerender(); });
    return label(f, i);
  };
  T.datetime = function (f, o, ch) { f.inputType = 'datetime-local'; return T.text(f, o, ch); };
  T.note = function (f) { return h('p.note', { html: f.html || '' }); };
  T.custom = function (f, o, ch) { return f.render(o, ch); };
  T.image = function (f, o, ch) { return KK.imageField(f, o, ch); };

  /* Collapsible group of fields. */
  T.group = function (f, o, ch) {
    var body = h('div.gbody');
    var d = h('details.grp' + (f.cls ? '.' + f.cls : ''), { open: !!f.open }, h('summary', f.label), body);
    var target = f.k ? (get(o, f.k) || (set(o, f.k, {}), get(o, f.k))) : o;
    var built = false;
    function build() { if (built) return; built = true; KK.form(body, target, f.fields, ch); }
    if (f.open) build();
    d.addEventListener('toggle', function () { if (d.open) build(); });
    return d;
  };

  /* Repeating items: add, delete, duplicate and reorder. */
  T.list = function (f, o, ch) {
    var wrap = h('div.lst');
    var openSet = {};
    function arr() { var a = get(o, f.k); if (!Array.isArray(a)) { a = []; set(o, f.k, a); } return a; }
    function draw() {
      wrap.innerHTML = '';
      var a = arr();
      if (f.label) wrap.appendChild(h('div.lsth', h('span.lb', f.label), h('small', ' (' + a.length + ')')));
      a.forEach(function (item, i) {
        var title = (f.title ? f.title(item, i) : '') || ('#' + (i + 1));
        var body = h('div.libody');
        var isOpen = !!openSet[item.id || i];
        var card = h('div.li' + (isOpen ? '.open' : ''));
        var head = h('div.lihead', null,
          h('button.lit', { type: 'button', onclick: function () { openSet[item.id || i] = !openSet[item.id || i]; draw(); } }, h('span.car', isOpen ? ICON.close : ICON.open), ' ', String(title).slice(0, 60)),
          h('span.lia', null,
            h('button.ib', { type: 'button', title: 'ઉપર · Up', disabled: i === 0, onclick: function () { a.splice(i - 1, 0, a.splice(i, 1)[0]); ch(f); draw(); } }, ICON.up),
            h('button.ib', { type: 'button', title: 'નીચે · Down', disabled: i === a.length - 1, onclick: function () { a.splice(i + 1, 0, a.splice(i, 1)[0]); ch(f); draw(); } }, ICON.down),
            h('button.ib', { type: 'button', title: 'ડુપ્લિકેટ · Duplicate', onclick: function () {
              var c = JSON.parse(JSON.stringify(item)); KK.reid(c); a.splice(i + 1, 0, c); openSet[c.id] = true; ch(f); draw();
            } }, ICON.dup),
            h('button.ib.danger', { type: 'button', title: 'કાઢી નાખો · Delete', onclick: function () {
              KK.confirm(KK.f('“{0}” કાઢી નાખવું છે? · Delete this item?', String(title).slice(0, 40))).then(function (ok) { if (ok) { a.splice(i, 1); ch(f); draw(); } });
            } }, ICON.del)));
        card.appendChild(head);
        if (isOpen) { KK.form(body, item, f.fields, function (x) { ch(x); var t = card.querySelector('.lit'); if (t && f.title) t.lastChild.textContent = ' ' + String(f.title(item, i) || '#' + (i + 1)).slice(0, 60); }); card.appendChild(body); }
        wrap.appendChild(card);
      });
      wrap.appendChild(h('button.add', { type: 'button', onclick: function () { var n = f.make(); arr().push(n); openSet[n.id || (arr().length - 1)] = true; ch(f); draw(); } }, '＋ ' + (f.addLabel || 'ઉમેરો · Add')));
      if (f.extra) wrap.appendChild(f.extra(arr, draw, ch));
    }
    draw();
    return wrap;
  };

  KK.form = function (container, obj, fields, onChange) {
    fields.forEach(function (f) {
      if (!f) return;
      if (f.when && !f.when(obj)) return;
      var t = T[f.t || 'text'];
      if (!t) return;
      var el = t(f, obj, onChange);
      if (el) container.appendChild(el);
    });
    return container;
  };

  /* Give fresh ids to a copied item and everything inside it (image references keep their id). */
  KK.reid = function (o) {
    if (Array.isArray(o)) { o.forEach(KK.reid); return o; }
    if (o && typeof o === 'object') {
      if (typeof o.id === 'string' && !('zoom' in o) && !/^img_/.test(o.id)) o.id = o.id.split('_')[0] + '_' + Math.random().toString(36).slice(2, 8);
      Object.keys(o).forEach(function (k) { if (o[k] && typeof o[k] === 'object') KK.reid(o[k]); });
    }
    return o;
  };

  /* Simple promise-based dialogs (no blocking browser alerts). */
  KK.modal = function (content, opts) {
    opts = opts || {};
    return new Promise(function (res) {
      var root = document.getElementById('modal');
      var box = h('div.mbox' + (opts.wide ? '.wide' : ''));
      var ov = h('div.mov', null, box);
      function close(v) { ov.remove(); res(v); }
      box.appendChild(typeof content === 'function' ? content(close) : content);
      ov.addEventListener('click', function (e) { if (e.target === ov && !opts.sticky) close(null); });
      root.appendChild(ov);
      var f = box.querySelector('input,textarea,button.primary'); if (f) setTimeout(function () { f.focus(); }, 30);
    });
  };
  KK.confirm = function (msg, okLabel, danger) {
    return KK.modal(function (close) {
      return h('div', null, h('p.mmsg', msg), h('div.mbtns', null,
        h('button.btn2', { type: 'button', onclick: function () { close(false); } }, 'રદ કરો · Cancel'),
        h('button.btn2.' + (danger === false ? 'primary' : 'danger'), { type: 'button', onclick: function () { close(true); } }, okLabel || 'હા · Yes')));
    }).then(function (v) { return !!v; });
  };
  KK.prompt = function (msg, val) {
    return KK.modal(function (close) {
      var i = h('input', { type: 'text', value: val || '' });
      i.addEventListener('keydown', function (e) { if (e.key === 'Enter') close(i.value); });
      return h('div', null, h('p.mmsg', msg), i, h('div.mbtns', null,
        h('button.btn2', { type: 'button', onclick: function () { close(null); } }, 'રદ કરો · Cancel'),
        h('button.btn2.primary', { type: 'button', onclick: function () { close(i.value); } }, 'બરાબર · OK')));
    });
  };
  KK.toast = function (msg, bad) {
    var t = document.getElementById('toast');
    var el = h('div.tst' + (bad ? '.bad' : ''), msg);
    t.appendChild(el);
    setTimeout(function () { el.classList.add('out'); setTimeout(function () { el.remove(); }, 400); }, 2600);
  };

  /* Guests' replies ("અમે આવીશું"): totals, list and a CSV download. */
  KK.rsvpModal = function (title, load) {
    return KK.modal(function (close) {
      var body = h('div.rsvp', null, h('p.mmsg', '⏳ જવાબો આવી રહ્યા છે…'));
      load().then(function (list) {
        body.innerHTML = '';
        var yes = list.filter(function (r) { return r.attending; });
        var people = yes.reduce(function (a, r) { return a + (r.guests || 1); }, 0);
        body.appendChild(h('div.rsum', null,
          h('div', null, h('b', String(yes.length)), h('span', 'પરિવાર આવશે')),
          h('div', null, h('b', String(people)), h('span', 'કુલ વ્યક્તિ')),
          h('div', null, h('b', String(list.length - yes.length)), h('span', 'નહીં આવી શકે'))));
        if (!list.length) body.appendChild(h('p.help', 'હજુ કોઈ જવાબ આવ્યો નથી. મહેમાન કંકોત્રીમાં “અમે આવીશું” ફોર્મ ભરશે એટલે અહીં દેખાશે.'));
        var ul = h('div.rlist');
        list.forEach(function (r) {
          ul.appendChild(h('div.rrow', null,
            h('div', null, h('b', r.name), r.phone ? h('a', { href: 'tel:' + r.phone }, ' 📞 ' + r.phone) : null),
            h('div.rmeta', (r.attending ? KK.f('✅ આવશે • {0} વ્યક્તિ', r.guests || 1) : KK.f('🙏 નહીં આવી શકે')) + ' • ' + new Date(r.created_at).toLocaleDateString(KK.locale())),
            r.message ? h('div.rmsg', r.message) : null));
        });
        body.appendChild(ul);
        if (list.length) body.appendChild(h('button.btn2.sm', { type: 'button', onclick: function () {
          var q = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
          var csv = '\ufeff' + ['નામ', 'મોબાઇલ', 'આવશે', 'વ્યક્તિ', 'સંદેશ', 'તારીખ'].map(function (x) { return KK.f(x); }).join(',') + '\n' + list.map(function (r) { return [r.name, r.phone, KK.f(r.attending ? 'હા' : 'ના'), r.guests, r.message, new Date(r.created_at).toLocaleString(KK.locale())].map(q).join(','); }).join('\n');
          var a = h('a', { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), download: 'rsvp.csv' });
          document.body.appendChild(a); a.click(); a.remove();
        } }, '⬇️ Excel માટે યાદી (CSV)'));
      }).catch(function (e) { body.innerHTML = ''; body.appendChild(h('p.mmsg', KK.f('⚠ જવાબો મળ્યા નહીં: {0}', e.message))); });
      return h('div', null, h('h3', title || '🙋 અમે આવીશું — જવાબો'), body,
        h('div.mbtns', null, h('button.btn2', { type: 'button', onclick: function () { close(); } }, 'બંધ કરો · Close')));
    }, { wide: true });
  };
})(window.KK = window.KK || {});
