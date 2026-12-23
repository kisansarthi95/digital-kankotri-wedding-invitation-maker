import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Bell } from 'lucide-react';
import { weddingConfig } from '../config/wedding';
import { generateGoogleCalendarUrl } from '../lib/calendar';

export const ReminderSection: React.FC = () => {
  const { reminder } = weddingConfig;
  const calendarUrl = generateGoogleCalendarUrl(reminder.calendarEvent);

  return (
    <section className="py-20 md:py-28 px-4 bg-transparent relative border-t border-[#D4AF37]/20">
      <div className="max-w-3xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="bg-[#25040B]/85 backdrop-blur-md p-10 sm:p-14 rounded-3xl shadow-2xl border border-[#D4AF37]/45 relative overflow-hidden"
        >
          {/* Top Golden Bell Icon */}
          <div className="w-16 h-16 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#F7E2B5] flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Bell className="w-8 h-8 text-[#D4AF37] animate-pulse" />
          </div>

          <span className="font-arizonia text-3xl sm:text-4xl text-[#F7E2B5] block mb-2">
            તારીખ યાદ રાખજો
          </span>

          <h2 className="font-cinzel text-2xl sm:text-4xl text-[#FFFDF9] font-semibold tracking-wide uppercase mb-4">
            {reminder.title}
          </h2>

          <p className="font-garamond italic text-base sm:text-lg text-[#F5E6CC] mb-8 max-w-lg mx-auto leading-relaxed">
            {reminder.subtitle}
          </p>

          {/* Calendar Button */}
          <div className="mb-6">
            <a
              href={calendarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 px-9 py-4 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E5C365] to-[#B38D28] hover:from-[#E5C365] hover:to-[#D4AF37] text-[#1E0308] text-sm sm:text-base font-bold uppercase tracking-widest transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:-translate-y-0.5 group"
            >
              <Calendar className="w-5 h-5 text-[#1E0308] group-hover:scale-110 transition-transform" />
              <span>કેલેન્ડરમાં ઉમેરો</span>
            </a>
          </div>

          <p className="font-garamond text-xs sm:text-sm text-[#E8D1A7]/80 max-w-md mx-auto leading-relaxed">
            {reminder.instruction}
          </p>

          {/* Subtle Decorative Accents */}
          <div className="absolute -bottom-8 -right-8 w-28 h-28 rounded-full bg-[#D4AF37]/10 pointer-events-none" />
          <div className="absolute -top-8 -left-8 w-28 h-28 rounded-full bg-[#D4AF37]/10 pointer-events-none" />
        </motion.div>
      </div>
    </section>
  );
};
