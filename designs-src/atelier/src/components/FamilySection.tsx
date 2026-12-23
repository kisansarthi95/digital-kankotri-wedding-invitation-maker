import React from 'react';
import { motion } from 'framer-motion';
import { Phone, MessageCircle, Heart, MapPin } from 'lucide-react';
import { weddingConfig, kk, tx } from '../config/wedding';

const fade = {
  initial: { opacity: 0, y: 25 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.8 },
};

/* Family name lists, the children's note, contacts and businesses, all from the builder. */
export const FamilySection: React.FC = () => {
  const { family, rsvp } = weddingConfig;
  const groups = kk.groups
    ? kk.groups
    : [
        { heading: 'દર્શનાભિલાષી', small: 'આપના દર્શનની રાહમાં', items: family.withRegards, note: '' },
        { heading: 'શુભેચ્છકો', small: 'સસ્નેહ', items: family.withBestCompliments, note: '' },
      ].filter((g) => g.items.length);
  const poem = kk.poem !== undefined ? kk.poem : family.littleFlowers.length ? { heading: 'ટહુકો', text: 'મારા ભાઈના લગ્નમાં જલુલ જલુલ આવજો!\n' + family.littleFlowers.join(', ') } : null;
  const firms = kk.firms ? kk.firms : family.ourConcerns.map((n) => ({ name: n, address: '', logo: '', mapUrl: '' }));

  if (!groups.length && !poem && !rsvp.coordinators.length && !firms.length) return null;

  return (
    <section className="py-20 md:py-32 px-4 bg-transparent relative overflow-hidden border-t border-[#D4AF37]/25">
      <div className="max-w-5xl mx-auto space-y-16 sm:space-y-20">
        <motion.div {...fade} className="text-center">
          <span className="font-arizonia text-3xl sm:text-4xl text-[#F7E2B5] block mb-2">સ્નેહ અને આવકાર</span>
          <h2 className="font-cinzel text-3xl sm:text-4xl md:text-5xl text-[#FFFDF9] font-semibold drop-shadow-md">
            {tx('familyHeading', 'પરિવાર અને સ્નેહીજનો')}
          </h2>
          <div className="flex items-center justify-center gap-3 w-32 mx-auto mt-4 opacity-70">
            <div className="h-[1px] flex-1 bg-[#D4AF37]" />
            <span className="text-[#D4AF37] text-xs">❖</span>
            <div className="h-[1px] flex-1 bg-[#D4AF37]" />
          </div>
        </motion.div>

        {groups.map((g, gi) => (
          <motion.div key={gi} {...fade} className="text-center">
            {g.small && (
              <span className="text-xs sm:text-sm text-[#D4AF37] font-semibold block mb-1">{g.small}</span>
            )}
            {g.heading && (
              <h3 className="font-cinzel text-2xl sm:text-3xl text-[#FFFDF9] font-semibold mb-6">{g.heading}</h3>
            )}
            {g.note && <p className="font-garamond text-lg text-[#F5DEB3] mb-5 whitespace-pre-line">{g.note}</p>}
            <div className={'grid gap-3.5 mx-auto ' + (g.items.length > 4 ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 max-w-4xl' : 'grid-cols-1 sm:grid-cols-2 max-w-xl')}>
              {g.items.map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: Math.min(idx, 10) * 0.05, duration: 0.6 }}
                  className="py-3 px-5 rounded-2xl bg-[#25040B]/85 border border-[#D4AF37]/40 shadow-lg text-center wedding-card"
                >
                  <span className="font-garamond text-base sm:text-lg text-[#FFFDF9] font-medium">{item}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ))}

        {poem && (
          <motion.div {...fade} className="text-center max-w-2xl mx-auto p-8 sm:p-10 rounded-3xl bg-[#25040B]/85 backdrop-blur-md border border-[#D4AF37]/45 shadow-2xl">
            <div className="w-10 h-10 rounded-full bg-[#D4AF37]/20 flex items-center justify-center mx-auto mb-3">
              <Heart className="w-5 h-5 text-[#D4AF37]" />
            </div>
            <span className="font-arizonia text-2xl sm:text-3xl text-[#F7E2B5] block mb-1">નાનાં ભૂલકાંનો</span>
            <h3 className="font-cinzel text-xl sm:text-2xl text-[#FFFDF9] font-semibold mb-5">{poem.heading}</h3>
            <p className="font-garamond text-lg sm:text-xl text-[#FFFDF9] leading-relaxed whitespace-pre-line">{poem.text}</p>
          </motion.div>
        )}

        {rsvp.coordinators.length > 0 && (
          <motion.div {...fade} className="text-center pt-6">
            <span className="font-arizonia text-2xl sm:text-3xl text-[#F7E2B5] block mb-1">આપની સેવામાં</span>
            <h3 className="font-cinzel text-2xl sm:text-3xl text-[#FFFDF9] font-semibold mb-8">સંપર્ક</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-xl mx-auto">
              {rsvp.coordinators.map((c, idx) => (
                <div key={idx} className="p-6 bg-[#25040B]/85 rounded-2xl border border-[#D4AF37]/45 shadow-2xl flex flex-col items-center gap-3 wedding-card">
                  <p className="font-cinzel font-semibold text-base sm:text-lg text-[#FFFDF9]">{c.name}</p>
                  <p className="font-mono text-sm text-[#EAD2B2]">{c.displayPhone}</p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <a href={c.callUrl} className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#B38D28] hover:brightness-110 text-[#25040B] text-xs font-bold transition-all shadow-md">
                      <Phone className="w-3.5 h-3.5" />
                      <span>ફોન કરો</span>
                    </a>
                    <a href={c.whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-semibold transition-colors shadow-md">
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>વોટ્સએપ</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {firms.length > 0 && (
          <motion.div {...fade} className="text-center pt-8 border-t border-[#D4AF37]/25">
            <h4 className="font-cinzel text-base sm:text-lg text-[#D4AF37] font-semibold mb-6">અમારા વ્યવસાય</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-3xl mx-auto">
              {firms.map((f, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-[#25040B]/85 border border-[#D4AF37]/35 flex flex-col items-center gap-2 wedding-card">
                  {f.logo && <img src={f.logo} alt="" className="max-h-16 max-w-[140px] object-contain bg-white/90 rounded-lg p-1.5" />}
                  <p className="font-garamond text-lg text-[#FFFDF9] font-semibold">{f.name}</p>
                  {f.address && <p className="text-sm text-[#EAD2B2]">{f.address}</p>}
                  {f.mapUrl && (
                    <a href={f.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#D4AF37]/60 text-[#F7E2B5] text-xs font-semibold hover:bg-[#D4AF37]/15">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>લોકેશન જુઓ</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
};
