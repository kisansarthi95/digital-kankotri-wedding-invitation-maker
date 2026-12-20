/* Default data: the original Koradiya invitation, a blank template, theme presets and fonts.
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
  KK.blankEvent = function () { return ev('નવો પ્રસંગ', 'તારીખ • સમય'); };
  KK.blankButton = function () { return btn('call', '📞 સંપર્ક', ''); };
  KK.blankFirm = function () { return { id: uid('f'), logo: null, name: 'ફર્મનું નામ', address: 'સરનામું', buttons: [btn('map', '📍 લોકેશન જુઓ', '', 'primary')] }; };
  KK.blankCouple = function () {
    return { id: uid('c'), name1: 'ચિ. વર', name2: 'ચિ. કન્યા', joiner: '💍', image: null, description: 'લગ્નની વિગત અહીં લખો.', date: 'તારીખ', showInHero: true };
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

  /* The original invitation, migrated into editable data. */
  KK.sampleProject = function () {
    var IM = window.KK_SAMPLE_IMAGES || {};
    var images = {};
    Object.keys(IM).forEach(function (k) { images[k] = { id: k, name: IM[k].name, src: IM[k].src }; });
    var t = JSON.parse(JSON.stringify(KK.THEME_PRESETS[0]));
    delete t.name;
    var p = Object.assign({
      version: 1,
      id: uid('p'),
      name: 'કોરડિયા પરિવાર — મંગળ પરિણય',
      lang: 'gu',
      meta: {
        title: 'મંગળ પરિણય — કોરડિયા પરિવાર',
        ogTitle: 'મંગળ પરિણય — કોરડિયા પરિવાર, ભાવનગર',
        description: 'હર્ષિત–આરતી • નિધિ–નયન • દક્ષા–ગોપાલ | ૨૮–૨૯ જાન્યુઆરી ૨૦૨૭. કંકોત્રી ખોલવા ટચ કરો 💌'
      },
      theme: t,
      images: images
    }, baseSettings());

    p.gate.topLine = '॥ ચામુંડા માતાજી ॥ શ્રી ગણેશાયનમઃ ॥ બાપા સીતારામ ॥';
    p.gate.title = 'મંગળ પરિણય';
    p.gate.subtitle = 'કોરડિયા પરિવાર • ભાવનગર';
    p.share.whatsappText = 'કોરડિયા પરિવાર તરફથી મંગળ પરિણયનું હાર્દિક આમંત્રણ 💌';

    p.couples = [
      { id: uid('c'), name1: 'ચિ. હર્ષિત', name2: 'ચિ. આરતી', joiner: '💍', image: img('img_couple1'), showInHero: true,
        description: 'બોરડા નિવાસી અ.સૌ. પ્રભાબેન તથા શ્રી રામજીભાઈ કરશનભાઈ ફુચાના સુપુત્રી સાથે સંવત ૨૦૮૩ પોષ વદ સાતમ ને ગુરુવારે તારીખ ૨૮/૧/૨૦૨૭ ના રોજ નિર્ધારેલ છે.',
        date: '૨૮/૧/૨૦૨૭ ગુરુવાર' },
      { id: uid('c'), name1: 'ચિ. નિધિ', name2: 'ચિ. નયન', joiner: '💍', image: img('img_couple2', { py: 25 }), showInHero: true,
        description: 'તળાજા નિવાસી અ.સૌ. પુષ્પાબેન તથા શ્રી નાથાભાઈ ભગવાનભાઈ ભુતના સુપુત્ર સાથે સંવત ૨૦૮૩ પોષ વદ આઠમ ને શુક્રવારે તારીખ ૨૯/૧/૨૦૨૭ ના રોજ નિર્ધારેલ છે.',
        date: '૨૯/૧/૨૦૨૭ શુક્રવાર' },
      { id: uid('c'), name1: 'ચિ. કક્ષા', name2: 'ચિ. ગોપાલ', joiner: '💍', image: img('img_couple3', { py: 0 }), showInHero: true,
        description: 'બોરડા નિવાસી અ.સૌ. પ્રભાબેન તથા શ્રી રામજીભાઈ કરશનભાઈ ફુચાના સુપુત્ર સાથે સંવત ૨૦૮૩ પોષ વદ આઠમ ને શુક્રવારે તારીખ ૨૯/૧/૨૦૨૭ ના રોજ નિર્ધારેલ છે.',
        date: '૨૯/૧/૨૦૨૭ શુક્રવાર' }
    ];

    var chips3 = ['ચિ. હર્ષિત', 'ચિ. નિધિ', 'ચિ. કક્ષા'];
    p.sections = [
      sec('hero', {
        topLine: '॥ ચામુંડા માતાજી ॥ શ્રી ગણેશાયનમઃ ॥ બાપા સીતારામ ॥', orn1: '❖ ❖ ❖', title: 'મંગળ પરિણય', orn2: '🪔',
        image: img('img_radhakrishna', { w: 270, pct: 85, py: 6 }), showCouples: true, lines: [],
        dateLine: '૨૮ – ૨૯ જાન્યુઆરી ૨૦૨૭', showCountdown: true, hint: '▼ નીચે સ્ક્રોલ થશે ▼', reveal: false
      }),
      sec('blocks', {
        small: 'શુભ આમંત્રણ', heading: 'હાર્દિક નિમંત્રણ',
        blocks: [block({ align: 'center', text: 'સહર્ષ ખુશાલી સાથ જણાવવાનું કે અમારા કુળદેવી શ્રી ચામુંડા માતાજીની અસીમ કૃપાથી અખંડ સૌભાગ્યવતી હંસાબેન તથા શ્રી હિતેશભાઈ પ્રેમજીભાઈ કોરડિયાના પરિવાર તરફથી સ્નેહી શ્રી સહકુટુંબ હાર્દિક આમંત્રણ.' })]
      }),
      sec('couples', { small: 'મંગળ પરિણય', heading: 'શુભ લગ્ન વિગત', bg: 'alt' }),
      sec('events', {
        small: 'કાર્યક્રમ', heading: 'લગ્નની મધુર વેળા', prefix: 'શુભ 卐', suffix: '卐 લાભ', headingSize: 1.4,
        items: [
          ev('મંડપ મુહૂર્ત', 'સંવત ૨૦૮૩ પોષ વદ પાંચમ • ૨૬/૧/૨૦૨૭ • સવારે ૯-૦૦', chips3.slice()),
          ev('હલ્દી રસમ', 'સંવત ૨૦૮૩ પોષ વદ પાંચમ • ૨૬/૧/૨૦૨૭ • બપોરે ૩-૦૦', chips3.slice()),
          ev('રાસની રમઝટ', 'સંવત ૨૦૮૩ પોષ વદ પાંચમ • ૨૬/૧/૨૦૨૭ • રાત્રે ૮-૦૦'),
          ev('નામકરણવિધિ', 'સંવત ૨૦૮૩ પોષ વદ છઠ • ૨૭/૧/૨૦૨૭ • સવારે ૯-૦૦', ['ચિ. હર્ષિત', 'ચિ. ભાર્ગવ', 'ચિ. દર્શન']),
          ev('જાન પ્રસ્થાન', 'સંવત ૨૦૮૩ પોષ વદ સાતમ • ૨૮/૧/૨૦૨૭ • સવારે ૬ કલાકે બોરડા મુકામે જશે.', ['ચિ. હર્ષિત']),
          ev('જાન આગમન', 'સંવત ૨૦૮૩ પોષ વદ આઠમ • ૨૯/૧/૨૦૨૭ • સવારે ૭-૦૦', ['ચિ. નિધિ', 'ચિ. કક્ષા']),
          ev('ભોજન સમારંભ', 'સંવત ૨૦૮૩ પોષ વદ આઠમ • ૨૯/૧/૨૦૨૭ શુક્રવાર • બપોરે ૧૧-૦૦\nશેરી નં. ૪, સરીતા સોસાયટી, ભાવનગર', [], 'https://www.google.com/maps/search/?api=1&query=21.762056,72.121860')
        ],
        note: 'ચિ. નિધિબેન અને ચિ. કક્ષાબેનનું આણુ સાથે રાખેલ છે. વાસણ પ્રથા બંધ છે.'
      }),
      sec('blocks', {
        small: 'પરિવાર', heading: 'આંગણું', bg: 'alt',
        blocks: [
          block({ text: '**નિમંત્રક:** શ્રી હિતેશભાઈ પ્રેમજીભાઈ કોરડિયા, પ્લોટ નં. ૧૨, લક્ષ્મીનગર, ચિત્રા, ભાવનગર.\nમો. ૯૨૨૮૧૮૦૦૫૯ / હર્ષિત ૯૯૧૩૮૫૭૭૨૭' }),
          block({ heading: 'વ્હાલા ભાણેજ પક્ષ', items: ['સચિન બાવચંદભાઈ ભાલાળા', 'રુચિત બાવચંદભાઈ ભાલાળા', 'ચિરાગ ઘુસાભાઈ પટેલીયા', 'કૌશિક ઘુસાભાઈ પટેલીયા', 'હિરેન છગનભાઈ સેંતા', 'ધાર્મિક છગનભાઈ સેંતા'] }),
          block({ heading: 'દર્શનાભિલાષી', items: ['ભાર્ગવ જેરામભાઈ કોરડિયા', 'દર્શન જેરામભાઈ કોરડિયા', 'રાજ વલ્લભભાઈ કોરડિયા', 'દેવ શૈલેષભાઈ કોરડિયા', 'મિત મનીષભાઈ કોરડિયા', 'મનોજભાઈ ભાયાભાઈ કોરડિયા', 'ઉત્તમભાઈ કાબાભાઈ કોરડિયા', 'ધાર્મિક ભોપાભાઈ કોરડિયા', 'ધીરુભાઈ વેલજીભાઈ કોરડિયા', 'ચિરાગભાઈ વિઠ્ઠલભાઈ કોરડિયા', 'નિતેશભાઈ છગનભાઈ કોરડિયા'] })
        ]
      }),
      sec('blocks', {
        small: 'આશીર્વાદ', heading: 'દિવ્ય આશિષ',
        blocks: [
          block({ align: 'center', listStyle: 'center', items: ['સ્વ. પ્રેમજીભાઈ કાનજીભાઈ કોરડિયા', 'સ્વ. મૂળજીભાઈ કાનજીભાઈ કોરડિયા', 'સ્વ. વાઘજીભાઈ કાનજીભાઈ કોરડિયા', 'સ્વ. જગાભાઈ કાનજીભાઈ કોરડિયા', 'સ્વ. ઘુસાભાઈ કાનજીભાઈ કોરડિયા', 'સ્વ. વલ્લભભાઈ ડાયાભાઈ કોરડિયા', 'સ્વ. મેઘાભાઈ નરશીભાઈ કોરડિયા', 'સ્વ. ગીગાભાઈ નરસિંહભાઈ કોરડિયા', 'સ્વ. વેલજીભાઈ રામજીભાઈ કોરડિયા'] }),
          block({ heading: 'સ્નેહાધીન', align: 'center', listStyle: 'center', text: '**સંત શ્રી બાલારામ બાપુ**', items: ['શ્રી ડાયાભાઈ કાનજીભાઈ કોરડિયા', 'શ્રી બાબુભાઈ કાનજીભાઈ કોરડિયા', 'શ્રી જેરામભાઈ પ્રેમજીભાઈ કોરડિયા', 'શ્રી ભાવેશભાઈ મૂળજીભાઈ કોરડિયા', 'શ્રી પરેશભાઈ ડાયાભાઈ કોરડિયા', 'શ્રી દિનેશભાઈ ડાયાભાઈ કોરડિયા', 'શ્રી મુકેશભાઈ ડાયાભાઈ કોરડિયા', 'શ્રી ગુણવંતભાઈ વાઘજીભાઈ કોરડિયા', 'શ્રી મનીષભાઈ વાઘજીભાઈ કોરડિયા', 'શ્રી સુરેશભાઈ વાઘજીભાઈ કોરડિયા', 'શ્રી શૈલેશભાઈ બાબુભાઈ કોરડિયા', 'શ્રી અરવિંદભાઈ બાબુભાઈ કોરડિયા', 'શ્રી અશ્વિનભાઈ બાબુભાઈ કોરડિયા', 'શ્રી ભાયાભાઈ મેઘાભાઈ કોરડિયા', 'શ્રી ભોપાભાઈ મેઘાભાઈ કોરડિયા', 'શ્રી કાબાભાઈ મેઘાભાઈ કોરડિયા', 'શ્રી વિઠ્ઠલભાઈ ગીગાભાઈ કોરડિયા', 'શ્રી છગનભાઈ ગીગાભાઈ કોરડિયા'] }),
          block({ heading: 'મલકાતું મોસાળ પક્ષ', align: 'center', listStyle: 'center', items: ['શ્રી ભરતભાઈ લક્ષ્મણભાઈ વળિયા', 'શ્રી સંજયભાઈ લક્ષ્મણભાઈ વળિયા'] }),
          block({ kind: 'poem', heading: 'કલરવ', align: 'center', text: 'સરોવર જલથી શોભે,\nગગનથી તારા શોભે,\nબાગ ફૂલોથી શોભે,\nઆંગણું અવસરથી શોભે,\nમારા ભાઈ તથા બહેનના લગ્નમાં જરૂર ને જરૂર આવજો.\n**ધ્રુવી, મિતાલી, કાવ્યા, રિવા, સ્નેહ, વિરાટ, સત્યમ, નવ્ય, હેતાંશ, રિયાંશ.**' })
        ]
      }),
      sec('business', {
        heading: 'ફર્મ', bg: 'alt',
        items: [
          { id: uid('f'), logo: img('img_logo_vastram', { w: 190, pct: 60, ar: 'auto', shape: 'none', frame: false }), name: 'વસ્ત્રમ ફેશન ફેક્ટરી આઉટલેટ', address: 'રિંગરોડ, ભાવનગર',
            buttons: [btn('map', '📍 લોકેશન જુઓ', 'https://maps.app.goo.gl/WwqH3uGj6HWD5BUH9', 'primary'), btn('instagram', '📸 ઇન્સ્ટાગ્રામ @vastram_fashion3535', 'https://www.instagram.com/vastram_fashion3535?hvrq=MXZlOHh4czI3bG0wbw==', 'insta')] },
          { id: uid('f'), logo: img('img_logo_firstcare', { w: 150, pct: 50, ar: 'auto', shape: 'none', frame: false }), name: 'ફર્સ્ટ કેર મેડીકલ એન્ડ સર્જીકલ', address: 'લક્ષ્મીનગર, ભાવનગર • ૯૯૧૩૮૫૭૭૨૭',
            buttons: [btn('map', '📍 લોકેશન જુઓ', 'https://maps.app.goo.gl/gYsUEYsV2PVMxT8BA?g_st=ac', 'primary')] }
        ],
        buttons: [btn('call', '📞 હિતેશભાઈ સંપર્ક: 9228180059', '9228180059', 'outline')]
      }),
      sec('footer', { line1: '॥ આવજો, રાહ જોઈએ છીએ ॥', line2: 'કોરડિયા પરિવાર • ભાવનગર', reveal: false })
    ];
    return p;
  };

  /* A clean starting point for a brand new invitation. */
  KK.blankProject = function () {
    var t = JSON.parse(JSON.stringify(KK.THEME_PRESETS[0]));
    delete t.name;
    var p = Object.assign({
      version: 1, id: uid('p'), name: 'નવી કંકોત્રી', lang: 'gu',
      meta: { title: 'શુભ લગ્ન', ogTitle: 'શુભ લગ્ન', description: 'કંકોત્રી ખોલવા ટચ કરો 💌' },
      theme: t, images: {}
    }, baseSettings());
    p.gate.subtitle = 'પરિવારનું નામ • ગામ';
    p.couples = [KK.blankCouple()];
    p.sections = [
      KK.makeSection('hero'),
      (function () { var s = KK.makeSection('blocks'); s.small = 'શુભ આમંત્રણ'; s.heading = 'હાર્દિક નિમંત્રણ'; s.blocks[0].text = 'આમંત્રણનો સંદેશ અહીં લખો.'; return s; })(),
      KK.makeSection('couples'),
      KK.makeSection('events'),
      KK.makeSection('blocks', 'list'),
      KK.makeSection('contact'),
      KK.makeSection('footer')
    ];
    var d = new Date(Date.now() + 60 * 864e5);
    p.countdown.target = d.toISOString().slice(0, 10) + 'T10:00';
    return p;
  };
})(window.KK = window.KK || {});
