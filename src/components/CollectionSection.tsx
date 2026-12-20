import { useMemo, useState } from 'react';
import {
  LanguageCode,
  RINGS,
  RingCategory,
  RingProduct,
  TRANSLATIONS,
} from '../data/rings';
import { RingCardPreview } from './RingCardPreview';

type SortOrder = 'featured' | 'price-asc' | 'price-desc';

interface CollectionSectionProps {
  language: LanguageCode;
  category: RingCategory;
  onCategoryChange: (cat: RingCategory) => void;
  onConfigureRing: (ring: RingProduct) => void;
  onQuickAdd: (ring: RingProduct) => void;
}

export function CollectionSection({
  language,
  category,
  onCategoryChange,
  onConfigureRing,
  onQuickAdd,
}: CollectionSectionProps) {
  const [sortOrder, setSortOrder] = useState<SortOrder>('featured');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const t = TRANSLATIONS[language].shop;

  const filteredAndSorted = useMemo(() => {
    const base =
      category === 'all'
        ? RINGS
        : RINGS.filter((item) => item.category === category);

    if (sortOrder === 'price-asc') {
      return [...base].sort((a, b) => a.basePrice - b.basePrice);
    }
    if (sortOrder === 'price-desc') {
      return [...base].sort((a, b) => b.basePrice - a.basePrice);
    }
    return base;
  }, [category, sortOrder]);

  const filterOptions: { id: RingCategory; label: string }[] = [
    { id: 'all', label: t.all },
    { id: 'rings', label: 'Rings' },
    { id: 'earrings', label: 'Earrings' },
    { id: 'necklaces', label: 'Necklaces' },
    { id: 'bracelets', label: 'Bracelets' },
  ];

  return (
    <section
      id="shop"
      className="border-t border-white/10 bg-black/60 backdrop-blur-[2px] py-24 px-6 sm:px-10 lg:px-14"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Header + Interactive Category & Sort Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-white/10">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/45">
              {t.kicker}
            </p>
            <h2 className="mt-2 font-serif text-[clamp(2rem,3.4vw,3rem)] font-normal tracking-[-0.01em] text-white">
              {t.heading}
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 self-start lg:self-auto max-w-full">
            <div
              role="tablist"
              aria-label="Jewelry category filter"
              className="flex items-center gap-1.5 sm:gap-2 border border-white/15 bg-black/60 p-1 overflow-x-auto max-w-full"
            >
              {filterOptions.map((option) => {
                const active = category === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onCategoryChange(option.id)}
                    className={`px-3.5 py-2 text-[10px] sm:text-[11px] uppercase tracking-[0.14em] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white ${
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

            <select
              aria-label="Sort pieces"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              className="border border-white/15 bg-black/80 px-3.5 py-2.5 text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-white/85 focus:border-white focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredAndSorted.map((ring) => (
            <article
              key={ring.id}
              onMouseEnter={() => setHoveredId(ring.id)}
              onMouseLeave={() =>
                setHoveredId((curr) => (curr === ring.id ? null : curr))
              }
              className="group flex flex-col justify-between border border-white/10 bg-black/80 backdrop-blur-sm transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div>
                <div
                  onClick={() =>
                    setHoveredId((curr) => (curr === ring.id ? null : ring.id))
                  }
                  className="cursor-pointer"
                >
                  <RingCardPreview
                    ring={ring}
                    isHovered={hoveredId === ring.id}
                  />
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
