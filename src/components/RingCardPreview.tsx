import { useEffect, useRef } from 'react';
import { RingProduct } from '../data/rings';
import { RingImage } from './RingImage';

interface RingCardPreviewProps {
  ring: RingProduct;
  isHovered: boolean;
}

// Shared per-folder frame cache so repeated hovers are instant
const cardFrameCache = new Map<string, Map<number, HTMLImageElement>>();
const cardLoadingSet = new Map<string, Set<number>>();

function getCache(folder: string) {
  let map = cardFrameCache.get(folder);
  if (!map) {
    map = new Map();
    cardFrameCache.set(folder, map);
  }
  let loading = cardLoadingSet.get(folder);
  if (!loading) {
    loading = new Set();
    cardLoadingSet.set(folder, loading);
  }
  return { map, loading };
}

function getFrameUrl(folder: string, idx: number): string {
  return `/frames/${folder}/frame_${String(idx + 1).padStart(6, '0')}.jpg`;
}

export function RingCardPreview({ ring, isHovered }: RingCardPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!isHovered) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const folder = ring.sequenceFolder;
    const total = ring.frameCount;
    const { map: loaded, loading } = getCache(folder);
    const queue: number[] = [];
    let destroyed = false;
    let activeRequests = 0;
    const MAX_CONCURRENT = 6;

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
        img.src = getFrameUrl(folder, idx);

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

    for (let i = 0; i < Math.min(30, total); i++) enqueue(i);
    for (let i = 0; i < total; i += 10) enqueue(i);
    for (let i = 0; i < total; i++) enqueue(i);
    pump();

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const findNearest = (target: number): HTMLImageElement | null => {
      if (loaded.has(target)) return loaded.get(target)!;
      for (let d = 1; d < total; d++) {
        if (target - d >= 0 && loaded.has(target - d)) return loaded.get(target - d)!;
        if (target + d < total && loaded.has(target + d)) return loaded.get(target + d)!;
      }
      return null;
    };

    let startTime: number | null = null;
    let rafId = 0;
    let lastFrame = -1;

    const tick = (now: number) => {
      if (destroyed) return;
      if (startTime === null) startTime = now;
      const elapsed = (now - startTime) / 1000;
      const frameIdx = Math.floor((elapsed * 45) % total);

      if (frameIdx !== lastFrame || !loaded.has(frameIdx)) {
        const img = findNearest(frameIdx);
        if (img) {
          lastFrame = frameIdx;
          const iw = img.naturalWidth || 1080;
          const ih = img.naturalHeight || 1920;
          // Cover-crop cleanly inside the 4:3 card frame
          const scale = Math.max(w / iw, h / ih);
          const dw = iw * scale;
          const dh = ih * scale;
          const dx = (w - dw) * 0.5;
          const dy = (h - dh) * 0.5;
          ctx.fillStyle = '#000000';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, dx, dy, dw, dh);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
    };
  }, [isHovered, ring.frameCount, ring.sequenceFolder]);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-black border-b border-white/10">
      <RingImage
        src={ring.image}
        alt={ring.alt}
        title={ring.name}
        className={`h-full w-full object-cover transition-all duration-500 ${
          isHovered ? 'opacity-0 scale-[1.03]' : 'opacity-100 group-hover:scale-[1.03]'
        }`}
      />
      <canvas
        ref={canvasRef}
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${
          isHovered ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <span
        className={`pointer-events-none absolute top-3 right-3 rounded-full border border-white/25 bg-black/70 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.16em] text-white/90 backdrop-blur-md transition-opacity duration-300 ${
          isHovered ? 'opacity-100' : 'opacity-0'
        }`}
      >
        3D Preview
      </span>
    </div>
  );
}
