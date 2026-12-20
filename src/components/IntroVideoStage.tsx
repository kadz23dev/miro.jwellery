import { useEffect, useRef, useState } from 'react';

interface IntroVideoStageProps {
  /** True once user clicks Enter Atelier on IntroLoader */
  active: boolean;
  /** Fires when the creation video finishes and hands off to the 3D scroll ring */
  onVideoEnded: () => void;
}

export function IntroVideoStage({
  active,
  onVideoEnded,
}: IntroVideoStageProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const bgVideoRef = useRef<HTMLVideoElement | null>(null);
  const [fadingOut, setFadingOut] = useState(false);
  const [done, setDone] = useState(false);
  const endedRef = useRef(onVideoEnded);
  endedRef.current = onVideoEnded;

  useEffect(() => {
    const video = videoRef.current;
    const bgVideo = bgVideoRef.current;
    if (!video || !active) return;

    video.currentTime = 0;
    video.muted = false;
    video.volume = 1;

    if (bgVideo) {
      bgVideo.currentTime = 0;
      bgVideo.muted = true;
    }

    const playPromise = video.play();
    bgVideo?.play().catch(() => {});

    if (playPromise) {
      playPromise.catch(() => {
        video.muted = true;
        video.play().catch(() => {
          triggerHandoff();
        });
      });
    }
  }, [active]);

  const syncBg = () => {
    const video = videoRef.current;
    const bg = bgVideoRef.current;
    if (video && bg && Math.abs(bg.currentTime - video.currentTime) > 0.12) {
      bg.currentTime = video.currentTime;
    }
  };

  const triggerHandoff = () => {
    if (fadingOut || done) return;
    setFadingOut(true);
    endedRef.current();
    window.setTimeout(() => {
      setDone(true);
    }, 850);
  };

  if (done) return null;

  return (
    <div
      className={`fixed inset-0 h-[100dvh] w-screen z-50 bg-black flex items-center justify-center overflow-hidden transition-opacity duration-700 ease-out ${
        active ? 'pointer-events-auto' : 'pointer-events-none opacity-0'
      } ${fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
    >
      {/* 16:9 Landscape Full-Bleed Ambient Motion Backdrop */}
      <video
        ref={bgVideoRef}
        src="/assets/Ruby_ring_creation_animation_7fb0a58c_1080p.mp4"
        preload="auto"
        muted
        playsInline
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover scale-110 blur-2xl opacity-65 brightness-90"
      />

      {/* Crisp Centerpiece Video Feathered Into the 16:9 Motion Backdrop */}
      <div
        className="relative z-10 h-full flex items-center justify-center"
        style={{
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 16%, black 84%, transparent 100%)',
          maskImage:
            'linear-gradient(to right, transparent 0%, black 16%, black 84%, transparent 100%)',
        }}
      >
        <video
          ref={videoRef}
          src="/assets/Ruby_ring_creation_animation_7fb0a58c_1080p.mp4"
          preload="auto"
          playsInline
          onTimeUpdate={syncBg}
          onEnded={triggerHandoff}
          onError={triggerHandoff}
          className="h-[100dvh] w-auto max-w-full object-contain"
        />
      </div>

      {/* Subtle Edge Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(circle_at_center,transparent_45%,rgba(0,0,0,0.72)_100%)]"
      />

      {/* Subtle Skip button */}
      {active && !fadingOut ? (
        <button
          type="button"
          onClick={() => {
            videoRef.current?.pause();
            bgVideoRef.current?.pause();
            triggerHandoff();
          }}
          className="absolute bottom-7 right-7 z-30 rounded-full border border-white/25 bg-black/55 px-5 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-white/85 backdrop-blur-md transition-colors hover:bg-white hover:text-black focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
        >
          Skip Intro
        </button>
      ) : null}
    </div>
  );
}
