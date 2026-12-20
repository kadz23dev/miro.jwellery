import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import {
  CARAT_PRICE_MULTIPLIERS,
  METAL_PRICE_DELTAS,
  MetalOption,
  RING_SIZES,
  RingCategory,
  RingProduct,
} from '../data/rings';
import { RingImage } from './RingImage';

interface PreOrderModalProps {
  ring: RingProduct | null;
  onClose: () => void;
  onReserve: (config: {
    ring: RingProduct;
    metal: MetalOption;
    carat: string;
    size: string;
    engraving: string;
    unitPrice: number;
  }) => void;
}

const METALS: MetalOption[] = [
  '950 Platinum',
  '18k White Gold',
  '18k Champagne Gold',
];

const CARATS = ['1.5 ct', '2.0 ct', '2.4 ct'];

const METAL_FILTERS: Record<MetalOption, string> = {
  '950 Platinum': 'brightness(1.02) contrast(1.05) saturate(1)',
  '18k White Gold': 'brightness(1.14) contrast(0.98) saturate(0.72)',
  '18k Champagne Gold':
    'sepia(0.58) saturate(1.9) hue-rotate(-14deg) brightness(1.06) contrast(1.05)',
};

const CARAT_SCALES: Record<string, string> = {
  '1.5 ct': 'scale-[0.96]',
  '2.0 ct': 'scale-100',
  '2.4 ct': 'scale-[1.06]',
};

const CATEGORY_FIT: Record<
  Exclude<RingCategory, 'all'>,
  {
    sizeLabel: string;
    engraveLabel: string;
    options: { value: string; label: string }[];
  }
> = {
  rings: {
    sizeLabel: 'Ring Size (US)',
    engraveLabel: 'Inner Band Engraving',
    options: RING_SIZES.map((s) => ({ value: s, label: `Size ${s}` })),
  },
  earrings: {
    sizeLabel: 'Backing Style',
    engraveLabel: 'Post / Clasp Engraving',
    options: [
      { value: 'Locking Post', label: 'Secure Locking Post' },
      { value: 'French Wire', label: 'French Wire' },
      { value: 'Hinged Snap', label: 'Hinged Snap' },
    ],
  },
  necklaces: {
    sizeLabel: 'Collar Length',
    engraveLabel: 'Clasp Engraving',
    options: [
      { value: '15 in', label: '15 in (Choker)' },
      { value: '16 in', label: '16 in (Collar)' },
      { value: '17 in', label: '17 in (Princess)' },
      { value: '18 in', label: '18 in (Classic)' },
    ],
  },
  bracelets: {
    sizeLabel: 'Wrist Size',
    engraveLabel: 'Inner Cuff Engraving',
    options: [
      { value: 'Small (6.0")', label: 'Small · 6.0"' },
      { value: 'Medium (6.5")', label: 'Medium · 6.5"' },
      { value: 'Large (7.0")', label: 'Large · 7.0"' },
    ],
  },
};

