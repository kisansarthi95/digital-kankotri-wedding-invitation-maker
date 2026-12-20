/* Which fields each part of the invitation has in the editor. */
(function (KK) {
  'use strict';

  KK.SECTION_TYPES = {
    hero: { icon: '🌺', name: 'મુખ્ય પાનું · Cover' },
    blocks: { icon: '📝', name: 'લખાણ / યાદી · Text & lists' },
    couples: { icon: '💍', name: 'યુગલો · Couples' },
    events: { icon: '🗓️', name: 'કાર્યક્રમ · Events' },
    business: { icon: '🏪', name: 'ફર્મ / સ્પોન્સર · Business' },
    contact: { icon: '📞', name: 'સંપર્ક બટનો · Contact buttons' },
    location: { icon: '📍', name: 'સ્થળ અને નકશો · Venue map' },
    gallery: { icon: '🖼️', name: 'ફોટો ગેલેરી · Gallery' },
    footer: { icon: '🙏', name: 'અંત · Footer' }
  };

  /* Choices in the "Add section" menu. */
  KK.ADD_MENU = [
    ['blocks', '', '📝 આમંત્રણ સંદેશ · Message'],
    ['blocks', 'list', '👨‍👩‍👧 પરિવાર યાદી · Family list'],
    ['blocks', 'blessing', '🙏 આશીર્વાદ · Blessings'],
    ['blocks', 'poem', '🎶 કલરવ / કવિતા · Poem'],
    ['blocks', 'note', '📌 ખાસ નોંધ · Note'],
    ['couples', '', '💍 યુગલો · Couples'],
    ['events', '', '🗓️ કાર્યક્રમ · Events'],
    ['location', '', '📍 સ્થળ અને નકશો · Venue map'],
    ['gallery', '', '🖼️ ફોટો ગેલેરી · Gallery'],
    ['business', '', '🏪 ફર્મ / સ્પોન્સર · Business'],
    ['contact', '', '📞 સંપર્ક બટનો · Contact'],
    ['hero', '', '🌺 મુખ્ય પાનું · Cover'],
    ['footer', '', '🙏 અંત · Footer']
  ];

  var ALIGN = [['', 'થીમ મુજબ · Theme'], ['center', 'વચ્ચે · Center'], ['left', 'ડાબે · Left'], ['right', 'જમણે · Right']];
  var ALIGN2 = ALIGN.slice(1);

  KK.BUTTON_FIELDS = [
    { t: 'select', k: 'type', label: 'પ્રકાર · Type', options: [
      ['map', '📍 Google Maps'], ['call', '📞 કૉલ · Call'], ['whatsapp', '💬 WhatsApp'], ['instagram', '📸 Instagram'],
      ['facebook', '👍 Facebook'], ['youtube', '▶ YouTube'], ['web', '🌐 વેબસાઇટ · Website'], ['email', '✉️ Email'], ['share', '📤 કંકોત્રી શેર કરો · Share invite']] },
    { t: 'text', k: 'label', label: 'બટન લખાણ · Button text' },
    { t: 'text', k: 'value', label: 'નંબર અથવા લિંક · Number or link', ph: '9876543210 / https://…', help: 'Maps માં સરનામું પણ લખી શકો · For maps you can type an address' },
    { t: 'select', k: 'style', label: 'રંગ · Style', options: [['auto', 'આપોઆપ · Auto'], ['primary', 'મરૂન · Primary'], ['outline', 'સફેદ · Outline'], ['gold', 'સોનેરી · Gold'], ['insta', 'Instagram'], ['green', 'લીલો · Green'], ['fb', 'વાદળી · Blue'], ['yt', 'લાલ · Red']] }
  ];

  function btnList(k, label) {
    return { t: 'list', k: k, label: label, title: function (b) { return b.label; }, make: KK.blankButton, addLabel: 'બટન ઉમેરો · Add button', fields: KK.BUTTON_FIELDS };
  }

  KK.COUPLE_FIELDS = [
    { t: 'text', k: 'name1', label: 'પહેલું નામ · Name 1' },
    { t: 'text', k: 'joiner', label: 'વચ્ચેનું ચિહ્ન · Joiner', ph: '💍' },
    { t: 'text', k: 'name2', label: 'બીજું નામ · Name 2' },
    { t: 'image', k: 'image', label: 'યુગલનો ફોટો · Couple photo', defaults: { ar: '2/3' } },
    { t: 'textarea', k: 'description', label: 'વિગત · Details', rows: 4 },
    { t: 'text', k: 'date', label: 'તારીખ પટ્ટી · Date badge' },
    { t: 'toggle', k: 'showInHero', label: 'મુખ્ય પાના પર નામ બતાવો · Show on cover' }
  ];

  KK.couplesList = function () {
    return { t: 'list', k: 'couples', title: function (c) { return (c.name1 || '') + ' ' + (c.joiner || '') + ' ' + (c.name2 || ''); }, make: KK.blankCouple, addLabel: 'યુગલ ઉમેરો · Add couple', fields: KK.COUPLE_FIELDS };
  };

  KK.headFields = function () {
    return { t: 'group', label: '🔤 વિભાગનું શીર્ષક · Section heading', fields: [
      { t: 'text', k: 'small', label: 'નાનું ઉપ-શીર્ષક · Small label' },
      { t: 'text', k: 'heading', label: 'શીર્ષક · Heading' },
      { t: 'text', k: 'prefix', label: 'શીર્ષક પહેલાં નાનું લખાણ · Text before heading', ph: 'શુભ 卐' },
      { t: 'text', k: 'suffix', label: 'શીર્ષક પછી નાનું લખાણ · Text after heading', ph: '卐 લાભ' },
      { t: 'range', k: 'headingSize', label: 'શીર્ષક સાઇઝ (0 = થીમ) · Heading size', min: 0, max: 3, step: 0.05, unit: 'rem' }
    ] };
  };

  KK.lookFields = function () {
    return { t: 'group', label: '🎨 વિભાગનો દેખાવ · Section look', fields: [
      { t: 'select', k: 'bg', label: 'પૃષ્ઠભૂમિ · Background', options: [['default', 'સાદી · Paper'], ['alt', 'આછી સોનેરી · Light gold'], ['dark', 'ઘેરી મરૂન · Dark'], ['custom', 'મારો રંગ · Custom color']] },
      { t: 'color', k: 'bgColor', label: 'મારો રંગ · Custom color', clear: true },
      { t: 'image', k: 'bgImage', label: 'પૃષ્ઠભૂમિ ફોટો · Background image', noStyle: true },
      { t: 'range', k: 'bgOverlay', label: 'ફોટા ઉપર ઝાંખપ · Image fade', min: 0, max: 100, unit: '%' },
      { t: 'color', k: 'textColor', label: 'લખાણ રંગ (ખાલી = થીમ) · Text color', clear: true },
      { t: 'range', k: 'padY', label: 'ઉપર-નીચે જગ્યા (0 = થીમ) · Vertical padding', min: 0, max: 140, unit: 'px' },
      { t: 'select', k: 'align', label: 'લખાણ ગોઠવણી · Text alignment', options: ALIGN },
      { t: 'toggle', k: 'reveal', label: 'સ્ક્રોલ પર ધીમે દેખાય · Fade in on scroll', def: true }
    ] };
  };

  KK.sectionFields = function (s) {
    var F = [];
    switch (s.type) {
      case 'hero':
        F = [
          { t: 'text', k: 'topLine', label: 'ઉપરની લીટી · Top line' },
          { t: 'text', k: 'orn1', label: 'શણગાર ૧ · Ornament 1' },
          { t: 'text', k: 'title', label: 'મુખ્ય શીર્ષક · Title' },
          { t: 'text', k: 'orn2', label: 'શણગાર ૨ · Ornament 2' },
          { t: 'image', k: 'image', label: 'મુખ્ય ફોટો · Main photo', defaults: { w: 270, pct: 85, ar: '2/3' } },
          { t: 'toggle', k: 'showCouples', label: 'યુગલોના નામ બતાવો · Show couple names' },
          { t: 'lines', k: 'lines', label: 'વધારાની લીટીઓ · Extra name lines', rows: 2 },
          { t: 'text', k: 'dateLine', label: 'તારીખ લીટી · Date line' },
          { t: 'toggle', k: 'showCountdown', label: 'કાઉન્ટડાઉન બતાવો · Show countdown', help: 'તારીખ “એનિમેશન” ટેબમાં · set the date in Animation tab' },
          { t: 'text', k: 'hint', label: 'નીચેનું સૂચન · Scroll hint' }
        ];
        return F.concat([KK.lookFields()]);
      case 'couples':
        F = [{ t: 'note', html: 'અહીં ઉમેરેલાં યુગલો “💍 યુગલ” ટેબમાં પણ દેખાય છે. · Couples are shared with the Couples tab.' }, KK.couplesList()];
        break;
      case 'events':
        F = [{ t: 'list', k: 'items', label: 'પ્રસંગો · Events', title: function (e) { return e.title; }, make: KK.blankEvent, addLabel: 'પ્રસંગ ઉમેરો · Add event', fields: [
          { t: 'text', k: 'title', label: 'પ્રસંગનું નામ · Event name' },
          { t: 'text', k: 'icon', label: 'ચિહ્ન (વૈકલ્પિક) · Icon', ph: '🪔' },
          { t: 'textarea', k: 'details', label: 'તારીખ, સમય, સ્થળ · Date, time, place', rows: 3, help: '**લખાણ** = બોલ્ડ' },
          { t: 'lines', k: 'chips', label: 'નામ ટૅગ · Name tags', rows: 3 },
          { t: 'text', k: 'mapUrl', label: 'નકશાની લિંક અથવા સરનામું · Map link or address' },
          { t: 'text', k: 'mapLabel', label: 'નકશા બટન લખાણ · Map button text' }
        ] },
        { t: 'textarea', k: 'note', label: 'નીચે ખાસ નોંધ · Note below events', rows: 2 }];
        break;
      case 'blocks':
        F = [{ t: 'list', k: 'blocks', label: 'ભાગો · Blocks', title: function (b) { return (b.kind === 'poem' ? '🎶 ' : b.kind === 'note' ? '📌 ' : '') + (b.heading || String(b.text || '').replace(/\*\*/g, '').slice(0, 40) || (b.items && b.items[0]) || ''); }, make: function () { return KK.blankBlock({ text: 'નવું લખાણ' }); }, addLabel: 'ભાગ ઉમેરો · Add block', fields: [
          { t: 'select', k: 'kind', label: 'પ્રકાર · Style', options: [['box', '⬜ સફેદ બોક્સ · Box'], ['note', '📌 સોનેરી નોંધ · Highlight'], ['poem', '🎶 મરૂન બોક્સ (કલરવ) · Dark box'], ['plain', 'સાદું લખાણ · Plain']] },
          { t: 'text', k: 'heading', label: 'ઉપ-શીર્ષક · Sub heading' },
          { t: 'textarea', k: 'text', label: 'લખાણ · Text', rows: 4, help: '**લખાણ** = બોલ્ડ · Enter = નવી લીટી' },
          { t: 'lines', k: 'items', label: 'નામોની યાદી · List of names', rows: 6 },
          { t: 'select', k: 'listStyle', label: 'યાદી શૈલી · List style', options: [['bullets', '• ટપકાં સાથે · Bullets'], ['center', 'વચ્ચે, ટપકાં વગર · Centered'], ['plain', 'ડાબે, ટપકાં વગર · Plain']] },
          { t: 'select', k: 'align', label: 'ગોઠવણી · Alignment', options: ALIGN2 }
        ] }];
        break;
      case 'business':
        F = [{ t: 'list', k: 'items', label: 'ફર્મ / સ્પોન્સર · Businesses', title: function (b) { return b.name; }, make: KK.blankFirm, addLabel: 'ફર્મ ઉમેરો · Add business', fields: [
          { t: 'image', k: 'logo', label: 'લોગો · Logo', defaults: { w: 190, pct: 60, ar: 'auto', shape: 'none', frame: false } },
          { t: 'text', k: 'name', label: 'નામ · Name' },
          { t: 'textarea', k: 'address', label: 'સરનામું / ફોન · Address / phone', rows: 2 },
          btnList('buttons', 'બટનો (લોકેશન, Instagram, કૉલ) · Buttons')
        ] }, btnList('buttons', 'નીચેનાં મોટાં બટનો · Big buttons below')];
        break;
      case 'contact':
        F = [{ t: 'textarea', k: 'text', label: 'લખાણ · Text', rows: 2 }, btnList('items', 'બટનો · Buttons')];
        break;
      case 'location':
        F = [
          { t: 'text', k: 'place', label: 'સ્થળનું નામ · Venue name' },
          { t: 'textarea', k: 'address', label: 'સરનામું · Address', rows: 2 },
          { t: 'text', k: 'mapUrl', label: 'Google Maps લિંક (વૈકલ્પિક) · Map link', help: 'ખાલી હોય તો સરનામાથી નકશો બનશે' },
          { t: 'toggle', k: 'embed', label: 'પાનામાં નકશો બતાવો · Show map in page' },
          { t: 'text', k: 'buttonLabel', label: 'બટન લખાણ · Button text' }
        ];
        break;
      case 'gallery':
        F = [
          { t: 'range', k: 'columns', label: 'કૉલમ · Columns', min: 1, max: 4 },
          { t: 'select', k: 'ar', label: 'ફોટો માપ · Photo ratio', options: KK.AR_OPTIONS },
          { t: 'select', k: 'shape', label: 'આકાર · Shape', options: KK.SHAPE_OPTIONS.filter(function (x) { return x[0] !== 'none'; }) },
          { t: 'list', k: 'items', label: 'ફોટા · Photos', title: function (g, i) { return g.caption || ('ફોટો ' + (i + 1)); }, make: KK.blankGalleryItem, addLabel: 'ફોટો ઉમેરો · Add photo', fields: [
            { t: 'image', k: 'image', label: 'ફોટો · Photo', defaults: { ar: '1/1', shape: 'rounded', frame: false } },
            { t: 'text', k: 'caption', label: 'કૅપ્શન · Caption' }
          ], extra: function (arr, draw, ch) {
            return KK.h('button.add', { type: 'button', onclick: function () {
              KK.uploadMany().then(function (ids) { ids.forEach(function (id) { var g = KK.blankGalleryItem(); g.image = Object.assign({}, KK.IMG_DEFAULTS, { id: id, ar: '1/1', shape: 'rounded', frame: false }); arr().push(g); }); if (ids.length) { ch({}); draw(); } });
            } }, '📤 એકસાથે ઘણા ફોટા · Add many photos');
          } }
        ];
        break;
      case 'footer':
        F = [{ t: 'text', k: 'line1', label: 'મોટી લીટી · Main line' }, { t: 'text', k: 'line2', label: 'નાની લીટી · Second line' }];
        return F.concat([KK.lookFields()]);
    }
    return [KK.headFields()].concat(F, [KK.lookFields()]);
  };

  var FONT_OPTS = function () { return Object.keys(KK.rt.FONTS).map(function (f) { return [f, f]; }); };

  KK.DESIGN_FIELDS = function () {
    return [
      { t: 'group', label: '🎨 રંગો · Colors', open: true, k: 'theme.colors', fields: [
        { t: 'color', k: 'maroon', label: 'મુખ્ય રંગ (મરૂન) · Primary' },
        { t: 'color', k: 'maroonDark', label: 'ઘેરો રંગ · Dark' },
        { t: 'color', k: 'gold', label: 'સોનેરી · Gold' },
        { t: 'color', k: 'goldSoft', label: 'આછું સોનેરી લખાણ · Soft gold text' },
        { t: 'color', k: 'cream', label: 'ક્રીમ (નામો) · Cream names' },
        { t: 'color', k: 'paper', label: 'પાનાની પૃષ્ઠભૂમિ · Page background' },
        { t: 'color', k: 'altBg', label: 'બીજી પૃષ્ઠભૂમિ · Alternate background' },
        { t: 'color', k: 'ink', label: 'મુખ્ય લખાણ · Text' },
        { t: 'color', k: 'muted', label: 'આછું લખાણ · Muted text' },
        { t: 'color', k: 'cardBg', label: 'કાર્ડ પૃષ્ઠભૂમિ · Card background' },
        { t: 'color', k: 'cardText', label: 'કાર્ડ લખાણ · Card text' },
        { t: 'color', k: 'boxBorder', label: 'બોક્સ કિનારી · Box border' },
        { t: 'color', k: 'chipBg', label: 'નામ ટૅગ · Tag background' }
      ] },
      { t: 'group', label: '🌈 ગ્રેડિયન્ટ · Gradients', k: 'theme.colors', fields: [
        { t: 'color', k: 'heroFrom', label: 'મુખ્ય પાનું વચ્ચે · Cover center' },
        { t: 'color', k: 'heroTo', label: 'મુખ્ય પાનું કિનારે · Cover edge' },
        { t: 'color', k: 'goldText1', label: 'સોનેરી અક્ષર ૧ · Gold text 1' },
        { t: 'color', k: 'goldText2', label: 'સોનેરી અક્ષર ૨ · Gold text 2' },
        { t: 'color', k: 'noteFrom', label: 'નોંધ બોક્સ ૧ · Note 1' },
        { t: 'color', k: 'noteTo', label: 'નોંધ બોક્સ ૨ · Note 2' }
      ] },
      { t: 'group', label: '🔠 ફૉન્ટ · Fonts', k: 'theme.fonts', fields: [
        { t: 'select', k: 'body', label: 'લખાણ ફૉન્ટ · Body font', options: FONT_OPTS },
        { t: 'select', k: 'heading', label: 'શીર્ષક ફૉન્ટ · Heading font', options: FONT_OPTS },
        { t: 'range', k: 'baseSize', label: 'અક્ષર સાઇઝ · Base size', min: 12, max: 22, unit: 'px' },
        { t: 'range', k: 'headingScale', label: 'શીર્ષક માપ · Heading scale', min: 0.7, max: 1.6, step: 0.05, unit: '×' },
        { t: 'range', k: 'heroTitle', label: 'મુખ્ય શીર્ષક · Cover title', min: 1.5, max: 5, step: 0.1, unit: 'rem' },
        { t: 'range', k: 'nameSize', label: 'યુગલ નામો · Couple names', min: 1, max: 3, step: 0.05, unit: 'rem' },
        { t: 'select', k: 'headingWeight', label: 'શીર્ષક જાડાઈ · Heading weight', numeric: true, options: [[400, 'સામાન્ય · Normal'], [600, 'મધ્યમ · Semi-bold'], [700, 'જાડું · Bold'], [800, 'ખૂબ જાડું · Extra bold']] }
      ] },
      { t: 'group', label: '📐 લેઆઉટ · Layout & spacing', k: 'theme.layout', fields: [
        { t: 'range', k: 'contentWidth', label: 'સામગ્રી પહોળાઈ · Content width', min: 360, max: 1100, step: 10, unit: 'px' },
        { t: 'range', k: 'desktopColumns', label: 'ડેસ્કટોપ પર કાર્ડ કૉલમ · Desktop card columns', min: 1, max: 3 },
        { t: 'range', k: 'mobileScale', label: 'મોબાઇલ અક્ષર માપ · Mobile text scale', min: 80, max: 120, unit: '%' },
        { t: 'range', k: 'sectionPadY', label: 'વિભાગ ઉપર-નીચે જગ્યા · Section padding', min: 16, max: 120, unit: 'px' },
        { t: 'range', k: 'sectionPadX', label: 'બાજુની જગ્યા · Side padding', min: 8, max: 60, unit: 'px' },
        { t: 'range', k: 'cardPadding', label: 'કાર્ડ અંદર જગ્યા · Card padding', min: 6, max: 40, unit: 'px' },
        { t: 'range', k: 'radius', label: 'ગોળ ખૂણા · Corner radius', min: 0, max: 40, unit: 'px' },
        { t: 'range', k: 'borderWidth', label: 'કિનારી જાડાઈ · Border width', min: 0, max: 5, step: 0.5, unit: 'px' },
        { t: 'range', k: 'shadow', label: 'પડછાયો · Shadow', min: 0, max: 50, unit: '%' },
        { t: 'select', k: 'textAlign', label: 'લખાણ ગોઠવણી · Text align', options: ALIGN2 },
        { t: 'toggle', k: 'heroFrame', label: 'મુખ્ય પાને સોનેરી કિનારી · Cover gold frame' },
        { t: 'toggle', k: 'dividers', label: 'શીર્ષક નીચે સોનેરી લીટી · Heading divider' }
      ] },
      { t: 'group', label: '🚪 દરવાજો · Opening gate design', fields: [
        { t: 'toggle', k: 'gate.enabled', label: 'ખોલવાનો દરવાજો બતાવો · Show opening gate' },
        { t: 'text', k: 'gate.topLine', label: 'ઉપરની લીટી · Top line' },
        { t: 'text', k: 'gate.title', label: 'શીર્ષક · Title' },
        { t: 'text', k: 'gate.subtitle', label: 'ઉપ-શીર્ષક · Subtitle' },
        { t: 'textarea', k: 'gate.sealText', label: 'મહોર લખાણ · Seal text', rows: 2 },
        { t: 'text', k: 'gate.hint', label: 'સૂચન · Hint' },
        { t: 'text', k: 'gate.guestPrefix', label: 'મહેમાન નામ પહેલાં · Before guest name', ph: 'પ્રિય' },
        { t: 'select', k: 'gate.style', label: 'દરવાજાની ડિઝાઇન · Door pattern', options: [['mandala', 'મંડલ · Mandala'], ['stripes', 'પટ્ટા · Stripes'], ['royal', 'શાહી ગોળ · Royal'], ['plain', 'સાદું · Plain']] },
        { t: 'color', k: 'theme.gate.door1', label: 'દરવાજો રંગ ૧ · Door color 1' },
        { t: 'color', k: 'theme.gate.door2', label: 'દરવાજો રંગ ૨ · Door color 2' },
        { t: 'color', k: 'theme.gate.sealFrom', label: 'મહોર રંગ ૧ · Seal 1' },
        { t: 'color', k: 'theme.gate.sealTo', label: 'મહોર રંગ ૨ · Seal 2' },
        { t: 'color', k: 'theme.gate.sealText', label: 'મહોર લખાણ રંગ · Seal text' }
      ] }
    ];
  };

  KK.ANIMATION_FIELDS = function () {
    return [
      { t: 'group', label: '🚪 ખોલવાનું એનિમેશન · Opening animation', open: true, fields: [
        { t: 'toggle', k: 'gate.enabled', label: 'દરવાજો ચાલુ · Gate on' },
        { t: 'select', k: 'gate.animation', label: 'એનિમેશન · Animation', options: [['doors', 'બે બાજુ ખૂલે · Slide doors'], ['swing', 'દરવાજા ફરે · Swing doors'], ['curtain', 'ઉપર ખૂલે · Curtain up'], ['fade', 'ઝાંખું · Fade'], ['zoom', 'ઝૂમ · Zoom']] },
        { t: 'range', k: 'gate.duration', label: 'ઝડપ (સેકન્ડ) · Duration', min: 0.4, max: 4, step: 0.1, unit: 's' },
        { t: 'toggle', k: 'gate.sealPulse', label: 'મહોર ધબકે · Seal pulse' }
      ] },
      { t: 'group', label: '🌸 ફૂલો અને પાંખડીઓ · Falling petals', open: true, fields: [
        { t: 'toggle', k: 'animation.petals.enabled', label: 'ફૂલો પડે · Petals on' },
        { t: 'range', k: 'animation.petals.count', label: 'સંખ્યા · Quantity', min: 0, max: 60 },
        { t: 'range', k: 'animation.petals.speed', label: 'ઝડપ · Speed', min: 30, max: 300, step: 10, unit: '%' },
        { t: 'range', k: 'animation.petals.size', label: 'માપ · Size', min: 50, max: 250, step: 10, unit: '%' },
        { t: 'text', k: 'animation.petals.symbols', label: 'ફૂલ ચિહ્નો (અલ્પવિરામથી) · Symbols, comma separated', ph: '🌸,🏵️,🌼,✨' }
      ] },
      { t: 'group', label: '📜 આપોઆપ સ્ક્રોલ · Auto scroll', open: true, fields: [
        { t: 'toggle', k: 'animation.autoScroll.enabled', label: 'આપોઆપ સ્ક્રોલ ચાલુ · Auto scroll on' },
        { t: 'range', k: 'animation.autoScroll.speed', label: 'ઝડપ · Speed (px/second)', min: 10, max: 200, step: 5 },
        { t: 'range', k: 'animation.autoScroll.startDelay', label: 'શરૂ થતાં પહેલાં રાહ · Start delay', min: 0, max: 10, step: 0.5, unit: 's' },
        { t: 'range', k: 'animation.autoScroll.resumeAfter', label: 'હાથથી સ્ક્રોલ પછી ફરી શરૂ (0 = નહીં) · Resume after idle', min: 0, max: 30, unit: 's' },
        { t: 'toggle', k: 'animation.autoScroll.showButton', label: 'રોકો / ચલાવો બટન બતાવો · Show play/pause button' },
        { t: 'text', k: 'animation.autoScroll.pauseLabel', label: 'રોકો બટન લખાણ · Pause label' },
        { t: 'text', k: 'animation.autoScroll.playLabel', label: 'ચલાવો બટન લખાણ · Play label' },
        { t: 'note', html: 'મહેમાન જાતે સ્ક્રોલ કરે એટલે આપોઆપ સ્ક્રોલ તરત રોકાય છે. · Touching or scrolling stops auto scroll at once.' }
      ] },
      { t: 'group', label: '✨ વિભાગ એનિમેશન · Section animation', fields: [
        { t: 'toggle', k: 'animation.reveal', label: 'વિભાગો ધીમે દેખાય · Fade sections in' }
      ] },
      { t: 'group', label: '⏳ કાઉન્ટડાઉન · Countdown', open: true, fields: [
        { t: 'toggle', k: 'countdown.enabled', label: 'કાઉન્ટડાઉન ચાલુ · Countdown on' },
        { t: 'datetime', k: 'countdown.target', label: 'શુભ તારીખ અને સમય · Date & time' },
        { t: 'toggle', k: 'countdown.showMinutes', label: 'મિનિટ બતાવો · Show minutes' },
        { t: 'toggle', k: 'countdown.showSeconds', label: 'સેકન્ડ બતાવો · Show seconds' },
        { t: 'text', k: 'countdown.labels.d', label: '“દિવસ” લખાણ · Days label' },
        { t: 'text', k: 'countdown.labels.h', label: '“કલાક” લખાણ · Hours label' },
        { t: 'text', k: 'countdown.labels.m', label: '“મિનિટ” લખાણ · Minutes label' },
        { t: 'text', k: 'countdown.labels.s', label: '“સેકન્ડ” લખાણ · Seconds label' },
        { t: 'text', k: 'countdown.doneText', label: 'તારીખ પછીનું લખાણ · Text after the date' }
      ] }
    ];
  };
})(window.KK = window.KK || {});
