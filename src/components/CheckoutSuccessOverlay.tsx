import { useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { CartItem } from '../data/rings';

interface CheckoutSuccessOverlayProps {
  clientName: string;
  clientEmail: string;
  orderCode: string;
  items: CartItem[];
  onClose: () => void;
}

export function CheckoutSuccessOverlay({
  clientName,
  clientEmail,
  orderCode,
  items,
  onClose,
}: CheckoutSuccessOverlayProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Only play packing videos belonging to the exact checked-out products
  const packingQueue = useMemo(() => {
    const seen = new Set<string>();
    const list: { name: string; src: string }[] = [];
    for (const item of items) {
      const src = item.ring.checkoutVideo;
      if (src && !seen.has(src)) {
        seen.add(src);
        list.push({ name: item.ring.name, src });
      }
    }
    return list;
  }, [items]);

  const [queueIndex, setQueueIndex] = useState(0);
  const [phase, setPhase] = useState<'packing' | 'success'>(
    packingQueue.length > 0 ? 'packing' : 'success',
  );

  const currentVideo = packingQueue[queueIndex];

  useEffect(() => {
    if (phase !== 'packing' || !currentVideo) return;
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.play().catch(() => {
      handleVideoStepEnd();
    });
  }, [phase, queueIndex, currentVideo]);

  const handleVideoStepEnd = () => {
    if (queueIndex + 1 < packingQueue.length) {
      setQueueIndex((i) => i + 1);
    } else {
      setPhase('success');
    }
  };

  const total = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Order Packing and Confirmation"
      className="fixed inset-0 z-[100] h-[100dvh] w-screen bg-black text-white flex items-center justify-center overflow-hidden"
    >
      {/* Phase 1: Full-Screen Product-Specific Packing Video(s) */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-700 ease-out ${
          phase === 'packing'
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="relative h-full w-full flex items-center justify-center"
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 75% 92% at 50% 50%, black 62%, transparent 100%)',
            maskImage:
              'radial-gradient(ellipse 75% 92% at 50% 50%, black 62%, transparent 100%)',
          }}
        >
          {currentVideo ? (
            <video
              key={currentVideo.src}
              ref={videoRef}
              src={currentVideo.src}
              playsInline
              muted
              preload="auto"
              onEnded={handleVideoStepEnd}
              onError={handleVideoStepEnd}
              className="h-[100dvh] w-auto max-w-full object-contain"
            />
          ) : null}
        </div>

        {currentVideo ? (
          <div className="pointer-events-none absolute bottom-10 inset-x-0 flex flex-col items-center gap-2 text-center px-6">
            <span className="rounded-full border border-white/20 bg-black/65 px-5 py-2 text-[10px] font-medium uppercase tracking-[0.22em] text-white/90 backdrop-blur-md">
              Packing {currentVideo.name}
            </span>
          </div>
        ) : null}
      </div>

      {/* Phase 2: Elegant Circular Purchase Successful Reveal */}
      <div
        className={`relative z-10 max-w-md w-full mx-4 flex flex-col items-center text-center transition-all duration-700 ease-out ${
          phase === 'success'
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-95 translate-y-4 pointer-events-none'
        }`}
      >
        {/* Elegant Circular Seal */}
        <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-white/35 bg-white/[0.03] shadow-[0_0_60px_rgba(255,255,255,0.12)]">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/60 bg-white text-black">
            <Check className="h-9 w-9 stroke-[1.75]" />
          </div>
        </div>

        <p className="mt-7 text-[10px] font-medium uppercase tracking-[0.28em] text-white/50">
          Atelier Allocation · {orderCode}
        </p>

        <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-normal tracking-[-0.01em] text-white">
          Purchase Successful
        </h2>

        <p className="mt-3 text-xs sm:text-sm font-light leading-relaxed text-white/65">
          Thank you, <span className="text-white">{clientName}</span>. Your{' '}
          {items.length === 1 ? 'piece has' : `${items.length} pieces have`} been
          sealed in the MIRA presentation box and dispatched to{' '}
          <span className="text-white/90">{clientEmail}</span>.
        </p>

        {/* Itemized Checked Pieces */}
        <ul className="mt-6 w-full divide-y divide-white/10 border-y border-white/15 text-left max-h-44 overflow-y-auto">
          {items.map((item) => (
            <li
              key={item.cartKey}
              className="py-3 flex items-center justify-between gap-3 text-xs"
            >
              <span className="flex items-center gap-3 min-w-0">
                <img
                  src={item.ring.image}
                  alt={item.ring.name}
                  className="h-9 w-9 shrink-0 object-cover border border-white/15"
                />
                <span className="truncate text-white/90">
                  {item.ring.name} ({item.metal} · {item.carat}) ×{' '}
                  {item.quantity}
                </span>
              </span>
              <span className="tabular-nums text-white/75 shrink-0">
                ${(item.unitPrice * item.quantity).toLocaleString()}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4 w-full flex items-center justify-between text-xs uppercase tracking-[0.16em] text-white/55">
          <span>Total Allocation</span>
          <span className="text-sm font-medium text-white tabular-nums">
            ${total.toLocaleString()}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-8 rounded-full bg-white px-8 py-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-black shadow-[0_8px_30px_rgba(255,255,255,0.16)] transition-transform duration-200 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Continue Exploring
        </button>
      </div>
    </div>
  );
}
