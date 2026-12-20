/* Photos: upload, crop, rotate, resize and compress in the browser, then reference by id. */
(function (KK) {
  'use strict';
  var h = KK.h;

  KK.IMG_DEFAULTS = { w: 210, pct: 75, ar: '2/3', px: 50, py: 15, zoom: 100, shape: 'arch', frame: true, align: 'center' };
  var AR = [['auto', 'મૂળ માપ · Original'], ['1/1', '1:1 ચોરસ'], ['2/3', '2:3 ઊભો'], ['3/4', '3:4'], ['4/5', '4:5'], ['4/3', '4:3 આડો'], ['16/9', '16:9 પહોળો']];
  var SHAPES = [['arch', 'કમાન · Arch'], ['circle', 'ગોળ · Circle'], ['rounded', 'ગોળ ખૂણા · Rounded'], ['square', 'ચોરસ · Square'], ['none', 'ફ્રેમ વગર · Plain']];
  KK.AR_OPTIONS = AR; KK.SHAPE_OPTIONS = SHAPES;

  function project() { return KK.app.project; }

  KK.pickFiles = function (multiple) {
    return new Promise(function (res) {
      var i = h('input', { type: 'file', accept: 'image/*', multiple: !!multiple, style: { display: 'none' } });
      i.addEventListener('change', function () { res(Array.prototype.slice.call(i.files || [])); i.remove(); });
      document.body.appendChild(i);
      i.click();
    });
  };

  function readFile(file) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { res(r.result); };
      r.onerror = rej;
      r.readAsDataURL(file);
    });
  }
  function loadImg(src) {
    return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = rej; im.src = src; });
  }
  var webpOK = (function () { try { return document.createElement('canvas').toDataURL('image/webp').indexOf('data:image/webp') === 0; } catch (e) { return false; } })();
  function kb(dataUrl) { return Math.round((dataUrl.length - dataUrl.indexOf(',') - 1) * 0.75 / 1024); }
  KK.kb = kb;

  /* Opens the photo editor. Resolves to {src, name} or null. */
  KK.editImage = function (src, name, mime, opts) {
    opts = opts || {};
    return loadImg(src).then(function (im) {
      /* Work on a copy no larger than 2400px, which keeps phones fast. */
      var sc = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight));
      var base = document.createElement('canvas');
      base.width = Math.round(im.naturalWidth * sc); base.height = Math.round(im.naturalHeight * sc);
      base.getContext('2d').drawImage(im, 0, 0, base.width, base.height);
      var alpha = /png|webp|gif|svg/.test(mime || src.slice(0, 30));
      var st = { rot: 0, aspect: opts.aspect || 'auto', zoom: 1, cx: 0.5, cy: 0.5, max: alpha ? 800 : 1600, q: 0.85, fmt: 'auto' };
      var rotCache = {};
      function rotated() {
        if (rotCache[st.rot]) return rotCache[st.rot];
        var c = document.createElement('canvas'), sw = st.rot % 180 !== 0;
        c.width = sw ? base.height : base.width; c.height = sw ? base.width : base.height;
        var x = c.getContext('2d');
        x.translate(c.width / 2, c.height / 2); x.rotate(st.rot * Math.PI / 180);
        x.drawImage(base, -base.width / 2, -base.height / 2);
        return (rotCache[st.rot] = c);
      }
      function rect() {
        var r = rotated(), RW = r.width, RH = r.height;
        if (st.aspect === 'auto') {
          var w0 = RW / st.zoom, h0 = RH / st.zoom;
          return clamp(RW, RH, w0, h0);
        }
        var p = st.aspect.split('/'), a = p[0] / p[1];
        var cw = Math.min(RW, RH * a) / st.zoom;
        return clamp(RW, RH, cw, cw / a);
      }
      function clamp(RW, RH, cw, ch) {
        var x = Math.max(0, Math.min(RW - cw, st.cx * RW - cw / 2)), y = Math.max(0, Math.min(RH - ch, st.cy * RH - ch / 2));
        st.cx = (x + cw / 2) / RW; st.cy = (y + ch / 2) / RH;
        return { x: x, y: y, w: cw, h: ch, RW: RW, RH: RH };
      }
      function outType() {
        if (st.fmt !== 'auto') return st.fmt;
        return alpha ? (webpOK ? 'image/webp' : 'image/png') : 'image/jpeg';
      }
      function encode() {
        var r = rect(), s = Math.min(1, st.max / Math.max(r.w, r.h));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(r.w * s)); c.height = Math.max(1, Math.round(r.h * s));
        var x = c.getContext('2d');
        var t = outType();
        if (t === 'image/jpeg') { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); }
        x.imageSmoothingQuality = 'high';
        x.drawImage(rotated(), r.x, r.y, r.w, r.h, 0, 0, c.width, c.height);
        return c.toDataURL(t, st.q);
      }

      return KK.modal(function (close) {
        var cv = h('canvas.cropcv');
        var info = h('div.cinfo');
        var scale = 1;
        function draw() {
          var r = rect(), box = Math.min(window.innerWidth - 60, 440), maxH = Math.min(window.innerHeight * 0.45, 420);
          scale = Math.min(box / r.w, maxH / r.h);
          var dpr = window.devicePixelRatio || 1;
          cv.width = Math.round(r.w * scale * dpr); cv.height = Math.round(r.h * scale * dpr);
          cv.style.width = Math.round(r.w * scale) + 'px'; cv.style.height = Math.round(r.h * scale) + 'px';
          cv.getContext('2d').drawImage(rotated(), r.x, r.y, r.w, r.h, 0, 0, cv.width, cv.height);
          var s = Math.min(1, st.max / Math.max(r.w, r.h));
          info.textContent = 'મૂળ ' + im.naturalWidth + '×' + im.naturalHeight + ' → સેવ ' + Math.round(r.w * s) + '×' + Math.round(r.h * s) + ' px';
          estimate();
        }
        var et = 0, sizeEl = h('span.csize');
        function estimate() { clearTimeout(et); et = setTimeout(function () { sizeEl.textContent = ' • ≈ ' + kb(encode()) + ' KB'; }, 250); }
        /* drag to move the crop */
        var drag = null;
        cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
        cv.addEventListener('pointermove', function (e) {
          if (!drag) return;
          var r = rect();
          st.cx -= (e.clientX - drag.x) / scale / r.RW; st.cy -= (e.clientY - drag.y) / scale / r.RH;
          drag = { x: e.clientX, y: e.clientY };
          draw();
        });
        cv.addEventListener('pointerup', function () { drag = null; });
        var zoom = h('input', { type: 'range', min: 1, max: 4, step: 0.05, value: 1, oninput: function () { st.zoom = parseFloat(zoom.value); draw(); } });
        var arSel = h('div.chipsel', null, AR.map(function (a) {
          return h('button' + (a[0] === st.aspect ? '.on' : ''), { type: 'button', onclick: function (e) {
            st.aspect = a[0]; st.zoom = 1; zoom.value = 1; st.cx = st.cy = 0.5;
            Array.prototype.forEach.call(arSel.children, function (b) { b.classList.remove('on'); }); e.currentTarget.classList.add('on'); draw();
          } }, a[1].split(' ')[0] === 'મૂળ' ? 'મૂળ' : a[0].replace('/', ':'));
        }));
        var maxSel = h('select', { onchange: function () { st.max = +maxSel.value; draw(); } },
          [400, 800, 1200, 1600, 2000, 2400].map(function (v) { return h('option', { value: v, selected: v === st.max }, v + ' px'); }));
        var q = h('input', { type: 'range', min: 0.5, max: 0.95, step: 0.05, value: st.q, oninput: function () { st.q = +q.value; estimate(); } });
        var fmtSel = h('select', { onchange: function () { st.fmt = fmtSel.value; estimate(); } },
          [['auto', 'આપોઆપ · Auto'], ['image/jpeg', 'JPEG'], ['image/webp', 'WebP'], ['image/png', 'PNG']].filter(function (x) { return x[0] !== 'image/webp' || webpOK; }).map(function (x) { return h('option', { value: x[0] }, x[1]); }));
        setTimeout(draw, 10);
        return h('div.cropper', null,
          h('h3', '🖼️ ફોટો તૈયાર કરો · Prepare photo'),
          h('p.help', 'ફોટો ખેંચીને ગોઠવો, ઝૂમ કરો અને કાપો. સેવ પહેલાં અહીં જ પ્રિવ્યૂ દેખાય છે.'),
          h('div.cstage', null, cv),
          h('div.cinfo-row', null, info, sizeEl),
          h('div.crow', null, h('span.lb', 'કાપવાનું માપ · Crop'), arSel),
          h('label.fld.range', null, h('span.lb', '🔍 ઝૂમ · Zoom'), zoom),
          h('div.crow', null,
            h('button.btn2', { type: 'button', onclick: function () { st.rot = (st.rot + 270) % 360; draw(); } }, '⟲ ફેરવો'),
            h('button.btn2', { type: 'button', onclick: function () { st.rot = (st.rot + 90) % 360; draw(); } }, '⟳ ફેરવો')),
          h('details.grp', null, h('summary', '⚙️ સાઇઝ અને ગુણવત્તા · Size & quality'),
            h('div.gbody', null,
              h('label.fld', null, h('span.lb', 'મહત્તમ પહોળાઈ · Max size'), maxSel),
              h('label.fld.range', null, h('span.lb', 'ગુણવત્તા · Quality'), q),
              h('label.fld', null, h('span.lb', 'ફોર્મેટ · Format'), fmtSel))),
          h('div.mbtns', null,
            h('button.btn2', { type: 'button', onclick: function () { close(null); } }, 'રદ કરો · Cancel'),
            h('button.btn2.primary', { type: 'button', onclick: function () { close({ src: encode(), name: name || 'photo' }); } }, '✓ સેવ કરો · Save')));
      }, { wide: true, sticky: true });
    });
  };

  /* Pick, edit and add one photo to the project library. Resolves to the new image id or null. */
  KK.uploadImage = function (opts) {
    opts = opts || {};
    return KK.pickFiles(false).then(function (files) {
      if (!files.length) return null;
      var f = files[0];
      return readFile(f).then(function (src) { return KK.editImage(src, f.name.replace(/\.[^.]+$/, ''), f.type, opts); }).then(function (rec) {
        if (!rec) return null;
        var p = project();
        var id = opts.replaceId || KK.uid('img');
        var old = p.images[id];
        p.images[id] = { id: id, name: old && opts.replaceId ? old.name : rec.name, src: rec.src };
        return id;
      });
    }).catch(function (e) { KK.toast('ફોટો ખૂલ્યો નહીં · Could not open photo', true); console.error(e); return null; });
  };

  /* Add several photos at once (resized automatically, without the crop step). */
  KK.uploadMany = function () {
    return KK.pickFiles(true).then(function (files) {
      return Promise.all(files.map(function (f) {
        return readFile(f).then(loadImg).then(function (im) {
          var s = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight));
          var c = document.createElement('canvas');
          c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
          var x = c.getContext('2d');
          var png = /png|webp|gif/.test(f.type);
          if (!png) { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); }
          x.drawImage(im, 0, 0, c.width, c.height);
          var id = KK.uid('img');
          project().images[id] = { id: id, name: f.name.replace(/\.[^.]+$/, ''), src: c.toDataURL(png ? (webpOK ? 'image/webp' : 'image/png') : 'image/jpeg', 0.85) };
          return id;
        }).catch(function () { return null; });
      }));
    }).then(function (ids) { return ids.filter(Boolean); });
  };

  /* Choose a photo already in the library. */
  KK.chooseImage = function () {
    var p = project(), ids = Object.keys(p.images);
    if (!ids.length) { KK.toast('લાઇબ્રેરીમાં કોઈ ફોટો નથી · No photos yet'); return Promise.resolve(null); }
    return KK.modal(function (close) {
      return h('div', null, h('h3', '🖼️ ફોટો પસંદ કરો · Choose a photo'),
        h('div.libgrid', null, ids.map(function (id) {
          return h('button.libitem', { type: 'button', onclick: function () { close(id); } }, h('img', { src: p.images[id].src, alt: '' }), h('span', p.images[id].name || id));
        })),
        h('div.mbtns', null, h('button.btn2', { type: 'button', onclick: function () { close(null); } }, 'રદ કરો · Cancel')));
    }, { wide: true });
  };

  function walk(o, fn, parent, key) {
    if (Array.isArray(o)) { o.slice().forEach(function (v, i) { walk(v, fn, o, i); }); return; }
    if (o && typeof o === 'object') {
      fn(o, parent, key);
      Object.keys(o).forEach(function (k) { if (o[k] && typeof o[k] === 'object') walk(o[k], fn, o, k); });
    }
  }
  function refs(p, id, cb) {
    var copy = Object.assign({}, p, { images: {} });
    walk(copy, function (o, parent, key) { if (o.id === id && parent && ('zoom' in o || 'pct' in o || 'shape' in o || key === 'bgImage' || key === 'image' || key === 'logo')) cb(o, parent, key); });
  }
  KK.imageUsage = function (p, id) { var n = 0; refs(p, id, function () { n++; }); return n; };
  KK.removeImage = function (p, id) {
    refs(p, id, function (o, parent, key) { parent[key] = null; });
    delete p.images[id];
  };

  /* Form field for one image use: photo + how it is shown. */
  KK.imageField = function (f, o, ch) {
    var wrap = h('div.imgf');
    function val() { return KK.get(o, f.k); }
    function setVal(v) { KK.set(o, f.k, v); ch(f); draw(); }
    function use(id) {
      if (!id) return;
      var cur = val();
      setVal(cur ? Object.assign({}, cur, { id: id }) : Object.assign({}, KK.IMG_DEFAULTS, f.defaults || {}, { id: id }));
    }
    function draw() {
      wrap.innerHTML = '';
      var v = val(), rec = v && project().images[v.id];
      wrap.appendChild(h('span.lb', f.label || 'ફોટો'));
      var row = h('div.imgrow', null,
        h('div.thumb', null, rec ? h('img', { src: rec.src, alt: '' }) : h('span', '—')),
        h('div.imgbtns', null,
          h('button.btn2.sm', { type: 'button', onclick: function () { KK.uploadImage({ aspect: v && v.ar && v.ar !== 'auto' ? v.ar : (f.defaults && f.defaults.ar !== 'auto' && f.defaults.ar) || 'auto' }).then(use); } }, rec ? '📤 બદલો · Replace' : '📤 અપલોડ · Upload'),
          h('button.btn2.sm', { type: 'button', onclick: function () { KK.chooseImage().then(use); } }, '🖼️ લાઇબ્રેરી · Library'),
          rec ? h('button.btn2.sm.danger', { type: 'button', onclick: function () { setVal(null); } }, '✖ દૂર · Remove') : null));
      wrap.appendChild(row);
      if (f.hint) wrap.appendChild(h('small.hint', '👉 ' + f.hint));
      if (rec && !f.noStyle) {
        var g = h('details.grp.imgset', null, h('summary', '⚙️ ફોટો સેટિંગ્સ · Size, crop & position'));
        var body = h('div.gbody');
        g.appendChild(body);
        KK.form(body, v, [
          { t: 'range', k: 'w', label: 'મહત્તમ પહોળાઈ · Max width', min: 60, max: 700, unit: 'px' },
          { t: 'range', k: 'pct', label: 'પહોળાઈ % · Width %', min: 15, max: 100, unit: '%' },
          { t: 'select', k: 'ar', label: 'આકાર માપ · Aspect ratio (crop)', options: AR },
          { t: 'range', k: 'px', label: '↔ આડી સ્થિતિ · Horizontal position', min: 0, max: 100, unit: '%' },
          { t: 'range', k: 'py', label: '↕ ઊભી સ્થિતિ · Vertical position', min: 0, max: 100, unit: '%' },
          { t: 'range', k: 'zoom', label: '🔍 ઝૂમ · Zoom', min: 100, max: 300, unit: '%' },
          { t: 'select', k: 'shape', label: 'ફ્રેમ આકાર · Frame shape', options: SHAPES },
          { t: 'toggle', k: 'frame', label: 'સોનેરી ફ્રેમ · Gold frame' },
          { t: 'select', k: 'align', label: 'ગોઠવણી · Alignment', options: [['center', 'વચ્ચે · Center'], ['left', 'ડાબે · Left'], ['right', 'જમણે · Right']] }
        ], ch);
        wrap.appendChild(g);
      }
    }
    draw();
    return wrap;
  };
})(window.KK = window.KK || {});
