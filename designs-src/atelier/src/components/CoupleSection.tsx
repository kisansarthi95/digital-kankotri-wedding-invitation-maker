import React from 'react';
import { motion } from 'framer-motion';
import { weddingConfig, kk, tx } from '../config/wedding';
import { CinematicFrame } from './ui/CinematicFrame';

export const CoupleSection: React.FC = () => {
  const { invocation, couple } = weddingConfig;
  const couples = kk.couples && kk.couples.length
    ? kk.couples
    : [{ name1: couple.groom.fullName, name2: couple.bride.fullName, joiner: '💍', description: '', date: '', image: '', anyImage: '' }];
  const many = couples.length > 1;

  return (
    <section className="py-20 md:py-32 px-4 bg-transparent relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[#D4AF37]/8 blur-3xl pointer-events-none -z-10" />

      <div className="max-w-5xl mx-auto">
        {/* Blessings of the elders and the invitation note */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-16 sm:mb-20"
        >
          <span className="font-arizonia text-3xl sm:text-4xl text-[#F7E2B5] block mb-4">
            {tx('blessIntro', invocation.blessings.intro)}
          </span>

          {invocation.blessings.elders.length > 0 && (
            <div className="space-y-2 my-4">
              {invocation.blessings.elders.map((elder, idx) => (
                <motion.p
                  key={idx}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + idx * 0.1, duration: 0.8 }}
                  className="font-cormorant text-lg sm:text-2xl text-[#FFFDF9] font-semibold drop-shadow-sm"
                >
                  {elder}
                </motion.p>
              ))}
            </div>
          )}

          <p className="font-cormorant text-base sm:text-lg md:text-xl text-[#F0DCBA] mt-4 max-w-2xl mx-auto leading-relaxed whitespace-pre-line">
            {invocation.blessings.invitationNote}
          </p>
          {kk.host && (
            <p className="font-garamond text-sm sm:text-base text-[#F5DEB3] mt-4 max-w-xl mx-auto leading-relaxed whitespace-pre-line">
              <span className="text-[#D4AF37] font-semibold">નિમંત્રક: </span>{kk.host}
            </p>
          )}

          <div className="flex items-center justify-center gap-3 w-36 mx-auto mt-6 opacity-70">
            <div className="h-[1px] flex-1 bg-[#D4AF37]" />
            <span className="text-[#D4AF37] text-xs">❦</span>
            <div className="h-[1px] flex-1 bg-[#D4AF37]" />
          </div>
        </motion.div>

        {/* One card per couple */}
        <div className={many ? 'grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-5xl mx-auto' : 'max-w-3xl mx-auto'}>
          {couples.map((c, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.12, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="bg-[#25040B]/85 backdrop-blur-md p-7 sm:p-10 rounded-2xl shadow-2xl border border-[#D4AF37]/45 text-center relative wedding-card"
            >
              {many && c.anyImage && (
                <img src={c.anyImage} alt="" className="w-32 h-40 object-cover mx-auto mb-4 rounded-t-full rounded-b-xl border-2 border-[#D4AF37]/60" />
              )}
              <div className={many ? '' : 'grid grid-cols-1 md:grid-cols-11 gap-2 md:gap-4 items-center'}>
                <h3 className={'font-cinzel text-2xl sm:text-3xl text-[#FFFDF9] font-semibold ' + (many ? '' : 'md:col-span-5')}>{c.name1}</h3>
                <span className={'font-arizonia text-2xl sm:text-3xl text-[#D4AF37] block my-1 ' + (many ? '' : 'md:col-span-1')}>સંગ</span>
                <h3 className={'font-cinzel text-2xl sm:text-3xl text-[#FFFDF9] font-semibold ' + (many ? '' : 'md:col-span-5')}>{c.name2}</h3>
              </div>
              <div className="w-14 h-[1px] bg-[#D4AF37]/60 mx-auto my-4" />
              {c.description && (
                <p className="font-garamond text-base sm:text-lg text-[#F5DEB3] leading-relaxed">{c.description}</p>
              )}
              {c.date && (
                <span className="inline-block mt-4 px-4 py-1.5 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#F7E2B5] font-semibold">{c.date}</span>
              )}
            </motion.div>
          ))}
        </div>

        {couple.portraitImage && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 0.9 }}
            className="mt-16 sm:mt-20 max-w-lg mx-auto"
          >
            <CinematicFrame aspectRatio="aspect-[4/3]">
              <img
                src={couple.portraitImage}
                alt={`${couple.groom.name} અને ${couple.bride.name}`}
                className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-1000 ease-out"
              />
            </CinematicFrame>
          </motion.div>
        )}
      </div>
    </section>
  );
};
