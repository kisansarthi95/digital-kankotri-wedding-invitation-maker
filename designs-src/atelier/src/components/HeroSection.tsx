import React from 'react';
import { motion } from 'framer-motion';
import { weddingConfig, tx } from '../config/wedding';
import { FloatingPetals } from './ui/FloatingPetals';
import { CinematicFrame } from './ui/CinematicFrame';

export const HeroSection: React.FC = () => {
  const { couple, invocation, dates } = weddingConfig;

  return (
    <section className="relative min-h-[92vh] flex flex-col items-center justify-center pt-10 pb-20 md:pt-16 md:pb-28 px-4 overflow-hidden bg-transparent">
      {/* Floating Floral Petals */}
      <FloatingPetals count={16} className="opacity-60" />

      {/* Cinematic Film Grain & Texture Overlay */}
      <div className="absolute inset-0 cinematic-grain pointer-events-none opacity-30" />

      {/* Soft Ambient Gold Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-[#D4AF37]/15 blur-3xl pointer-events-none -z-10" />

      <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center text-center">
        {/* 1. Divine Lord Ganesha Emblem */}
        <motion.div
          initial={{ opacity: 0, y: -15, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="mb-4 flex flex-col items-center"
        >
          <div className="relative w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 flex items-center justify-center p-1.5">
            <img
              src="assets/decorations/lord-ganesha.png"
              alt="શ્રી ગણેશ"
              className="w-full h-full object-contain filter drop-shadow-[0_4px_12px_rgba(212,175,55,0.4)]"
            />
          </div>
        </motion.div>

        {/* 2. Sacred Mantra */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.9 }}
          className="mb-5 max-w-2xl px-4"
        >
          <p className="font-hindi text-sm sm:text-base md:text-lg text-[#F7E2B5] font-medium leading-relaxed tracking-wider whitespace-pre-line drop-shadow-sm">
            {invocation.ganeshaMantra.sanskrit}
          </p>
          {invocation.ganeshaMantra.englishTransliteration && (
            <p className="mt-1 font-cormorant italic text-xs sm:text-sm text-[#EAD2B2] max-w-md mx-auto">
              {invocation.ganeshaMantra.englishTransliteration}
            </p>
          )}
        </motion.div>

        {/* Golden Ornamental Flourish Line */}
        <motion.div 
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 0.8, scaleX: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="flex items-center gap-3 w-40 my-2"
        >
          <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#D4AF37]" />
          <span className="text-[#D4AF37] text-xs">❖</span>
          <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#D4AF37]" />
        </motion.div>

        {/* 3. Staggered Cinematic Text Reveal */}
        <div className="my-4 flex flex-col items-center">
          {/* "અમારા પરિવારના આંગણે" */}
          <motion.span
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8, ease: 'easeOut' }}
            className="font-cormorant tracking-[0.28em] uppercase text-xs sm:text-sm md:text-base text-[#E5C583] font-semibold mb-3 block"
          >
            {tx('heroTop', 'અમારા પરિવારના આંગણે')}
          </motion.span>

          {/* Groom Name */}
          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="font-cinzel text-3xl sm:text-5xl md:text-6xl text-[#FFFDF9] font-normal tracking-wide uppercase leading-tight drop-shadow-md"
          >
            {couple.groom.fullName}
          </motion.h1>

          {/* Amper & Calligraphic Connection */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.1, duration: 0.8 }}
            className="my-1 sm:my-2"
          >
            <span className="font-arizonia text-3xl sm:text-4xl md:text-5xl text-[#D4AF37] transform -rotate-3 block px-3">
              સંગ
            </span>
          </motion.div>

          {/* Bride Name */}
          <motion.h2
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.35, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="font-cinzel text-3xl sm:text-5xl md:text-6xl text-[#FFFDF9] font-normal tracking-wide uppercase leading-tight drop-shadow-md"
          >
            {couple.bride.fullName}
          </motion.h2>

          {/* "શુભ લગ્ન" */}
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.6, duration: 0.8 }}
            className="font-garamond italic text-base sm:text-lg md:text-xl text-[#F5DEB3] mt-3 block tracking-wide"
          >
            {tx('heroTitle', 'શુભ લગ્ન')}
          </motion.span>
        </div>

        {/* Auspicious Date Badge */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8, duration: 0.8 }}
          className="mt-2 mb-10"
        >
          <div className="px-6 py-2 rounded-full border border-[#D4AF37]/50 bg-[#25040B]/75 backdrop-blur-md shadow-lg">
            <span className="font-cormorant text-base sm:text-lg text-[#FFF8E7] font-semibold tracking-wider">
              {dates.displayWeddingDate}
            </span>
          </div>
        </motion.div>

        {/* 4. Couple Portrait with Zoom-Settle Animation (scale: 1.12 -> 1.0) */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.9, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-xl mx-auto px-4"
        >
          <CinematicFrame aspectRatio="aspect-[4/5] sm:aspect-[3/4]">
            {/* Couple Photograph settling down from 1.12 to 1 */}
            <motion.div
              initial={{ scale: 1.12 }}
              animate={{ scale: 1 }}
              transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full h-full overflow-hidden"
            >
              <img
                src={couple.heroImage}
                alt={`${couple.groom.name} & ${couple.bride.name}`}
                className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-1000 ease-out select-none"
                loading="eager"
              />
            </motion.div>
          </CinematicFrame>
        </motion.div>
      </div>
    </section>
  );
};
