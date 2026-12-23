/* Simple mode: a numbered, step-by-step editor that asks for one thing at a time,
   with a hint under every field. Design and animations stay exactly as they are. */
(function (KK) {
  'use strict';
  var h = KK.h;
  var W = { step: 0, idx: {} };
  try { W.step = +sessionStorage.getItem('kk_step') || 0; } catch (e) { }

  function p() { return KK.app.project; }
  function ch() { KK.changed(); }
  function first(type) { return p().sections.filter(function (s) { return s.type === type; })[0]; }
  function ensure(type, preset) {
    var s = first(type);
    if (s) return s;
    s = KK.makeSection(type, preset);
    var a = p().sections, i = a.length;
    for (var j = a.length - 1; j >= 0; j--) if (a[j].type === 'footer') { i = j; break; }
    if (type === 'hero') i = 0;
    a.splice(i, 0, s);
    ch();
    return s;
  }
  /* The first text section is the invitation message; the others hold family name lists. */
  function messageSection() {
    var s = first('blocks');
    if (!s) { s = ensure('blocks'); s.small = 'શુભ આમંત્રણ'; s.heading = 'હાર્દિક નિમંત્રણ'; }
    if (!s.blocks.length) s.blocks.push(KK.blankBlock({ align: 'center' }));
    return s;
  }
  function familyBlocks() {
    var msg = messageSection(), out = [];
    p().sections.forEach(function (s) {
      if (s.type !== 'blocks') return;
      (s.blocks || []).forEach(function (b, i) {
        if (s === msg && i === 0) return;
        out.push({ sec: s, block: b });
      });
    });
    return out;
  }

  function show(sec) { if (sec) KK.selectInPreview(sec.id, true); }

  /* One item at a time: numbered chips on top, the current item's form below. */
  function oneByOne(el, o) {
    var arr = o.list();
    var key = o.key;
    var i = Math.min(W.idx[key] || 0, Math.max(0, arr.length - 1));
    W.idx[key] = i;
    var chips = h('div.wchips', null, arr.map(function (it, n) {
      return h('button' + (n === i ? '.on' : ''), { type: 'button', onclick: function () { W.idx[key] = n; KK.renderTab(); } },
        h('b', String(n + 1)), ' ', String(o.title(it) || KK.f(o.noun)).slice(0, 26));
    }));
    el.appendChild(chips);
    if (arr.length) {
      var it = arr[i];
      var card = h('div.wcard', null, h('div.wcardh', null, h('span.wnum', String(i + 1)), h('b', KK.f('{0} {1}', KK.f(o.noun), i + 1)),
        h('button.ib.danger', { type: 'button', title: 'કાઢો', onclick: function () {
          KK.confirm(KK.f('{0} {1} કાઢી નાખવું છે?', KK.f(o.noun), i + 1), 'કાઢી નાખો').then(function (ok) {
            if (!ok) return; o.remove ? o.remove(it, i) : arr.splice(i, 1); W.idx[key] = Math.max(0, i - 1); ch(); KK.renderTab();
          });
        } }, '🗑')));
      KK.form(card, it, o.fields(it), function () {
        ch();
        var c = chips.children[i]; if (c) c.lastChild.textContent = ' ' + String(o.title(it) || KK.f(o.noun)).slice(0, 26);
      });
      el.appendChild(card);
    } else {
      el.appendChild(h('p.help', o.empty || 'હજી કંઈ ઉમેર્યું નથી.'));
    }
    el.appendChild(h('button.add', { type: 'button', onclick: function () {
      o.add(); W.idx[key] = o.list().length - 1; ch(); KK.renderTab();
      setTimeout(function () { var f = document.querySelector('.wcard input'); if (f) f.focus(); }, 50);
    } }, '＋ ' + (arr.length ? KK.f('બીજું {0} ઉમેરો', KK.f(o.noun)) : KK.f('{0} ઉમેરો', KK.f(o.noun)))));
  }

  var STEPS = [
    { icon: '🏠', name: 'શરૂઆત', render: function (el) {
      el.appendChild(h('p.wintro', 'નમસ્તે 🙏 અહીં એક પછી એક પગલાં ભરીને કંકોત્રી તૈયાર થશે. દરેક ખાનામાં નીચે 👉 સૂચના છે. જમણી બાજુ (મોબાઇલમાં “👁️ પ્રિવ્યૂ”) કંકોત્રી તરત બદલાતી દેખાશે.'));
      el.appendChild(h('div.wchoice', null,
        h('button.wbig', { type: 'button', onclick: function () { go(1); } }, h('span', '✏️'), h('b', 'હાલની કંકોત્રી બદલો'), h('small', 'જે ખુલ્લી છે તેમાં જ નામ, ફોટા બદલો')),
        h('button.wbig', { type: 'button', onclick: function () {
          KK.confirm('નવી ખાલી કંકોત્રી શરૂ કરવી છે? હાલની કંકોત્રી “💾 પ્રોજેક્ટ” માં સેવ રહેશે.', 'હા, નવી', false).then(function (ok) {
            if (!ok) return; KK.save().then(function () { var q = KK.blankProject(); q.design = KK.designId(); KK.loadProject(q); KK.save(); go(1); });
          });
        } }, h('span', '📄'), h('b', 'નવી કંકોત્રી'), h('small', 'બધું લખાણ ભરેલું, ફક્ત નામ-તારીખ બદલો')),
        h('button.wbig', { type: 'button', onclick: function () {
          KK.confirm('નમૂનાની કંકોત્રી નવા પ્રોજેક્ટ તરીકે ખોલવી છે? હાલની કંકોત્રી સેવ રહેશે.', 'હા, ખોલો', false).then(function (ok) {
            if (!ok) return; KK.save().then(function () { KK.loadProject(KK.sampleProject(p().lang)); KK.save(); KK.toast('♻️ નમૂનાની કંકોત્રી ખૂલી'); go(0); });
          });
        } }, h('span', '♻️'), h('b', 'નમૂનાની કંકોત્રી'), h('small', 'તૈયાર નમૂનો ફરી ખોલો'))));
      el.appendChild(KK.langRow());
      el.appendChild(h('p.help', 'આગળ વધવા નીચે “આગળ ▶” દબાવો.'));
    } },
    { icon: '🎨', name: 'ડિઝાઇન', render: function (el) {
      el.appendChild(h('p.help', '૧. તમને ગમતી ડિઝાઇન પસંદ કરો. પછી ગમે ત્યારે બદલી શકાશે, વિગતો ફરી ભરવી નહીં પડે.'));
      KK.designPicker(el);
      if (KK.designId() !== 'classic') {
        el.appendChild(h('h4', '૨. કયા ભાગ દેખાડવા છે?'));
        el.appendChild(h('p.help', 'જે ભાગ ન જોઈતો હોય તેનું ખાનું ✓ કાઢી નાખો. ▲▼ થી ક્રમ બદલો.'));
        KK.partsEditor(el);
      }
    } },
    { icon: '🙏', name: 'પરિવાર', render: function (el) {
      var hero = ensure('hero'), foot = ensure('footer');
      show(hero);
      KK.form(el, p(), [
        { t: 'text', k: 'gate.topLine', label: '૧. કુળદેવી / ભગવાનનું નામ', hint: 'ઉદાહરણ: ॥ શ્રી ગણેશાય નમઃ ॥ કુળદેવી માતાજી ॥' },
        { t: 'text', k: 'gate.title', label: '૨. પ્રસંગનું નામ', hint: 'ઉદાહરણ: મંગળ પરિણય અથવા શુભ લગ્ન' },
        { t: 'text', k: 'gate.subtitle', label: '૩. પરિવારનું નામ અને ગામ', hint: 'ઉદાહરણ: પટેલ પરિવાર • આણંદ' }
      ], function () {
        hero.topLine = p().gate.topLine; hero.title = p().gate.title; foot.line2 = p().gate.subtitle;
        p().meta.title = p().gate.title + (p().gate.subtitle ? ' — ' + p().gate.subtitle : '');
        p().meta.ogTitle = p().meta.title;
        ch();
      });
    } },
    { icon: '💍', name: 'યુગલ', render: function (el) {
      show(first('couples') || ensure('couples'));
      el.appendChild(h('p.help', 'દરેક વર-કન્યાની જોડી એક પછી એક ઉમેરો. એક થી વધુ લગ્ન હોય તો “＋ બીજું યુગલ ઉમેરો” દબાવો.'));
      oneByOne(el, {
        key: 'couples', noun: 'યુગલ', list: function () { return p().couples; },
        title: function (c) { return (c.name1 || '') + ' ' + (c.joiner || '') + ' ' + (c.name2 || ''); },
        add: function () { p().couples.push(KK.blankCouple()); },
        fields: function () {
          return [
            { t: 'text', k: 'name1', label: 'પહેલું નામ', hint: 'ઉદાહરણ: ચિ. રાહુલ' },
            { t: 'text', k: 'name2', label: 'બીજું નામ', hint: 'ઉદાહરણ: ચિ. પૂજા' },
            { t: 'image', k: 'image', label: 'યુગલનો ફોટો', defaults: { ar: '2/3' }, noStyle: true, hint: '“અપલોડ” દબાવી ફોટો પસંદ કરો, પછી ગોઠવીને “સેવ” દબાવો' },
            { t: 'textarea', k: 'description', label: 'લગ્નની વિગત', rows: 4, hint: 'સામેના પક્ષનું નામ, ગામ, સંવત અને તારીખ લખો' },
            { t: 'text', k: 'date', label: 'તારીખ અને વાર', hint: 'ઉદાહરણ: ૧૨/૨/૨૦૨૭ શુક્રવાર' }
          ];
        }
      });
    } },
    { icon: '🖼️', name: 'મુખ્ય ફોટો', render: function (el) {
      var hero = ensure('hero');
      show(hero);
      KK.form(el, hero, [
        { t: 'image', k: 'image', label: 'પહેલા પાના પરનો ફોટો', defaults: { w: 270, pct: 85, ar: '2/3' }, noStyle: true, hint: 'ભગવાનનો કે યુગલનો સુંદર ફોટો. WhatsApp માં લિંક સાથે આ જ ફોટો દેખાશે.' }
      ], ch);
    } },
    { icon: '📅', name: 'તારીખ', render: function (el) {
      var hero = ensure('hero');
      show(hero);
      KK.form(el, hero, [{ t: 'text', k: 'dateLine', label: 'લગ્નની તારીખ (લખાણ)', hint: 'ઉદાહરણ: ૧૨ – ૧૩ ફેબ્રુઆરી ૨૦૨૭' }], ch);
      KK.form(el, p(), [{ t: 'datetime', k: 'countdown.target', label: 'કાઉન્ટડાઉન માટે તારીખ અને સમય', hint: 'કેલેન્ડરમાંથી લગ્નનો દિવસ અને સમય પસંદ કરો. કંકોત્રીમાં “કેટલા દિવસ બાકી” દેખાશે.' }], ch);
    } },
    { icon: '💌', name: 'આમંત્રણ', render: function (el) {
      var s = messageSection();
      show(s);
      KK.form(el, s.blocks[0], [{ t: 'textarea', k: 'text', label: 'આમંત્રણનો સંદેશ', rows: 7, hint: 'કોના તરફથી આમંત્રણ છે તે લખો. ઉદાહરણ: અમારા કુળદેવીની કૃપાથી … સહકુટુંબ હાર્દિક આમંત્રણ.' }], ch);
    } },
    { icon: '🗓️', name: 'કાર્યક્રમ', render: function (el) {
      var s = ensure('events');
      show(s);
      el.appendChild(h('p.help', 'દરેક પ્રસંગ (મંડપ, હલ્દી, રાસ, જાન, ભોજન) એક પછી એક ઉમેરો.'));
      oneByOne(el, {
        key: 'events', noun: 'પ્રસંગ', list: function () { return s.items; },
        title: function (e) { return e.title; },
        add: function () { s.items.push(KK.blankEvent()); },
        fields: function () {
          return [
            { t: 'text', k: 'title', label: 'પ્રસંગનું નામ', hint: 'ઉદાહરણ: મંડપ મુહૂર્ત' },
            { t: 'textarea', k: 'details', label: 'તારીખ અને સમય', rows: 2, hint: 'ઉદાહરણ: ૧૦/૨/૨૦૨૭ • સવારે ૯-૦૦' },
            { t: 'lines', k: 'chips', label: 'કોના માટે (વૈકલ્પિક)', rows: 2, hint: 'દરેક નામ નવી લીટીમાં. ઉદાહરણ: ચિ. રાહુલ' },
            { t: 'text', k: 'mapUrl', label: 'સ્થળ (વૈકલ્પિક)', hint: 'Google Maps લિંક અથવા સરનામું. લખશો તો “નકશામાં જુઓ” બટન આવશે.' }
          ];
        }
      });
      KK.form(el, s, [{ t: 'textarea', k: 'note', label: 'ખાસ નોંધ (વૈકલ્પિક)', rows: 2, hint: 'ઉદાહરણ: વાસણ પ્રથા બંધ છે.' }], ch);
    } },
    { icon: '👨‍👩‍👧', name: 'પરિવારના નામ', render: function (el) {
      el.appendChild(h('p.help', 'નિમંત્રક, ભાણેજ પક્ષ, આશીર્વાદ, સ્નેહાધીન, મોસાળ જેવી યાદીઓ એક પછી એક ભરો.'));
      var items = familyBlocks();
      oneByOne(el, {
        key: 'family', noun: 'યાદી', list: function () { return items.map(function (x) { return x.block; }); },
        title: function (b) { return b.heading || (b.kind === 'poem' ? 'કલરવ' : String(b.text || '').replace(/\*\*/g, '').slice(0, 20)) || (b.items && b.items[0]) || 'યાદી'; },
        remove: function (b, i) { var x = items[i]; x.sec.blocks.splice(x.sec.blocks.indexOf(b), 1); },
        add: function () {
          var fam = p().sections.filter(function (s) { return s.type === 'blocks' && s !== messageSection(); })[0];
          if (!fam) { fam = KK.makeSection('blocks', 'list'); fam.blocks = []; var a = p().sections, i = a.length; for (var j = a.length - 1; j >= 0; j--) if (a[j].type === 'footer') { i = j; break; } a.splice(i, 0, fam); }
          fam.blocks.push(KK.blankBlock({ heading: 'યાદીનું શીર્ષક', items: ['શ્રી નામ ૧', 'શ્રી નામ ૨'], listStyle: 'center', align: 'center' }));
        },
        fields: function (b) {
          var x = items.filter(function (y) { return y.block === b; })[0];
          if (x) show(x.sec);
          if (b.kind === 'poem') return [
            { t: 'text', k: 'heading', label: 'શીર્ષક', hint: 'ઉદાહરણ: કલરવ' },
            { t: 'textarea', k: 'text', label: 'કવિતા / સંદેશ', rows: 7, hint: 'દરેક પંક્તિ નવી લીટીમાં. **નામ** લખવાથી નામ ઘાટા દેખાશે.' }];
          return [
            { t: 'text', k: 'heading', label: 'યાદીનું શીર્ષક', hint: 'ઉદાહરણ: વ્હાલા ભાણેજ પક્ષ, દર્શનાભિલાષી, સ્નેહાધીન' },
            { t: 'textarea', k: 'text', label: 'ઉપરનું લખાણ (વૈકલ્પિક)', rows: 2, hint: 'ઉદાહરણ: **નિમંત્રક:** શ્રી … (મોબાઇલ નંબર પણ લખી શકો)' },
            { t: 'lines', k: 'items', label: 'નામો', rows: 7, hint: 'દરેક નામ નવી લીટીમાં લખો' }];
        }
      });
    } },
    { icon: '🏪', name: 'ફર્મ / સંપર્ક', render: function (el) {
      var s = first('business');
      el.appendChild(h('p.help', 'તમારી દુકાન / ફર્મની જાહેરાત અને સંપર્ક નંબર (વૈકલ્પિક). ન જોઈએ તો “આગળ ▶” દબાવો.'));
      if (!s) {
        el.appendChild(h('button.add', { type: 'button', onclick: function () { s = ensure('business'); s.items.push(KK.blankFirm()); ch(); KK.renderTab(); } }, '＋ ફર્મ વિભાગ ઉમેરો'));
        return;
      }
      show(s);
      oneByOne(el, {
        key: 'firms', noun: 'ફર્મ', list: function () { return s.items; },
        title: function (f) { return f.name; },
        add: function () { s.items.push(KK.blankFirm()); },
        fields: function (f) {
          var map = f.buttons.filter(function (b) { return b.type === 'map'; })[0];
          if (!map) { map = Object.assign(KK.blankButton(), { type: 'map', label: '📍 લોકેશન જુઓ', style: 'primary' }); f.buttons.unshift(map); }
          var ig = f.buttons.filter(function (b) { return b.type === 'instagram'; })[0];
          var fake = { map: map.value, ig: ig ? ig.value : '' };
          return [
            { t: 'image', k: 'logo', label: 'લોગો', defaults: { w: 190, pct: 60, ar: 'auto', shape: 'none', frame: false }, noStyle: true, hint: 'ફર્મનો લોગો (વૈકલ્પિક)' },
            { t: 'text', k: 'name', label: 'ફર્મનું નામ', hint: 'ઉદાહરણ: શ્રીજી ટેક્સટાઇલ' },
            { t: 'textarea', k: 'address', label: 'સરનામું / ફોન', rows: 2, hint: 'ઉદાહરણ: સ્ટેશન રોડ, આણંદ' },
            { t: 'custom', render: function () {
              var wrap = h('div');
              KK.form(wrap, fake, [
                { t: 'text', k: 'map', label: 'Google Maps લિંક', hint: 'Google Maps માં “Share” દબાવી લિંક કૉપી કરી અહીં મૂકો' },
                { t: 'text', k: 'ig', label: 'Instagram (વૈકલ્પિક)', hint: 'ઉદાહરણ: @your_shop' }
              ], function () {
                map.value = fake.map;
                if (fake.ig) { if (!ig) { ig = Object.assign(KK.blankButton(), { type: 'instagram', label: '📸 ઇન્સ્ટાગ્રામ', style: 'insta' }); f.buttons.push(ig); } ig.value = fake.ig; if (/^📸 ઇન્સ્ટાગ્રામ/.test(ig.label)) ig.label = '📸 ઇન્સ્ટાગ્રામ ' + (fake.ig.charAt(0) === '@' ? fake.ig : ''); }
                else if (ig) { f.buttons.splice(f.buttons.indexOf(ig), 1); ig = null; }
                ch();
              });
              return wrap;
            } }
          ];
        }
      });
      var call = s.buttons.filter(function (b) { return b.type === 'call'; })[0];
      if (!call) { call = Object.assign(KK.blankButton(), { type: 'call', label: '📞 સંપર્ક', style: 'outline' }); s.buttons.push(call); }
      el.appendChild(h('h4', '📞 સંપર્ક બટન'));
      KK.form(el, call, [
        { t: 'text', k: 'label', label: 'બટન પર લખાણ', hint: 'ઉદાહરણ: 📞 રમેશભાઈ સંપર્ક: 98765 43210' },
        { t: 'text', k: 'value', label: 'મોબાઇલ નંબર', hint: 'ફક્ત નંબર. મહેમાન ટચ કરે એટલે સીધો ફોન લાગશે.' }
      ], ch);
    } },
    { icon: '🎉', name: 'તૈયાર', render: function (el) {
      el.appendChild(h('div.wdone', null, h('div', '🎉'), h('h3', 'તમારી કંકોત્રી તૈયાર છે!'),
        h('p', 'એક વાર આખી કંકોત્રી જોઈ લો. બધું બરાબર હોય તો શેર કરો.')));
      el.appendChild(h('div.mbtns.col', null,
        h('button.btn2.lg', { type: 'button', onclick: KK.fullscreen }, '⛶ આખી કંકોત્રી જુઓ (દરવાજા સાથે)'),
        h('button.btn2.primary.lg', { type: 'button', onclick: KK.openShare }, '📤 લિંક બનાવો અને શેર કરો'),
        h('button.btn2.lg', { type: 'button', onclick: function () { go(1); } }, '✏️ ફરીથી શરૂઆતથી જુઓ'),
        h('button.btn2.lg', { type: 'button', onclick: function () { KK.setMode('advanced'); } }, '⚙️ વધુ ફેરફાર (રંગ, ફૉન્ટ, એનિમેશન): એડવાન્સ મોડ')));
      el.appendChild(h('p.help', 'બધા ફેરફાર આપોઆપ સેવ થાય છે.'));
    } }
  ];

  function go(n) {
    W.step = Math.max(0, Math.min(STEPS.length - 1, n));
    try { sessionStorage.setItem('kk_step', W.step); } catch (e) { }
    KK.renderTab();
    var b = document.getElementById('tabbody'); if (b) b.scrollTop = 0;
  }

  KK.wizard = function (el) {
    var cur = STEPS[W.step] ? W.step : 0;
    var bar = h('div.wsteps', null, STEPS.map(function (s, i) {
      return h('button' + (i === cur ? '.on' : i < cur ? '.done' : ''), { type: 'button', onclick: function () { go(i); } },
        h('span.wn', i < cur ? '✓' : String(i + 1)), h('small', s.name));
    }));
    el.appendChild(bar);
    var s = STEPS[cur];
    el.appendChild(h('div.whead', null, h('small', KK.f('પગલું {0} / {1}', cur + 1, STEPS.length)), h('h2', s.icon + ' ' + s.name)));
    var box = h('div.wbody');
    el.appendChild(box);
    s.render(box);
    el.appendChild(h('div.wnav', null,
      h('button.btn2', { type: 'button', disabled: cur === 0, onclick: function () { go(cur - 1); } }, '◀ પાછળ'),
      cur < STEPS.length - 1 ? h('button.btn2.primary', { type: 'button', onclick: function () { go(cur + 1); } }, 'આગળ ▶') : null));
    setTimeout(function () { var on = bar.querySelector('.on'); if (on && on.scrollIntoView) on.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 0);
  };
})(window.KK = window.KK || {});
