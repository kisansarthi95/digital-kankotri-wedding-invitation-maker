import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Calendar, Clock, Navigation, Sparkles, Heart } from 'lucide-react';
import { WeddingEvent } from '../types/wedding';

interface EventCardProps {
  event: WeddingEvent;
  index: number;
}

export const EventCard: React.FC<EventCardProps> = ({ event, index }) => {
  const isEven = index % 2 === 0;

  // Ritual-specific styling & ambiance
  const isOonjal = /Oonjal/.test(event.image) && /હીંચ|ઝૂલ/.test(event.title);
  const isMuhurtham = event.id === 'muhurtham' || /હસ્તમેળ|ફેરા|લગ્ન વિધિ|શુભ લગ્ન/.test(event.title);
  const isKashiYatra = false;
  const isJanavasam = event.id === 'janavasam';
  const isReception = event.id === 'reception' || /ભોજન|સત્કાર|રિસેપ્શન/.test(event.title);
  const isVratham = event.id === 'vratham';
  const guNum = (n: number) => String(n).replace(/[0-9]/g, (d) => '૦૧૨૩૪૫૬૭૮૯'.charAt(Number(d)));

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      className={`relative rounded-3xl overflow-hidden border transition-all duration-500 shadow-2xl ${
        isMuhurtham
          ? 'bg-gradient-to-b from-[#2B040D]/90 via-[#3A0713]/90 to-[#23030A]/95 border-[#D4AF37] ring-2 ring-[#D4AF37]/35 shadow-2xl'
          : isReception
          ? 'bg-gradient-to-b from-[#1E0409]/90 to-[#120205]/95 text-[#FAF9F7] border-[#E5C583]/45'
          : 'bg-[#25040B]/85 backdrop-blur-md border border-[#D4AF37]/45 text-[#FFFDF9]'
      }`}
    >
      {/* Muhurtham Sacred Golden Glow Vignette */}
      {isMuhurtham && (
        <div className="absolute inset-0 bg-radial-gradient from-[#D4AF37]/15 via-transparent to-transparent pointer-events-none" />
      )}

      {/* Reception Twilight Fairy Lights Ambient Bokeh */}
      {isReception && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-35">
          <div className="absolute top-4 left-1/4 w-32 h-32 rounded-full bg-[#E0B278]/20 blur-2xl animate-pulse" />
          <div className="absolute bottom-6 right-1/4 w-40 h-40 rounded-full bg-[#C2A773]/25 blur-3xl animate-pulse" />
        </div>
      )}

      <div className={`grid grid-cols-1 lg:grid-cols-12 items-center gap-0 ${isEven ? '' : 'lg:flex-row-reverse'}`}>
        {/* Event Image Container with Chapter-specific motion */}
        <div
          className={`relative lg:col-span-6 h-72 sm:h-96 lg:h-[460px] overflow-hidden ${
            isEven ? 'lg:order-1' : 'lg:order-2'
          }`}
        >
          {/* Oonjal Gentle Traditional Swing Container */}
          <div className={`w-full h-full ${isOonjal ? 'oonjal-swing-container' : ''}`}>
            <motion.div
              whileHover={{ scale: 1.04 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="w-full h-full overflow-hidden relative"
            >
              <img
                src={event.image}
                alt={event.title}
                className="w-full h-full object-cover object-center select-none"
                loading="lazy"
              />

              {/* Cinematic Vignette */}
              <div
                className={`absolute inset-0 pointer-events-none ${
                  isReception
                    ? 'bg-gradient-to-t from-[#151210] via-black/20 to-transparent'
                    : 'bg-gradient-to-t from-black/55 via-transparent to-black/15'
                }`}
              />

              {/* Oonjal Traditional Garland Floral Border Hint */}
              {isOonjal && (
                <div className="absolute top-2 left-2 right-2 flex justify-between items-center pointer-events-none px-3 py-1 bg-black/40 backdrop-blur-sm rounded-full border border-[#D4AF37]/40">
                  <span className="text-[11px] font-cormorant tracking-widest text-[#FAF9F7] uppercase">
                    🌸 હીંચકો
                  </span>
                  <span className="text-xs text-[#E0B278]">❦</span>
                </div>
              )}

              {/* Kashi Yatra Journey Badge */}
              {isKashiYatra && (
                <div className="absolute top-2 right-2 pointer-events-none px-3 py-1 bg-black/50 backdrop-blur-sm rounded-full border border-[#C2A773]/40">
                  <span className="text-[11px] font-cormorant tracking-widest text-[#FAF9F7] uppercase">
                    કાશી યાત્રા
                  </span>
                </div>
              )}

              {/* Muhurtham Holy Thaali Moment Highlight Badge */}
              {isMuhurtham && (
                <div className="absolute top-2 left-2 pointer-events-none px-3.5 py-1.5 bg-[#4A0E17]/85 backdrop-blur-md rounded-full border border-[#D4AF37] shadow-lg flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] animate-spin" style={{ animationDuration: '6s' }} />
                  <span className="text-xs font-cormorant font-bold tracking-widest text-[#FFF8E7] uppercase">
                    શુભ મુહૂર્ત • હસ્તમેળાપ
                  </span>
                </div>
              )}

              {/* Date Badge on Mobile */}
              <div className="absolute bottom-4 left-4 lg:hidden">
                <span className="px-3.5 py-1.5 rounded-full bg-black/65 backdrop-blur-md text-[#FAF9F7] text-xs font-medium border border-white/20 shadow-md">
                  {[event.date, event.time].filter(Boolean).join(' • ')}
                </span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Event Storytelling & Logistics Content */}
        <div
          className={`p-6 sm:p-8 lg:p-12 lg:col-span-6 flex flex-col justify-between ${
            isEven ? 'lg:order-2' : 'lg:order-1'
          }`}
        >
          <div>
            {/* Chapter Header / Subtitle */}
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs uppercase tracking-[0.25em] font-mono font-semibold text-[#D4AF37]">
                પ્રસંગ {guNum(index + 1)}{event.subtitle ? ' • ' + event.subtitle : ''}
              </span>
            </div>

            {/* Event Main Title */}
            <h3 className="font-cinzel text-2xl sm:text-3xl lg:text-4xl font-semibold mb-3 tracking-wide text-[#FFFDF9] drop-shadow-sm">
              {event.title}
            </h3>

            {/* Mantra subtext if applicable */}
            {isMuhurtham && (
              <p className="font-gujarati text-sm text-[#F7E2B5] mb-3 font-semibold">
                મંગલમ્ ભગવાન વિષ્ણુઃ મંગલમ્ ગરુડધ્વજઃ
              </p>
            )}

            {/* Date & Time Badges */}
            <div className="flex flex-wrap gap-2.5 my-4">
              {event.date && (
                <div className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium border bg-[#180206]/85 border-[#D4AF37]/45 text-[#F5E6C8]">
                  <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>{event.date}</span>
                </div>
              )}
              {event.time && (
                <div className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium border bg-[#180206]/85 border-[#D4AF37]/45 text-[#F5E6C8]">
                  <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>{event.time}</span>
                </div>
              )}
              {event.secondaryTime && (
                <div className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium border bg-[#180206]/85 border-[#D4AF37]/45 text-[#F5E6C8]">
                  <span>{event.secondaryTime}</span>
                </div>
              )}
            </div>

            {/* Description */}
            {event.description && (
              <p className="font-garamond italic text-base sm:text-lg mb-6 leading-relaxed text-[#F0DCBA]">
                {event.description}
              </p>
            )}

            {/* Venue & Address */}
            {(event.venueName || event.address) && <div className="pt-4 border-t border-[#D4AF37]/30 flex items-start gap-3 text-[#FFFDF9]">
              <MapPin className="w-4 h-4 text-[#D4AF37] flex-shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-sm sm:text-base font-cormorant tracking-wide text-[#FFFDF9]">
                  {event.venueName}
                </p>
                {event.address !== event.venueName && (
                  <p className="text-xs sm:text-sm leading-relaxed mt-0.5 text-[#D1B99F]">
                    {event.address}
                  </p>
                )}
              </div>
            </div>}
          </div>

          {/* Action Button: રસ્તો જુઓ */}
          {event.mapsUrl && <div className="mt-7 pt-2">
            <a
              href={event.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl border border-[#D4AF37] bg-gradient-to-r from-[#D4AF37] to-[#B8922E] hover:brightness-110 text-[#1E0308] text-xs sm:text-sm font-bold tracking-wider uppercase transition-all duration-300 shadow-xl group"
            >
              <Navigation className="w-4 h-4 transition-transform group-hover:translate-x-0.5 text-[#1E0308]" />
              <span>રસ્તો જુઓ</span>
            </a>
          </div>}
        </div>
      </div>
    </motion.article>
  );
};
