import { useState, type ReactElement } from 'react';
import { OpeningCover } from './components/OpeningCover';
import { AudioController } from './components/AudioController';
import { HeroSection } from './components/HeroSection';
import { CoupleSection } from './components/CoupleSection';
import { CountdownSection } from './components/CountdownSection';
import { TimelineSection } from './components/TimelineSection';
import { GallerySection } from './components/GallerySection';
import { WishesSection } from './components/WishesSection';
import { RSVPSection } from './components/RSVPSection';
import { FamilySection } from './components/FamilySection';
import { VenueSection } from './components/VenueSection';
import { ReminderSection } from './components/ReminderSection';
import { CustomSection } from './components/CustomSection';
import { Footer } from './components/Footer';
import { CustomCursor } from './components/ui/CustomCursor';
import { kk } from './config/wedding';
import type { KKPart } from './types/wedding';

const SECTIONS: Record<string, () => ReactElement | null> = {
  hero: () => <HeroSection />,
  couples: () => <CoupleSection />,
  countdown: () => <CountdownSection />,
  events: () => <TimelineSection />,
  gallery: () => <GallerySection />,
  wishes: () => <WishesSection />,
  rsvp: () => <RSVPSection />,
  family: () => <FamilySection />,
  venue: () => <VenueSection />,
  reminder: () => <ReminderSection />,
  footer: () => <Footer />,
};

const DEFAULT_ORDER: KKPart[] = ['cover', 'hero', 'couples', 'countdown', 'events', 'gallery', 'wishes', 'rsvp', 'family', 'venue', 'reminder', 'footer'].map((id) => ({ id, on: true }));

export function App() {
  const parts = kk.parts && kk.parts.length ? kk.parts : DEFAULT_ORDER;
  const coverOn = !kk.preview && parts.some((p) => p.id === 'cover' && p.on);
  const [hasOpened, setHasOpened] = useState(!coverOn);

  return (
    <div className="min-h-screen text-[#FFFDF9] selection:bg-[#D4AF37]/35 selection:text-[#FFF8E7] relative overflow-x-hidden">
      {/* Fixed full-site crimson background texture */}
      <div
        className="fixed inset-0 pointer-events-none -z-10 bg-cover bg-center bg-no-repeat opacity-95"
        style={{ backgroundImage: `url('assets/images/backgroundimage.jpg')` }}
      />
      <div className="fixed inset-0 pointer-events-none -z-10 bg-radial-gradient from-transparent via-[#2D060F]/35 to-[#160207]/80" />

      <CustomCursor />

      {coverOn && <OpeningCover isOpen={hasOpened} onOpen={() => setHasOpened(true)} />}

      <AudioController autoPlayTrigger={hasOpened && coverOn} />

      <main className="relative z-10">
        {parts.filter((p) => p.on && p.id !== 'cover' && p.id !== 'footer').map((p) => {
          if (p.extra) return <div key={p.id} data-part={p.id}><CustomSection part={p.extra} /></div>;
          const make = SECTIONS[p.id];
          return make ? <div key={p.id} data-part={p.id}>{make()}</div> : null;
        })}
      </main>

      {parts.some((p) => p.id === 'footer' && p.on) && <div data-part="footer"><Footer /></div>}
    </div>
  );
}

export default App;
