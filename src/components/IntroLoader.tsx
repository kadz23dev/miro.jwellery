import { useEffect, useRef, useState } from 'react';
import { Gem } from 'lucide-react';
import { unlockAtelierAudio } from './AmbientAudioToggle';

interface IntroLoaderProps {
  onComplete: () => void;
}

export function IntroLoader({ onComplete }: IntroLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [readyToEnter, setReadyToEnter] = useState(false);
  const [exiting, setExiting] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    // Preload initial frames of the hero Sculptural Ruby Infinity ring
    for (let i = 1; i <= 18; i++) {
      const img = new Image();
      img.src = `/frames/04_sculptural_ruby_ring/frame_${String(i).padStart(6, '0')}.jpg`;
    }

    const duration = 2000;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setReadyToEnter(true);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleEnter = () => {
    if (!readyToEnter || exiting) return;
    unlockAtelierAudio();
    setExiting(true);
    window.setTimeout(() => onCompleteRef.current(), 450);
  };

  const stageText =
    progress < 35
      ? 'Calibrating 950 Platinum'
      : progress < 75
        ? 'Illuminating Crimson Ruby'
        : progress < 100
          ? 'Preparing 3D Stage'
          : 'Atelier Ready';

  return (
    <div
      onClick={handleEnter}
      aria-live="polite"
      aria-label="Loading MIRA Atelier"
      className={`fixed inset-0 h-[100dvh] w-screen z-[100] flex flex-col items-center justify-center bg-black text-white transition-all duration-700 ease-out ${
        readyToEnter ? 'cursor-pointer' : ''
      } ${
        exiting
          ? 'opacity-0 -translate-y-4 pointer-events-none'
          : 'opacity-100 translate-y-0'
      }`}
    >
      {/* Subtle ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.06)_0%,rgba(0,0,0,0)_55%)]"
      />

      <div className="relative flex flex-col items-center gap-7 px-6 text-center">
        {/* Animated Diamond Emblem */}
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-white/[0.03]">
          <Gem className="h-7 w-7 stroke-[1.2] text-white animate-pulse" />
        </div>

        <div className="space-y-2">
          <span className="block font-serif text-5xl sm:text-6xl font-normal tracking-[0.16em] text-white">
            MIRA
          </span>
          <p className="text-[10px] font-light uppercase tracking-[0.3em] text-white/45">
            Fine 3D Jewelry Atelier
          </p>
        </div>

        <div className="w-56 sm:w-72 space-y-2.5 pt-2">
          <div className="h-[2px] w-full bg-white/15 overflow-hidden rounded-full">
            <div
              className="h-full bg-white transition-[width] duration-75 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] font-light uppercase tracking-[0.2em] text-white/55 tabular-nums">
            <span>{stageText}</span>
            <span>{progress}%</span>
          </div>
        </div>

        <div
          className={`pt-2 transition-all duration-500 ${
            readyToEnter
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-2 pointer-events-none'
          }`}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleEnter();
            }}
            className="rounded-full bg-white px-7 py-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-black shadow-[0_0_30px_rgba(255,255,255,0.2)] transition-transform duration-200 hover:scale-[1.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Enter Atelier
          </button>
        </div>
      </div>
    </div>
  );
}
