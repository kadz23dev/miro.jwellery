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
  const [fadingOut, setFadingOut] = useState(false);
  const [done, setDone] = useState(false);
  const endedRef = useRef(onVideoEnded);
  endedRef.current = onVideoEnded;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !active) return;

    video.currentTime = 0;
    video.muted = false;
    video.volume = 1;

    const playPromise = video.play();
    if (playPromise) {
      playPromise.catch(() => {
        // Fallback if browser still blocks unmuted play
        video.muted = true;
        video.play().catch(() => {
          triggerHandoff();
        });
      });
    }
  }, [active]);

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
      <video
        ref={videoRef}
        src="/assets/Ruby_ring_creation_animation_7fb0a58c_1080p.mp4"
        preload="auto"
        playsInline
        onEnded={triggerHandoff}
        onError={triggerHandoff}
        className="max-h-[86dvh] max-w-[94vw] w-auto h-auto object-contain"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_45%,rgba(0,0,0,0.75)_88%)]"
      />

      {/* Subtle Skip button */}
      {active && !fadingOut ? (
        <button
          type="button"
          onClick={() => {
            videoRef.current?.pause();
            triggerHandoff();
          }}
          className="absolute bottom-7 right-7 rounded-full border border-white/25 bg-black/55 px-5 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-white/85 backdrop-blur-md transition-colors hover:bg-white hover:text-black focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
        >
          Skip Intro
        </button>
      ) : null}
    </div>
  );
}
