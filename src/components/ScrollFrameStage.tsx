import { useEffect, useRef } from 'react';
import Lenis from 'lenis';

const SEQUENCES = [
  '01_diamond_ring',
  '02_diamond_ring_animation',
  '03_ruby_ring',
  '04_sculptural_ruby_ring',
  '05_diamond_solitaire_ring',
] as const;

const FRAMES_PER_SEQUENCE = 300;
export const TOTAL_FRAMES = SEQUENCES.length * FRAMES_PER_SEQUENCE; // 1500 frames

function getFrameUrl(globalIndex: number): string {
  const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, globalIndex));
  const seqIdx = Math.floor(clamped / FRAMES_PER_SEQUENCE);
  const localFrame = (clamped % FRAMES_PER_SEQUENCE) + 1;
  return `/frames/${SEQUENCES[seqIdx]}/frame_${String(localFrame).padStart(6, '0')}.jpg`;
}

interface ScrollFrameStageProps {
  /** Optional className for the fixed backdrop container */
  className?: string;
  /** Opacity multiplier (0-1) for blending under editorial content */
  opacity?: number;
}

export function ScrollFrameStage({
  className = '',
  opacity = 1,
}: ScrollFrameStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tiltWrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    // Smooth scroll with Lenis
    const lenis = prefersReducedMotion
      ? null
      : new Lenis({
          duration: 1.25,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
        });

    // Frame cache & prioritized loader
    const loadedFrames = new Map<number, HTMLImageElement>();
    const loadingSet = new Set<number>();
    const priorityQueue: number[] = [];
    let nextBackgroundIndex = 0;
    let activeRequests = 0;
    const MAX_CONCURRENT = 6;
    let destroyed = false;

    const enqueuePriority = (idx: number) => {
      if (
        idx < 0 ||
        idx >= TOTAL_FRAMES ||
        loadedFrames.has(idx) ||
        loadingSet.has(idx)
      ) {
        return;
      }
      if (!priorityQueue.includes(idx)) {
        priorityQueue.push(idx);
      }
    };

    const pumpQueue = () => {
      if (destroyed) return;
      while (activeRequests < MAX_CONCURRENT) {
        let nextIdx: number | undefined;

        while (priorityQueue.length > 0) {
          const candidate = priorityQueue.shift()!;
          if (!loadedFrames.has(candidate) && !loadingSet.has(candidate)) {
            nextIdx = candidate;
            break;
          }
        }

        if (nextIdx === undefined) {
          while (nextBackgroundIndex < TOTAL_FRAMES) {
            const candidate = nextBackgroundIndex++;
            if (!loadedFrames.has(candidate) && !loadingSet.has(candidate)) {
              nextIdx = candidate;
              break;
            }
          }
        }

        if (nextIdx === undefined) break;

        const targetIdx = nextIdx;
        loadingSet.add(targetIdx);
        activeRequests++;

        const img = new Image();
        img.decoding = 'async';
        img.src = getFrameUrl(targetIdx);

        const finish = (success: boolean) => {
          activeRequests--;
          loadingSet.delete(targetIdx);
          if (success && !destroyed) {
            loadedFrames.set(targetIdx, img);
          }
          if (!destroyed) {
            pumpQueue();
          }
        };

        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().then(
              () => finish(true),
              () => finish(true),
            );
          } else {
            finish(true);
          }
        };
        img.onerror = () => finish(false);
      }
    };

    // Seed immediate anchor keyframes across all 5 sequences (75 keyframes + frame 0)
    enqueuePriority(0);
    for (let i = 0; i < TOTAL_FRAMES; i += 20) {
      enqueuePriority(i);
    }
    enqueuePriority(TOTAL_FRAMES - 1);
    pumpQueue();

    // Find nearest loaded frame so canvas never flashes blank
    const findNearestLoaded = (target: number): HTMLImageElement | null => {
      const exact = loadedFrames.get(target);
      if (exact) return exact;

      for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
        const forward = target + offset;
        if (forward < TOTAL_FRAMES && loadedFrames.has(forward)) {
          return loadedFrames.get(forward)!;
        }
        const backward = target - offset;
        if (backward >= 0 && loadedFrames.has(backward)) {
          return loadedFrames.get(backward)!;
        }
      }
      return null;
    };

    // Resize handling
    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      canvas.width = Math.floor(viewW * dpr);
      canvas.height = Math.floor(viewH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Subtle 3D mouse parallax state
    let targetTiltX = 0;
    let targetTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      targetTiltY = nx * 4.5;
      targetTiltX = -ny * 3.5;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    // Scroll & render loop
    let currentProgress = 0;
    let lastDrawnFrame = -1;
    let lastDrawnAlpha = -1;
    let lastQueuedCenter = -1;
    let rafId = 0;

    const drawImageContained = (
      img: HTMLImageElement,
      scaleBoost: number,
      alpha: number,
    ) => {
      const iw = img.naturalWidth || 1080;
      const ih = img.naturalHeight || 1920;
      const scale = Math.min(viewW / iw, viewH / ih) * scaleBoost;
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (viewW - dw) * 0.5;
      const dy = (viewH - dh) * 0.5;

      ctx.globalAlpha = alpha;
      ctx.drawImage(img, dx, dy, dw, dh);
    };

    const tick = (time: number) => {
      if (destroyed) return;
      lenis?.raf(time);

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const targetProgress = Math.max(
        0,
        Math.min(1, window.scrollY / maxScroll),
      );

      if (prefersReducedMotion) {
        currentProgress = targetProgress;
      } else {
        currentProgress += (targetProgress - currentProgress) * 0.12;
      }

      const exactFrame = currentProgress * (TOTAL_FRAMES - 1);
      const frameA = Math.floor(exactFrame);
      const frameB = Math.min(TOTAL_FRAMES - 1, frameA + 1);
      const frac = exactFrame - frameA;

      // Prioritize frames around current scroll position
      if (Math.abs(frameA - lastQueuedCenter) >= 4) {
        lastQueuedCenter = frameA;
        for (let offset = 0; offset <= 18; offset++) {
          enqueuePriority(frameA + offset);
          if (offset > 0) enqueuePriority(frameA - offset);
        }
        pumpQueue();
      }

      // Smooth 3D tilt transform on the canvas container
      currentTiltX += (targetTiltX - currentTiltX) * 0.08;
      currentTiltY += (targetTiltY - currentTiltY) * 0.08;
      if (tiltWrapperRef.current && !prefersReducedMotion) {
        const scrollDepthScale = 1.02 + Math.sin(currentProgress * Math.PI) * 0.04;
        tiltWrapperRef.current.style.transform = `perspective(1400px) rotateX(${currentTiltX.toFixed(
          2,
        )}deg) rotateY(${currentTiltY.toFixed(2)}deg) scale(${scrollDepthScale.toFixed(4)})`;
      }

      const imgA = findNearestLoaded(frameA);
      const imgB =
        Math.floor(frameA / FRAMES_PER_SEQUENCE) ===
        Math.floor(frameB / FRAMES_PER_SEQUENCE)
          ? loadedFrames.get(frameB) ?? null
          : null;

      const roundedAlpha = Math.round(frac * 20) / 20;
      if (
        imgA &&
        (frameA !== lastDrawnFrame ||
          roundedAlpha !== lastDrawnAlpha ||
          !loadedFrames.has(frameA))
      ) {
        lastDrawnFrame = frameA;
        lastDrawnAlpha = roundedAlpha;

        ctx.globalAlpha = 1;
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, viewW, viewH);

        drawImageContained(imgA, 1, 1);

        if (imgB && frac > 0.05) {
          drawImageContained(imgB, 1, frac);
        }

        // Soft edge vignette so portrait frames blend seamlessly into pure black
        ctx.globalAlpha = 1;
        const edgeFade = ctx.createRadialGradient(
          viewW * 0.5,
          viewH * 0.5,
          Math.min(viewW, viewH) * 0.28,
          viewW * 0.5,
          viewH * 0.5,
          Math.max(viewW, viewH) * 0.65,
        );
        edgeFade.addColorStop(0, 'rgba(0, 0, 0, 0)');
        edgeFade.addColorStop(1, 'rgba(0, 0, 0, 0.72)');
        ctx.fillStyle = edgeFade;
        ctx.fillRect(0, 0, viewW, viewH);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      lenis?.destroy();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-0 overflow-hidden bg-black pointer-events-none select-none ${className}`}
      style={{ opacity }}
    >
      <div
        ref={tiltWrapperRef}
        className="h-full w-full will-change-transform"
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    </div>
  );
}
