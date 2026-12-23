/* Default data: the sample invitation (made-up family), a blank template, theme presets and fonts.
   Everything the invitation shows comes from these objects, so nothing is hardcoded in the renderer. */
(function (KK) {
  'use strict';

  var uid = KK.uid = function (p) {
    return (p || 'id') + '_' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
  };

  /* Original maroon and gold design. */
  var ROYAL = {
    colors: {
      maroon: '#5a0a10', maroonDark: '#2e0306', gold: '#d9ac4a', goldSoft: '#f7e6b8',
      paper: '#fffaf0', ink: '#2a1912', muted: '#7a5a48', altBg: '#f8ecd0',
      cardBg: '#ffffff', cardText: '#4a362b', cream: '#fff3cf',
      heroFrom: '#8a1620', heroTo: '#3a0509', goldText1: '#b8841f', goldText2: '#f7e19a',
      noteFrom: '#fff3cf', noteTo: '#f6dc93', chipBg: '#fdf0cc', boxBorder: '#e7d2a4'
    },
    fonts: { body: 'Noto Sans Gujarati', heading: 'Noto Serif Gujarati', baseSize: 16, headingScale: 1, heroTitle: 2.8, nameSize: 1.7, headingWeight: 700 },
    layout: { contentWidth: 560, sectionPadY: 48, sectionPadX: 20, radius: 20, borderWidth: 1.5, shadow: 12, cardPadding: 18, textAlign: 'center', desktopColumns: 1, mobileScale: 100, heroFrame: true, dividers: true },
    gate: { door1: '#6e0f17', door2: '#4a080e', sealFrom: '#fbe9a8', sealTo: '#b27f1d', sealText: '#3e060b' }
  };

  function theme(name, c, g, extra) {
    var t = JSON.parse(JSON.stringify(ROYAL));
    Object.assign(t.colors, c);
    Object.assign(t.gate, g || {});
    if (extra) { Object.assign(t.fonts, extra.fonts || {}); Object.assign(t.layout, extra.layout || {}); }
    t.name = name;
    return t;
  }

  KK.THEME_PRESETS = [
    theme('શાહી મરૂન (મૂળ) · Royal Maroon', {}),
    theme('લીલું સોનેરી · Emerald Gold', {
      maroon: '#0f4d3a', maroonDark: '#062a1f', heroFrom: '#17694f', heroTo: '#06281d', altBg: '#eaf3e4', paper: '#fbfcf5', ink: '#1d2a22', muted: '#55705f', cardText: '#2f4237', chipBg: '#e6f2de', boxBorder: '#cfe0bf'
    }, { door1: '#145c45', door2: '#0a3a2b', sealText: '#06281d' }),
    theme('રાજવી વાદળી · Royal Blue', {
      maroon: '#1b2f6b', maroonDark: '#0b1534', heroFrom: '#2a4494', heroTo: '#0c1638', altBg: '#e9edf8', paper: '#f9faff', ink: '#1a2036', muted: '#5b6588', cardText: '#30395a', chipBg: '#e6ebfa', boxBorder: '#cdd5ee'
    }, { door1: '#22397e', door2: '#121f4d', sealText: '#0b1534' }),
    theme('ગુલાબી પીચ · Peach Rose', {
      maroon: '#9c2f4f', maroonDark: '#5a1428', gold: '#d8a35c', heroFrom: '#c2557a', heroTo: '#6b1a33', altBg: '#fde9e4', paper: '#fffaf7', ink: '#3b1f26', muted: '#8a5d66', cardText: '#55333c', chipBg: '#fde4e6', boxBorder: '#f1c9c4'
    }, { door1: '#a83a5c', door2: '#7a2140', sealText: '#5a1428' }),
    theme('કેસરી · Saffron', {
      maroon: '#a0400b', maroonDark: '#4d1b02', gold: '#e8b33c', heroFrom: '#d0611a', heroTo: '#5a2104', altBg: '#fdf0dc', paper: '#fffbf3', ink: '#33200f', muted: '#8a6440', cardText: '#4f3620', chipBg: '#fdebd0', boxBorder: '#f0d4a8'
    }, { door1: '#b04d12', door2: '#7a3208', sealText: '#4d1b02' }),
    theme('હાથીદાંત સોનેરી · Ivory Gold', {
      maroon: '#6b4a1a', maroonDark: '#3a2708', heroFrom: '#fff6df', heroTo: '#e9d3a0', goldSoft: '#5a3e12', cream: '#3a2708', altBg: '#f6efe0', paper: '#fffdf8', ink: '#3a2a14', muted: '#7d6545', cardText: '#4d3a20', chipBg: '#f8edd3', boxBorder: '#e6d4ad'
    }, { door1: '#f3e3bd', door2: '#e4cd96', sealText: '#3a2708' })
  ];

  function img(id, o) {
    return Object.assign({ id: id, w: 210, pct: 75, ar: '2/3', px: 50, py: 15, zoom: 100, shape: 'arch', frame: true, align: 'center' }, o || {});
  }
  function btn(type, label, value, style) { return { id: uid('b'), type: type, label: label, value: value, style: style || 'auto' }; }
  function ev(title, details, chips, mapUrl, mapLabel) {
    return { id: uid('e'), title: title, details: details, chips: chips || [], mapUrl: mapUrl || '', mapLabel: mapLabel || '📍 નકશામાં જુઓ', icon: '' };
  }
  function block(o) {
    return Object.assign({ id: uid('k'), kind: 'box', heading: '', text: '', items: [], listStyle: 'bullets', align: 'left' }, o);
  }
  function sec(type, o) {
    return Object.assign({
      id: uid('s'), type: type, visible: true, small: '', heading: '', prefix: '', suffix: '', headingSize: 0,
      bg: 'default', bgColor: '', bgImage: null, bgOverlay: 60, textColor: '', padY: 0, align: '', reveal: true
    }, o);
  }

  KK.makeSection = function (type, preset) {
    var s;
    switch (type) {
      case 'hero': s = sec('hero', { topLine: '॥ શ્રી ગણેશાય નમઃ ॥', orn1: '❖ ❖ ❖', title: 'શુભ લગ્ન', orn2: '🪔', image: null, showCouples: true, lines: [], dateLine: 'તારીખ', showCountdown: true, hint: '▼ નીચે સ્ક્રોલ કરો ▼' }); break;
      case 'couples': s = sec('couples', { small: 'મંગળ પરિણય', heading: 'શુભ લગ્ન વિગત', bg: 'alt' }); break;
      case 'events': s = sec('events', { small: 'કાર્યક્રમ', heading: 'શુભ પ્રસંગો', items: [ev('નવો પ્રસંગ', 'તારીખ • સમય')], note: '' }); break;
      case 'business': s = sec('business', { heading: 'ફર્મ', bg: 'alt', items: [], buttons: [] }); break;
      case 'contact': s = sec('contact', { small: 'સંપર્ક', heading: 'સંપર્ક કરો', items: [btn('call', '📞 સંપર્ક', ''), btn('whatsapp', '💬 વોટ્સએપ', '')] }); break;
      case 'gallery': s = sec('gallery', { small: 'યાદગાર પળો', heading: 'ફોટો ગેલેરી', columns: 2, shape: 'rounded', ar: '1/1', items: [] }); break;
      case 'location': s = sec('location', { small: 'સ્થળ', heading: 'લગ્ન સ્થળ', place: 'સ્થળનું નામ', address: 'સરનામું', mapUrl: '', embed: true, buttonLabel: '📍 નકશામાં જુઓ' }); break;
      case 'footer': s = sec('footer', { line1: '॥ આવજો, રાહ જોઈએ છીએ ॥', line2: 'પરિવાર', reveal: false }); break;
      default:
        s = sec('blocks', { small: '', heading: 'નવો વિભાગ', blocks: [block({ text: 'અહીં લખાણ લખો', align: 'center' })] });
        if (preset === 'list') { s.heading = 'પરિવાર'; s.blocks = [block({ heading: '', items: ['નામ ૧', 'નામ ૨'], listStyle: 'bullets' })]; }
        if (preset === 'blessing') { s.small = 'આશીર્વાદ'; s.heading = 'દિવ્ય આશિષ'; s.blocks = [block({ items: ['સ્વ. નામ'], listStyle: 'center', align: 'center' })]; }
        if (preset === 'poem') { s.heading = ''; s.blocks = [block({ kind: 'poem', heading: 'કલરવ', text: 'પહેલી પંક્તિ\nબીજી પંક્તિ\n**નામો**' })]; }
        if (preset === 'note') { s.heading = ''; s.blocks = [block({ kind: 'note', text: 'ખાસ નોંધ', align: 'center' })]; }
    }
    return s;
  };

  KK.blankBlock = block;
  KK.blankEvent = function () { return ev('પ્રસંગનું નામ', 'સંવત ૨૦૮૩ મહા સુદ સાતમ • ૧૩/૨/૨૦૨૭ • સવારે ૯-૦૦'); };
  KK.blankButton = function () { return btn('call', '📞 સંપર્ક', ''); };
  KK.blankFirm = function () { return { id: uid('f'), logo: null, name: 'ફર્મનું નામ', address: 'સરનામું', buttons: [btn('map', '📍 લોકેશન જુઓ', '', 'primary')] }; };
  KK.blankCouple = function () {
    return { id: uid('c'), name1: 'ચિ. વરનું નામ', name2: 'ચિ. કન્યાનું નામ', joiner: '💍', image: null, description: 'ગામ નિવાસી અ.સૌ. માતાનું નામ તથા શ્રી પિતાનું નામના સુપુત્ર/સુપુત્રી સાથે સંવત ૨૦૮૩ મહા સુદ સાતમ ને શનિવારે તારીખ ૧૩/૨/૨૦૨૭ ના રોજ નિર્ધારેલ છે.', date: '૧૩/૨/૨૦૨૭ શનિવાર', showInHero: true };
  };
  KK.blankGalleryItem = function () { return { id: uid('g'), image: null, caption: '' }; };
  KK.blankGuest = function () { return { id: uid('u'), name: '', phone: '' }; };

  function baseSettings() {
    return {
      gate: { enabled: true, topLine: '', title: 'શુભ લગ્ન', subtitle: '', sealText: 'ટચ\nકરો', hint: '💌 કંકોત્રી ખોલવા ટચ કરો', style: 'mandala', animation: 'doors', duration: 1.6, sealPulse: true, guestPrefix: 'પ્રિય' },
      animation: {
        petals: { enabled: true, count: 14, speed: 100, size: 100, symbols: '🌸,🌸,🏵️' },
        reveal: true,
        autoScroll: { enabled: true, speed: 45, startDelay: 1.8, resumeAfter: 0, showButton: true, pauseLabel: '⏸ રોકો', playLabel: '▶ ફરી ચલાવો' }
      },
      countdown: { enabled: true, target: '2027-01-28T06:00', showMinutes: false, showSeconds: false, labels: { d: 'દિવસ', h: 'કલાક', m: 'મિનિટ', s: 'સેકન્ડ' }, doneText: 'શુભ દિવસ આવી ગયો! 🎉' },
      share: { countryCode: '91', publicUrl: '', whatsappText: '', floatingWhatsApp: false, floatingLabel: '💬 શેર કરો', guests: [] }
    };
  }

  /* The built-in sample: a made-up family (names, numbers and photos are placeholders). */
  KK.sampleProject = function (lang) {
    var IM = window.KK_SAMPLE_IMAGES || {};
    var images = {};
    Object.keys(IM).forEach(function (k) { images[k] = { id: k, name: IM[k].name, src: IM[k].src, sample: true }; });
    var t = JSON.parse(JSON.stringify(KK.THEME_PRESETS[0]));
    delete t.name;
    var p = Object.assign({
      version: 1,
      id: uid('p'),
      name: 'નમૂનો — પટેલ પરિવાર',
      lang: 'gu',
      meta: {
        title: 'મંગળ પરિણય — પટેલ પરિવાર',
        ogTitle: 'મંગળ પરિણય — પટેલ પરિવાર, આણંદ',
        description: 'રાહુલ–પૂજા • કૃપા–અમિત • જય–નેહા | ૧૨–૧૩ ફેબ્રુઆરી ૨૦૨૭. કંકોત્રી ખોલવા ટચ કરો 💌'
      },
      theme: t,
      images: images
    }, baseSettings());

    p.gate.topLine = '॥ શ્રી ગણેશાય નમઃ ॥ કુળદેવી માતાજી ॥';
    p.gate.title = 'મંગળ પરિણય';
    p.gate.subtitle = 'પટેલ પરિવાર • આણંદ';
    p.share.whatsappText = 'પટેલ પરિવાર તરફથી મંગળ પરિણયનું હાર્દિક આમંત્રણ 💌';
    p.countdown.target = '2027-02-12T09:00';

    p.couples = [
      { id: uid('c'), name1: 'ચિ. રાહુલ', name2: 'ચિ. પૂજા', joiner: '💍', image: img('img_couple1'), showInHero: true,
        description: 'નડિયાદ નિવાસી અ.સૌ. ભાવનાબેન તથા શ્રી સુરેશભાઈ નટવરલાલ દેસાઈની સુપુત્રી સાથે સંવત ૨૦૮૩ મહા સુદ છઠ ને શુક્રવારે તારીખ ૧૨/૨/૨૦૨૭ ના રોજ નિર્ધારેલ છે.',
        date: '૧૨/૨/૨૦૨૭ શુક્રવાર' },
      { id: uid('c'), name1: 'ચિ. કૃપા', name2: 'ચિ. અમિત', joiner: '💍', image: img('img_couple2', { py: 25 }), showInHero: true,
        description: 'વડોદરા નિવાસી અ.સૌ. મીનાબેન તથા શ્રી પ્રવીણભાઈ ગોવિંદભાઈ શાહના સુપુત્ર સાથે સંવત ૨૦૮૩ મહા સુદ સાતમ ને શનિવારે તારીખ ૧૩/૨/૨૦૨૭ ના રોજ નિર્ધારેલ છે.',
        date: '૧૩/૨/૨૦૨૭ શનિવાર' },
      { id: uid('c'), name1: 'ચિ. જય', name2: 'ચિ. નેહા', joiner: '💍', image: img('img_couple3', { py: 0 }), showInHero: true,
        description: 'ખંભાત નિવાસી અ.સૌ. હેમલતાબેન તથા શ્રી દિનેશભાઈ મણિલાલ જોષીની સુપુત્રી સાથે સંવત ૨૦૮૩ મહા સુદ સાતમ ને શનિવારે તારીખ ૧૩/૨/૨૦૨૭ ના રોજ નિર્ધારેલ છે.',
        date: '૧૩/૨/૨૦૨૭ શનિવાર' }
    ];

    var chips3 = ['ચિ. રાહુલ', 'ચિ. કૃપા', 'ચિ. જય'];
    p.sections = [
      sec('hero', {
        topLine: '॥ શ્રી ગણેશાય નમઃ ॥ કુળદેવી માતાજી ॥', orn1: '❖ ❖ ❖', title: 'મંગળ પરિણય', orn2: '🪔',
        image: img('img_hero', { w: 270, pct: 85, py: 50 }), showCouples: true, lines: [],
        dateLine: '૧૨ – ૧૩ ફેબ્રુઆરી ૨૦૨૭', showCountdown: true, hint: '▼ નીચે સ્ક્રોલ થશે ▼', reveal: false
      }),
      sec('blocks', {
        small: 'શુભ આમંત્રણ', heading: 'હાર્દિક નિમંત્રણ',
        blocks: [block({ align: 'center', text: 'સહર્ષ જણાવવાનું કે અમારા કુળદેવી માતાજીની અસીમ કૃપાથી અખંડ સૌભાગ્યવતી ગીતાબેન તથા શ્રી રમેશભાઈ મગનભાઈ પટેલના પરિવાર તરફથી સ્નેહી શ્રી સહકુટુંબ હાર્દિક આમંત્રણ.' })]
      }),
      sec('couples', { small: 'મંગળ પરિણય', heading: 'શુભ લગ્ન વિગત', bg: 'alt' }),
      sec('events', {
        small: 'કાર્યક્રમ', heading: 'લગ્નની મધુર વેળા', prefix: 'શુભ 卐', suffix: '卐 લાભ', headingSize: 1.4,
        items: [
          ev('મંડપ મુહૂર્ત', 'સંવત ૨૦૮૩ મહા સુદ ચોથ • ૧૦/૨/૨૦૨૭ • સવારે ૯-૦૦', chips3.slice()),
          ev('હલ્દી રસમ', 'સંવત ૨૦૮૩ મહા સુદ ચોથ • ૧૦/૨/૨૦૨૭ • બપોરે ૩-૦૦', chips3.slice()),
          ev('રાસ-ગરબા', 'સંવત ૨૦૮૩ મહા સુદ ચોથ • ૧૦/૨/૨૦૨૭ • રાત્રે ૮-૦૦'),
          ev('ગણેશ સ્થાપના', 'સંવત ૨૦૮૩ મહા સુદ પાંચમ • ૧૧/૨/૨૦૨૭ • સવારે ૮-૦૦', ['ચિ. રાહુલ', 'ચિ. જય']),
          ev('જાન પ્રસ્થાન', 'સંવત ૨૦૮૩ મહા સુદ છઠ • ૧૨/૨/૨૦૨૭ • સવારે ૭ કલાકે નડિયાદ મુકામે જશે.', ['ચિ. રાહુલ']),
          ev('જાન આગમન', 'સંવત ૨૦૮૩ મહા સુદ સાતમ • ૧૩/૨/૨૦૨૭ • સવારે ૮-૦૦', ['ચિ. કૃપા']),
          ev('ભોજન સમારંભ', 'સંવત ૨૦૮૩ મહા સુદ સાતમ • ૧૩/૨/૨૦૨૭ શનિવાર • બપોરે ૧૨-૦૦\nપાર્ટી પ્લોટ, સ્ટેશન રોડ, આણંદ', [], 'પાર્ટી પ્લોટ, સ્ટેશન રોડ, આણંદ')
        ],
        note: 'ચિ. કૃપાબેનનું આણુ સાથે રાખેલ છે. ચાંદલા પ્રથા બંધ છે.'
      }),
      sec('blocks', {
        small: 'પરિવાર', heading: 'આંગણું', bg: 'alt',
        blocks: [
          block({ text: '**નિમંત્રક:** શ્રી રમેશભાઈ મગનભાઈ પટેલ, ૧૨, શાંતિનગર સોસાયટી, આણંદ.\nમો. ૯૮૭૬૫ ૪૩૨૧૦' }),
          block({ heading: 'વ્હાલા ભાણેજ પક્ષ', items: ['કેતન અશોકભાઈ અમીન', 'ચિંતન અશોકભાઈ અમીન', 'મિહિર જયેશભાઈ શાહ', 'પાર્થ જયેશભાઈ શાહ', 'નિખિલ રાજેશભાઈ દેસાઈ', 'સાગર રાજેશભાઈ દેસાઈ'] }),
          block({ heading: 'દર્શનાભિલાષી', items: ['હર્ષ મહેશભાઈ પટેલ', 'વિશાલ મહેશભાઈ પટેલ', 'ધ્રુવ કિરણભાઈ પટેલ', 'યશ કિરણભાઈ પટેલ', 'મીત નરેશભાઈ પટેલ', 'જીગરભાઈ અશોકભાઈ પટેલ', 'ભાવેશભાઈ નટુભાઈ પટેલ', 'તેજસ ઉમેશભાઈ પટેલ', 'દર્શનભાઈ જગદીશભાઈ પટેલ', 'ચેતનભાઈ વિનોદભાઈ પટેલ', 'નીરવભાઈ હિતેશભાઈ પટેલ'] })
        ]
      }),
      sec('blocks', {
        small: 'આશીર્વાદ', heading: 'દિવ્ય આશિષ',
        blocks: [
          block({ align: 'center', listStyle: 'center', items: ['સ્વ. મગનભાઈ શંકરભાઈ પટેલ', 'સ્વ. ભીખાભાઈ શંકરભાઈ પટેલ', 'સ્વ. નટુભાઈ શંકરભાઈ પટેલ', 'સ્વ. છોટાભાઈ શંકરભાઈ પટેલ', 'સ્વ. ગોવિંદભાઈ શંકરભાઈ પટેલ', 'સ્વ. વિઠ્ઠલભાઈ ડાહ્યાભાઈ પટેલ', 'સ્વ. મોહનભાઈ નારણભાઈ પટેલ', 'સ્વ. રણછોડભાઈ નારણભાઈ પટેલ', 'સ્વ. કાનજીભાઈ રામજીભાઈ પટેલ'] }),
          block({ heading: 'સ્નેહાધીન', align: 'center', listStyle: 'center', text: '**પૂ. સંત શ્રી (નમૂનો)**', items: ['શ્રી મહેશભાઈ મગનભાઈ પટેલ', 'શ્રી કિરણભાઈ મગનભાઈ પટેલ', 'શ્રી નરેશભાઈ ભીખાભાઈ પટેલ', 'શ્રી અશોકભાઈ ભીખાભાઈ પટેલ', 'શ્રી નટુભાઈ ભીખાભાઈ પટેલ', 'શ્રી ઉમેશભાઈ નટુભાઈ પટેલ', 'શ્રી જગદીશભાઈ નટુભાઈ પટેલ', 'શ્રી વિનોદભાઈ છોટાભાઈ પટેલ', 'શ્રી હિતેશભાઈ છોટાભાઈ પટેલ', 'શ્રી રાજુભાઈ ગોવિંદભાઈ પટેલ', 'શ્રી દિલીપભાઈ ગોવિંદભાઈ પટેલ', 'શ્રી સંજયભાઈ ગોવિંદભાઈ પટેલ', 'શ્રી પ્રકાશભાઈ વિઠ્ઠલભાઈ પટેલ', 'શ્રી અરવિંદભાઈ વિઠ્ઠલભાઈ પટેલ', 'શ્રી ભરતભાઈ મોહનભાઈ પટેલ', 'શ્રી કમલેશભાઈ મોહનભાઈ પટેલ', 'શ્રી પંકજભાઈ રણછોડભાઈ પટેલ', 'શ્રી અનિલભાઈ કાનજીભાઈ પટેલ'] }),
          block({ heading: 'મલકાતું મોસાળ પક્ષ', align: 'center', listStyle: 'center', items: ['શ્રી હસમુખભાઈ ચીમનલાલ અમીન', 'શ્રી જયેશભાઈ ચીમનલાલ અમીન'] }),
          block({ kind: 'poem', heading: 'કલરવ', align: 'center', text: 'સરોવર જલથી શોભે,\nગગનથી તારા શોભે,\nબાગ ફૂલોથી શોભે,\nઆંગણું અવસરથી શોભે,\nમારા ભાઈ તથા બહેનના લગ્નમાં જરૂર ને જરૂર આવજો.\n**આરવ, ક્રિશા, વિહાન, માહી, દેવાંશ, ધ્રુવી, રિયાંશ, કાવ્યા, વેદ, હેત્વી.**' })
        ]
      }),
      sec('business', {
        heading: 'ફર્મ', bg: 'alt',
        items: [
          { id: uid('f'), logo: img('img_logo1', { w: 190, pct: 60, ar: 'auto', shape: 'none', frame: false }), name: 'શ્રીજી ટેક્સટાઇલ (નમૂનો)', address: 'સ્ટેશન રોડ, આણંદ',
            buttons: [btn('map', '📍 લોકેશન જુઓ', 'સ્ટેશન રોડ, આણંદ', 'primary'), btn('instagram', '📸 ઇન્સ્ટાગ્રામ', 'https://www.instagram.com/', 'insta')] },
          { id: uid('f'), logo: img('img_logo2', { w: 150, pct: 50, ar: 'auto', shape: 'none', frame: false }), name: 'આરોગ્ય મેડિકલ સ્ટોર (નમૂનો)', address: 'શાંતિનગર, આણંદ • ૯૮૭૬૫ ૪૩૨૧૦',
            buttons: [btn('map', '📍 લોકેશન જુઓ', 'શાંતિનગર, આણંદ', 'primary')] }
        ],
        buttons: [btn('call', '📞 રમેશભાઈ સંપર્ક: 98765 43210', '9876543210', 'outline')]
      }),
      sec('footer', { line1: '॥ આવજો, રાહ જોઈએ છીએ ॥', line2: 'પટેલ પરિવાર • આણંદ', reveal: false })
    ];
    return KK.inLang(p, lang || (KK.i18n && KK.i18n.ui) || 'gu');
  };

  /* The sample, and new parts, in the invitation's language. Text the customer types is never changed. */
  KK.inLang = function (p, lang) {
    var I = KK.i18n;
    if (!I || !lang || !I.valid(lang)) return p;
    p.lang = lang;
    if (lang === 'gu') return p;
    I.deep(p, lang);
    var f = I.FONTS[lang];
    if (f && p.theme && p.theme.fonts) { p.theme.fonts.body = f[0]; p.theme.fonts.heading = f[1]; }
    return p;
  };
  function projectLang() { return (KK.app && KK.app.project && KK.app.project.lang) || 'gu'; }
  ['makeSection', 'blankEvent', 'blankButton', 'blankFirm', 'blankCouple'].forEach(function (k) {
    var make = KK[k];
    KK[k] = function () { var o = make.apply(null, arguments), l = projectLang(); return l !== 'gu' && KK.i18n ? KK.i18n.deep(o, l) : o; };
  });

  /* A new invitation starts fully filled in with the sample text and events,
     so the user only changes names, dates and photos. */
  KK.blankProject = function () {
    var p = KK.sampleProject(projectLang());
    p.name = 'નવી કંકોત્રી';
    return p;
  };
})(window.KK = window.KK || {});
