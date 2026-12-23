import { useState, useEffect } from 'react';

export interface CountdownTime {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
  formatted: {
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
  };
}

const toGujaratiDigits = (value: number): string =>
  String(value).padStart(2, '0').replace(/[0-9]/g, (d) => '૦૧૨૩૪૫૬૭૮૯'[Number(d)]);

export function useCountdown(targetDateIso: string): CountdownTime {
  const calculateRemaining = (): CountdownTime => {
    const target = new Date(targetDateIso).getTime();
    const now = new Date().getTime();
    const diff = target - now;

    if (diff <= 0) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        isExpired: true,
        formatted: {
          days: "૦૦",
          hours: "૦૦",
          minutes: "૦૦",
          seconds: "૦૦"
        }
      };
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    return {
      days,
      hours,
      minutes,
      seconds,
      isExpired: false,
      formatted: {
        days: toGujaratiDigits(days),
        hours: toGujaratiDigits(hours),
        minutes: toGujaratiDigits(minutes),
        seconds: toGujaratiDigits(seconds)
      }
    };
  };

  const [timeLeft, setTimeLeft] = useState<CountdownTime>(calculateRemaining);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateRemaining());
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDateIso]);

  return timeLeft;
}
