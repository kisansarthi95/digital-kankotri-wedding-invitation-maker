/* Several invitation designs that share one set of details.
   The customer fills names, dates, events, family lists and photos once (in the
   project's sections). Each design reads those shared details through facts(),
   and keeps only its own extras (which parts show, their order, design photos)
   in project.designOpts[designId]. Works in the browser (window.KK.designs) and
   in the Cloudflare Worker (module.exports). */
(function (root) {
  'use strict';

  var D = {};
  var I = typeof module === 'object' && module && module.exports ? require('./i18n.js') : root.KK.i18n;
  var WORDS = typeof module === 'object' && module && module.exports ? require('./design-words.js') : (root.KK.designWords || {});
  /* the language of the invitation (not of the website) */
  D.lang = function (p) { return p && p.lang && I.valid(p.lang) ? p.lang : 'gu'; };

  D.LIST = [
    { id: 'classic', name: 'મંગળ પરિણય', en: 'Classic gate', tag: 'દરવાજો, ફૂલોનો વરસાદ અને આપોઆપ સ્ક્રોલ. ઘણાં યુગલ અને લાંબી નામાવલિ માટે ઉત્તમ.', thumb: 'img/designs/classic.jpg' },
    { id: 'suraj', name: 'શુભ વિવાહ', en: 'Temple door', tag: 'મંદિરનો દરવાજો, કવરમાંથી નીકળતો કાર્ડ, કાર્યક્રમ કાર્ડ અને નકશો.', thumb: 'img/designs/suraj.jpg', path: 'designs/suraj/' },
    { id: 'atelier', name: 'રાજવી કંકોત્રી', en: 'Royal story', tag: 'વીડિયો કવર, પ્રસંગોનાં ચિત્રો, ગેલેરી, શુભેચ્છા અને હાજરી ફોર્મ.', thumb: 'img/designs/atelier.jpg', path: 'designs/atelier/' },
    { id: 'blush', name: 'ગુલાબી પત્રિકા', en: 'Blush stationery', tag: 'હળવા ગુલાબી રંગની આધુનિક પત્રિકા: ફૂલ વરસે, કાઉન્ટડાઉન, કાર્યક્રમની સમયરેખા, ઉજવણી બટન અને હાજરી ફોર્મ.', thumb: 'img/designs/blush.jpg', path: 'designs/blush/' },
    { id: 'haldi', name: 'હલ્દી ઉત્સવ', en: 'Scratch & reveal', tag: 'ગલગોટાનાં ફૂલ અને બાંધણી ભાત. મહેમાન આંગળીથી ઘસીને લગ્નની તારીખ જુએ, પછી ફૂલોનો વરસાદ.', thumb: 'img/designs/haldi.jpg', path: 'designs/haldi/' },
    { id: 'ivory', name: 'અંગ્રેજી શૈલી', en: 'Ivory & gold', tag: 'વિદેશી શૈલીની હાથીદાંત રંગની પત્રિકા: મહોરવાળું કવર ખૂલે, સુંદર અક્ષરમાં નામ, દિવસનો કાર્યક્રમ અને જવાબ કાર્ડ.', thumb: 'img/designs/ivory.jpg', path: 'designs/ivory/' }
  ];
  /* the front-page picture in the website's language (made by tools/thumbs.js); Gujarati keeps the original */
  D.thumbFor = function (d) {
    var l = (typeof KK !== 'undefined' && KK.i18n && KK.i18n.ui) || 'gu';
    return l === 'gu' ? d.thumb : 'img/designs/' + l + '/' + d.id + '.jpg';
  };
  D.get = function (id) { return D.LIST.filter(function (d) { return d.id === id; })[0] || D.LIST[0]; };

  /* Parts each design can show. [id, label, help]. Custom parts are added by the customer. */
  D.PARTS = {
    suraj: [
      ['door', 'મંદિરનો દરવાજો (શરૂઆત)', 'ટચ કરતાં દરવાજો ખૂલે અને સંગીત શરૂ થાય'],
      ['intro', 'વર-કન્યાનાં નામ', 'ચિત્ર, આમંત્રણની લીટી, નામ અને તારીખ'],
      ['invite', 'આમંત્રણ લખાણ', 'પરિવાર તરફથી આમંત્રણનો ફકરો'],
      ['couples', 'બધાં યુગલ', 'એકથી વધુ લગ્ન હોય ત્યારે દરેક યુગલની વિગત'],
      ['ceremony', 'કાર્યક્રમ', 'દરેક પ્રસંગનું કાર્ડ, તારીખ, સમય અને સ્થળ'],
      ['family', 'પરિવારનાં નામ', 'દર્શનાભિલાષી, આશીર્વાદ, મોસાળ વગેરે'],
      ['rsvp', 'હાજરી ફોર્મ (અમે આવીશું)', 'મહેમાન જવાબ આપે, તમને લિસ્ટમાં દેખાય'],
      ['contact', 'સંપર્ક અને ફર્મ', 'ફોન, વોટ્સએપ અને વ્યવસાય'],
      ['venue', 'સ્થળ અને નકશો', 'સ્થળનું નામ, સરનામું અને રસ્તો'],
      ['footer', 'છેલ્લી લીટી', 'આભાર અને નામ']
    ],
    atelier: [
      ['cover', 'કવર ખોલવાનો વીડિયો (શરૂઆત)', 'ટચ કરતાં કંકોત્રી ખૂલે અને સંગીત શરૂ થાય'],
      ['hero', 'મુખ્ય પાનું', 'ગણેશજી, શ્લોક, નામ અને તારીખ'],
      ['couples', 'યુગલ અને વડીલોના આશીર્વાદ', 'દરેક યુગલની વિગત'],
      ['countdown', 'કાઉન્ટડાઉન', 'લગ્નને કેટલા દિવસ બાકી'],
      ['events', 'પ્રસંગો (ચિત્રો સાથે)', 'સગાઈ, મંડપ, જાન, લગ્ન વગેરે'],
      ['gallery', 'ફોટો ગેલેરી', 'મોટા કરીને જોઈ શકાય તેવા ફોટા'],
      ['wishes', 'શુભેચ્છા સંદેશ', 'સ્નેહીજનોના શબ્દો'],
      ['rsvp', 'હાજરી ફોર્મ (અમે આવીશું)', 'મહેમાન જવાબ આપે, તમને લિસ્ટમાં દેખાય'],
      ['family', 'પરિવાર, સંપર્ક અને ફર્મ', 'નામાવલિ, ભૂલકાંનો ટહુકો, ફોન અને વ્યવસાય'],
      ['venue', 'સ્થળ', 'સ્થળ અને રસ્તો'],
      ['reminder', 'કેલેન્ડરમાં યાદ', 'તારીખ કેલેન્ડરમાં ઉમેરવાનું બટન'],
      ['footer', 'છેલ્લી લીટી', 'આભાર અને નામ']
    ],
    blush: [
      ['hero', 'મુખ્ય કાર્ડ', 'શ્લોક, નામ, તારીખ અને ફોટો'],
      ['countdown', 'કાઉન્ટડાઉન', 'લગ્નને કેટલા દિવસ બાકી'],
      ['invite', 'આમંત્રણ લખાણ', 'પરિવાર તરફથી આમંત્રણ અને નિમંત્રક'],
      ['couples', 'વર-કન્યા (દરેક યુગલ)', 'ફોટો, નામ અને પરિવારની વિગત'],
      ['story', 'નવી સફરની શરૂઆત', 'ફોટો અને પ્રેમભર્યા શબ્દો'],
      ['events', 'કાર્યક્રમની સમયરેખા', 'સગાઈ, મંડપ, જાન, લગ્ન વગેરે'],
      ['family', 'પરિવારનાં નામ', 'દર્શનાભિલાષી, આશીર્વાદ, ટહુકો'],
      ['gallery', 'ફોટો ગેલેરી', 'ટચ કરતાં મોટો થાય'],
      ['rsvp', 'હાજરી ફોર્મ (અમે આવીશું)', 'મહેમાન જવાબ આપે, તમને લિસ્ટમાં દેખાય'],
      ['contact', 'સંપર્ક અને ફર્મ', 'ફોન, વોટ્સએપ અને વ્યવસાય'],
      ['venue', 'સ્થળ અને નકશો', 'સ્થળનું નામ, સરનામું અને રસ્તો'],
      ['closing', 'આભાર કાર્ડ', 'મંગલ શ્લોક અને આભાર'],
      ['footer', 'છેલ્લી લીટી', 'નામ, તારીખ અને આભાર']
    ],
    ivory: [
      ['envelope', 'મહોરવાળું કવર (શરૂઆત)', 'ટચ કરતાં કવર ખૂલે અને પત્રિકા દેખાય'],
      ['hero', 'મુખ્ય પત્રિકા', 'નામ, ફોટો, આમંત્રણની લીટી અને તારીખ'],
      ['countdown', 'કાઉન્ટડાઉન', 'લગ્નને કેટલા દિવસ બાકી'],
      ['story', 'આમંત્રણ લખાણ', 'પરિવાર તરફથી આમંત્રણ અને નિમંત્રક'],
      ['couples', 'વર-કન્યા (દરેક યુગલ)', 'ફોટો, નામ અને વિગત'],
      ['events', 'દિવસનો કાર્યક્રમ', 'દરેક પ્રસંગ સમયરેખા પર'],
      ['family', 'પરિવારનાં નામ', 'દર્શનાભિલાષી, આશીર્વાદ, ટહુકો'],
      ['gallery', 'ફોટો ગેલેરી', 'ટચ કરતાં મોટો થાય'],
      ['rsvp', 'હાજરી ફોર્મ (અમે આવીશું)', 'મહેમાન જવાબ આપે, તમને લિસ્ટમાં દેખાય'],
      ['contact', 'સંપર્ક અને ફર્મ', 'ફોન, વોટ્સએપ અને વ્યવસાય'],
      ['venue', 'સ્થળ અને નકશો', 'સ્થળનું નામ, સરનામું અને રસ્તો'],
      ['footer', 'છેલ્લી લીટી', 'નામ, તારીખ અને આભાર']
    ],
    haldi: [
      ['hero', 'ઘસીને તારીખ જુઓ (શરૂઆત)', 'નામ અને ઘસવાથી દેખાતી તારીખ'],
      ['countdown', 'કાઉન્ટડાઉન', 'લગ્નને કેટલા દિવસ બાકી'],
      ['invite', 'આમંત્રણ લખાણ', 'પરિવાર તરફથી આમંત્રણ અને નિમંત્રક'],
      ['couples', 'વર-કન્યા (દરેક યુગલ)', 'ફોટો, નામ અને વિગત'],
      ['events', 'કાર્યક્રમ', 'દરેક પ્રસંગનું કાર્ડ'],
      ['family', 'પરિવારનાં નામ', 'દર્શનાભિલાષી, આશીર્વાદ, ટહુકો'],
      ['gallery', 'ફોટો ગેલેરી', 'ટચ કરતાં મોટો થાય'],
      ['rsvp', 'હાજરી ફોર્મ (અમે આવીશું)', 'મહેમાન જવાબ આપે, તમને લિસ્ટમાં દેખાય'],
      ['contact', 'સંપર્ક અને ફર્મ', 'ફોન, વોટ્સએપ અને વ્યવસાય'],
      ['venue', 'સ્થળ અને નકશો', 'સ્થળનું નામ, સરનામું અને રસ્તો'],
      ['footer', 'છેલ્લી લીટી', 'નામ, તારીખ અને આભાર']
    ]
  };

  /* Editable headings of each design: [key, label, default]. */
  D.TEXTS = {
    suraj: [
      ['ganesh', 'ઉપરની લીટી', '॥ શ્રી ગણેશાય નમઃ ॥'],
      ['shloka1', 'શ્લોક લીટી ૧', 'વક્રતુણ્ડ મહાકાય સૂર્યકોટિ સમપ્રભ ।'],
      ['shloka2', 'શ્લોક લીટી ૨', 'નિર્વિઘ્નં કુરુ મે દેવ સર્વકાર્યેષુ સર્વદા ॥'],
      ['openLabel', 'કવર ખોલવાનું લખાણ', 'આમંત્રણ ખોલો'],
      ['blessingsLine', 'નામની ઉપરની લીટી', 'માતા-પિતા તથા સમસ્ત પરિવારજનોના આશીર્વાદથી'],
      ['inviteLine', 'આમંત્રણની લીટી', 'અમારા પરિવારના આ પાવન પ્રસંગે આપને સહકુટુંબ પધારવા ભાવભર્યું આમંત્રણ પાઠવીએ છીએ'],
      ['invitationNote', 'તારીખ નીચેની લીટી', 'સાદર નિમંત્રણ'],
      ['ceremonySmall', 'કાર્યક્રમ: નાનું શીર્ષક', 'શુભ પ્રસંગો'],
      ['ceremonyHeading', 'કાર્યક્રમ: શીર્ષક', 'કાર્યક્રમ'],
      ['venueSmall', 'સ્થળ: નાનું શીર્ષક', 'શુભ સ્થળ'],
      ['venueHeading', 'સ્થળ: શીર્ષક', 'કેવી રીતે પહોંચશો'],
      ['venueText', 'સ્થળ: લખાણ', 'આપની ગરિમામય ઉપસ્થિતિ આ શુભ પ્રસંગની શોભા વધારશે. અમે આપની રાહ જોઈશું.'],
      ['rsvpHeading', 'હાજરી: શીર્ષક', 'આપ પધારશો ને?'],
      ['contactHeading', 'સંપર્ક: શીર્ષક', 'સંપર્ક']
    ],
    atelier: [
      ['tapHint', 'કવર પરનું લખાણ', 'કંકોત્રી ખોલો'],
      ['coverTitle', 'કવરનું શીર્ષક', 'શુભ લગ્ન કંકોત્રી'],
      ['ganesh', 'ગણેશ મંત્ર', '॥ શ્રી ગણેશાય નમઃ ॥'],
      ['shloka', 'શ્લોક', 'વક્રતુંડ મહાકાય સૂર્યકોટિ સમપ્રભ । નિર્વિઘ્નં કુરુ મે દેવ સર્વકાર્યેષુ સર્વદા ॥'],
      ['heroTop', 'મુખ્ય પાનું: ઉપરની લીટી', 'અમારા પરિવારના આંગણે'],
      ['heroTitle', 'મુખ્ય પાનું: શીર્ષક', 'શુભ લગ્ન'],
      ['blessIntro', 'આશીર્વાદ: શીર્ષક', 'વડીલોના આશીર્વાદ સાથે'],
      ['countSmall', 'કાઉન્ટડાઉન: નાનું શીર્ષક', 'શુભ ઘડીની પ્રતીક્ષા'],
      ['countHeading', 'કાઉન્ટડાઉન: શીર્ષક', 'લગ્નને હવે બાકી'],
      ['eventsSmall', 'પ્રસંગો: નાનું શીર્ષક', 'મંગલ વિધિ અને ઉત્સવ'],
      ['eventsHeading', 'પ્રસંગો: શીર્ષક', 'શુભ પ્રસંગો'],
      ['eventsSub', 'પ્રસંગો: લીટી', 'આપની હાજરી અમારો આનંદ વધારશે'],
      ['gallerySmall', 'ગેલેરી: નાનું શીર્ષક', 'યાદગાર પળો'],
      ['galleryHeading', 'ગેલેરી: શીર્ષક', 'લગ્નની ઝલક'],
      ['wishesHeading', 'શુભેચ્છા: શીર્ષક', 'સ્નેહીજનોના શબ્દો'],
      ['rsvpHeading', 'હાજરી: શીર્ષક', 'આપ પધારશો ને?'],
      ['rsvpText', 'હાજરી: લખાણ', 'આપ પ્રસંગમાં પધારી શકશો કે નહીં તે અમને જણાવશો.'],
      ['familyHeading', 'પરિવાર: શીર્ષક', 'પરિવાર અને સ્નેહીજનો'],
      ['venueHeading', 'સ્થળ: શીર્ષક', 'લગ્ન સ્થળ'],
      ['reminderTitle', 'કેલેન્ડર: શીર્ષક', 'શુભ દિવસની પ્રતીક્ષા'],
      ['footerLine', 'છેલ્લી લીટી', 'આપની હાજરી એ જ અમારી સાચી ભેટ']
    ],
    blush: [
      ['shloka', 'ઉપરનો શ્લોક', '॥ ૐ શ્રી ગણેશાય નમઃ ॥'],
      ['subShloka', 'શ્લોક નીચેની લીટી', 'શુભ વિવાહ'],
      ['introLine', 'નામની ઉપરની લીટી', 'વડીલોના આશીર્વાદ સાથે, આ પાવન બંધનમાં સહભાગી થવા આપને સ્નેહભર્યું આમંત્રણ'],
      ['alsoLine', 'બીજાં યુગલની લીટી', 'સાથે જ શુભ લગ્ન'],
      ['dateBadge', 'તારીખ પરનું લખાણ', 'શુભ લગ્ન'],
      ['photoBadge', 'ફોટા પરનું લખાણ', 'સાત ફેરા · સાત જનમ'],
      ['ctaEvents', 'કાર્યક્રમ બટન', 'કાર્યક્રમ જુઓ'],
      ['ctaVenue', 'સ્થળ બટન', 'સ્થળ અને નકશો'],
      ['navCta', 'ઉપરનું બટન', 'તારીખ યાદ રાખો'],
      ['countSmall', 'કાઉન્ટડાઉન: નાનું શીર્ષક', 'શુભ મુહૂર્ત'],
      ['countHeading', 'કાઉન્ટડાઉન: શીર્ષક', 'લગ્નની શુભ ઘડીને બાકી'],
      ['countDone', 'પ્રસંગ પછીનું લખાણ', 'શુભ લગ્ન સંપન્ન થયાં. આપના આશીર્વાદ બદલ આભાર 🙏'],
      ['calendarButton', 'કેલેન્ડર બટન', 'લગ્નની તારીખ કેલેન્ડરમાં ઉમેરો'],
      ['inviteSmall', 'આમંત્રણ: નાનું શીર્ષક', 'સ્નેહભર્યું આમંત્રણ'],
      ['couplesSmall', 'યુગલ: નાનું શીર્ષક', 'બે પરિવારનું મિલન'],
      ['couplesHeading', 'યુગલ: શીર્ષક', 'વર અને કન્યા'],
      ['couplesSub', 'યુગલ: લીટી', 'માતા-પિતાના આશીર્વાદ સાથે જીવનની નવી સફર શરૂ કરીએ છીએ.'],
      ['coupleTag', 'યુગલ કાર્ડ પરનું લખાણ', 'શુભ લગ્ન'],
      ['storySmall', 'સફર: નાનું શીર્ષક', 'નવી સફરની શરૂઆત'],
      ['storyHeading', 'સફર: શીર્ષક', 'પ્રેમ અને પરંપરાનું બંધન'],
      ['storyQuote', 'સફર: સુવિચાર', '“બે હૈયાં, બે પરિવાર અને એક સુંદર સફર.”'],
      ['storyText', 'સફર: લખાણ', 'હસતી યાદોથી લઈને જીવનભરના સાથના વચન સુધી, આ શુભ પ્રસંગ આપ સૌ સ્નેહીજનોની હાજરીમાં ઉજવવાની અમારી ઇચ્છા છે.'],
      ['eventsSmall', 'કાર્યક્રમ: નાનું શીર્ષક', 'કાર્યક્રમ અને મુહૂર્ત'],
      ['eventsHeading', 'કાર્યક્રમ: શીર્ષક', 'શુભ પ્રસંગો'],
      ['eventsSub', 'કાર્યક્રમ: લીટી', 'દરેક મંગલ વિધિમાં આપની હાજરી અમારો આનંદ વધારશે.'],
      ['mainBadge', 'મુખ્ય પ્રસંગ પરનું લખાણ', '⭐ મુખ્ય શુભ પ્રસંગ'],
      ['familySmall', 'પરિવાર: નાનું શીર્ષક', 'સ્નેહીજનો'],
      ['familyHeading', 'પરિવાર: શીર્ષક', 'પરિવાર અને સ્નેહીજનો'],
      ['gallerySmall', 'ગેલેરી: નાનું શીર્ષક', 'યાદગાર પળો'],
      ['galleryHeading', 'ગેલેરી: શીર્ષક', 'ફોટો ગેલેરી'],
      ['rsvpSmall', 'હાજરી: નાનું શીર્ષક', 'અમે આવીશું'],
      ['rsvpHeading', 'હાજરી: શીર્ષક', 'આપ પધારશો ને?'],
      ['rsvpText', 'હાજરી: લખાણ', 'આપ પ્રસંગમાં પધારી શકશો કે નહીં તે અમને જણાવશો.'],
      ['contactSmall', 'સંપર્ક: નાનું શીર્ષક', 'કંઈ પણ પૂછવું હોય તો'],
      ['contactHeading', 'સંપર્ક: શીર્ષક', 'સંપર્ક'],
      ['venueSmall', 'સ્થળ: નાનું શીર્ષક', 'શુભ સ્થળ'],
      ['venueHeading', 'સ્થળ: શીર્ષક', 'કેવી રીતે પહોંચશો'],
      ['closingShloka1', 'આભાર કાર્ડ: શ્લોક ૧', '॥ મંગલમ્ ભગવાન વિષ્ણુઃ મંગલમ્ ગરુડધ્વજઃ ॥'],
      ['closingShloka2', 'આભાર કાર્ડ: શ્લોક ૨', '॥ મંગલમ્ પુંડરીકાક્ષઃ મંગલાય તનો હરિઃ ॥'],
      ['closingHeading', 'આભાર કાર્ડ: શીર્ષક', 'સ્નેહભર્યું આમંત્રણ'],
      ['closingText', 'આભાર કાર્ડ: લખાણ', 'આપની હાજરી અને આશીર્વાદ અમારા આ શુભ પ્રસંગને વધુ આનંદમય બનાવશે.'],
      ['footerLine', 'છેલ્લી લીટી', 'આપનું શુભ આગમન એ જ અમારા માટે સૌથી મોટા આશીર્વાદ છે'],
      ['navCountdown', 'મેનુ: કાઉન્ટડાઉન', 'તારીખ'],
      ['navInvite', 'મેનુ: આમંત્રણ', 'આમંત્રણ'],
      ['navCouples', 'મેનુ: યુગલ', 'વર-કન્યા'],
      ['navEvents', 'મેનુ: કાર્યક્રમ', 'કાર્યક્રમ'],
      ['navFamily', 'મેનુ: પરિવાર', 'પરિવાર'],
      ['navGallery', 'મેનુ: ગેલેરી', 'ફોટા'],
      ['navRsvp', 'મેનુ: હાજરી', 'હાજરી'],
      ['navContact', 'મેનુ: સંપર્ક', 'સંપર્ક'],
      ['navVenue', 'મેનુ: સ્થળ', 'સ્થળ']
    ],
    ivory: [
      ['cardSmall', 'કવરમાંના કાર્ડ પરનું લખાણ', 'શુભ લગ્ન'],
      ['tapHint', 'કવર નીચેનું લખાણ', 'કવર ખોલવા મહોર પર ટચ કરો'],
      ['together', 'નામની ઉપરની લીટી', 'બંને પરિવારના આશીર્વાદ સાથે'],
      ['request', 'નામ નીચેનું આમંત્રણ', 'આપને અમારા લગ્નની ઉજવણીમાં સ્નેહપૂર્વક આમંત્રિત કરે છે'],
      ['alsoLine', 'બીજાં યુગલની લીટી', 'સાથે જ શુભ લગ્ન'],
      ['scrollHint', 'નીચે જવાનું લખાણ', 'આમંત્રણ વાંચો'],
      ['countSmall', 'કાઉન્ટડાઉન: નાનું શીર્ષક', 'શુભ ઘડીની પ્રતીક્ષા'],
      ['countHeading', 'કાઉન્ટડાઉન: શીર્ષક', 'લગ્નને હવે બાકી'],
      ['countDone', 'પ્રસંગ પછીનું લખાણ', 'શુભ લગ્ન સંપન્ન થયાં. આપના આશીર્વાદ બદલ આભાર 🙏'],
      ['calendarButton', 'કેલેન્ડર બટન', 'તારીખ કેલેન્ડરમાં ઉમેરો'],
      ['storySmall', 'આમંત્રણ: નાનું શીર્ષક', 'સ્નેહભર્યું'],
      ['storyHeading', 'આમંત્રણ: શીર્ષક', 'આમંત્રણ'],
      ['storyQuote', 'આમંત્રણ: સુવિચાર', 'બે હૈયાં, એક સફર'],
      ['hostLabel', 'નિમંત્રકનું લખાણ', 'નિમંત્રક'],
      ['couplesSmall', 'યુગલ: નાનું શીર્ષક', 'બે પરિવારનું મિલન'],
      ['couplesHeading', 'યુગલ: શીર્ષક', 'વર અને કન્યા'],
      ['couplesSub', 'યુગલ: લીટી', 'વડીલોના આશીર્વાદ સાથે નવી સફરની શરૂઆત'],
      ['eventsSmall', 'કાર્યક્રમ: નાનું શીર્ષક', 'દિવસનો કાર્યક્રમ'],
      ['eventsHeading', 'કાર્યક્રમ: શીર્ષક', 'શુભ કાર્યક્રમ'],
      ['eventsSub', 'કાર્યક્રમ: લીટી', 'દરેક પ્રસંગે આપની હાજરી અમારો ઉત્સાહ વધારશે.'],
      ['mainTag', 'મુખ્ય પ્રસંગ પરનું લખાણ', 'મુખ્ય પ્રસંગ'],
      ['familySmall', 'પરિવાર: નાનું શીર્ષક', 'સ્નેહીજનો'],
      ['familyHeading', 'પરિવાર: શીર્ષક', 'પરિવાર અને સ્નેહીજનો'],
      ['gallerySmall', 'ગેલેરી: નાનું શીર્ષક', 'યાદગાર પળો'],
      ['galleryHeading', 'ગેલેરી: શીર્ષક', 'ફોટો ગેલેરી'],
      ['rsvpSmall', 'હાજરી: નાનું શીર્ષક', 'જવાબ આપશો'],
      ['rsvpHeading', 'હાજરી: શીર્ષક', 'આપ પધારશો ને?'],
      ['rsvpText', 'હાજરી: લખાણ', 'આપ પ્રસંગમાં પધારી શકશો કે નહીં તે અમને જણાવશો.'],
      ['rsvpYes', 'હાજરી: “હા” નું લખાણ', 'આનંદથી આવીશું'],
      ['rsvpNo', 'હાજરી: “ના” નું લખાણ', 'માફ કરશો, નહીં આવી શકીએ'],
      ['contactHeading', 'સંપર્ક: શીર્ષક', 'સંપર્ક'],
      ['venueSmall', 'સ્થળ: નાનું શીર્ષક', 'શુભ સ્થળ'],
      ['venueHeading', 'સ્થળ: શીર્ષક', 'કેવી રીતે પહોંચશો'],
      ['footerLine', 'છેલ્લી લીટી', 'આપનું શુભ આગમન એ જ અમારા માટે સૌથી મોટા આશીર્વાદ છે']
    ],
    haldi: [
      ['ganesh', 'ઉપરની લીટી', '॥ શ્રી ગણેશાય નમઃ ॥'],
      ['shloka', 'શ્લોક', 'વક્રતુણ્ડ મહાકાય સૂર્યકોટિ સમપ્રભ । નિર્વિઘ્નં કુરુ મે દેવ સર્વકાર્યેષુ સર્વદા ॥'],
      ['eventLine', 'નામની ઉપરની લીટી', 'શુભ લગ્ન'],
      ['alsoLine', 'બીજાં યુગલની લીટી', 'સાથે જ શુભ લગ્ન'],
      ['scratchLabel', 'ઘસવાના ગોળા પરનું લખાણ', 'અહીં ઘસો'],
      ['scratchHint', 'ગોળા નીચેની લીટી', 'આંગળીથી ઘસો અને શુભ તારીખ જુઓ'],
      ['scratchDone', 'તારીખ દેખાયા પછીની લીટી', 'આ શુભ દિવસે આપની રાહ જોઈશું 🙏'],
      ['scrollHint', 'નીચે જવાનું લખાણ', 'આમંત્રણ વાંચો'],
      ['countSmall', 'કાઉન્ટડાઉન: નાનું શીર્ષક', 'શુભ ઘડીની પ્રતીક્ષા'],
      ['countHeading', 'કાઉન્ટડાઉન: શીર્ષક', 'લગ્નને હવે બાકી'],
      ['countDone', 'પ્રસંગ પછીનું લખાણ', 'શુભ લગ્ન સંપન્ન થયાં. આપના આશીર્વાદ બદલ આભાર 🙏'],
      ['calendarButton', 'કેલેન્ડર બટન', 'તારીખ કેલેન્ડરમાં ઉમેરો'],
      ['inviteSmall', 'આમંત્રણ: નાનું શીર્ષક', 'સ્નેહભર્યું'],
      ['inviteHeading', 'આમંત્રણ: શીર્ષક', 'આમંત્રણ'],
      ['couplesSmall', 'યુગલ: નાનું શીર્ષક', 'બે પરિવારનું મિલન'],
      ['couplesHeading', 'યુગલ: શીર્ષક', 'વર અને કન્યા'],
      ['couplesSub', 'યુગલ: લીટી', 'વડીલોના આશીર્વાદ સાથે નવી સફરની શરૂઆત'],
      ['storyQuote', 'યુગલ: સુવિચાર', '“હળદરનો રંગ, મહેંદીની સુગંધ અને સાત ફેરાનું વચન.”'],
      ['storyText', 'યુગલ: લખાણ', 'આ આનંદના અવસરે આપ સૌ સ્નેહીજનોની હાજરી અમારા માટે સૌથી મોટી ભેટ છે.'],
      ['eventsSmall', 'કાર્યક્રમ: નાનું શીર્ષક', 'મંગલ પ્રસંગો'],
      ['eventsHeading', 'કાર્યક્રમ: શીર્ષક', 'શુભ કાર્યક્રમ'],
      ['eventsSub', 'કાર્યક્રમ: લીટી', 'દરેક પ્રસંગે આપની હાજરી અમારો ઉત્સાહ વધારશે.'],
      ['mainTag', 'મુખ્ય પ્રસંગ પરનું લખાણ', '⭐ મુખ્ય પ્રસંગ'],
      ['familySmall', 'પરિવાર: નાનું શીર્ષક', 'સ્નેહીજનો'],
      ['familyHeading', 'પરિવાર: શીર્ષક', 'પરિવાર અને સ્નેહીજનો'],
      ['gallerySmall', 'ગેલેરી: નાનું શીર્ષક', 'યાદગાર પળો'],
      ['galleryHeading', 'ગેલેરી: શીર્ષક', 'ફોટો ગેલેરી'],
      ['rsvpSmall', 'હાજરી: નાનું શીર્ષક', 'અમે આવીશું'],
      ['rsvpHeading', 'હાજરી: શીર્ષક', 'આપ પધારશો ને?'],
      ['rsvpText', 'હાજરી: લખાણ', 'આપ પ્રસંગમાં પધારી શકશો કે નહીં તે અમને જણાવશો.'],
      ['contactHeading', 'સંપર્ક: શીર્ષક', 'સંપર્ક'],
      ['venueSmall', 'સ્થળ: નાનું શીર્ષક', 'શુભ સ્થળ'],
      ['venueHeading', 'સ્થળ: શીર્ષક', 'કેવી રીતે પહોંચશો'],
      ['footerLine', 'છેલ્લી લીટી', 'આપનું શુભ આગમન એ જ અમારા માટે સૌથી મોટા આશીર્વાદ છે']
    ]
  };

  /* Design photos: [key, label]. Empty means the design's own picture. */
  D.PHOTOS = {
    suraj: [['heroImage', 'પહેલા પાનાનું ચિત્ર (ગણેશજી)'], ['introImage', 'વર-કન્યાનું ચિત્ર']],
    haldi: [['storyImage', 'વર-કન્યા વિભાગનો મોટો ફોટો (ઇચ્છા હોય તો)']],
    ivory: [['heroImage', 'પત્રિકા પરનો ફોટો (ઊભો)'], ['storyImage', 'આમંત્રણ વિભાગનો ફોટો (ઇચ્છા હોય તો)']],
    blush: [['heroImage', 'મુખ્ય કાર્ડનો ફોટો (આડો)'], ['storyImage', '“નવી સફર” નો ફોટો (ઊભો)']],
    atelier: [['heroImage', 'મુખ્ય ફોટો (પહેલું પાનું)'], ['portraitImage', 'યુગલનો ફોટો'], ['coverPoster', 'દરવાજાનો ફોટો (વિડીયો પહેલાં દેખાય)']]
  };

  /* Videos a design plays: [key, label, the design's own video ('' = none by default)]. */
  D.VIDEOS = {
    suraj: [['heroVideo', 'પહેલા પાનાની પાછળ ચાલતો વિડીયો', '']],
    atelier: [['coverVideo', 'શરૂઆતમાં દરવાજો ખૂલવાનો વિડીયો', 'assets/video/envelope-open.mp4']]
  };

  /* Atelier event pictures (some have Gujarati words painted in), chosen by keywords in the event name. */
  D.ATELIER_EVENT_PICS = [
    [/સગાઈ|ચાંદલ|ગોળ ધાણા|વેવિશાળ|engag/i, 'assets/images/event-wedding.jpg'],
    [/ગણેશ|મંડપ|ગ્રહ|પૂજા|માણેકસ્તંભ|શાંતિ/, 'assets/images/Vratham.jpg'],
    [/વરઘોડ|પ્રસ્થાન|બારાત|ફુલેકુ|ફૂલેકું/, 'assets/images/event-engagement.jpg'],
    [/આગમન|સામૈય|સ્વાગત|જાન/, 'assets/images/Janavasam.jpg'],
    [/મહેંદી|મહેંદ|હલ્દી|પીઠી|ગરબા|રાસ|સંગીત|ડાંડિયા/, 'assets/images/Oonjal.jpg'],
    [/ભોજન|સત્કાર|રિસેપ્શન|પ્રીતિ|reception/i, 'assets/images/couple-portrait.jpg'],
    [/લગ્ન|હસ્તમેળ|ફેરા|મુહૂર્ત|વિવાહ/, 'assets/images/Muhurtham.jpg']
  ];
  D.ATELIER_PIC_CHOICES = [
    ['', 'આપોઆપ (નામ પ્રમાણે)'],
    ['assets/images/event-wedding.jpg', 'સગાઈ (ચિત્રમાં "સગાઈ" લખેલું)'],
    ['assets/images/Vratham.jpg', 'ગણેશ સ્થાપન / મંડપ'],
    ['assets/images/event-engagement.jpg', 'વરઘોડો'],
    ['assets/images/Janavasam.jpg', 'જાન આગમન'],
    ['assets/images/Oonjal.jpg', 'હીંચકો / મહેંદી / ગરબા'],
    ['assets/images/Muhurtham.jpg', 'હસ્તમેળાપ (લગ્ન મંડપ)'],
    ['assets/images/couple-portrait.jpg', 'વર-કન્યા (સત્કાર)'],
    ['assets/images/hero-couple.jpg', 'યુગલ']
  ];

  /* ---------- helpers ---------- */
  var GU = '૦૧૨૩૪૫૬૭૮૯';
  function toLatin(s) { return String(s || '').replace(/[૦-૯]/g, function (d) { return String(GU.indexOf(d)); }); }
  function toGu(s) { return String(s).replace(/[0-9]/g, function (d) { return GU.charAt(+d); }); }
  function plain(s) { return String(s || '').replace(/\*\*/g, '').trim(); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function stripTitle(n) { return plain(n).replace(/^(ચિ\.|ચિ|ચી\.|કુ\.|કુમારી|શ્રી|સૌ\.|અ\.સૌ\.|चि\.|चिं\.|कु\.|कुमारी|श्री|सौ\.|अ\.सौ\.|শ্রীমান|শ্রীমতী|শ্রী|শ্ৰীমান|শ্ৰীমতী|শ্ৰী|செல்வன்|செல்வி|திரு\.|చి\.|ಚಿ\.|ಶ್ರೀ|ചി\.|ശ്രീ|ਚਿ\.|ਸ੍ਰੀ|ଚି\.|ଶ୍ରୀ|چی\.|چي\.|ᱪᱤ\.|ᱥᱨᱤ|ᱥᱣ\.|عزیز|Chi\.|Kum\.|Mr\.|Ms\.|Miss)\s*/i, '').trim(); }
  D.toGu = toGu;
  D.plain = plain;

  /* time words in Gujarati, Hindi/Marathi and English; afternoon/evening/night ones add 12 hours */
  var AM_WORDS = 'સવારે|કલાકે|વાગ્યે|વાગે|सुबह|प्रातः|सकाळी|बजे|वाजता|সকাল|காலை|ఉదయం|ಬೆಳಿಗ್ಗೆ|രാവിലെ|ਸਵੇਰੇ|ସକାଳ|صبح|बिहान|भोर|वरांचेर|सवेरे|वादने|পুৱা|অয়ুক|फुंनि|বজাত|وڳي|ᱥᱮᱛᱟᱜ|morning|\\ba\\.?m\\b\\.?';
  var PM_WORDS = 'બપોરે|ᱛᱤᱠᱤᱱ|ᱟᱭᱩᱵ|ᱧᱤᱱᱫᱟ|सान गेजेर|बेलासि|हरनि|নুংথিল|নুমিদাং|অহিং|دۄپہر|رٲژ|दिउँसो|दुपहरिया|दनपारां|सांजे|दपैह|संञां|मध्याह्न|দুপৰীয়া|منجهند|সন্ধিয়া|ৰাতি|साँझ|बेलुका|સાંજે|રાત્રે|दोपहर|शाम|सायं|संध्या|रात|दुपारी|संध्याकाळी|रात्री|দুপুর|বিকেল|সন্ধ্যা|রাত|மதியம்|மாலை|இரவு|మధ్యాహ్నం|సాయంత్రం|రాత్రి|ಮಧ್ಯಾಹ್ನ|ಸಂಜೆ|ರಾತ್ರಿ|ഉച്ച|വൈകുന്നേരം|രാത്രി|ਦੁਪਹਿਰ|ਸ਼ਾਮ|ਰਾਤ|ମଧ୍ୟାହ୍ନ|ସନ୍ଧ୍ୟା|ରାତି|دوپہر|شام|رات|afternoon|evening|night|\\bp\\.?m\\b\\.?';
  var WORD_RE = new RegExp('(' + AM_WORDS + '|' + PM_WORDS + ')', 'i'), PM_RE = new RegExp('(' + PM_WORDS + ')', 'i');
  var TIME_RE = new RegExp('(' + AM_WORDS + '|' + PM_WORDS + ')|\\d+\\s*[:.-]\\s*\\d+|[૦-૯]+\\s*[:.-]\\s*[૦-૯]+', 'i');
  var DATE_RE = /([0-9૦-૯]{1,2})\s*[\/.-]\s*([0-9૦-૯]{1,2})\s*[\/.-]\s*([0-9૦-૯]{2,4})/;

  /* "સંવત … • ૧૦/૨/૨૦૨૭ • સવારે ૯-૦૦\nસ્થળ" → parts */
  function parseDetails(details) {
    var lines = String(details || '').split('\n').map(plain).filter(Boolean);
    var first = lines.shift() || '';
    var parts = first.split('•').map(function (x) { return x.trim(); }).filter(Boolean);
    var out = { samvat: '', date: '', time: '', venue: lines.join(', '), iso: '' };
    var rest = [];
    parts.forEach(function (x, i) {
      /* the Hindu calendar part: its word in any language, or a first part with a year that is not a date */
      if (/^(સંવત|संवत|samvat|vikram)/i.test(x) || (i === 0 && /\d{4}/.test(I.latin(x)) && !DATE_RE.test(x))) out.samvat = x;
      else if (!out.date && DATE_RE.test(x)) out.date = x;
      else if (!out.time && WORD_RE.test(x)) out.time = x;
      else rest.push(x);
    });
    if (rest.length) {
      if (!out.time && TIME_RE.test(rest[rest.length - 1])) out.time = rest.pop();
      if (rest.length) out.venue = rest.join(', ') + (out.venue ? ', ' + out.venue : '');
    }
    if (!out.date && out.samvat) { out.date = out.samvat; out.samvat = ''; }
    out.iso = isoOf(out.date, out.time);
    return out;
  }
  function isoOf(date, time) {
    var m = DATE_RE.exec(I.latin(date || ''));
    if (!m) return '';
    var y = +m[3]; if (y < 100) y += 2000;
    var hh = 10, mm = 0, t = I.latin(time || ''), tm = /(\d{1,2})\s*[:.-]\s*(\d{2})/.exec(t) || /(\d{1,2})\s*(કલાકે|વાગ્યે|વાગે|बजे|वाजता|am|pm|a\.m|p\.m|o'clock)/i.exec(t);
    if (tm) { hh = +tm[1]; mm = tm[2] && /^\d+$/.test(tm[2]) ? +tm[2] : 0; }
    if (PM_RE.test(t) && hh < 12) hh += 12;
    if (/બપોરે|दोपहर|दुपारी|afternoon/i.test(t) && hh >= 12 + 6) hh -= 12;
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    return y + '-' + pad(+m[2]) + '-' + pad(+m[1]) + 'T' + pad(hh) + ':' + pad(mm) + ':00+05:30';
  }
  D.parseDetails = parseDetails;

  function guDate(iso, lang) {
    if (lang && lang !== 'gu') return I.date(iso, lang);
    var d = new Date(iso);
    if (isNaN(d)) return '';
    var M = ['જાન્યુઆરી', 'ફેબ્રુઆરી', 'માર્ચ', 'એપ્રિલ', 'મે', 'જૂન', 'જુલાઈ', 'ઑગસ્ટ', 'સપ્ટેમ્બર', 'ઑક્ટોબર', 'નવેમ્બર', 'ડિસેમ્બર'];
    var W = ['રવિવાર', 'સોમવાર', 'મંગળવાર', 'બુધવાર', 'ગુરુવાર', 'શુક્રવાર', 'શનિવાર'];
    return toGu(d.getDate()) + ' ' + M[d.getMonth()] + ' ' + toGu(d.getFullYear()) + ', ' + W[d.getDay()];
  }
  D.guDate = guDate;

  function mapLink(v) {
    v = String(v || '').trim();
    if (!v) return '';
    if (/^https?:\/\//i.test(v)) return v;
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(v);
  }
  function contact(b) {
    var label = plain(b.label).replace(/^[^\wઁ-૿]+/, '').replace(/[:：-]?\s*[0-9૦-૯+ ]{6,}$/, '').replace(/\s*સંપર્ક\s*$/, '').trim();
    return { label: label, phone: digits(b.value), type: b.type };
  }
  function digits(v) { return toLatin(v).replace(/[^0-9+]/g, ''); }

  /* ---------- the shared details, read from the project ---------- */
  D.facts = function (p) {
    var lang = D.lang(p);
    var images = p.images || {};
    var secs = (p.sections || []).filter(function (s) { return s && s.visible !== false; });
    function first(t) { return secs.filter(function (s) { return s.type === t; })[0] || null; }
    function src(ref) { return ref && ref.id && images[ref.id] ? images[ref.id].src : ''; }
    function own(ref) { return ref && ref.id && images[ref.id] && !images[ref.id].sample ? images[ref.id].src : ''; }

    var hero = first('hero'), loc = first('location'), foot = first('footer'), gal = first('gallery');
    var f = {
      lang: lang,
      title: plain((p.gate && p.gate.title) || (hero && hero.title) || I.t('શુભ લગ્ન', lang)),
      family: plain(p.gate && p.gate.subtitle),
      topLine: plain((hero && hero.topLine) || (p.gate && p.gate.topLine) || I.t('॥ શ્રી ગણેશાય નમઃ ॥', lang)),
      dateLine: plain(hero && hero.dateLine),
      countdown: (p.countdown && p.countdown.target) || '',
      heroImage: own(hero && hero.image),
      couples: [], events: [], eventsNote: '', invite: '', host: '', groups: [], elders: [], poem: null,
      firms: [], contacts: [], venue: null, gallery: [], footer1: plain(foot && foot.line1), footer2: plain(foot && foot.line2),
      shareTitle: plain(p.meta && (p.meta.ogTitle || p.meta.title)), description: plain(p.meta && p.meta.description)
    };

    (p.couples || []).forEach(function (c) {
      f.couples.push({ name1: plain(c.name1), name2: plain(c.name2), short1: stripTitle(c.name1), short2: stripTitle(c.name2), joiner: c.joiner || '💍', description: plain(c.description), date: plain(c.date), image: own(c.image), anyImage: src(c.image) });
    });
    f.main = f.couples[0] || { name1: '', name2: '', short1: '', short2: '', description: '', date: '' };
    f.coupleShort = f.couples.length > 1 ? f.couples.map(function (c) { return c.short1 + '–' + c.short2; }).join(' • ') : I.t('{0} અને {1}', lang, f.main.short1, f.main.short2);

    secs.forEach(function (s) {
      if (s.type === 'events') {
        if (s.note && !f.eventsNote) f.eventsNote = plain(s.note);
        (s.items || []).forEach(function (e) {
          var d = parseDetails(e.details);
          f.events.push({ id: e.id, title: plain(e.title), date: d.date, samvat: d.samvat, time: d.time, venue: d.venue || (e.mapUrl && !/^https?:/i.test(e.mapUrl) ? e.mapUrl : ''), iso: d.iso, mapUrl: mapLink(e.mapUrl), chips: (e.chips || []).map(plain).filter(Boolean), details: plain(e.details) });
        });
      }
      if (s.type === 'blocks') {
        (s.blocks || []).forEach(function (b, bi) {
          var items = (b.items || []).map(plain).filter(Boolean);
          var text = plain(b.text);
          if (b.kind === 'poem') { if (!f.poem) f.poem = { heading: plain(b.heading) || 'ટહુકો', text: text }; return; }
          if (items.length) {
            var g = { heading: plain(b.heading) || plain(s.heading) || plain(s.small), small: b.heading ? '' : plain(s.small), items: items, note: text };
            if (/આશીર્વાદ|આશિષ|आशीर्वाद|आशीष|blessing/i.test(plain(s.small) + plain(s.heading)) && !b.heading && !f.elders.length) f.elders = items;
            f.groups.push(g);
          } else if (text) {
            if (/^(નિમંત્રક|निमंत्रक|Invited by|Inviting|Host)\s*:/i.test(text)) f.host = text.replace(/^(નિમંત્રક|निमंत्रक|Invited by|Inviting|Host)\s*:\s*/i, '');
            else if (!f.invite) f.invite = text;
            else f.groups.push({ heading: plain(b.heading) || plain(s.heading), small: '', items: [], note: text });
          }
        });
      }
      if (s.type === 'business') {
        (s.items || []).forEach(function (b) {
          var m = (b.buttons || []).filter(function (x) { return x.type === 'map'; })[0];
          f.firms.push({ name: plain(b.name), address: plain(b.address), logo: src(b.logo), mapUrl: m ? mapLink(m.value) : '' });
        });
        (s.buttons || []).forEach(function (b) { if ((b.type === 'call' || b.type === 'whatsapp') && b.value) f.contacts.push(contact(b)); });
      }
      if (s.type === 'contact') {
        (s.items || []).forEach(function (b) { if ((b.type === 'call' || b.type === 'whatsapp') && b.value) f.contacts.push(contact(b)); });
      }
    });
    if (gal) (gal.items || []).forEach(function (g) { var s = src(g.image); if (s) f.gallery.push({ src: s, caption: plain(g.caption) }); });

    if (loc) f.venue = { name: plain(loc.place), address: plain(loc.address), mapUrl: mapLink(loc.mapUrl || [loc.place, loc.address].join(', ')) };
    else {
      var withPlace = f.events.filter(function (e) { return e.venue; });
      var main = withPlace.filter(function (e) { return /લગ્ન|હસ્તમેળ|ભોજન|विवाह|शादी|लग्न|फेरे|wedding|marriage|reception/i.test(e.title); })[0] || withPlace[withPlace.length - 1];
      if (main) f.venue = { name: main.venue.split(',')[0], address: main.venue, mapUrl: main.mapUrl || mapLink(main.venue) };
    }
    if (!f.countdown) { var ev = f.events.filter(function (e) { return e.iso; })[0]; if (ev) f.countdown = ev.iso.slice(0, 16); }
    f.countdownISO = f.countdown ? (f.countdown.length <= 16 ? f.countdown + ':00+05:30' : f.countdown) : '';
    f.weddingDate = f.dateLine || (f.countdownISO ? guDate(f.countdownISO, lang) : f.main.date);
    f.city = f.venue ? (f.venue.address.split(',').map(function (x) { return x.trim(); }).filter(Boolean).pop() || '') : '';
    f.phone = (f.contacts[0] && f.contacts[0].phone) || '';
    return f;
  };

  /* ---------- per-design options kept in the project ---------- */
  D.opts = function (p, id) {
    p.designOpts = p.designOpts || {};
    var o = p.designOpts[id] = p.designOpts[id] || {};
    o.text = o.text || {};
    o.photos = o.photos || {};
    o.extras = o.extras || [];
    var parts = D.PARTS[id] || [];
    var cur = o.parts || [];
    var known = {};
    cur.forEach(function (x) { known[x.id] = 1; });
    parts.forEach(function (pt, i) {
      if (!known[pt[0]]) {
        /* new built-in parts go to their natural place */
        var after = i ? parts[i - 1][0] : null, at = 0;
        cur.forEach(function (x, j) { if (x.id === after) at = j + 1; });
        cur.splice(after ? at : 0, 0, { id: pt[0], on: true });
      }
    });
    var extraIds = {};
    o.extras.forEach(function (x) { extraIds[x.id] = 1; if (!known[x.id] && cur.filter(function (c) { return c.id === x.id; }).length === 0) cur.splice(Math.max(0, cur.length - 1), 0, { id: x.id, on: true }); });
    o.parts = cur.filter(function (x) { return x.id.indexOf('x_') !== 0 || extraIds[x.id]; });
    if (id === 'atelier') {
      o.eventPics = o.eventPics || {};
      if (!o.wishes) o.wishes = [
        { name: 'કાર્તિક', message: 'સુંદર જોડીને પ્રેમ, હાસ્ય અને સાથથી ભરેલા જીવનની શુભેચ્છા! 💛🌸' },
        { name: 'પ્રિયા', message: 'તમારી સફર સુખ, સમૃદ્ધિ અને મીઠી યાદોથી ભરેલી રહે. 💐❤️' },
        { name: 'રોહન અને સ્નેહા', message: 'બંનેને ખૂબ ખૂબ અભિનંદન! તમારું લગ્નજીવન સદા આનંદમય રહે. 💍✨' }
      ];
    }
    return o;
  };
  D.newExtra = function (kind) {
    return { id: 'x_' + Math.random().toString(36).slice(2, 8), kind: kind || 'text', small: '', heading: kind === 'list' ? 'નામાવલિ' : 'ખાસ નોંધ', text: kind === 'list' ? '' : 'અહીં લખાણ લખો', items: kind === 'list' ? ['નામ ૧', 'નામ ૨'] : [] };
  };
  function textOf(o, id) {
    var t = {};
    (D.TEXTS[id] || []).forEach(function (x) { t[x[0]] = o.text[x[0]] != null && String(o.text[x[0]]).trim() !== '' ? o.text[x[0]] : x[2]; });
    return t;
  }
  function partsOf(o) {
    var map = {};
    o.extras.forEach(function (x) { map[x.id] = x; });
    return o.parts.map(function (x) { return { id: x.id, on: x.on !== false, extra: map[x.id] || null }; });
  }
  function video(p, o, id, key) {
    var def = ((D.VIDEOS[id] || []).filter(function (x) { return x[0] === key; })[0] || [])[2] || '';
    var v = o.videos && o.videos[key];
    if (v === 'none') return '';
    if (v && v.id && p.videos && p.videos[v.id] && p.videos[v.id].src) return p.videos[v.id].src;
    return def;
  }
  D.videoOf = video;
  function photo(p, o, key) { var r = o.photos[key]; return r && r.id && p.images && p.images[r.id] ? p.images[r.id].src : ''; }

  /* ---------- design configs ---------- */
  D.config = {};

  D.config.suraj = function (p, ctx) {
    ctx = ctx || {};
    var f = D.facts(p), oo = D.opts(p, 'suraj'), m = f.main;
    var t = textOf(oo, 'suraj');
    var title = f.title || 'શુભ વિવાહ';
    return {
      couple: { brideName: m.short2 || m.name2, groomName: m.short1 || m.name1, coupleShort: f.coupleShort },
      hosts: { blessingsLine: t.blessingsLine, inviteLine: t.inviteLine, invitationNote: t.invitationNote },
      event: { title: title, dateDisplay: f.weddingDate, cityLine: f.city },
      venue: f.venue ? { name: f.venue.name, city: f.venue.address, mapQuery: f.venue.address || f.venue.name, mapLink: f.venue.mapUrl, parkingNote: '' } : { name: '', city: '', mapQuery: '' },
      schedule: { events: f.events.map(function (e) { return { title: e.title, subtitle: e.chips.join(', ') || e.samvat, dateDisplay: e.date, dateISO: e.iso, timeDisplay: e.time, venueLine: e.venue }; }) },
      media: {
        heroVideoDesktop: video(p, oo, 'suraj', 'heroVideo'), heroVideoMobile: '', bgMusicPrimary: 'music/hero.mp3', bgMusicSecondary: 'music/invitation.mp3',
        heroImage: photo(p, oo, 'heroImage') || 'images/ganesh.webp',
        introImage: photo(p, oo, 'introImage') || m.image || 'images/couple.webp'
      },
      footer: { line: f.footer1 || 'આપનું શુભ આગમન એ જ અમારા માટે સૌથી મોટા આશીર્વાદ છે' },
      kk: {
        parts: partsOf(oo), text: t, facts: f, preview: !!ctx.preview, rsvpUrl: ctx.rsvpUrl || '', builderUrl: ctx.builderUrl || '',
        brand: ctx.brand !== false, guest: ctx.guest || ''
      }
    };
  };

  D.config.atelier = function (p, ctx) {
    ctx = ctx || {};
    var f = D.facts(p), oo = D.opts(p, 'atelier'), m = f.main, t = textOf(oo, 'atelier');
    var A = 'assets/images/';
    function pic(e, i) {
      var chosen = oo.eventPics[e.id];
      if (chosen && chosen.id && p.images && p.images[chosen.id]) return p.images[chosen.id].src;
      if (typeof chosen === 'string' && chosen) return chosen;
      for (var k = 0; k < D.ATELIER_EVENT_PICS.length; k++) if (D.ATELIER_EVENT_PICS[k][0].test(e.title)) return D.ATELIER_EVENT_PICS[k][1];
      return [A + 'Muhurtham.jpg', A + 'hero-couple.jpg', A + 'couple-portrait.jpg'][i % 3];
    }
    var venues = [];
    if (f.venue) venues.push({ id: 'v0', type: t.venueHeading, name: f.venue.name, address: f.venue.address, mapsUrl: f.venue.mapUrl });
    f.events.forEach(function (e) {
      if (!e.venue) return;
      if (venues.some(function (v) { return v.address === e.venue || v.name === e.venue; })) return;
      if (venues.length >= 3) return;
      venues.push({ id: 'v' + venues.length, type: I.t('{0}નું સ્થળ', D.lang(p), e.title), name: e.venue.split(',')[0], address: e.venue, mapsUrl: e.mapUrl || mapLink(e.venue) });
    });
    var start = f.countdownISO ? new Date(f.countdownISO) : null;
    function cal(d) { return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'; }
    var calStart = start && !isNaN(start) ? cal(start) : '';
    var calEnd = start && !isNaN(start) ? cal(new Date(start.getTime() + 3 * 3600e3)) : '';
    var initials = [(m.short1 || '').charAt(0), (m.short2 || '').charAt(0)];
    var gallery = (f.gallery.length ? f.gallery : [
      { src: A + 'couple-portrait.jpg', caption: 'બે હૈયાં, એક સફર' }, { src: A + 'hero-couple.jpg', caption: 'શણગાર અને સ્મિત' },
      { src: A + 'Oonjal.jpg', caption: 'હીંચકે ઝૂલતો પ્રેમ' }, { src: A + 'Muhurtham.jpg', caption: 'મંડપની મંગલ ઘડી' }, { src: A + 'Janavasam.jpg', caption: 'વાજતે ગાજતે આવી જાન' }
    ]);
    return {
      meta: { title: plain(p.meta && p.meta.title) || f.title, description: f.description, siteUrl: '', ogImage: '' },
      openingCover: { video: video(p, oo, 'atelier', 'coverVideo'), poster: photo(p, oo, 'coverPoster') || 'assets/images/envelope-poster.jpg', tapHint: t.tapHint },
      audio: { src: 'assets/audio/mangal-dhun.mp3', title: 'મંગલ ધૂન', loop: true },
      couple: {
        title: I.t('{0} સંગ {1}', D.lang(p), m.short1 || m.name1, m.short2 || m.name2), subtitle: f.family || 'એક સુંદર શરૂઆત',
        heroImage: photo(p, oo, 'heroImage') || f.heroImage || A + 'hero-couple.jpg',
        portraitImage: photo(p, oo, 'portraitImage') || m.image || A + 'couple-portrait.jpg',
        groom: { title: 'ચિ.', name: m.short1 || m.name1, fullName: m.name1, role: 'Groom', parents: { father: '', mother: '' } },
        bride: { title: 'ચિ.', name: m.short2 || m.name2, fullName: m.name2, role: 'Bride', parents: { father: '', mother: '' } }
      },
      dates: { wedding: f.countdownISO, timezone: 'Asia/Kolkata', displayWeddingDate: f.weddingDate, displayShortDate: f.main.date || f.weddingDate },
      invocation: {
        ganeshaMantra: { sanskrit: t.ganesh, englishTransliteration: t.shloka, meaning: '' },
        blessings: { intro: t.blessIntro, elders: f.elders.slice(0, 6), invitationNote: f.invite || 'અમારાં સંતાનોના શુભ લગ્ન પ્રસંગે નવદંપતીને આશીર્વાદ આપવા આપને સપરિવાર પધારવા ભાવભર્યું આમંત્રણ છે.' }
      },
      events: f.events.map(function (e, i) {
        return { id: e.id || ('e' + i), title: e.title, subtitle: e.chips.join(', ') || e.samvat || '', date: e.date, time: e.time, description: e.chips.length && e.samvat ? e.samvat : '', venueName: e.venue ? e.venue.split(',')[0] : '', address: e.venue, mapsUrl: e.mapUrl || (e.venue ? mapLink(e.venue) : ''), image: pic(e, i) };
      }),
      venues: venues,
      wishes: (oo.wishes || []).map(function (w, i) { return { id: 'w' + i, name: plain(w.name), message: plain(w.message) }; }).filter(function (w) { return w.message; }),
      family: { withRegards: [], withBestCompliments: [], littleFlowers: [], ourConcerns: [] },
      rsvp: { enabled: true, coordinators: f.contacts.map(function (c) { var ph = c.phone.replace(/^\+?91/, ''); return { name: c.label, phone: '+91' + ph, displayPhone: toGu(ph), whatsappUrl: 'https://wa.me/91' + ph, callUrl: 'tel:+91' + ph }; }) },
      reminder: {
        title: t.reminderTitle, subtitle: 'આપની હાજરી અને આશીર્વાદ અમારા પ્રસંગને વિશેષ બનાવશે.',
        instruction: 'ઉપરનું બટન દબાવીને લગ્નની તારીખ આપના કેલેન્ડરમાં સેવ કરો, જેથી સમયસર યાદ આવે.',
        calendarEvent: { title: f.title + ' — ' + f.coupleShort, description: f.weddingDate, location: f.venue ? f.venue.address : '', startDate: calStart, endDate: calEnd }
      },
      footer: { title: f.footer2 || f.coupleShort, date: f.main.date || f.weddingDate },
      kk: {
        parts: partsOf(oo), text: t, facts: f, groups: f.groups, poem: f.poem, firms: f.firms, couples: f.couples, gallery: gallery,
        initials: initials, preview: !!ctx.preview, rsvpUrl: ctx.rsvpUrl || '', builderUrl: ctx.builderUrl || '', brand: ctx.brand !== false, guest: ctx.guest || '',
        eventsNote: f.eventsNote, host: f.host
      }
    };
  };

  D.config.blush = function (p, ctx) {
    ctx = ctx || {};
    var f = D.facts(p), oo = D.opts(p, 'blush'), m = f.main, t = textOf(oo, 'blush');
    var anyCouple = f.couples.filter(function (c) { return c.image; })[0];
    return {
      meta: { title: plain(p.meta && p.meta.title) || f.title },
      photos: {
        hero: photo(p, oo, 'heroImage') || f.heroImage || (anyCouple && anyCouple.image) || 'images/couple.webp',
        story: photo(p, oo, 'storyImage') || (f.couples[1] && f.couples[1].image) || m.image || 'images/couple.webp'
      },
      kk: {
        parts: partsOf(oo), text: t, facts: f, gallery: f.gallery, preview: !!ctx.preview, rsvpUrl: ctx.rsvpUrl || '', builderUrl: ctx.builderUrl || '',
        brand: ctx.brand !== false, guest: ctx.guest || ''
      }
    };
  };

  D.config.haldi = function (p, ctx) {
    ctx = ctx || {};
    var f = D.facts(p), oo = D.opts(p, 'haldi'), t = textOf(oo, 'haldi');
    return {
      meta: { title: plain(p.meta && p.meta.title) || f.title },
      photos: { story: photo(p, oo, 'storyImage') || f.heroImage || '' },
      kk: {
        parts: partsOf(oo), text: t, facts: f, gallery: f.gallery, preview: !!ctx.preview, rsvpUrl: ctx.rsvpUrl || '', builderUrl: ctx.builderUrl || '',
        brand: ctx.brand !== false, guest: ctx.guest || ''
      }
    };
  };

  D.config.ivory = function (p, ctx) {
    ctx = ctx || {};
    var f = D.facts(p), oo = D.opts(p, 'ivory'), m = f.main, t = textOf(oo, 'ivory');
    var anyCouple = f.couples.filter(function (c) { return c.image || c.anyImage; })[0];
    return {
      meta: { title: plain(p.meta && p.meta.title) || f.title },
      photos: {
        hero: photo(p, oo, 'heroImage') || f.heroImage || (anyCouple && (anyCouple.image || anyCouple.anyImage)) || '',
        story: photo(p, oo, 'storyImage') || ''
      },
      kk: {
        parts: partsOf(oo), text: t, facts: f, gallery: f.gallery, preview: !!ctx.preview, rsvpUrl: ctx.rsvpUrl || '', builderUrl: ctx.builderUrl || '',
        brand: ctx.brand !== false, guest: ctx.guest || ''
      }
    };
  };

  /* Every design: texts in the invitation's language, and the words the design shows by itself. */
  D.words = function (id, lang) {
    var out = {};
    if (!lang || lang === 'gu') return out;
    (WORDS[id] || []).forEach(function (h) { var v = I.byHash(h, lang); if (v != null) out[h] = v; });
    return out;
  };
  Object.keys(D.config).forEach(function (id) {
    var make = D.config[id];
    D.config[id] = function (p, ctx) {
      var cfg = make(p, ctx), lang = D.lang(p);
      if (lang !== 'gu') I.deep(cfg, lang);
      cfg.kk = cfg.kk || {};
      cfg.kk.lang = lang;
      cfg.kk.tr = D.words(id, lang);
      if (I.rtl(lang)) cfg.kk.rtl = true;
      return cfg;
    };
  });

  /* Put the config, a <base> and extra head tags into a design's index.html. */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  D.esc = esc;
  D.inject = function (html, cfg, base, headExtra) {
    var json = JSON.stringify(cfg).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    var tag = (base ? '<base href="' + esc(base) + '">' : '') + (headExtra || '') + '<script>window.KK_CFG=' + json + ';<\/script>';
    var title = cfg.meta && cfg.meta.title ? cfg.meta.title : (cfg.event ? cfg.event.title : '');
    if (title) html = html.replace(/<title>[\s\S]*?<\/title>/, '<title>' + esc(title) + '</title>');
    var lang = cfg.kk && cfg.kk.lang;
    if (lang) html = html.replace(/<html\b[^>]*>/i, '<html lang="' + esc(lang) + '"' + (cfg.kk.rtl ? ' dir="rtl"' : '') + ' class="lang-' + esc(lang) + '">');
    return html.replace(/<head>/i, '<head>' + tag);
  };

  if (typeof module === 'object' && module && module.exports) module.exports = D;
  else { root.KK = root.KK || {}; root.KK.designs = D; }
})(typeof window !== 'undefined' ? window : this);
