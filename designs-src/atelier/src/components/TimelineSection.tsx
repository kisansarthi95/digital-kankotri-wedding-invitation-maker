import React from 'react';
import { motion } from 'framer-motion';
import { weddingConfig, kk, tx } from '../config/wedding';
import { EventCard } from './EventCard';

export const TimelineSection: React.FC = () => {
  const { events } = weddingConfig;

  return (
    <section className="py-20 md:py-32 px-4 bg-transparent relative overflow-hidden">
      {/* Background Soft Ornaments */}
      <div className="absolute top-10 right-10 w-96 h-96 rounded-full bg-[#D4AF37]/10 blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-10 w-96 h-96 rounded-full bg-[#D4AF37]/10 blur-3xl pointer-events-none -z-10" />

      <div className="max-w-5xl mx-auto">
        {/* Cinematic Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-16 sm:mb-24"
        >
          <span className="font-arizonia text-3xl sm:text-4xl text-[#F7E2B5] block mb-2">
            {tx('eventsSmall', 'મંગલ વિધિ અને ઉત્સવ')}
          </span>

          <h2 className="font-cinzel text-3xl sm:text-5xl text-[#FFFDF9] font-semibold tracking-wide uppercase drop-shadow-md">
            {tx('eventsHeading', 'શુભ પ્રસંગો')}
          </h2>

          <p className="font-gujarati text-sm sm:text-base text-[#D4AF37] mt-3 tracking-widest font-medium">
            {tx('eventsSub', 'આપની હાજરી અમારો આનંદ વધારશે')}
          </p>

          <div className="flex items-center justify-center gap-3 w-36 mx-auto mt-5 opacity-70">
            <div className="h-[1px] flex-1 bg-[#D4AF37]" />
            <span className="text-[#D4AF37] text-sm">❖</span>
            <div className="h-[1px] flex-1 bg-[#D4AF37]" />
          </div>
        </motion.div>

        {/* Cinematic Chapters Sequence (Data-Driven by weddingConfig.events) */}
        <div className="space-y-12 sm:space-y-16 lg:space-y-24">
          {events.map((event, index) => (
            <EventCard key={event.id} event={event} index={index} />
          ))}
        </div>
        {kk.eventsNote && (
          <p className="mt-12 max-w-2xl mx-auto text-center font-garamond text-lg text-[#F7E2B5] px-6 py-4 rounded-2xl border border-[#D4AF37]/40 bg-[#25040B]/70">
            {kk.eventsNote}
          </p>
        )}
      </div>
    </section>
  );
};
