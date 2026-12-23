import type { WeddingConfig, KKExtra } from '../types/wedding';

const sampleConfig: WeddingConfig = {
  "meta": {
    "title": "અર્જુન અને મીનાક્ષી - લગ્ન કંકોત્રી",
    "description": "વડીલોના આશીર્વાદ સાથે અર્જુન અને મીનાક્ષીના શુભ લગ્ન પ્રસંગે આપને સપરિવાર ભાવભર્યું આમંત્રણ.",
    "siteUrl": "",
    "ogImage": "assets/images/couple-portrait.jpg"
  },
  "openingCover": {
    "video": "assets/video/envelope-open.mp4",
    "poster": "assets/images/envelope-poster.jpg",
    "tapHint": "કંકોત્રી ખોલો"
  },
  "audio": {
    "src": "assets/audio/mangal-dhun.mp3",
    "title": "મંગલ ધૂન",
    "loop": true
  },
  "couple": {
    "title": "અર્જુન સંગ મીનાક્ષી",
    "subtitle": "એક સુંદર શરૂઆત",
    "heroImage": "assets/images/hero-couple.jpg",
    "portraitImage": "assets/images/couple-portrait.jpg",
    "groom": {
      "title": "ચિ.",
      "name": "અર્જુન",
      "fullName": "ચિ. અર્જુન",
      "role": "Groom",
      "parents": {
        "father": "શ્રી રાજેશભાઈ પટેલ",
        "mother": "શ્રીમતી લક્ષ્મીબેન"
      }
    },
    "bride": {
      "title": "ચિ.",
      "name": "મીનાક્ષી",
      "fullName": "ચિ. મીનાક્ષી",
      "role": "Bride",
      "parents": {
        "father": "શ્રી રમેશભાઈ પટેલ",
        "mother": "શ્રીમતી મીનાબેન"
      }
    }
  },
  "dates": {
    "wedding": "2027-02-14T11:15:00+05:30",
    "engagement": "2027-02-07T18:00:00+05:30",
    "timezone": "Asia/Kolkata",
    "displayWeddingDate": "૧૪ ફેબ્રુઆરી ૨૦૨૭, રવિવાર",
    "displayShortDate": "૧૪-૦૨-૨૦૨૭"
  },
  "invocation": {
    "ganeshaMantra": {
      "sanskrit": "॥ શ્રી ગણેશાય નમઃ ॥",
      "englishTransliteration": "વક્રતુંડ મહાકાય સૂર્યકોટિ સમપ્રભ । નિર્વિઘ્નં કુરુ મે દેવ સર્વકાર્યેષુ સર્વદા ॥",
      "meaning": "શ્રી ગણેશજીના આશીર્વાદથી અમે આ શુભ કાર્યનો આરંભ કરીએ છીએ."
    },
    "blessings": {
      "intro": "દિવ્ય આશીર્વાદ",
      "elders": [
        "સ્વ. શ્રી રામજીભાઈ પટેલ અને સ્વ. શ્રીમતી સરસ્વતીબેન",
        "સ્વ. શ્રી કૃષ્ણકાંતભાઈ પટેલ અને સ્વ. શ્રીમતી જાનકીબેન"
      ],
      "invitationNote": "અમારાં સંતાનોના શુભ લગ્ન પ્રસંગે નવદંપતીને આશીર્વાદ આપવા આપને સપરિવાર પધારવા ભાવભર્યું આમંત્રણ છે."
    }
  },
  "events": [
    {
      "id": "sagai",
      "title": "સગાઈ",
      "subtitle": "શુભ શરૂઆત",
      "date": "૭ ફેબ્રુઆરી ૨૦૨૭",
      "time": "સાંજે ૬:૦૦ કલાકે",
      "description": "વીંટીની આપ-લે અને વડીલોના આશીર્વાદ સાથે બે પરિવારોનું મિલન.",
      "venueName": "શ્રી લક્ષ્મી પાર્ટી પ્લોટ",
      "address": "કાલાવડ રોડ, રાજકોટ, ગુજરાત",
      "mapsUrl": "https://maps.google.com",
      "image": "assets/images/event-wedding.jpg"
    },
    {
      "id": "ganesh-sthapan",
      "title": "ગણેશ સ્થાપન",
      "subtitle": "મંગલ આરંભ",
      "date": "૧૩ ફેબ્રુઆરી ૨૦૨૭",
      "time": "સવારે ૮:૦૦ કલાકે",
      "description": "વિઘ્નહર્તા શ્રી ગણેશજીના પૂજન સાથે લગ્ન પ્રસંગનો મંગલ આરંભ.",
      "venueName": "અમારું નિવાસસ્થાન",
      "address": "કાલાવડ રોડ, રાજકોટ, ગુજરાત",
      "mapsUrl": "https://maps.google.com",
      "image": "assets/images/Vratham.jpg"
    },
    {
      "id": "varghodo",
      "title": "વરઘોડો",
      "subtitle": "ઢોલ અને શરણાઈ સાથે",
      "date": "૧૩ ફેબ્રુઆરી ૨૦૨૭",
      "time": "સાંજે ૬:૦૦ કલાકે",
      "description": "ઘોડે ચડ્યા વરરાજા! ઢોલના તાલે નાચવા અને ગાવા સૌ જોડાજો.",
      "venueName": "અમારા નિવાસસ્થાનેથી પ્રસ્થાન",
      "address": "કાલાવડ રોડ, રાજકોટ, ગુજરાત",
      "mapsUrl": "https://maps.google.com",
      "image": "assets/images/event-engagement.jpg"
    },
    {
      "id": "jaan-aagman",
      "title": "જાન આગમન",
      "subtitle": "સામૈયું અને સ્વાગત",
      "date": "૧૪ ફેબ્રુઆરી ૨૦૨૭",
      "time": "સવારે ૯:૩૦ કલાકે",
      "description": "વાજતે ગાજતે આવતી જાનનું ફૂલડે સ્વાગત અને સામૈયું.",
      "venueName": "શ્રી લક્ષ્મી પાર્ટી પ્લોટ",
      "address": "કાલાવડ રોડ, રાજકોટ, ગુજરાત",
      "mapsUrl": "https://maps.google.com",
      "image": "assets/images/Janavasam.jpg"
    },
    {
      "id": "muhurtham",
      "title": "હસ્તમેળાપ",
      "subtitle": "શુભ લગ્ન વિધિ",
      "date": "૧૪ ફેબ્રુઆરી ૨૦૨૭",
      "time": "સવારે ૧૧:૧૫ કલાકે",
      "description": "અગ્નિની સાક્ષીએ હસ્તમેળાપ, મંગળફેરા અને સપ્તપદીની પવિત્ર વિધિ.",
      "venueName": "શ્રી લક્ષ્મી પાર્ટી પ્લોટ",
      "address": "કાલાવડ રોડ, રાજકોટ, ગુજરાત",
      "mapsUrl": "https://maps.google.com",
      "image": "assets/images/Muhurtham.jpg"
    },
    {
      "id": "reception",
      "title": "સત્કાર સમારંભ",
      "subtitle": "ભોજન અને આનંદ",
      "date": "૧૪ ફેબ્રુઆરી ૨૦૨૭",
      "time": "સાંજે ૬:૩૦ કલાકે",
      "description": "નવદંપતીને આશીર્વાદ આપવા અને સાથે ભોજન લેવા અવશ્ય પધારશો.",
      "venueName": "શ્રી લક્ષ્મી પાર્ટી પ્લોટ",
      "address": "કાલાવડ રોડ, રાજકોટ, ગુજરાત",
      "mapsUrl": "https://maps.google.com",
      "image": "assets/images/couple-portrait.jpg"
    }
  ],
  "venues": [
    {
      "id": "venue-engagement",
      "type": "સગાઈનું સ્થળ",
      "name": "શ્રી લક્ષ્મી પાર્ટી પ્લોટ",
      "address": "કાલાવડ રોડ, રાજકોટ, ગુજરાત",
      "mapsUrl": "https://maps.google.com"
    },
    {
      "id": "venue-wedding",
      "type": "લગ્નનું સ્થળ",
      "name": "શ્રી લક્ષ્મી પાર્ટી પ્લોટ",
      "address": "કાલાવડ રોડ, રાજકોટ, ગુજરાત",
      "mapsUrl": "https://maps.google.com"
    }
  ],
  "wishes": [
    {
      "id": "w1",
      "name": "કાર્તિક",
      "message": "સુંદર જોડીને પ્રેમ, હાસ્ય અને સાથથી ભરેલા જીવનની શુભેચ્છા! 💛🌸"
    },
    {
      "id": "w2",
      "name": "પ્રિયા",
      "message": "તમારી સફર સુખ, સમૃદ્ધિ અને મીઠી યાદોથી ભરેલી રહે. 💐❤️"
    },
    {
      "id": "w3",
      "name": "રોહન અને સ્નેહા",
      "message": "બંનેને ખૂબ ખૂબ અભિનંદન! તમારું લગ્નજીવન સદા આનંદમય રહે. 💍✨"
    },
    {
      "id": "w4",
      "name": "વિવેક",
      "message": "નવા જીવનની સુંદર શરૂઆત માટે હાર્દિક શુભકામનાઓ! ❤️"
    },
    {
      "id": "w5",
      "name": "દિવ્યા",
      "message": "શ્રી ગણેશજી તમારા નવા જીવનમાં સુખ, શાંતિ અને સમૃદ્ધિ આપે. 🌸"
    },
    {
      "id": "w6",
      "name": "સુરેશભાઈ અને પરિવાર",
      "message": "હાર્દિક અભિનંદન! તમારું ઘર સદા પ્રેમ અને હાસ્યથી ગુંજતું રહે. 🙏❤️"
    }
  ],
  "family": {
    "withRegards": [
      "રાજેશભાઈ - લક્ષ્મીબેન",
      "રમેશભાઈ - મીનાબેન",
      "મહેશભાઈ - રેવતીબેન",
      "સુરેશભાઈ - કવિતાબેન"
    ],
    "withBestCompliments": [
      "કાર્તિક - પ્રિયા",
      "વિવેક - દિવ્યા",
      "અરુણ - શ્વેતા",
      "સતીશ - નંદિની",
      "પ્રકાશ - અનિતા",
      "રવિ - દીપા",
      "ગોકુલ - હરિણી",
      "મોહન - શાલિની"
    ],
    "littleFlowers": [
      "આધ્યા",
      "આરવ",
      "ધ્રુવ",
      "નીલા",
      "ઋત્વિક",
      "ઈશાન",
      "અનન્યા",
      "કવન",
      "દિયા",
      "યુવાન",
      "માધવ",
      "વર્ષા",
      "સંજય",
      "હેત્વી"
    ],
    "ourConcerns": [
      "શ્રી લક્ષ્મી ટેક્સટાઇલ્સ, રાજકોટ",
      "શ્રીનિવાસ ટ્રેડર્સ, રાજકોટ",
      "રમેશ એન્ડ સન્સ, મોરબી",
      "મીના સિલ્ક્સ, રાજકોટ"
    ]
  },
  "rsvp": {
    "enabled": false,
    "coordinators": [
      {
        "name": "શ્રી રાજેશભાઈ પટેલ",
        "phone": "+919876543210",
        "displayPhone": "૯૮૭૬૫ ૪૩૨૧૦",
        "whatsappUrl": "https://wa.me/919876543210",
        "callUrl": "tel:+919876543210"
      },
      {
        "name": "શ્રી કાર્તિકભાઈ પટેલ",
        "phone": "+919876543211",
        "displayPhone": "૯૮૭૬૫ ૪૩૨૧૧",
        "whatsappUrl": "https://wa.me/919876543211",
        "callUrl": "tel:+919876543211"
      }
    ]
  },
  "reminder": {
    "title": "શુભ દિવસની પ્રતીક્ષા",
    "subtitle": "આપની હાજરી અને આશીર્વાદ અમારા પ્રસંગને વિશેષ બનાવશે.",
    "instruction": "ઉપરનું બટન દબાવીને લગ્નની તારીખ આપના કેલેન્ડરમાં સેવ કરો, જેથી સમયસર યાદ આવે.",
    "calendarEvent": {
      "title": "અર્જુન અને મીનાક્ષીના શુભ લગ્ન",
      "description": "હસ્તમેળાપ સવારે ૧૧:૧૫ કલાકે. આપ સપરિવાર અવશ્ય પધારશો.",
      "location": "શ્રી લક્ષ્મી પાર્ટી પ્લોટ, કાલાવડ રોડ, રાજકોટ, ગુજરાત",
      "startDate": "20270214T111500",
      "endDate": "20270214T140000"
    }
  },
  "footer": {
    "title": "અર્જુન સંગ મીનાક્ષી",
    "date": "૧૪-૦૨-૨૦૨૭",
  }
};

declare global {
  interface Window { KK_CFG?: WeddingConfig }
}

/* The builder puts the customer's details in window.KK_CFG; the sample above is only used when the page is opened on its own. */
export const weddingConfig: WeddingConfig = window.KK_CFG || sampleConfig;
export const kk: KKExtra = weddingConfig.kk || {};
export const tx = (key: string, fallback: string): string => {
  const v = kk.text && kk.text[key];
  return v !== undefined && v !== null && String(v).trim() !== '' ? String(v) : fallback;
};
