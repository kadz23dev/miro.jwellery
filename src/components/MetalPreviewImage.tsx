import { useEffect, useRef, useState } from 'react';
import { MetalOption } from '../data/rings';
import { RingImage } from './RingImage';

interface MetalPreviewImageProps {
  src: string;
  alt: string;
  title?: string;
  metal: MetalOption;
  className?: string;
}

/**
 * Renders the jewelry piece and selectively shifts ONLY smooth neutral metallic
 * surfaces (low saturation + low local facet contrast) for 18k Champagne Gold
 * and 18k White Gold, leaving colored gemstones and faceted white diamonds intact.
 */
export function MetalPreviewImage({
  src,
  alt,
  title,
  metal,
  className = '',
}: MetalPreviewImageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(false);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    img.onload = () => {
      imgRef.current = img;
      setReady(true);
    };
  }, [src]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !ready) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const w = img.naturalWidth || 800;
    const h = img.naturalHeight || 800;
    const maxDim = 900;
    const scale = Math.min(1, maxDim / Math.max(w, h));
    const cw = Math.max(1, Math.round(w * scale));
    const ch = Math.max(1, Math.round(h * scale));

    canvas.width = cw;
    canvas.height = ch;
    ctx.drawImage(img, 0, 0, cw, ch);

    if (metal === '950 Platinum') return;

    try {
      const imageData = ctx.getImageData(0, 0, cw, ch);
      const data = imageData.data;
      const lumBuf = new Float32Array(cw * ch);

      for (let p = 0; p < cw * ch; p++) {
        const idx = p * 4;
        lumBuf[p] =
          0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      }

      for (let y = 1; y < ch - 1; y++) {
        for (let x = 1; x < cw - 1; x++) {
          const p = y * cw + x;
          const lum = lumBuf[p];
          if (lum < 14) continue;

          const i = p * 4;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const sat = (max - min) / (max + 1);

          // Protect colored gemstones (ruby, emerald)
          const satMask = Math.max(0, Math.min(1, 1 - (sat - 0.06) / 0.12));
          if (satMask <= 0) continue;

          // Protect bright white diamond highlights
          const sparkleGuard =
            lum > 180 ? Math.max(0, 1 - (lum - 180) / 45) : 1;
          if (sparkleGuard <= 0) continue;

          // Protect high-frequency diamond facets (sharp local contrast vs smooth metal)
          const avgNeighbor =
            (lumBuf[p - 2] +
              lumBuf[p + 2] +
              lumBuf[p - cw * 2] +
              lumBuf[p + cw * 2]) *
            0.25;
          const localContrast = Math.abs(lum - avgNeighbor);
          const smoothMetalGuard =
            localContrast > 10
              ? Math.max(0, 1 - (localContrast - 10) / 18)
              : 1;

          const mask = satMask * sparkleGuard * smoothMetalGuard;
          if (mask <= 0) continue;

          if (metal === '18k Champagne Gold') {
            const targetR = Math.min(255, r * 1.2);
            const targetG = Math.min(255, g * 0.95);
            const targetB = Math.max(0, b * 0.52);
            data[i] = r + (targetR - r) * mask;
            data[i + 1] = g + (targetG - g) * mask;
            data[i + 2] = b + (targetB - b) * mask;
          } else if (metal === '18k White Gold') {
            const targetR = Math.min(255, r * 1.05);
            const targetG = Math.min(255, g * 1.08);
            const targetB = Math.min(255, b * 1.15);
            data[i] = r + (targetR - r) * mask;
            data[i + 1] = g + (targetG - g) * mask;
            data[i + 2] = b + (targetB - b) * mask;
          }
        }
      }

      ctx.putImageData(imageData, 0, 0);
    } catch {
      // Fallback gracefully if canvas tainting occurs
    }
  }, [metal, ready]);

  if (!ready) {
    return (
      <RingImage src={src} alt={alt} title={title} className={className} />
    );
  }

  return <canvas ref={canvasRef} aria-label={alt} className={className} />;
}
