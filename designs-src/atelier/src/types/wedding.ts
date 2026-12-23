export interface CouplePerson {
  title?: string;
  name: string;
  fullName: string;
  role: 'Groom' | 'Bride';
  parents: {
    father: string;
    mother: string;
  };
  photo?: string;
}

export interface WeddingDates {
  wedding: string; // ISO 8601 string, e.g. "2026-06-29T19:00:00+05:30"
  engagement?: string;
  timezone?: string;
  displayWeddingDate: string; // "June 29, 2026"
  displayShortDate: string; // "29-06-2026"
}

export interface InvocationConfig {
  ganeshaMantra: {
    sanskrit: string;
    englishTransliteration?: string;
    meaning?: string;
  };
  blessings: {
    intro: string; // "With the heavenly Blessings of"
    elders: string[]; // ["Late Smt. Shanti Devi & Late Shri Murari Lal", "Late Smt. Dayavati & Late Shri Kanti Chand"]
    invitationNote: string; // "we cordially invite you to attend the Wedding Ceremony of"
  };
}

export interface WeddingEvent {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  time: string;
  secondaryTime?: string;
  description?: string;
  venueName: string;
  address: string;
  mapsUrl: string;
  image: string;
  icon?: string;
}

export interface VenueDetail {
  id: string;
  type: string; // "Engagement Venue" | "Wedding Venue"
  name: string;
  address: string;
  mapsUrl: string;
}

export interface GuestWish {
  id: string;
  name: string;
  message: string;
  date?: string;
}

export interface FamilyMemberGroup {
  title: string; // "With Regards" | "With Best Compliments" | "Little Flowers" | "Our Concerns"
  items: string[];
}

export interface RSVPCoordinator {
  name: string;
  phone: string;
  displayPhone: string;
  whatsappUrl: string;
  callUrl: string;
}

export interface WeddingConfig {
  meta: {
    title: string;
    description: string;
    siteUrl: string;
    ogImage: string;
  };
  openingCover: {
    video: string;
    poster: string;
    tapHint: string;
  };
  audio: {
    src: string;
    title: string;
    loop: boolean;
  };
  couple: {
    groom: CouplePerson;
    bride: CouplePerson;
    title: string; // "Shresth Weds Manya"
    subtitle: string; // "The Celebration"
    heroImage: string;
    portraitImage: string;
  };
  dates: WeddingDates;
  invocation: InvocationConfig;
  events: WeddingEvent[];
  venues: VenueDetail[];
  wishes: GuestWish[];
  family: {
    withRegards: string[];
    withBestCompliments: string[];
    littleFlowers: string[];
    ourConcerns: string[];
  };
  rsvp: {
    enabled: boolean;
    coordinators: RSVPCoordinator[];
  };
  reminder: {
    title: string;
    subtitle: string;
    instruction: string;
    calendarEvent: {
      title: string;
      description: string;
      location: string;
      startDate: string; // "20260629T190000"
      endDate: string; // "20260630T020000"
    };
  };
  footer: {
    title: string;
    date: string;
  };
  kk?: KKExtra;
}

/* Extra data from the Kisan Sarthi kankotri builder. */
export interface KKCustomPart {
  id: string;
  kind: string;
  small: string;
  heading: string;
  text: string;
  items: string[];
}

export interface KKPart {
  id: string;
  on: boolean;
  extra?: KKCustomPart | null;
}

export interface KKExtra {
  parts?: KKPart[];
  text?: Record<string, string>;
  groups?: { heading: string; small: string; items: string[]; note: string }[];
  poem?: { heading: string; text: string } | null;
  firms?: { name: string; address: string; logo: string; mapUrl: string }[];
  couples?: { name1: string; name2: string; joiner: string; description: string; date: string; image: string; anyImage: string }[];
  gallery?: { src: string; caption: string }[];
  initials?: string[];
  preview?: boolean;
  focus?: string;
  rsvpUrl?: string;
  builderUrl?: string;
  brand?: boolean;
  guest?: string;
  eventsNote?: string;
  host?: string;
}
