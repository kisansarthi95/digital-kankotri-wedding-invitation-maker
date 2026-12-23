# Royal Indian Wedding Invitation Web Application & Reusable Template

A digital wedding invitation template built with **React 18**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Framer Motion** .

---

## ✨ Features

- **Royal Envelope Opening Experience**: Tap to open the invitation with smooth wax-seal unsealing animation, audio trigger, and seamless page reveal.
- **Floating Audio Controller**: Background Mangalam Shlok playback with soundwave indicator, mute toggle, and browser autoplay compliance.
- **Ganesha & Sanskrit Invocation**: Lord Ganesha golden emblem, Devanagari Sanskrit shloka (*वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ*), and ancestral blessings.
- **Editorial Typography**: Regal typography hierarchy pairing *Cinzel Decorative*, *Cormorant Garamond*, *Arizonia*, and *EB Garamond*.
- **Real-Time Live Countdown**: Days, hours, minutes, and seconds live timer synced to the wedding date.
- **Auspicious Ceremony Timeline**: Configurable itinerary cards for Engagement, Baan-Chaak, Ghurchadi, Baarat, and Wedding with direct Google Maps directions.
- **Sweet Notes (Guest Wishes Carousel)**: Interactive carousel with auto-advance and pause-on-hover.
- **Interactive RSVP Section**: Responsive form with guest name, WhatsApp number, attendance choice ("Joyfully Attending" / "Regretfully Declining"), validation, and celebration confetti.
- **Family & Compliments**: With Regards, With Best Compliments, Little Flowers (kids), Our Concerns, and direct call/WhatsApp coordinator contacts.
- **Venue & Calendar Integration**: Venue locations with Google Maps navigation and dynamic "Send Me a Reminder" Google Calendar sync.
- **100% Config-Driven Template**: Reusable for any wedding by simply updating `src/config/wedding.ts`.
- **Zero Hotlinks**: All media assets, audio, video, and imagery are organized locally in `public/assets/`.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
Visit `http://localhost:5173/` in your browser.

### 3. Build for Production
```bash
npm run build
```
Production assets are generated in `dist/`.

---

## 🎨 How to Customize for a New Wedding

To create a new wedding invitation, you **only** need to edit `src/config/wedding.ts`:

```typescript
export const weddingConfig: WeddingConfig = {
  meta: {
    title: "Groom Weds Bride - Wedding Invitation",
    description: "...",
  },
  couple: {
    groom: {
      name: "Groom Name",
      fullName: "Dr. Groom Name",
      parents: { father: "...", mother: "..." }
    },
    bride: {
      name: "Bride Name",
      fullName: "Dr. Bride Name",
      parents: { father: "...", mother: "..." }
    },
    title: "Groom Weds Bride",
    subtitle: "The Celebration",
    heroImage: "/assets/images/hero-couple.jpg",
    portraitImage: "/assets/images/couple-portrait.jpg"
  },
  dates: {
    wedding: "2026-06-29T19:00:00+05:30",
    displayWeddingDate: "June 29, 2026",
    displayShortDate: "29-06-2026"
  },
  events: [
    // Add or remove ceremony events here
  ],
  wishes: [
    // Guest notes & wishes
  ],
  family: {
    withRegards: [...],
    withBestCompliments: [...],
    littleFlowers: [...],
    ourConcerns: [...]
  }
};
```

---

## 📁 Project Structure

```
marriageinvitation-templet/
├── public/
│   └── assets/
│       ├── audio/              # Background music (mangalam-shlok.mp3)
│       ├── video/              # Envelope opening video (envelope-open.mp4)
│       ├── images/             # Couple photos, event photos, envelope poster
│       ├── decorations/        # Lord Ganesha emblem, texture overlays
│       └── icons/              # Favicon
├── src/
│   ├── components/
│   │   ├── OpeningCover.tsx    # Tap to open envelope overlay
│   │   ├── AudioController.tsx # Floating music toggle button
│   │   ├── HeroSection.tsx     # Ganesha, Sanskrit shloka, couple title
│   │   ├── CoupleSection.tsx   # Blessings, Groom & Bride profiles
│   │   ├── CountdownSection.tsx# Live countdown timer
│   │   ├── TimelineSection.tsx # Auspicious ceremony timeline
│   │   ├── EventCard.tsx       # Reusable event card with directions
│   │   ├── WishesSection.tsx   # Sweet Notes testimonial carousel
│   │   ├── RSVPSection.tsx     # Interactive RSVP form
│   │   ├── FamilySection.tsx   # With Regards, Compliments, Contacts
│   │   ├── VenueSection.tsx    # Venue cards & Google Maps
│   │   ├── ReminderSection.tsx # Google Calendar reminder generator
│   │   └── Footer.tsx          # Closing monogram and credits
│   ├── config/
│   │   └── wedding.ts          # Centralized configuration data
│   ├── hooks/
│   │   └── useCountdown.ts     # Live countdown hook
│   ├── lib/
│   │   ├── calendar.ts         # Google Calendar URL generator
│   │   └── rsvp.ts             # RSVP submission abstraction
│   ├── styles/
│   │   └── index.css           # Design tokens, fonts, and gold styling
│   ├── types/
│   │   └── wedding.ts          # TypeScript interfaces
│   ├── App.tsx                 # Main application layout
│   └── main.tsx                # Application root
├── tailwind.config.js          # Tailwind theme & color tokens
└── vite.config.ts              # Vite configuration
```

---

## 📄 License
MIT License. Free to reuse for any digital wedding invitation.
