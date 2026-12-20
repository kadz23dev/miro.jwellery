import { ArrowRight } from 'lucide-react';
import { RINGS, RingProduct } from '../data/rings';

interface HeroSectionProps {
  ringsRevealed: boolean;
  hoveredRing: RingProduct | null;
  selectedRing: RingProduct | null;
  onPreOrder: () => void;
}

export function HeroSection({
  ringsRevealed,
  hoveredRing,
  selectedRing,
  onPreOrder,
}: HeroSectionProps) {
  const displayRing = hoveredRing ?? selectedRing ?? RINGS[0];

  return (
    <section
      id="home"
      className="relative h-[180vh] sm:h-[200vh] w-full bg-transparent text-white pointer-events-none"
    >
      <div className="sticky top-0 h-[100dvh] w-full flex flex-col justify-between pt-20 sm:pt-28 pb-6 sm:pb-8 px-5 sm:px-10 lg:px-14 overflow-hidden">
        {/* Top Right Pre-Order Pill */}
        <div className="relative z-10 mx-auto w-full max-w-[1520px] flex items-center justify-end pt-2">
          <button
            type="button"
            onClick={onPreOrder}
            className={`pointer-events-auto inline-flex items-center rounded-full border border-white/25 bg-black/55 px-4 py-1.5 sm:px-5 sm:py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-white backdrop-blur-md transition-all duration-500 hover:bg-white hover:text-black focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white ${
              ringsRevealed ? 'opacity-100' : 'opacity-65'
            }`}
          >
            Pre-Order · ${displayRing.basePrice.toLocaleString()}
          </button>
        </div>

        {/* Centerpiece Spacer: Live 3D Ruby Close-Up -> Hover Video -> Selected Image */}
        <div className="flex-1" />

        {/* Bottom Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black via-black/75 to-transparent z-[1]"
        />

        {/* Bottom Bar matching Inspiration Layout */}
        <div className="relative z-10 mx-auto w-full max-w-[1520px] flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
          <div className="shrink-0">
            <span className="font-serif text-3xl sm:text-4xl font-normal tracking-[0.06em] text-white select-none">
              MIRA
            </span>
          </div>

          <p className="max-w-lg text-left md:text-center text-xs sm:text-[13px] font-light leading-[1.6] text-white/70">
            Mira Jewels brings you thoughtfully designed jewelry that blends modern
            aesthetics with meaningful details, made to shine with you every day.
          </p>

          <div className="pointer-events-auto flex items-center gap-2 shrink-0">
            <a
              href="#shop"
              className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-black transition-transform duration-200 hover:scale-[1.03] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              EXPLORE MORE
            </a>
            <a
              href="#shop"
              aria-label="Explore collection"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-black transition-transform duration-200 hover:translate-x-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
