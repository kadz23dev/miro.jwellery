import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { RINGS, RingProduct } from '../data/rings';

interface OrnamentShowcaseStageProps {
  /** 0 -> 1 scroll progress through the hero intro close-up */
  introProgress: number;
  /** Ring currently hovered in selector (plays its preview video) */
  hoveredRing: RingProduct | null;
  /** Ring explicitly selected/clicked (shows its crisp image) */
  selectedRing: RingProduct | null;
}

function getSequenceFrameUrl(folder: string, frameIndex: number): string {
  const num = Math.max(1, frameIndex + 1);
  return `/frames/${folder}/frame_${String(num).padStart(6, '0')}.jpg`;
}

// Persistent frame cache across folders so hovering/scrubbing is instant
const folderFrameCache = new Map<string, Map<number, HTMLImageElement>>();
const folderLoadingSet = new Map<string, Set<number>>();

function getFolderCache(folder: string) {
  let map = folderFrameCache.get(folder);
  if (!map) {
    map = new Map<number, HTMLImageElement>();
    folderFrameCache.set(folder, map);
  }
  let loading = folderLoadingSet.get(folder);
  if (!loading) {
    loading = new Set<number>();
    folderLoadingSet.set(folder, loading);
  }
  return { map, loading };
}

export function OrnamentShowcaseStage({
  introProgress,
  hoveredRing,
  selectedRing,
}: OrnamentShowcaseStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tiltWrapperRef = useRef<HTMLDivElement | null>(null);
  const introProgressRef = useRef(introProgress);
  introProgressRef.current = introProgress;

  const isHoverPreview = hoveredRing !== null;
  const isSelectedImage = !isHoverPreview && selectedRing !== null;
  const activeCanvasRing = hoveredRing ?? RINGS[0]; // Red ruby ring for intro scroll close-up

  // Smooth scrolling via Lenis
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  // 3D Mouse Parallax Tilt + Scroll Close-up Depth
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      targetY = nx * 6.5;
      targetX = -ny * 4.5;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const tick = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      if (tiltWrapperRef.current) {
        tiltWrapperRef.current.style.transform = `perspective(1400px) rotateX(${currentX.toFixed(
          2,
        )}deg) rotateY(${currentY.toFixed(2)}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [hoveredRing, selectedRing]);

  // Canvas Engine: handles both (1) Ruby scroll close-up & (2) Hover preview video
  useEffect(() => {
    if (isSelectedImage) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const folder = activeCanvasRing.sequenceFolder ?? '04_sculptural_ruby_ring';
    const total = activeCanvasRing.frameCount ?? 300;
    const { map: loaded, loading } = getFolderCache(folder);
    const queue: number[] = [];
    let destroyed = false;
    let activeRequests = 0;
    const MAX_CONCURRENT = 8;

    const enqueue = (idx: number) => {
      if (idx < 0 || idx >= total || loaded.has(idx) || loading.has(idx)) return;
      if (!queue.includes(idx)) queue.push(idx);
    };

    const pump = () => {
      if (destroyed) return;
      while (activeRequests < MAX_CONCURRENT && queue.length > 0) {
        const idx = queue.shift()!;
        if (loaded.has(idx) || loading.has(idx)) continue;
        loading.add(idx);
        activeRequests++;

        const img = new Image();
        img.decoding = 'async';
        img.src = getSequenceFrameUrl(folder, idx);

        const done = (ok: boolean) => {
          activeRequests--;
          loading.delete(idx);
          if (ok && !destroyed) loaded.set(idx, img);
          if (!destroyed) pump();
        };

        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().then(() => done(true), () => done(true));
          } else {
            done(true);
          }
        };
        img.onerror = () => done(false);
      }
    };

    // Prioritize keyframes + initial frames immediately
    enqueue(0);
    for (let i = 0; i < Math.min(30, total); i++) enqueue(i);
    for (let i = 0; i < total; i += 12) enqueue(i);
    for (let i = 0; i < total; i++) enqueue(i);
    pump();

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

    const findNearest = (target: number): HTMLImageElement | null => {
      if (loaded.has(target)) return loaded.get(target)!;
      for (let d = 1; d < total; d++) {
        if (target - d >= 0 && loaded.has(target - d)) return loaded.get(target - d)!;
        if (target + d < total && loaded.has(target + d)) return loaded.get(target + d)!;
      }
      return null;
    };

    const drawAdaptive = (
      img: HTMLImageElement,
      alpha: number,
      coverBlend: number,
    ) => {
      const iw = img.naturalWidth || 1080;
      const ih = img.naturalHeight || 1920;
      const containScale = Math.min(viewW / iw, viewH / ih);
      const coverScale = Math.max(viewW / iw, viewH / ih);
      const scale = containScale + (coverScale - containScale) * coverBlend;
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (viewW - dw) * 0.5;
      const dy = (viewH - dh) * 0.5;
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, dx, dy, dw, dh);
    };

    let dampedScroll = introProgressRef.current;
    let hoverStartTime: number | null = null;
    let lastFrameDrawn = -1;
    let lastAlphaDrawn = -1;
    let lastBlendDrawn = -1;
    let rafId = 0;

    const tick = (now: number) => {
      if (destroyed) return;

      let exactFrame = 0;
      let coverBlend = 0;
      if (isHoverPreview) {
        if (hoverStartTime === null) hoverStartTime = now;
        const elapsed = (now - hoverStartTime) / 1000;
        exactFrame = (elapsed * 18) % total;
        coverBlend = 0.5;
      } else {
        dampedScroll += (introProgressRef.current - dampedScroll) * 0.06;
        exactFrame = Math.max(0, Math.min(total - 1, dampedScroll * (total - 1)));
        // Smooth bell curve: 0 (original) -> 1 (full screen cover while rotating) -> 0 (back to original)
        coverBlend = Math.sin(Math.max(0, Math.min(1, dampedScroll)) * Math.PI);
      }

      const frameA = Math.floor(exactFrame);
      const frameB = Math.min(total - 1, frameA + 1);
      const frac = exactFrame - frameA;

      const imgA = findNearest(frameA);
      const imgB = loaded.get(frameB) ?? null;
      const roundedFrac = Math.round(frac * 20) / 20;
      const roundedBlend = Math.round(coverBlend * 200) / 200;

      if (
        imgA &&
        (frameA !== lastFrameDrawn ||
          roundedFrac !== lastAlphaDrawn ||
          roundedBlend !== lastBlendDrawn ||
          !loaded.has(frameA))
      ) {
        lastFrameDrawn = frameA;
        lastAlphaDrawn = roundedFrac;
        lastBlendDrawn = roundedBlend;

        ctx.globalAlpha = 1;
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, viewW, viewH);

        drawAdaptive(imgA, 1, coverBlend);
        if (imgB && frac > 0.05) {
          drawAdaptive(imgB, frac, coverBlend);
        }

        ctx.globalAlpha = 1;
        const grad = ctx.createRadialGradient(
          viewW * 0.5,
          viewH * 0.5,
          Math.min(viewW, viewH) * 0.28,
          viewW * 0.5,
          viewH * 0.5,
          Math.max(viewW, viewH) * 0.64,
        );
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(0,0,0,0.85)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, viewW, viewH);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [activeCanvasRing, isHoverPreview, isSelectedImage]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden bg-black pointer-events-none select-none"
    >
      <div ref={tiltWrapperRef} className="relative h-full w-full will-change-transform">
        {/* Scroll Close-up & Hover Preview Video Canvas */}
        <canvas
          ref={canvasRef}
          className={`block h-full w-full transition-opacity duration-500 ${
            isSelectedImage ? 'opacity-0' : 'opacity-100'
          }`}
        />

        {/* Selected Ring Crisp Image */}
        <div
          className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ease-out ${
            isSelectedImage ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'
          }`}
        >
          {selectedRing ? (
            <img
              src={selectedRing.image}
              alt={selectedRing.alt}
              className="max-h-[82vh] max-w-[85vw] object-contain mix-blend-lighten"
            />
          ) : null}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_32%,rgba(0,0,0,0.82)_78%)]" />
        </div>
      </div>
    </div>
  );
}
