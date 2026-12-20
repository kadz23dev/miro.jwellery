import { useState } from 'react';
import {
  LanguageCode,
  RINGS,
  RingCategory,
  RingProduct,
  TRANSLATIONS,
} from '../data/rings';
import { RingCardPreview } from './RingCardPreview';

interface CollectionSectionProps {
  language: LanguageCode;
  onConfigureRing: (ring: RingProduct) => void;
  onQuickAdd: (ring: RingProduct) => void;
}

export function CollectionSection({
  language,
  onConfigureRing,
  onQuickAdd,
}: CollectionSectionProps) {
  const [filter, setFilter] = useState<RingCategory>('all');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const t = TRANSLATIONS[language].shop;

  const filteredRings =
    filter === 'all' ? RINGS : RINGS.filter((item) => item.category === filter);

  const filterOptions: { id: RingCategory; label: string }[] = [
    { id: 'all', label: t.all },
    { id: 'solitaires', label: t.solitaires },
    { id: 'bands', label: t.bands },
  ];

  return (
    <section
      id="shop"
      className="border-t border-white/10 bg-black/60 backdrop-blur-[2px] py-24 px-6 sm:px-10 lg:px-14"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Header + Interactive Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-white/10">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/45">
              {t.kicker}
            </p>
            <h2 className="mt-2 font-serif text-[clamp(2rem,3.4vw,3rem)] font-normal tracking-[-0.01em] text-white">
              {t.heading}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Ring category filter"
            className="flex items-center gap-1.5 sm:gap-2 border border-white/15 bg-black/60 p-1 self-start md:self-auto overflow-x-auto max-w-full"
          >
            {filterOptions.map((option) => {
              const active = filter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(option.id)}
                  className={`px-4 py-2 text-[11px] uppercase tracking-[0.14em] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white ${
                    active
                      ? 'bg-white text-black font-medium'
                      : 'text-white/60 hover:text-white font-light'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredRings.map((ring) => (
            <article
              key={ring.id}
              onMouseEnter={() => setHoveredId(ring.id)}
              onMouseLeave={() => setHoveredId((curr) => (curr === ring.id ? null : curr))}
              className="group flex flex-col justify-between border border-white/10 bg-black/80 backdrop-blur-sm transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div>
                <div
                  onClick={() =>
                    setHoveredId((curr) => (curr === ring.id ? null : ring.id))
                  }
                  className="cursor-pointer"
                >
                  <RingCardPreview ring={ring} isHovered={hoveredId === ring.id} />
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-white/45">
                    <span>{ring.defaultCarat}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ring.clarity}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ring.certification}</span>
                  </div>

                  <h3 className="mt-2.5 font-serif text-2xl font-normal text-white">
                    {ring.name}
                  </h3>

                  <p className="mt-2 text-xs font-light leading-relaxed text-white/55">
                    {ring.description}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-4 border-t border-white/[0.06] flex items-center justify-between gap-4">
                <span className="text-sm font-medium tracking-[0.04em] text-white tabular-nums">
                  ${ring.basePrice.toLocaleString()}
                </span>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onConfigureRing(ring)}
                    className="border border-white/25 px-3.5 py-2 text-[10px] uppercase tracking-[0.16em] text-white/80 transition-colors duration-200 hover:border-white hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
                  >
                    {t.configure}
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickAdd(ring)}
                    className="bg-white px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-black transition-colors duration-200 hover:bg-white/85 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
                  >
                    {t.quickAdd}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