export function PreOrderModal({ ring, onClose, onReserve }: PreOrderModalProps) {
  const [metal, setMetal] = useState<MetalOption>('950 Platinum');
  const [carat, setCarat] = useState<string>(ring?.defaultCarat ?? '2.4 ct');
  const fitConfig = ring ? CATEGORY_FIT[ring.category] : CATEGORY_FIT.rings;
  const [size, setSize] = useState<string>(
    ring?.category === 'rings' ? '6' : fitConfig.options[0].value,
  );
  const [engraving, setEngraving] = useState<string>('');

  useEffect(() => {
    if (!ring) return;
    setCarat(ring.defaultCarat);
    setSize(
      ring.category === 'rings'
        ? '6'
        : CATEGORY_FIT[ring.category].options[0].value,
    );
  }, [ring]);

  const computedPrice = useMemo(() => {
    if (!ring) return 0;
    const baseMultiplier = CARAT_PRICE_MULTIPLIERS[ring.defaultCarat] ?? 1;
    const selectedMultiplier = CARAT_PRICE_MULTIPLIERS[carat] ?? 1;
    const scaled = Math.round(
      (ring.basePrice / baseMultiplier) * selectedMultiplier,
    );
    return Math.max(1200, scaled + METAL_PRICE_DELTAS[metal]);
  }, [ring, carat, metal]);

  if (!ring) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preorder-title"
    >
      <div className="relative w-full max-w-4xl border border-white/20 bg-black text-white grid grid-cols-1 md:grid-cols-12 overflow-hidden max-h-[92dvh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close configurator"
          className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center text-white/60 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left Image Pane with Live Metal & Carat Visual Preview */}
        <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-white/10 bg-black flex flex-col justify-between">
          <div className="relative flex-1 min-h-[260px] sm:min-h-[320px] md:min-h-[380px] w-full flex items-center justify-center overflow-hidden bg-black">
            <div
              className={`h-full w-full transition-all duration-500 ease-out ${
                CARAT_SCALES[carat] ?? 'scale-100'
              }`}
              style={{ filter: METAL_FILTERS[metal] }}
            >
              <RingImage
                src={ring.image}
                alt={ring.alt}
                title={ring.name}
                className="h-full w-full object-cover object-center mix-blend-lighten"
              />
            </div>

            {/* Subtle Metallic Tint Overlay */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 transition-opacity duration-500 mix-blend-color ${
                metal === '18k Champagne Gold'
                  ? 'bg-amber-300/25 opacity-100'
                  : metal === '18k White Gold'
                    ? 'bg-slate-200/15 opacity-100'
                    : 'opacity-0'
              }`}
            />

            <span className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-white/20 bg-black/75 px-3 py-1 text-[9px] font-medium uppercase tracking-[0.16em] text-white/90 backdrop-blur-md">
              {metal} · {carat}
            </span>
          </div>

          <div className="p-6 border-t border-white/10 space-y-1.5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-white/45">
              {ring.certification} · {ring.clarity} · {ring.colorGrade}
            </p>
            <p className="text-xs font-light text-white/60">
              Hand-finished to order. Estimated atelier dispatch in 14 business days.
            </p>
          </div>
        </div>

        {/* Right Controls Pane */}
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/45">
              Bespoke Pre-Order
            </p>
            <h2
              id="preorder-title"
              className="mt-1 font-serif text-3xl font-normal text-white"
            >
              {ring.name}
            </h2>

            {/* Metal Selector */}
            <div className="mt-6">
              <span className="block text-[10px] uppercase tracking-[0.18em] text-white/50">
                Precious Metal
              </span>
              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                {METALS.map((option) => {
                  const active = metal === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setMetal(option)}
                      className={`border px-3 py-2.5 text-[11px] tracking-[0.06em] transition-colors text-center ${
                        active
                          ? 'border-white bg-white text-black font-medium'
                          : 'border-white/20 text-white/70 hover:border-white/50'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Carat Selector */}
            <div className="mt-5">
              <span className="block text-[10px] uppercase tracking-[0.18em] text-white/50">
                Carat Weight
              </span>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {CARATS.map((option) => {
                  const active = carat === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setCarat(option)}
                      className={`border px-3 py-2.5 text-[11px] tracking-[0.08em] tabular-nums transition-colors ${
                        active
                          ? 'border-white bg-white text-black font-medium'
                          : 'border-white/20 text-white/70 hover:border-white/50'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category-Specific Fit + Engraving */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="piece-size-select"
                  className="block text-[10px] uppercase tracking-[0.18em] text-white/50"
                >
                  {fitConfig.sizeLabel}
                </label>
                <select
                  id="piece-size-select"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="mt-2 w-full border border-white/20 bg-black px-3.5 py-2.5 text-xs text-white tabular-nums focus:border-white focus:outline-none"
                >
                  {fitConfig.options.map((opt) => (
                    <option
                      key={opt.value}
                      value={opt.value}
                      className="bg-black text-white"
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="piece-engraving-input"
                  className="block text-[10px] uppercase tracking-[0.18em] text-white/50"
                >
                  {fitConfig.engraveLabel}
                </label>
                <input
                  id="piece-engraving-input"
                  type="text"
                  maxLength={24}
                  value={engraving}
                  onChange={(e) => setEngraving(e.target.value)}
                  placeholder="Optional initials or date"
                  className="mt-2 w-full border border-white/20 bg-black px-3.5 py-2.5 text-xs text-white placeholder:text-white/25 focus:border-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="block text-[10px] uppercase tracking-[0.16em] text-white/45">
                Allocation Total
              </span>
              <span className="text-xl font-normal tracking-[0.04em] text-white tabular-nums">
                ${computedPrice.toLocaleString()}
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                onReserve({
                  ring,
                  metal,
                  carat,
                  size,
                  engraving: engraving.trim(),
                  unitPrice: computedPrice,
                })
              }
              className="bg-white px-7 py-3 text-[10px] font-medium uppercase tracking-[0.22em] text-black transition-colors hover:bg-white/85 whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
            >
              Add to Bag
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
