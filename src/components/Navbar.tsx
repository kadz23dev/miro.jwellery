import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { AmbientAudioToggle } from './AmbientAudioToggle';

interface NavbarProps {
  introLoaded: boolean;
  onResetToRuby: () => void;
  onConfigureActive: () => void;
  cartCount: number;
  onOpenCart: () => void;
}

export function Navbar({
  introLoaded,
  onResetToRuby,
  onConfigureActive,
  cartCount,
  onOpenCart,
}: NavbarProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-4 py-4 sm:px-8 lg:px-12 pointer-events-none">
      <div className="mx-auto flex max-w-[1520px] items-center justify-between gap-3 sm:gap-6">
        {/* Left: White Pill Brand Mark */}
        <button
          type="button"
          onClick={onResetToRuby}
          className="pointer-events-auto inline-flex items-center justify-center rounded-full bg-white px-5 py-2 font-serif text-base sm:text-lg font-medium tracking-[0.06em] text-black shadow-[0_8px_30px_rgba(255,255,255,0.12)] transition-transform duration-200 hover:scale-[1.03] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          MIRA
        </button>

        {/* Right: Circular Utility Icons + White Pill Cart Button */}
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-2.5 shrink-0">
          <AmbientAudioToggle ready={introLoaded} />

          <button
            type="button"
            onClick={onResetToRuby}
            title="Reset to Red Ruby start"
            aria-label="Reset to Red Ruby start"
            className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white/85 backdrop-blur-md transition-colors duration-200 hover:border-white hover:bg-white hover:text-black focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onConfigureActive}
            title="Configure active ring"
            aria-label="Configure active ring"
            className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white/85 backdrop-blur-md transition-colors duration-200 hover:border-white hover:bg-white hover:text-black focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center justify-center rounded-full bg-white px-4 py-2 sm:px-5 sm:py-2.5 text-[11px] font-medium tracking-[0.06em] text-black shadow-[0_8px_30px_rgba(255,255,255,0.12)] transition-transform duration-200 hover:scale-[1.03] tabular-nums whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Cart ({cartCount})
          </button>
        </div>
      </div>
    </header>
  );
}
