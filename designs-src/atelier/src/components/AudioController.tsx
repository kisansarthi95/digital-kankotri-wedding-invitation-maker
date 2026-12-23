import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';
import { weddingConfig } from '../config/wedding';

interface AudioControllerProps {
  autoPlayTrigger?: boolean;
}

export const AudioController: React.FC<AudioControllerProps> = ({ autoPlayTrigger }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    // Create and configure audio instance
    const audio = new Audio(weddingConfig.audio.src);
    audio.loop = weddingConfig.audio.loop;
    audio.preload = 'auto';
    audioRef.current = audio;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  // When autoPlayTrigger turns true (user tapped to open the invitation)
  useEffect(() => {
    if (autoPlayTrigger && audioRef.current && !hasInteracted) {
      setHasInteracted(true);
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch((err) => {
          console.warn('Autoplay audio was blocked by browser policy until manual interaction:', err);
        });
    }
  }, [autoPlayTrigger, hasInteracted]);

  const toggleAudio = () => {
    if (!audioRef.current) return;
    setHasInteracted(true);

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch((e) => console.error('Could not play audio:', e));
    }
  };

  return (
    <aside aria-label="સંગીત" className="fixed bottom-6 right-6 z-40">
      <div className="relative flex items-center gap-2">
        {/* Playing audio title pill */}
        {isPlaying && (
          <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#25040B]/90 backdrop-blur-md border border-[#D4AF37]/50 text-[#F7E2B5] text-xs font-serif shadow-xl animate-fade-in">
            <Music className="w-3.5 h-3.5 text-[#D4AF37] animate-bounce" />
            <span>{weddingConfig.audio.title}</span>
          </div>
        )}

        <button
          type="button"
          onClick={toggleAudio}
          aria-label={isPlaying ? 'સંગીત બંધ કરો' : 'સંગીત વગાડો'}
          title={isPlaying ? 'સંગીત બંધ કરો' : 'સંગીત વગાડો'}
          className={`relative group flex items-center justify-center w-14 h-14 rounded-full backdrop-blur-md transition-all duration-300 shadow-2xl border ${
            isPlaying
              ? 'bg-[#25040B]/95 border-[#D4AF37] text-[#D4AF37] ring-2 ring-[#D4AF37]/40 shadow-[#D4AF37]/30'
              : 'bg-[#1E0308]/85 border-[#D4AF37]/30 text-[#FFFDF9]/80 hover:text-white'
          }`}
        >
          {isPlaying ? (
            <>
              {/* Subtle expanding soundwaves ring */}
              <span className="absolute -inset-1.5 rounded-full border border-[#D4AF37]/50 animate-ping pointer-events-none opacity-30" />

              {/* Rotating golden vinyl grooves */}
              <div className="absolute inset-1 rounded-full border border-[#D4AF37]/20 animate-spin-slow pointer-events-none" />

              <Volume2 className="w-5 h-5 text-[#E0B278]" />
            </>
          ) : (
            <VolumeX className="w-5 h-5" />
          )}
        </button>
      </div>
    </aside>
  );
};
