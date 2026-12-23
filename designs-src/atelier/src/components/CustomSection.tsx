import React from 'react';
import { motion } from 'framer-motion';
import type { KKCustomPart } from '../types/wedding';

/* A part the customer added in the builder: a heading with text and/or a list of names. */
export const CustomSection: React.FC<{ part: KKCustomPart }> = ({ part }) => (
  <section className="py-16 md:py-24 px-4 relative">
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
      className="max-w-2xl mx-auto text-center p-8 sm:p-10 rounded-3xl bg-[#25040B]/85 backdrop-blur-md border border-[#D4AF37]/45 shadow-2xl wedding-card"
    >
      {part.small && <span className="font-arizonia text-2xl sm:text-3xl text-[#F7E2B5] block mb-1">{part.small}</span>}
      {part.heading && <h3 className="font-cinzel text-2xl sm:text-3xl text-[#FFFDF9] font-semibold mb-5">{part.heading}</h3>}
      {part.text && <p className="font-garamond text-lg sm:text-xl text-[#F5DEB3] leading-relaxed whitespace-pre-line mb-4">{part.text}</p>}
      {part.items && part.items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
          {part.items.map((item, idx) => (
            <div key={idx} className="py-2.5 px-4 rounded-2xl bg-[#160206]/85 border border-[#D4AF37]/35 font-garamond text-base sm:text-lg text-[#FFFDF9]">
              {item}
            </div>
          ))}
        </div>
      )}
    </motion.div>
  </section>
);
