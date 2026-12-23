/* The editor app: tabs, live preview, autosave, undo, import and export. */
(function (KK) {
  'use strict';
  var h = KK.h;
  var rt = KK.rt = KankotriRuntime(window, document);
  var RUNTIME_SRC = KankotriRuntime.toString();

  var app = KK.app = { mode: (function () { try { return localStorage.getItem('kk_mode') || 'simple'; } catch (e) { return 'simple'; } })(), project: null, tab: 'content', device: 'mobile', openSec: null, play: false, history: [], future: [], lastSnap: '', saving: false };

  var TABS = [
    ['content', '✏️', 'સામગ્રી', 'Content'],
    ['couples', '💍', 'યુગલ', 'Couples'],
    ['sections', '🧩', 'વિભાગો', 'Sections'],
    ['photos', '🖼️', 'ફોટા', 'Photos'],
    ['design', '🎨', 'ડિઝાઇન', 'Design'],
    ['animation', '✨', 'એનિમેશન', 'Animation'],
    ['share', '🔗', 'શેર', 'Share'],
    ['project', '💾', 'પ્રોજેક્ટ', 'Save & export']
  ];

  /* ---------- data helpers ---------- */
  function deepFill(t, d) {
    Object.keys(d).forEach(function (k) {
      if (t[k] === undefined) t[k] = JSON.parse(JSON.stringify(d[k]));
      else if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) && t[k] && typeof t[k] === 'object' && !Array.isArray(t[k])) deepFill(t[k], d[k]);
    });
    return t;
  }
  /* Older or imported projects get any settings they are missing. */
  function migrate(p) {
    var b = KK.blankProject();
    ['meta', 'theme', 'gate', 'animation', 'countdown', 'share'].forEach(function (k) { p[k] = deepFill(p[k] || {}, b[k]); });
    p.images = p.images || {};
    p.couples = p.couples || [];
    p.sections = (p.sections || []).map(function (s) { return deepFill(s, KK.makeSection(s.type)); });
    p.share.guests = p.share.guests || [];
    if (!KK.designs.LIST.some(function (d) { return d.id === p.design; })) p.design = 'classic';
    p.designOpts = p.designOpts || {};
    if (p.design !== 'classic') KK.designs.opts(p, p.design);
    return p;
  }
  KK.migrate = migrate;

  function snap() { return JSON.stringify(Object.assign({}, app.project, { images: null, publish: null })); }

  /* ---------- change pipeline ---------- */
  var tPrev = 0, tSave = 0, tHist = 0;
  function changed(opts) {
    opts = opts || {};
    clearTimeout(tPrev); tPrev = setTimeout(sendPreview, opts.now ? 0 : 120);
    clearTimeout(tSave); setStatus('saving'); tSave = setTimeout(save, 700);
    clearTimeout(tHist); tHist = setTimeout(pushHistory, 450);
  }
  KK.changed = changed;
  function pushHistory() {
    var s = snap();
    if (s === app.lastSnap) return;
    if (app.lastSnap) app.history.push(app.lastSnap);
    if (app.history.length > 60) app.history.shift();
    app.lastSnap = s;
    app.future = [];
    undoState();
  }
  function restore(s) {
    var p = JSON.parse(s);
    p.images = app.project.images;
    p.publish = app.project.publish; /* never undo the share link */
    app.project = p;
    app.lastSnap = s;
    renderTab(); sendPreview(); clearTimeout(tSave); setStatus('saving'); tSave = setTimeout(save, 300); undoState();
  }
  function undo() { clearTimeout(tHist); pushHistory(); if (!app.history.length) return; app.future.push(app.lastSnap); restore(app.history.pop()); }
  function redo() { if (!app.future.length) return; app.history.push(app.lastSnap); restore(app.future.pop()); }
  function undoState() {
    var u = document.getElementById('undo'), r = document.getElementById('redo');
    if (u) u.disabled = !app.history.length && snap() === app.lastSnap;
    if (r) r.disabled = !app.future.length;
  }

  function save() {
    return KK.store.save(app.project).then(function () { setStatus('saved'); }).catch(function (e) {
      console.error(e); setStatus('error');
      if (app.saveWarned) return;
      app.saveWarned = true;
      KK.toast('સેવ ન થયું: જગ્યા ઓછી છે? JSON ડાઉનલોડ કરી લો. · Save failed', true);
    });
  }
  function setStatus(s) {
    var el = document.getElementById('status');
    if (!el) return;
    el.className = 'status ' + s;
    el.textContent = s === 'saving' ? '● સેવ થાય છે…' : s === 'saved' ? '✓ સેવ થયું' : '⚠ સેવ ન થયું';
  }

  /* ---------- preview ---------- */
  var DEV = { mobile: [390, 820], tablet: [820, 1000], desktop: [1280, 800] };
  function previewDoc() {
    return '<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><script>' + RUNTIME_SRC +
      '\nvar api=KankotriRuntime(window,document);addEventListener("message",function f(e){if(e.data&&e.data.kk==="init"){removeEventListener("message",f);api.boot(e.data.project,e.data.opts)}});parent.postMessage({kk:"loaded"},"*");<\/script></body></html>';
  }
  function frame() { return document.getElementById('pv'); }

  /* Other designs: their page with the details put in, reloaded after each change. */
  var tplCache = {}, tDesign = 0;
  function designOf() { return app.project.design || 'classic'; }
  function loadTpl(id) {
    if (tplCache[id]) return Promise.resolve(tplCache[id]);
    return fetch(KK.designs.get(id).path + 'index.html').then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { tplCache[id] = t; return t; });
  }
  function builderHome() { return new URL('./', location.href).href; }
  /* Big videos go to the preview as blob links instead of being copied into the page each time. */
  var blobs = {};
  function withBlobVideos(p) {
    var vids = p.videos || {}, ids = Object.keys(vids);
    if (!ids.length) return p;
    var out = Object.assign({}, p, { videos: {} });
    ids.forEach(function (id) {
      var v = vids[id], src = v.src;
      if (/^data:/.test(src)) {
        if (!blobs[id] || blobs[id].data !== src) {
          var m = /^data:([^;]+);base64,(.*)$/.exec(src), bin = atob(m[2]), a = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
          blobs[id] = { data: src, url: URL.createObjectURL(new Blob([a], { type: m[1] })) };
        }
        src = blobs[id].url;
      }
      out.videos[id] = Object.assign({}, v, { src: src });
    });
    return out;
  }
  function designHTML(id, preview) {
    var cfg = KK.designs.config[id](withBlobVideos(app.project), { preview: preview, builderUrl: builderHome() });
    return KK.designs.inject(tplCache[id], cfg, new URL(KK.designs.get(id).path, location.href).href);
  }
  function showDesign(keepScroll) {
    var f = frame(), id = designOf();
    if (!f) return;
    var y = 0;
    try { if (keepScroll && f.contentWindow) y = f.contentWindow.scrollY || 0; } catch (e) { }
    loadTpl(id).then(function () {
      if (designOf() !== id) return;
      f.onload = function () { try { if (y) { f.contentDocument.documentElement.style.scrollBehavior = 'auto'; f.contentWindow.scrollTo(0, y); } } catch (e) { } };
      f.srcdoc = designHTML(id, !app.play);
    }).catch(function () { KK.toast('ડિઝાઇન ખૂલી નહીં. ઇન્ટરનેટ તપાસો. · Design failed to load', true); });
  }
  function reloadPreview() {
    var f = frame();
    if (!f) return;
    document.body.classList.toggle('dz-other', designOf() !== 'classic');
    if (designOf() !== 'classic') { showDesign(false); return; }
    f.onload = null;
    f.srcdoc = previewDoc();
  }
  KK.reloadPreview = reloadPreview;
  function sendPreview() {
    var f = frame();
    if (designOf() !== 'classic') { clearTimeout(tDesign); tDesign = setTimeout(function () { showDesign(true); }, 350); return; }
    if (f && f.contentWindow) f.contentWindow.postMessage({ kk: 'render', project: app.project, opts: { selected: app.openSec } }, '*');
  }
  window.addEventListener('message', function (e) {
    var d = e.data || {}, f = frame();
    if (!f || e.source !== f.contentWindow) return;
    if (d.kk === 'loaded') f.contentWindow.postMessage({ kk: 'init', project: app.project, opts: { preview: true, play: app.play, selected: app.openSec } }, '*');
    if (d.kk === 'select' && !app.play) openSection(d.id, false);
  });
  function fitPreview() {
    var f = frame(), st = document.getElementById('stage');
    if (!f || !st) return;
    var d = DEV[app.device], r = st.getBoundingClientRect();
    var s = Math.min((r.width - 24) / d[0], (r.height - 24) / d[1], 1);
    if (app.device === 'mobile') s = Math.min((r.width - 24) / d[0], 1);
    var hgt = app.device === 'mobile' ? Math.max(560, (r.height - 24) / s) : d[1];
    f.style.width = d[0] + 'px'; f.style.height = hgt + 'px';
    f.style.transform = 'scale(' + s + ')';
    var w = f.parentNode;
    w.style.width = d[0] * s + 'px'; w.style.height = hgt * s + 'px';
    w.className = 'fwrap dev-' + app.device;
  }
  KK.selectInPreview = function (id, scroll) { selectInPreview(id, scroll); };
  function selectInPreview(id, scroll) { var f = frame(); if (f && f.contentWindow) f.contentWindow.postMessage({ kk: 'select', id: id, scroll: scroll }, '*'); }

  function exportHTML() { return rt.documentHTML(app.project, RUNTIME_SRC); }
  KK.exportHTML = exportHTML;
  /* The whole invitation as guests will see it (any design). */
  function fullHTML() {
    var id = designOf();
    if (id === 'classic') return Promise.resolve(exportHTML());
    return loadTpl(id).then(function () { return designHTML(id, false); });
  }

  function fullscreen() {
    fullHTML().then(function (doc) { fullscreenDoc(doc); }).catch(function () { KK.toast('પ્રિવ્યૂ ખૂલ્યો નહીં · Preview failed', true); });
  }
  function fullscreenDoc(doc) {
    var ov = h('div.fsov', null,
      h('iframe.fsf', { title: 'preview', srcdoc: doc, allow: 'autoplay' }),
      h('button.fsx', { type: 'button', onclick: function () { ov.remove(); document.body.classList.remove('nofl'); } }, '✕ બંધ કરો · Close'));
    document.body.appendChild(ov);
    document.body.classList.add('nofl');
  }
  function openTab() {
    var w = window.open('', '_blank');
    if (!w) { KK.toast('પૉપ-અપ અટક્યું · Popup blocked', true); return; }
    fullHTML().then(function (doc) {
      var url = URL.createObjectURL(new Blob([doc], { type: 'text/html' }));
      w.location.href = url;
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    });
  }

  /* ---------- files ---------- */
  function fileName(ext) {
    var n = String(app.project.name || 'kankotri').replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '-').slice(0, 60) || 'kankotri';
    return n + '.' + ext;
  }
  function download(content, name, type) {
    var blob = new Blob([content], { type: type });
    var url = URL.createObjectURL(blob);
    var a = h('a', { href: url, download: name, style: { display: 'none' } });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
    return blob;
  }
  function doExportJSON() {
    var s = JSON.stringify(Object.assign({ kankotriBuilder: 1 }, app.project));
    download(s, fileName('json'), 'application/json');
    KK.toast('✓ JSON ડાઉનલોડ થયું · Exported');
  }
  function doImportJSON() {
    var i = h('input', { type: 'file', accept: '.json,application/json', style: { display: 'none' } });
    i.addEventListener('change', function () {
      var f = i.files[0]; i.remove();
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var p = JSON.parse(r.result);
          if (!p || !Array.isArray(p.sections) || !p.theme) throw new Error('not a project');
          delete p.kankotriBuilder;
          p.id = KK.uid('p');
          p.name = (p.name || 'કંકોત્રી') + ' (import)';
          loadProject(migrate(p));
          save();
          KK.toast('✓ પ્રોજેક્ટ ખૂલ્યો · Imported');
        } catch (e) { KK.toast('આ ફાઇલ કંકોત્રી પ્રોજેક્ટ નથી · Not a valid project file', true); }
      };
      r.readAsText(f);
    });
    document.body.appendChild(i); i.click();
  }

  KK.loadProject = function (p) { loadProject(p); };
  KK.save = function () { return save(); };
  KK.fullscreen = function () { fullscreen(); };
  function loadProject(p) {
    app.project = p;
    app.history = []; app.future = []; app.lastSnap = snap(); app.openSec = null;
    renderTab(); reloadPreview(); undoState();
    var n = document.getElementById('pname'); if (n) n.textContent = p.name;
    KK.store.setCurrent(p.id);
  }

  /* ---------- section operations ---------- */
  function secs() { return app.project.sections; }
  function secTitle(s) {
    var t = KK.SECTION_TYPES[s.type] || { icon: '•', name: s.type };
    var label = s.type === 'hero' ? s.title : s.type === 'footer' ? s.line1 : (s.heading || s.small || (s.blocks && s.blocks[0] && (s.blocks[0].heading || String(s.blocks[0].text || '').replace(/\*\*/g, '').slice(0, 30))) || '');
    return { icon: t.icon, type: t.name, label: label || t.name };
  }
  function moveSec(i, d) { var a = secs(), j = i + d; if (j < 0 || j >= a.length) return; a.splice(j, 0, a.splice(i, 1)[0]); changed(); renderTab(); }
  function dupSec(i) { var c = KK.reid(JSON.parse(JSON.stringify(secs()[i]))); secs().splice(i + 1, 0, c); app.openSec = c.id; changed(); renderTab(); KK.toast('⧉ વિભાગ ડુપ્લિકેટ થયો · Duplicated'); }
  function delSec(i) {
    var t = secTitle(secs()[i]);
    KK.confirm(KK.f('“{0}” વિભાગ કાઢી નાખવો છે? (Undo થી પાછો લાવી શકાશે) · Delete this section?', KK.f(t.label)), 'કાઢી નાખો · Delete').then(function (ok) {
      if (!ok) return; secs().splice(i, 1); changed(); renderTab();
    });
  }
  function toggleSec(i) { var s = secs()[i]; s.visible = s.visible === false; changed(); renderTab(); }
  function addSec(type, preset) {
    var s = KK.makeSection(type, preset);
    var a = secs(), fi = a.length;
    for (var i = a.length - 1; i >= 0; i--) if (a[i].type === 'footer') { fi = i; break; }
    if (type === 'hero') fi = 0;
    if (type === 'footer') fi = a.length;
    a.splice(fi, 0, s);
    app.openSec = s.id;
    changed();
    setTab('content');
    setTimeout(function () { selectInPreview(s.id, true); var el = document.querySelector('[data-sid="' + s.id + '"]'); if (el) el.scrollIntoView({ block: 'start' }); }, 300);
    KK.toast('＋ વિભાગ ઉમેરાયો · Section added');
  }
  function addMenu() {
    return KK.modal(function (close) {
      return h('div', null, h('h3', '＋ નવો વિભાગ · Add a section'),
        h('div.addgrid', null, KK.ADD_MENU.map(function (m) { return h('button.addit', { type: 'button', onclick: function () { close(); addSec(m[0], m[1]); } }, m[2]); })),
        h('div.mbtns', null, h('button.btn2', { type: 'button', onclick: function () { close(); } }, 'રદ કરો · Cancel')));
    }, { wide: true });
  }
  function openSection(id, scroll) {
    app.openSec = id;
    if (app.tab !== 'content') setTab('content'); else renderTab();
    document.body.classList.remove('mv-preview');
    setTimeout(function () { var el = document.querySelector('[data-sid="' + id + '"]'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60);
    selectInPreview(id, scroll);
  }

  function secControls(i, s) {
    return h('span.sctl', { onclick: function (e) { e.stopPropagation(); } },
      h('button.ib' + (s.visible === false ? '.off' : ''), { type: 'button', title: 'બતાવો / છુપાવો · Show / hide', onclick: function (e) { e.preventDefault(); toggleSec(i); } }, s.visible === false ? '🙈' : '👁'),
      h('button.ib', { type: 'button', title: 'ઉપર · Up', disabled: i === 0, onclick: function (e) { e.preventDefault(); moveSec(i, -1); } }, '▲'),
      h('button.ib', { type: 'button', title: 'નીચે · Down', disabled: i === secs().length - 1, onclick: function (e) { e.preventDefault(); moveSec(i, 1); } }, '▼'),
      h('button.ib', { type: 'button', title: 'ડુપ્લિકેટ · Duplicate', onclick: function (e) { e.preventDefault(); dupSec(i); } }, '⧉'),
      h('button.ib.danger', { type: 'button', title: 'કાઢી નાખો · Delete', onclick: function (e) { e.preventDefault(); delSec(i); } }, '🗑'));
  }

  /* ---------- tabs ---------- */
  var body;
  function setTab(t) {
    app.tab = t;
    Array.prototype.forEach.call(document.querySelectorAll('.tabs button'), function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === t); });
    renderTab();
    body.scrollTop = 0;
    var b = document.querySelector('.tabs button.on'); if (b && b.scrollIntoView) b.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  KK.setTab = setTab;
  function renderTab() {
    var y = body.scrollTop;
    body.innerHTML = '';
    document.body.classList.toggle('simple', app.mode === 'simple');
    if (app.mode === 'simple') { KK.wizard(body); return; }
    var fn = { content: tabContent, couples: tabCouples, sections: tabSections, photos: tabPhotos, design: tabDesign, animation: tabAnimation, share: tabShare, project: tabProject }[app.tab];
    fn(body);
    body.scrollTop = y;
  }
  KK.renderTab = renderTab;
  function onCh() { changed(); }
  function sectionTitleRefresh() {
    /* keep accordion titles in sync while typing */
    Array.prototype.forEach.call(document.querySelectorAll('[data-sid]'), function (d) {
      var s = secs().filter(function (x) { return x.id === d.getAttribute('data-sid'); })[0];
      var el = d.querySelector('.stl');
      if (s && el) el.textContent = secTitle(s).label;
    });
  }

  function tabContent(el) {
    el.appendChild(h('div.tabhead', null, h('h2', '✏️ સામગ્રી · Content'), h('p.help', 'દરેક વિભાગ ખોલીને લખાણ બદલો. પ્રિવ્યૂમાં વિભાગ પર ટચ કરવાથી પણ અહીં ખૂલે છે.')));
    var gen = h('div');
    KK.form(gen, app.project, [{ t: 'group', label: '⚙️ સામાન્ય માહિતી · General', fields: [
      { t: 'text', k: 'name', label: 'પ્રોજેક્ટનું નામ (તમારા માટે) · Project name' },
      { t: 'text', k: 'meta.title', label: 'પાનાનું શીર્ષક · Page title' },
      { t: 'text', k: 'meta.ogTitle', label: 'શેર કરતી વખતે શીર્ષક · Share title' },
      { t: 'textarea', k: 'meta.description', label: 'શેર કરતી વખતે વર્ણન · Share description', rows: 2 },
      { t: 'select', k: 'lang', label: 'ભાષા · Language', options: [['gu', 'ગુજરાતી'], ['hi', 'हिन्दी'], ['en', 'English'], ['mr', 'मराठी']] }
    ] }, { t: 'group', label: '🚪 દરવાજાનું લખાણ · Gate text', fields: [
      { t: 'toggle', k: 'gate.enabled', label: 'ખોલવાનો દરવાજો · Opening gate' },
      { t: 'text', k: 'gate.topLine', label: 'ઉપરની લીટી · Top line' },
      { t: 'text', k: 'gate.title', label: 'શીર્ષક · Title' },
      { t: 'text', k: 'gate.subtitle', label: 'ઉપ-શીર્ષક · Subtitle' },
      { t: 'textarea', k: 'gate.sealText', label: 'મહોર લખાણ · Seal text', rows: 2 },
      { t: 'text', k: 'gate.hint', label: 'સૂચન · Hint' }
    ] }], function () { changed(); var n = document.getElementById('pname'); if (n) n.textContent = app.project.name; });
    el.appendChild(gen);
    secs().forEach(function (s, i) {
      var t = secTitle(s);
      var isOpen = app.openSec === s.id;
      var d = h('details.sec' + (s.visible === false ? '.hidden' : ''), { open: isOpen, 'data-sid': s.id },
        h('summary', null, h('span.sic', t.icon), h('span.stx', null, h('b.stl', t.label), h('small', t.type + (s.visible === false ? ' · છુપાયેલ' : ''))), secControls(i, s)));
      var bd = h('div.secbody');
      d.appendChild(bd);
      function build() { if (bd.firstChild) return; KK.form(bd, s, KK.sectionFields(s), function () { changed(); sectionTitleRefresh(); }); }
      if (isOpen) build();
      d.addEventListener('toggle', function () {
        if (d.open) { build(); app.openSec = s.id; selectInPreview(s.id, true); Array.prototype.forEach.call(el.querySelectorAll('details.sec[open]'), function (o) { if (o !== d) o.open = false; }); }
        else if (app.openSec === s.id) app.openSec = null;
      });
      el.appendChild(d);
    });
    el.appendChild(h('button.add.big', { type: 'button', onclick: addMenu }, '＋ નવો વિભાગ ઉમેરો · Add section'));
  }

  function tabCouples(el) {
    el.appendChild(h('div.tabhead', null, h('h2', '💍 યુગલો · Couples'), h('p.help', 'ગમે તેટલાં યુગલો ઉમેરો. દરેકનો અલગ ફોટો અને વિગત. ક્રમ બદલવા ▲▼ દબાવો.')));
    KK.form(el, app.project, [KK.couplesList()], onCh);
  }

  function tabSections(el) {
    if (designOf() !== 'classic') {
      el.appendChild(h('div.tabhead', null, h('h2', '🧩 ભાગો · Parts'), h('p.help', KK.f('“{0}” ડિઝાઇનમાં કયો ભાગ દેખાય અને કયા ક્રમમાં, તે અહીં નક્કી કરો. તમારો પોતાનો વિભાગ પણ ઉમેરી શકો.', KK.f(KK.designs.get(designOf()).name)))));
      KK.partsEditor(el);
      el.appendChild(h('details.grp', null, h('summary', 'ℹ️ વિગતો (નામ, પ્રસંગ, યાદી) ક્યાં બદલવી?'), h('div.gbody', null, h('p.help', 'લખાણ “✏️ સામગ્રી” અને “💍 યુગલ” ટેબમાં બદલો. તે બધી ડિઝાઇનમાં એકસાથે બદલાશે.'))));
      return;
    }
    el.appendChild(h('div.tabhead', null, h('h2', '🧩 વિભાગો · Sections'), h('p.help', 'ક્રમ બદલો (▲▼ અથવા ખેંચો), છુપાવો, ડુપ્લિકેટ કરો કે કાઢો. નામ પર ટચ કરીને એડિટ કરો.')));
    var list = h('div.slist');
    var dragFrom = -1;
    secs().forEach(function (s, i) {
      var t = secTitle(s);
      var row = h('div.srow' + (s.visible === false ? '.hidden' : ''), { draggable: true, 'data-i': i },
        h('span.grip', { title: 'ખેંચો · Drag' }, '⋮⋮'),
        h('button.sname', { type: 'button', onclick: function () { openSection(s.id, true); } }, h('span.sic', t.icon), h('span.stx', null, h('b', t.label), h('small', t.type))),
        secControls(i, s));
      row.addEventListener('dragstart', function (e) { dragFrom = i; row.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', String(i)); } catch (x) { } });
      row.addEventListener('dragend', function () { row.classList.remove('drag'); });
      row.addEventListener('dragover', function (e) { e.preventDefault(); row.classList.add('over'); });
      row.addEventListener('dragleave', function () { row.classList.remove('over'); });
      row.addEventListener('drop', function (e) {
        e.preventDefault(); row.classList.remove('over');
        if (dragFrom < 0 || dragFrom === i) return;
        var a = secs(); a.splice(i, 0, a.splice(dragFrom, 1)[0]); dragFrom = -1; changed(); renderTab();
      });
      list.appendChild(row);
    });
    el.appendChild(list);
    el.appendChild(h('button.add.big', { type: 'button', onclick: addMenu }, '＋ નવો વિભાગ ઉમેરો · Add section'));
  }

  function tabPhotos(el) {
    var p = app.project;
    el.appendChild(h('div.tabhead', null, h('h2', '🖼️ ફોટા · Photo manager'), h('p.help', 'બધા ફોટા અહીં છે. “બદલો” થી ફોટો બદલશો તો જ્યાં-જ્યાં વપરાયો હોય ત્યાં બદલાઈ જશે. ફોટા આપોઆપ નાના (optimize) થાય છે.')));
    el.appendChild(h('div.row', null,
      h('button.btn2.primary', { type: 'button', onclick: function () { KK.uploadImage().then(function (id) { if (id) { changed(); renderTab(); KK.toast('✓ ફોટો ઉમેરાયો · Added'); } }); } }, '📤 ફોટો અપલોડ (કાપો / ફેરવો) · Upload'),
      h('button.btn2', { type: 'button', onclick: function () { KK.uploadMany().then(function (ids) { if (ids.length) { changed(); renderTab(); KK.toast(KK.f('✓ {0} ફોટા ઉમેરાયા', ids.length)); } }); } }, '📤 ઘણા ફોટા · Many')));
    var ids = Object.keys(p.images);
    var total = ids.reduce(function (a, id) { return a + KK.kb(p.images[id].src); }, 0);
    el.appendChild(h('p.help', KK.f('{0} ફોટા · કુલ ≈ {1} KB', ids.length, total)));
    var grid = h('div.pgrid');
    ids.forEach(function (id) {
      var im = p.images[id], used = KK.imageUsage(p, id);
      var dims = h('small');
      var img = h('img', { src: im.src, alt: '', onload: function () { dims.textContent = img.naturalWidth + '×' + img.naturalHeight + ' • ' + KK.kb(im.src) + ' KB'; } });
      grid.appendChild(h('div.pcard', null, h('div.pimg', null, img),
        h('div.pinfo', null, h('b', im.name || id), dims, h('small' + (used ? '' : '.warn'), used ? KK.f('✓ {0} જગ્યાએ વપરાયો', used) : 'વપરાયો નથી · unused')),
        h('div.pbtns', null,
          h('button.ib', { type: 'button', title: 'બદલો · Replace', onclick: function () { KK.uploadImage({ replaceId: id }).then(function (r) { if (r) { changed(); renderTab(); KK.toast('✓ ફોટો બદલાયો · Replaced'); } }); } }, '🔄'),
          h('button.ib', { type: 'button', title: 'કાપો / ફેરવો · Crop', onclick: function () {
            KK.editImage(im.src, im.name, im.src.slice(5, 20)).then(function (r) { if (r) { im.src = r.src; changed(); renderTab(); } });
          } }, '✂️'),
          h('button.ib', { type: 'button', title: 'નામ · Rename', onclick: function () { KK.prompt('ફોટોનું નામ · Photo name', im.name).then(function (v) { if (v != null) { im.name = v; changed(); renderTab(); } }); } }, '✏️'),
          h('button.ib', { type: 'button', title: 'ડાઉનલોડ · Download', onclick: function () { var a = h('a', { href: im.src, download: (im.name || id) + '.' + (/webp/.test(im.src.slice(0, 20)) ? 'webp' : /png/.test(im.src.slice(0, 20)) ? 'png' : 'jpg') }); document.body.appendChild(a); a.click(); a.remove(); } }, '⬇️'),
          h('button.ib.danger', { type: 'button', title: 'કાઢી નાખો · Delete', onclick: function () {
            KK.confirm(used ? KK.f('આ ફોટો કાઢી નાખવો છે? તે {0} જગ્યાએથી દૂર થશે. · Delete this photo?', used) : KK.f('આ ફોટો કાઢી નાખવો છે? · Delete this photo?'), 'કાઢી નાખો · Delete').then(function (ok) {
              if (ok) { KK.removeImage(p, id); changed(); renderTab(); }
            });
          } }, '🗑'))));
    });
    el.appendChild(grid);
  }

  function swatch(t) {
    var c = t.colors;
    return h('span.sw4', null, [c.maroon, c.gold, c.heroFrom, c.altBg, c.paper].map(function (x) { return h('i', { style: { background: x } }); }));
  }
  function applyTheme(t) {
    var p = app.project, keep = JSON.parse(JSON.stringify(t));
    delete keep.name;
    p.theme = deepFill(keep, p.theme);
    changed(); renderTab();
    KK.toast('🎨 થીમ લાગુ થઈ · Theme applied (Undo ↶ શક્ય)');
  }
  function tabDesign(el) {
    el.appendChild(h('div.tabhead', null, h('h2', '🎨 ડિઝાઇન · Design'), h('p.help', 'કંકોત્રીની ડિઝાઇન પસંદ કરો. વિગતો બધી ડિઝાઇનમાં એક જ રહે છે.')));
    KK.designPicker(el);
    if (designOf() !== 'classic') {
      el.appendChild(h('h4', '🧩 આ ડિઝાઇનના ભાગો · Parts'));
      KK.partsEditor(el);
      KK.designExtras(el);
      return;
    }
    el.appendChild(h('h4', '🎨 રંગ અને ફૉન્ટ · Colors & fonts'));
    el.appendChild(h('h4', 'તૈયાર થીમ · Theme presets'));
    el.appendChild(h('div.themes', null, KK.THEME_PRESETS.map(function (t) {
      return h('button.theme', { type: 'button', onclick: function () { applyTheme(t); } }, swatch(t), h('span', t.name));
    })));
    var mine = KK.store.themes();
    el.appendChild(h('h4', 'મારી થીમ · My themes'));
    el.appendChild(h('div.themes', null, mine.map(function (t, i) {
      return h('div.theme.mine', null, h('button', { type: 'button', onclick: function () { applyTheme(t); } }, swatch(t), h('span', t.name)),
        h('button.ib.danger', { type: 'button', title: 'કાઢો · Delete', onclick: function () {
          KK.confirm(KK.f('“{0}” થીમ કાઢી નાખવી છે?', KK.f(t.name)), 'કાઢી નાખો · Delete').then(function (ok) { if (ok) { mine.splice(i, 1); KK.store.saveThemes(mine); renderTab(); } });
        } }, '🗑'));
    }), h('button.theme.addt', { type: 'button', onclick: function () {
      KK.prompt('થીમનું નામ · Theme name', KK.f('મારી થીમ {0}', mine.length + 1)).then(function (n) {
        if (!n) return;
        var t = JSON.parse(JSON.stringify(app.project.theme)); t.name = n;
        mine.push(t);
        try { KK.store.saveThemes(mine); KK.toast('✓ થીમ સેવ થઈ · Theme saved'); } catch (e) { KK.toast('સેવ ન થઈ', true); }
        renderTab();
      });
    } }, '＋ હાલની ડિઝાઇન થીમ તરીકે સેવ કરો · Save current as theme')));
    KK.form(el, app.project, KK.DESIGN_FIELDS(), onCh);
  }

  function tabAnimation(el) {
    el.appendChild(h('div.tabhead', null, h('h2', '✨ એનિમેશન · Animation'), h('p.help', 'પ્રિવ્યૂમાં “▶ શરૂઆતથી” દબાવીને દરવાજો અને આપોઆપ સ્ક્રોલ જુઓ.')));
    if (designOf() !== 'classic') {
      el.appendChild(h('p.note', KK.f('“{0}” ડિઝાઇનનાં એનિમેશન અને સંગીત તૈયાર છે. શરૂઆતનો દરવાજો / કવર “🎨 ડિઝાઇન” માં ભાગ તરીકે ચાલુ-બંધ થાય છે. નીચેનાં સેટિંગ “મંગળ પરિણય” ડિઝાઇન માટે છે.', KK.f(KK.designs.get(designOf()).name))));
    }
    KK.form(el, app.project, KK.ANIMATION_FIELDS(), onCh);
  }

  function inviteUrl(guest) {
    var u = app.project.share.publicUrl;
    if (!u) return '';
    return u + (guest ? (u.indexOf('?') < 0 ? '?' : '&') + 'to=' + encodeURIComponent(guest) : '');
  }
  function waLink(phone, text) {
    var d = phone ? rt.phone(phone, app.project.share.countryCode, true) : '';
    return 'https://wa.me/' + d + '?text=' + encodeURIComponent(text);
  }
  function tabShare(el) {
    var p = app.project;
    el.appendChild(h('div.tabhead', null, h('h2', '🔗 શેર અને લિંક · Sharing'), h('p.help', 'WhatsApp સંદેશ, મહેમાન યાદી અને ઓનલાઇન લિંક.')));
    KK.form(el, p, [{ t: 'group', label: '💬 WhatsApp સંદેશ · Message', open: true, fields: [
      { t: 'textarea', k: 'share.whatsappText', label: 'સંદેશ · Message text', rows: 3 },
      { t: 'url', k: 'share.publicUrl', label: 'કંકોત્રીની લિંક · Invitation link', ph: 'https://…', help: '“📤 શેર કરો” થી લિંક બને એટલે અહીં આપોઆપ આવી જશે.' },
      { t: 'text', k: 'share.countryCode', label: 'દેશ કોડ · Country code', ph: '91' },
      { t: 'toggle', k: 'share.floatingWhatsApp', label: 'કંકોત્રીમાં “શેર કરો” બટન · Floating share button' },
      { t: 'text', k: 'share.floatingLabel', label: 'શેર બટન લખાણ · Share button text' }
    ] }], onCh);
    el.appendChild(h('div.row', null,
      h('button.btn2.primary', { type: 'button', onclick: KK.openShare }, '📤 લિંક બનાવો / સ્થિતિ · Get link'),
      inviteUrl() ? h('button.btn2.green', { type: 'button', onclick: function () { window.open(waLink('', (p.share.whatsappText || p.meta.title) + '\n' + inviteUrl()), '_blank'); } }, '💬 WhatsApp પર શેર · Share') : null,
      inviteUrl() ? h('button.btn2', { type: 'button', onclick: function () { navigator.clipboard && navigator.clipboard.writeText(inviteUrl()).then(function () { KK.toast('✓ લિંક કૉપી થઈ'); }); } }, '📋 લિંક કૉપી · Copy link') : null));

    /* guests */
    el.appendChild(h('h4', '👥 મહેમાન યાદી · Guest list'));
    el.appendChild(h('p.help', 'દરેક મહેમાનને તેમના નામ સાથે WhatsApp મોકલો. ઓનલાઇન લિંક હોય તો દરવાજા પર “પ્રિય નામ” દેખાશે.'));
    var gl = h('div.glist');
    function drawGuests() {
      gl.innerHTML = '';
      p.share.guests.forEach(function (g, i) {
        var name = h('input', { type: 'text', value: g.name, placeholder: 'નામ · Name', oninput: function () { g.name = name.value; changed(); } });
        var ph = h('input', { type: 'tel', value: g.phone, placeholder: 'મોબાઇલ · Phone', oninput: function () { g.phone = ph.value; changed(); } });
        gl.appendChild(h('div.grow', null, name, ph,
          h('button.ib.green', { type: 'button', title: 'WhatsApp મોકલો', onclick: function () {
            var txt = (g.name ? (p.gate.guestPrefix || '') + ' ' + g.name + ',\n' : '') + (p.share.whatsappText || p.meta.title) + (inviteUrl(g.name) ? '\n' + inviteUrl(g.name) : '');
            window.open(waLink(g.phone, txt), '_blank');
          } }, '💬'),
          h('button.ib.danger', { type: 'button', title: 'કાઢો', onclick: function () { p.share.guests.splice(i, 1); changed(); drawGuests(); } }, '🗑')));
      });
      gl.appendChild(h('div.row', null,
        h('button.add', { type: 'button', onclick: function () { p.share.guests.push(KK.blankGuest()); changed(); drawGuests(); } }, '＋ મહેમાન · Add guest'),
        h('button.add', { type: 'button', onclick: function () {
          KK.modal(function (close) {
            var ta = h('textarea', { rows: 8, placeholder: 'રમેશભાઈ પટેલ, 9876543210\nસુરેશભાઈ શાહ, 9123456780' });
            return h('div', null, h('h3', '👥 ઘણા મહેમાન એકસાથે · Bulk add'), h('p.help', 'દરેક લીટીમાં: નામ, મોબાઇલ'), ta,
              h('div.mbtns', null, h('button.btn2', { type: 'button', onclick: function () { close(); } }, 'રદ કરો'),
                h('button.btn2.primary', { type: 'button', onclick: function () {
                  ta.value.split('\n').forEach(function (l) { var m = l.split(/[,\t]/); if (m[0].trim()) { var g = KK.blankGuest(); g.name = m[0].trim(); g.phone = (m[1] || '').trim(); p.share.guests.push(g); } });
                  close(); changed(); drawGuests();
                } }, 'ઉમેરો · Add')));
          });
        } }, '📋 ઘણા એકસાથે · Bulk add')));
    }
    drawGuests();
    el.appendChild(gl);

    el.appendChild(h('details.grp.info', null, h('summary', 'ℹ️ લિંક કેવી રીતે બને છે? · How sharing works'),
      h('div.gbody', { html:
        '<ol><li>“📤 શેર કરો” દબાવો અને UPI થી એક વખતનું પેમેન્ટ કરો.</li><li>નામ, મોબાઇલ અને પેમેન્ટનો સ્ક્રીનશોટ મોકલો.</li>' +
        '<li>અમે તપાસીને મંજૂર કરીએ એટલે લિંક ચાલુ થશે.</li><li>WhatsApp માં લિંક સાથે કંકોત્રીનો પહેલો ફોટો દેખાશે, અને iPhone તથા Android બંનેમાં ખૂલશે.</li></ol>' +
        '<p>પછી ફેરફાર કરો તો “નવા ફેરફાર લિંકમાં મોકલો” દબાવો, લિંક એ જ રહેશે.</p>' })));
  }

  function tabProject(el) {
    var p = app.project;
    el.appendChild(h('div.tabhead', null, h('h2', '💾 સેવ અને એક્સપોર્ટ · Save & export'), h('p.help', 'દરેક ફેરફાર આ બ્રાઉઝરમાં આપોઆપ સેવ થાય છે. બેકઅપ માટે JSON ડાઉનલોડ કરતા રહો.')));
    el.appendChild(h('div.bigbtns', null,
      h('button.btn2.primary.lg', { type: 'button', onclick: KK.openShare }, '📤 લિંક બનાવો અને શેર કરો · Share'),
      h('button.btn2.lg', { type: 'button', onclick: fullscreen }, '⛶ પૂર્ણ સ્ક્રીન પ્રિવ્યૂ · Full preview'),
      h('button.btn2.lg', { type: 'button', onclick: function () { save().then(function () { KK.toast('✓ સેવ થયું · Saved'); }); } }, '💾 હમણાં સેવ · Save now'),
      h('button.btn2.lg', { type: 'button', onclick: doExportJSON }, '⬇️ JSON બેકઅપ · Export JSON'),
      h('button.btn2.lg', { type: 'button', onclick: doImportJSON }, '⬆️ JSON ખોલો · Import JSON')));

    el.appendChild(KK.langRow());
    el.appendChild(h('h4', '📁 મારા પ્રોજેક્ટ · My projects'));
    var list = h('div.plist');
    KK.store.list().forEach(function (x) {
      var cur = x.id === p.id;
      list.appendChild(h('div.prow' + (cur ? '.cur' : ''), null,
        h('div.pn', null, h('b', x.name || x.id), h('small', cur ? h('span', '● હાલનો · current · ') : null, new Date(x.updatedAt).toLocaleString(KK.locale()))),
        cur ? null : h('button.btn2.sm', { type: 'button', onclick: function () {
          KK.store.load(x.id).then(function (q) { if (q) { loadProject(migrate(q)); KK.toast('✓ ' + q.name); } else KK.toast('પ્રોજેક્ટ મળ્યો નહીં', true); });
        } }, 'ખોલો · Open'),
        cur ? null : h('button.ib.danger', { type: 'button', title: 'કાઢો · Delete', onclick: function () {
          KK.confirm(KK.f('“{0}” પ્રોજેક્ટ કાયમ માટે કાઢી નાખવો છે? · Delete project permanently?', x.name), 'કાઢી નાખો · Delete').then(function (ok) { if (ok) KK.store.remove(x.id).then(renderTab); });
        } }, '🗑')));
    });
    el.appendChild(list);
    el.appendChild(h('div.row', null,
      h('button.btn2', { type: 'button', onclick: function () { save().then(function () { loadProject(KK.blankProject()); save(); KK.toast('📄 નવી કંકોત્રી · New'); }); } }, '📄 નવી કંકોત્રી · New'),
      h('button.btn2', { type: 'button', onclick: function () { save().then(function () { loadProject(KK.sampleProject(p.lang)); save(); KK.toast('📄 નમૂનામાંથી નવી · New from sample'); }); } }, '📄 નમૂનામાંથી · From sample'),
      h('button.btn2', { type: 'button', onclick: function () {
        save().then(function () { var c = JSON.parse(JSON.stringify(p)); c.id = KK.uid('p'); delete c.publish; c.share.publicUrl = ''; c.name = KK.f('{0} (નકલ)', p.name); loadProject(c); save(); KK.toast('⧉ નકલ બની · Duplicated'); });
      } }, '⧉ આ પ્રોજેક્ટની નકલ · Duplicate')));

    el.appendChild(h('h4', '♻️ રીસેટ · Reset'));
    el.appendChild(h('div.row', null, h('button.btn2.danger', { type: 'button', onclick: function () {
      KK.modal(function (close) {
        return h('div', null, h('h3', '♻️ રીસેટ કરવું છે? · Reset this project?'),
          h('p.mmsg', 'હાલના પ્રોજેક્ટના બધા ફેરફાર જશે. પહેલાં JSON બેકઅપ લઈ લેવો સારો. · All changes in this project will be replaced.'),
          h('div.mbtns.col', null,
            h('button.btn2', { type: 'button', onclick: function () { close(); } }, 'રદ કરો · Cancel'),
            h('button.btn2', { type: 'button', onclick: function () { close(); doExportJSON(); } }, '⬇️ પહેલાં બેકઅપ · Backup first'),
            h('button.btn2.danger', { type: 'button', onclick: function () { close(); var q = KK.sampleProject(p.lang); q.id = p.id; q.publish = p.publish; loadProject(q); save(); KK.toast('♻️ નમૂનો પાછો આવ્યો · Reset to sample'); } }, 'નમૂનાની કંકોત્રી પર રીસેટ · Reset to sample'),
            null));
      });
    } }, '♻️ રીસેટ · Reset…')));
    var us = h('p.help');
    el.appendChild(us);
    KK.store.usage().then(function (u) { if (u && u.quota) us.textContent = KK.f('બ્રાઉઝર જગ્યા: {0} MB વપરાઈ / {1} MB', Math.round(u.usage / 1048576), Math.round(u.quota / 1048576)); });
  }

  /* ---------- language of the invitation ---------- */
  var I = KK.i18n;
  function langName(l) { var x = I.info(l); return x ? x[1] + (x[1] !== x[2] ? ' (' + x[2] + ')' : '') : l; }
  /* the row "🌐 Invitation language" used in simple step 1 and in the project tab */
  KK.langRow = function () {
    var sel = h('select', { 'data-raw': '', onchange: function (e) { KK.setInviteLang(e.target.value); } }, I.LANGS.map(function (l) {
      return h('option', { value: l[0], selected: l[0] === (app.project.lang || 'gu') }, langName(l[0]));
    }));
    return h('label.fld.langrow', null, h('span.lb', '🌐 કંકોત્રીની ભાષા · Invitation language'), sel,
      h('small.help', 'મહેમાનને કંકોત્રીનાં બટન, તારીખ અને નમૂનાનું લખાણ આ ભાષામાં દેખાશે. તમે જાતે લખેલું લખાણ જેમ લખ્યું તેમ જ રહેશે, અંગ્રેજીમાં લખો તો અંગ્રેજી.'));
  };
  KK.setInviteLang = function (lang) {
    var p = app.project;
    if (!I.valid(lang) || p.lang === lang) return;
    I.load(lang).then(function () {
      return KK.modal(function (close) {
        return h('div', null, h('h3', '🌐 ' + langName(lang)),
          h('p.mmsg', 'નમૂનાનું લખાણ પણ આ ભાષામાં ભરી દઈએ? તમે બદલેલાં નામ, તારીખ અને લખાણની જગ્યાએ ફરી નમૂનો આવશે. ફોટા અને ડિઝાઇન એ જ રહેશે.'),
          h('div.mbtns.col', null,
            h('button.btn2.primary', { type: 'button', onclick: function () { close('sample'); } }, '📄 હા, નમૂનો આ ભાષામાં ભરો'),
            h('button.btn2', { type: 'button', onclick: function () { close('keep'); } }, '✏️ ના, મારું લખાણ એમ જ રાખો'),
            h('button.btn2', { type: 'button', onclick: function () { close(null); } }, 'રદ કરો · Cancel')));
      });
    }).then(function (v) {
      if (!v) { renderTab(); return; }
      if (v === 'sample') {
        var q = KK.sampleProject(lang);
        ['id', 'name', 'publish', 'design', 'share'].forEach(function (k) { if (p[k] !== undefined) q[k] = p[k]; });
        Object.keys(p.images || {}).forEach(function (k) { if (!q.images[k]) q.images[k] = p.images[k]; });
        q.lang = lang;
        loadProject(migrate(q));
      } else {
        p.lang = lang;
        changed({ now: true }); renderTab(); reloadPreview();
      }
      save();
      KK.toast('🌐 ' + langName(lang));
    });
  };
  /* first visit: ask which language to make the invitation in */
  function askLang(done) {
    I.picker({
      title: 'કંકોત્રી કઈ ભાષામાં બનાવવી છે? • निमंत्रण किस भाषा में? • Invitation language?',
      sub: 'નમૂનો આ ભાષામાં ભરાશે. તમે જાતે લખો તે લખાણ જેમ લખો તેમ જ રહેશે. • नमूना इसी भाषा में भरा जाएगा। आप जो लिखेंगे वह वैसा ही रहेगा। • The sample is filled in this language. What you type stays as you type it.',
      closable: false,
      onPick: function (lang) {
        if (!I.chosen && lang !== I.ui) {
          /* the website follows too, when no language was picked before */
          try { sessionStorage.setItem('kk_newlang', lang); } catch (e) { }
          I.setUI(lang);
          return;
        }
        if (!I.chosen) I.keep(lang);
        done(lang);
      }
    });
  }

  /* ---------- shell ---------- */
  function shell() {
    var root = document.getElementById('app');
    body = h('div.tabbody', { id: 'tabbody' });
    var devBtns = h('div.seg', null, [['mobile', '📱 મોબાઇલ'], ['tablet', '📟 ટેબ્લેટ'], ['desktop', '🖥️ ડેસ્કટોપ']].map(function (d) {
      return h('button' + (d[0] === app.device ? '.on' : ''), { type: 'button', 'data-dev': d[0], onclick: function (e) {
        app.device = d[0];
        Array.prototype.forEach.call(e.currentTarget.parentNode.children, function (b) { b.classList.toggle('on', b.getAttribute('data-dev') === d[0]); });
        fitPreview();
      } }, d[1]);
    }));
    var playBtn = h('button.btn2.sm', { type: 'button', id: 'play', onclick: function () {
      app.play = !app.play; playBtn.textContent = app.play ? '✏️ એડિટ મોડ' : '▶ શરૂઆતથી'; reloadPreview();
    } }, '▶ શરૂઆતથી');
    root.appendChild(h('header.top', null,
      h('a.brand', { href: './', title: 'બધી ડિઝાઇન · All designs' }, h('span.logo', '💌'), h('div', null, h('b', 'કંકોત્રી બિલ્ડર'), h('small#pname', app.project.name))),
      h('div.tact', null,
        h('span#status.status.saved', '✓ સેવ થયું'),
        I.button('btn2 sm langbtn'),
        h('button#mode.btn2.sm', { type: 'button', onclick: function (e) { setMode(app.mode === 'simple' ? 'advanced' : 'simple'); } }, app.mode === 'simple' ? '⚙️ એડવાન્સ' : '✨ સરળ'),
        h('button#undo.ib', { type: 'button', title: 'Undo (Ctrl+Z)', onclick: undo }, '↶'),
        h('button#redo.ib', { type: 'button', title: 'Redo (Ctrl+Y)', onclick: redo }, '↷'),
        h('button.btn2.sm.hide-s', { type: 'button', onclick: fullscreen }, '⛶ પૂર્ણ પ્રિવ્યૂ'),
        h('button.btn2.sm.primary', { type: 'button', onclick: KK.openShare }, '📤 શેર કરો'))));
    var tabs = h('nav.tabs', null, TABS.map(function (t) {
      return h('button' + (t[0] === app.tab ? '.on' : ''), { type: 'button', 'data-tab': t[0], onclick: function () { setTab(t[0]); } }, h('span.ti', t[1]), h('span.tl', t[2]), h('small', t[3]));
    }));
    root.appendChild(h('main.main', null,
      h('aside.panel', null, tabs, body),
      h('section.pane', null,
        h('div.ptool', null, devBtns, h('div.ptr', null, playBtn,
          h('button.btn2.sm', { type: 'button', onclick: fullscreen }, '⛶'),
          h('button.btn2.sm', { type: 'button', title: 'નવા ટેબમાં · New tab', onclick: openTab }, '↗'))),
        h('div#stage.stage', null, h('div.fwrap', null, h('iframe#pv', { title: 'Live preview' }))))));
    root.appendChild(h('nav.mnav', null,
      h('button.on', { type: 'button', 'data-mv': 'edit', onclick: function () { mview('edit'); } }, '✏️ એડિટ'),
      h('button', { type: 'button', 'data-mv': 'preview', onclick: function () { mview('preview'); } }, '👁️ પ્રિવ્યૂ'),
      h('button', { type: 'button', onclick: fullscreen }, '⛶ પૂર્ણ'),
      h('button', { type: 'button', onclick: KK.openShare }, '📤 શેર')));
  }
  function setMode(m) {
    app.mode = m;
    try { localStorage.setItem('kk_mode', m); } catch (e) { }
    var b = document.getElementById('mode'); if (b) b.textContent = m === 'simple' ? '⚙️ એડવાન્સ' : '✨ સરળ';
    renderTab(); body.scrollTop = 0;
    KK.toast(m === 'simple' ? '✨ સરળ મોડ: એક પછી એક પગલું' : '⚙️ એડવાન્સ મોડ: બધા વિકલ્પો');
  }
  KK.setMode = setMode;
  function mview(v) {
    document.body.classList.toggle('mv-preview', v === 'preview');
    Array.prototype.forEach.call(document.querySelectorAll('.mnav [data-mv]'), function (b) { b.classList.toggle('on', b.getAttribute('data-mv') === v); });
    setTimeout(fitPreview, 30);
  }

  function init() {
    var cur = KK.store.current();
    var pending = null;
    try { pending = sessionStorage.getItem('kk_newlang'); sessionStorage.removeItem('kk_newlang'); } catch (e) { }
    (cur ? KK.store.load(cur) : Promise.resolve(null)).catch(function () { return null; }).then(function (p) {
      if (p) return p;
      if (pending && I.valid(pending)) return I.load(pending).then(function () { return KK.sampleProject(pending); });
      return new Promise(function (res) { askLang(function (lang) { I.load(lang).then(function () { res(KK.sampleProject(lang)); }); }); });
    }).then(function (p) {
      return I.load((p && p.lang) || 'gu').then(function () { return p; });
    }).then(function (p) {
      var fresh = !p.updatedAt;
      app.project = migrate(p);
      var want = /[?&]design=([a-z]+)/.exec(location.search);
      if (want && KK.designs.LIST.some(function (d) { return d.id === want[1]; }) && app.project.design !== want[1]) {
        app.project.design = want[1];
        migrate(app.project);
        fresh = true;
        try { history.replaceState(null, '', location.pathname); } catch (e) { }
      }
      app.lastSnap = snap();
      shell();
      setTab('content');
      reloadPreview();
      setTimeout(fitPreview, 0);
      undoState();
      if (fresh) save();
    });
    window.addEventListener('resize', fitPreview);
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        var k = e.key.toLowerCase();
        if (k === 'z' && !e.shiftKey && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); undo(); }
        else if ((k === 'y' || (k === 'z' && e.shiftKey)) && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); redo(); }
        else if (k === 's') { e.preventDefault(); save().then(function () { KK.toast('✓ સેવ થયું · Saved'); }); }
      }
      if (e.key === 'Escape') { var fs = document.querySelector('.fsov .fsx'); if (fs) fs.click(); }
    });
    window.addEventListener('beforeunload', function () { if (document.getElementById('status').classList.contains('saving')) save(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(window.KK = window.KK || {});
