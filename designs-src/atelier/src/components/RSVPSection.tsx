import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, AlertCircle, Loader2, Send } from 'lucide-react';
import confetti from 'canvas-confetti';
import { submitRSVP, AttendanceStatus } from '../lib/rsvp';
import { kk, tx } from '../config/wedding';

export const RSVPSection: React.FC = () => {
  const [name, setName] = useState(kk.guest || '');
  const [guests, setGuests] = useState(1);
  const [whatsapp, setWhatsapp] = useState('');
  const [attendance, setAttendance] = useState<AttendanceStatus>('Joyfully Attending');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await submitRSVP({
        name,
        whatsapp,
        attendance,
        guests
      });

      setSuccessMessage(res.message);

      // Trigger celebratory confetti if attending!
      if (attendance === 'Joyfully Attending') {
        try {
          confetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.7 },
            colors: ['#C2A773', '#E0B278', '#FAF9F7', '#D6BD81']
          });
        } catch (e) {
          // Canvas confetti ignore error
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("કંઈક ભૂલ થઈ. ફરી પ્રયત્ન કરો.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setName('');
    setWhatsapp('');
    setAttendance('Joyfully Attending');
    setSuccessMessage(null);
    setError(null);
  };

  return (
    <section id="rsvp" className="py-20 md:py-28 px-4 bg-transparent relative">
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-10"
        >
          <span className="font-arizonia text-2xl sm:text-3xl text-[#F7E2B5] block mb-1">
            આપની હાજરી અમારું ગૌરવ
          </span>
          <h2 className="font-cinzel text-2xl sm:text-4xl text-[#FFFDF9] font-semibold tracking-wide uppercase">
            {tx('rsvpHeading', 'આપ પધારશો ને?')}
          </h2>
          <div className="flex items-center justify-center gap-3 w-28 mx-auto mt-3 opacity-60">
            <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#D4AF37]" />
            <span className="text-[#D4AF37] text-xs">❖</span>
            <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#D4AF37]" />
          </div>
          <p className="font-garamond italic text-sm sm:text-base text-[#E8D1A7]/90 mt-2">
            {tx('rsvpText', 'આપ પ્રસંગમાં પધારી શકશો કે નહીં તે અમને જણાવશો.')}
          </p>
        </motion.div>

        {/* Card Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="bg-[#25040B]/85 backdrop-blur-md p-6 sm:p-10 rounded-3xl shadow-2xl border border-[#D4AF37]/45 relative overflow-hidden"
        >
          {/* Subtle corner golden filigree */}
          <div className="absolute top-2 left-2 text-[#D4AF37]/30 text-xs select-none">✦</div>
          <div className="absolute top-2 right-2 text-[#D4AF37]/30 text-xs select-none">✦</div>
          <div className="absolute bottom-2 left-2 text-[#D4AF37]/30 text-xs select-none">✦</div>
          <div className="absolute bottom-2 right-2 text-[#D4AF37]/30 text-xs select-none">✦</div>

          {successMessage ? (
            <div className="text-center py-6">
              <div className="w-14 h-14 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#F7E2B5] flex items-center justify-center mx-auto mb-4 shadow-lg">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h3 className="font-cinzel text-xl sm:text-2xl text-[#FFFDF9] font-semibold mb-2">
                આપનો જવાબ નોંધાયો!
              </h3>
              <p className="font-garamond text-base sm:text-lg text-[#F5E6CC] mb-6 leading-relaxed">
                {successMessage}
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="px-6 py-2.5 rounded-xl border border-[#D4AF37] text-[#F7E2B5] hover:bg-gradient-to-r hover:from-[#D4AF37] hover:to-[#B38D28] hover:text-[#1E0308] text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-md"
              >
                બીજો જવાબ આપો
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="flex items-center gap-2 p-3.5 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs sm:text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              {/* મહેમાનનું નામ */}
              <div>
                <label htmlFor="rsvp-name" className="block text-xs uppercase tracking-wider text-[#F7E2B5] font-semibold mb-1.5 font-mono">
                  મહેમાનનું નામ *
                </label>
                <input
                  id="rsvp-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="આપનું પૂરું નામ લખો"
                  className="w-full px-4 py-3 rounded-xl border border-[#D4AF37]/35 focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] outline-none text-[#FFFDF9] placeholder-[#E8D1A7]/40 text-sm sm:text-base transition-colors bg-[#180207]/75 backdrop-blur-sm"
                />
              </div>

              {/* Guest વોટ્સએપ નંબર */}
              <div>
                <label htmlFor="rsvp-whatsapp" className="block text-xs uppercase tracking-wider text-[#F7E2B5] font-semibold mb-1.5 font-mono">
                  વોટ્સએપ નંબર *
                </label>
                <input
                  id="rsvp-whatsapp"
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="૯૮૭૬૫ ૪૩૨૧૦"
                  className="w-full px-4 py-3 rounded-xl border border-[#D4AF37]/35 focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] outline-none text-[#FFFDF9] placeholder-[#E8D1A7]/40 text-sm sm:text-base transition-colors bg-[#180207]/75 backdrop-blur-sm"
                />
              </div>

              {/* Attendance Options */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#F7E2B5] font-semibold mb-2 font-mono">
                  હાજરી *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label
                    className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all duration-200 ${
                      attendance === 'Joyfully Attending'
                        ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-[#FFFDF9] font-medium shadow-md'
                        : 'border-[#D4AF37]/25 bg-[#180207]/50 text-[#E8D1A7]/70 hover:border-[#D4AF37]/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="attendance"
                      value="Joyfully Attending"
                      checked={attendance === 'Joyfully Attending'}
                      onChange={() => setAttendance('Joyfully Attending')}
                      className="accent-[#D4AF37] w-4 h-4"
                    />
                    <span className="text-sm">હા, જરૂર પધારીશું</span>
                  </label>

                  <label
                    className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all duration-200 ${
                      attendance === 'Regretfully Declining'
                        ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-[#FFFDF9] font-medium shadow-md'
                        : 'border-[#D4AF37]/25 bg-[#180207]/50 text-[#E8D1A7]/70 hover:border-[#D4AF37]/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="attendance"
                      value="Regretfully Declining"
                      checked={attendance === 'Regretfully Declining'}
                      onChange={() => setAttendance('Regretfully Declining')}
                      className="accent-[#D4AF37] w-4 h-4"
                    />
                    <span className="text-sm">માફ કરશો, નહીં આવી શકાય</span>
                  </label>
                </div>
              </div>

              {attendance === 'Joyfully Attending' && (
                <div>
                  <label className="block text-xs font-semibold text-[#F0D59E] mb-2">કેટલા લોકો પધારશો?</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={guests}
                    onChange={(e) => setGuests(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
                    className="w-full px-4 py-3 rounded-xl bg-[#160206]/80 border border-[#D4AF37]/40 text-[#FFFDF9] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E5C365] to-[#B38D28] hover:from-[#E5C365] hover:to-[#D4AF37] text-[#1E0308] font-bold text-sm sm:text-base uppercase tracking-wider transition-all duration-300 shadow-xl hover:shadow-2xl group disabled:opacity-70 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#1E0308]" />
                      <span>મોકલાય છે...</span>
                    </>
                  ) : (
                    <>
                      <span>જવાબ મોકલો</span>
                      <Send className="w-4 h-4 text-[#1E0308] group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
};
