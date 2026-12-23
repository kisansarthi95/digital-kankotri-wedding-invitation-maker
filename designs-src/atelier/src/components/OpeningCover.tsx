import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Volume2, Sparkles } from 'lucide-react';
import { weddingConfig, kk, tx } from '../config/wedding';
import { FloatingPetals } from './ui/FloatingPetals';

interface OpeningCoverProps {
  isOpen: boolean;
  onOpen: () => void;
}

export const OpeningCover: React.FC<OpeningCoverProps> = ({ isOpen, onOpen }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isZoomingOut, setIsZoomingOut] = useState(false);

  // Prevent background scrolling while opening cover is active
  useEffect(() => {
    if (!isOpen) {
      document.body.classList.add('overflow-hidden-envelope');
    } else {
      document.body.classList.remove('overflow-hidden-envelope');
    }
    return () => {
      document.body.classList.remove('overflow-hidden-envelope');
    };
  }, [isOpen]);

  const handleStartInvitation = async () => {
    if (isPlaying || isOpen) return;
    setIsPlaying(true);

    // Call onOpen to trigger background audio
    onOpen();

    if (videoRef.current) {
      try {
        await videoRef.current.play();
      } catch (err) {
        console.warn('Video playback was blocked or failed:', err);
        handleFinish();
      }
    } else {
      handleFinish();
    }
  };

  const handleFinish = () => {
    setIsZoomingOut(true);
    // Camera zoom reveal transition
    setTimeout(() => {
      setIsCompleted(true);
      onOpen();
    }, 750);
  };

  if (isOpen && isCompleted) return null;

  return (
    <AnimatePresence>
      {(!isOpen || !isCompleted) && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.08,
            filter: 'blur(8px)',
            transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e0b08] overflow-hidden select-none"
          onClick={handleStartInvitation}
        >
          {/* Subtle Ambient Floating Flower Petals */}
          <FloatingPetals count={16} className="opacity-60" />

          {/* Deep Cinematic Warm Background Vignette */}
          <div className="absolute inset-0 bg-radial-gradient from-[#241a14]/60 via-[#140f0c] to-[#080605] pointer-events-none" />

          {/* Camera Zoom & Envelope Wrapper */}
          <motion.div
            animate={
              isZoomingOut
                ? { scale: 1.18, opacity: 0 }
                : { scale: 1, opacity: 1 }
            }
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full h-full max-w-4xl max-h-[100vh] flex flex-col items-center justify-center p-2 sm:p-4"
          >
            {/* Wedding Monogram & Divine Invocation */}
            {!isPlaying && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.2 }}
                className="absolute top-4 sm:top-8 z-20 flex flex-col items-center pointer-events-none px-4"
              >
                {/* Monogram Seal */}
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-[#D4AF37]/80 bg-[#120E0B]/85 backdrop-blur-md flex items-center justify-center shadow-2xl relative mb-2">
                  <div className="flex items-center justify-center gap-1.5 whitespace-nowrap leading-none select-none">
                    <span className="font-cinzel text-md sm:text-xl text-[#F5E6C8] font-bold">
                      {(kk.initials && kk.initials[0]) || 'અ'}
                    </span>
                    <span className="font-arizonia text-lg sm:text-2xl text-[#D4AF37] -translate-y-0.5">
                      &
                    </span>
                    <span className="font-cinzel text-md sm:text-xl text-[#F5E6C8] font-bold">
                      {(kk.initials && kk.initials[1]) || 'મી'}
                    </span>
                  </div>
                  <div className="absolute inset-1 rounded-full border border-[#C2A773]/35 pointer-events-none" />
                </div>

                {/* Subtitle Badge */}
                <div className="px-4 py-1 rounded-full bg-black/65 backdrop-blur-md border border-[#C2A773]/40 shadow-lg">
                  <span className="font-cormorant italic text-xs sm:text-sm text-[#F5E6C8] tracking-[0.25em] uppercase font-medium whitespace-nowrap">
                    {tx('coverTitle', 'શુભ લગ્ન કંકોત્રી')}
                  </span>
                </div>
              </motion.div>
            )}

            {/* Main Envelope Video Player / Poster */}
            <div className="relative w-full max-w-3xl flex items-center justify-center">
              {weddingConfig.openingCover.video ? (
                <video
                  ref={videoRef}
                  playsInline
                  webkit-playsinline="true"
                  preload="auto"
                  muted
                  poster={weddingConfig.openingCover.poster}
                  onEnded={handleFinish}
                  className="w-full h-auto max-h-[100vh] object-contain cursor-pointer shadow-2xl rounded-sm"
                >
                  <source src={weddingConfig.openingCover.video} />
                </video>
              ) : (
                <img
                  src={weddingConfig.openingCover.poster}
                  alt=""
                  className="w-full h-auto max-h-[100vh] object-contain cursor-pointer shadow-2xl rounded-sm"
                />
              )}

              {/* Soft Golden Halo behind envelope */}
              <div className="absolute -inset-4 bg-[#C2A773]/10 rounded-full blur-2xl pointer-events-none -z-10" />
            </div>

            {/* Tap Hint Pill with Sound Indicator */}
            {!isPlaying && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="absolute bottom-12 sm:bottom-16 z-20 flex flex-col items-center gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-3 px-7 py-3.5 rounded-full bg-black/70 hover:bg-black/90 backdrop-blur-md border border-[#C2A773]/70 text-white text-sm sm:text-base font-medium tracking-wide shadow-2xl transition-all duration-300 transform hover:scale-105 group">
                  <Sparkles className="w-4 h-4 text-[#E0B278] animate-pulse" />
                  <span className="font-cormorant text-base sm:text-lg tracking-wider text-[#FAF9F7] font-semibold">
                    {weddingConfig.openingCover.tapHint}
                  </span>
                  <Volume2 className="w-4 h-4 text-[#C2A773] group-hover:text-[#E0B278] transition-colors" />
                </div>
                <span className="text-[11px] text-[#C2A773]/70 tracking-widest uppercase font-mono">
                  અવાજ ચાલુ રાખો • ગમે ત્યાં ટેપ કરો
                </span>
              </motion.div>
            )}

            {/* Skip Option */}
            {isPlaying && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleFinish();
                }}
                className="absolute top-6 right-6 z-30 px-4 py-1.5 rounded-full bg-black/60 text-white/80 hover:text-white text-xs tracking-wider uppercase border border-white/20 backdrop-blur-md transition-all hover:bg-black/80"
              >
                આગળ વધો
              </button>
            )}
          </motion.div>

          {/* Light Reveal Flash Burst upon Opening */}
          <AnimatePresence>
            {isZoomingOut && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.85, 0] }}
                transition={{ duration: 0.75, times: [0, 0.4, 1], ease: 'easeInOut' }}
                className="absolute inset-0 bg-[#FAF9F7] z-40 pointer-events-none"
              />
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
