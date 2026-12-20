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
 * Renders the jewelry piece and selectively shifts ONLY neutral metallic pixels
 * (low saturation, mid-range luminance) for 18k Champagne Gold / 18k White Gold,
 * leaving colored gemstones (ruby, emerald) and bright white diamond fire untouched.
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
    // Cap processing size for instant responsiveness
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

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;

        if (lum < 14) continue; // Keep pure black backdrop untouched

        const sat = (max - min) / (max + 1);
        // Only target neutral metallic surfaces (low saturation), fade out on colored gems
        const satMask = Math.max(0, Math.min(1, 1 - (sat - 0.08) / 0.14));
        if (satMask <= 0) continue;

        // Preserve bright white diamond specular sparkles (lum > 210)
        const sparkleGuard =
          lum > 210 ? Math.max(0, 1 - (lum - 210) / 40) : 1;
        const mask = satMask * sparkleGuard;
        if (mask <= 0) continue;

        if (metal === '18k Champagne Gold') {
          const targetR = Math.min(255, r * 1.18);
          const targetG = Math.min(255, g * 0.96);
          const targetB = Math.max(0, b * 0.56);
          data[i] = r + (targetR - r) * mask;
          data[i + 1] = g + (targetG - g) * mask;
          data[i + 2] = b + (targetB - b) * mask;
        } else if (metal === '18k White Gold') {
          const targetR = Math.min(255, r * 1.06);
          const targetG = Math.min(255, g * 1.08);
          const targetB = Math.min(255, b * 1.14);
          data[i] = r + (targetR - r) * mask;
          data[i + 1] = g + (targetG - g) * mask;
          data[i + 2] = b + (targetB - b) * mask;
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

  return (
    <canvas
      ref={canvasRef}
      aria-label={alt}
      className={className}
    />
  );
}
