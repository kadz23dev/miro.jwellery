import { HERO_RING_IMAGE, LanguageCode, TRANSLATIONS } from '../data/rings';
import { RingImage } from './RingImage';

interface AboutSectionProps {
  language: LanguageCode;
  onPreOrder: () => void;
}

const SPECIFICATIONS = [
  { label: 'Precious Alloy', value: '950 Fine Platinum (Pt950)' },
  { label: 'Center Stone', value: '2.40 ct Cushion Modified Brilliant' },
  { label: 'Color & Clarity', value: 'D Colorless · VVS1 Loupe-Clean' },
  { label: 'Setting Profile', value: '2.1 mm Tapered Architectural Arch' },
  { label: 'Provenance', value: 'GIA Dossier & Kimberley Certified' },
];

export function AboutSection({ language, onPreOrder }: AboutSectionProps) {
  const t = TRANSLATIONS[language].about;

  return (
    <section
      id="about"
      className="border-t border-white/10 bg-black/55 backdrop-blur-[2px] py-24 px-6 sm:px-10 lg:px-14"
    >
      <div className="mx-auto max-w-[1440px] grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
        {/* Left Macro Architecture Preview */}
        <div className="lg:col-span-6 border border-white/10 bg-black/40 flex items-center justify-center overflow-hidden min-h-[340px]">
          <RingImage
            src={HERO_RING_IMAGE}
            alt="Architectural profile of the 950 platinum solitaire setting"
            title="950 Platinum Craftsmanship"
            className="w-full h-full object-cover mix-blend-lighten"
          />
        </div>

        {/* Right Technical Dossier */}
        <div className="lg:col-span-6 flex flex-col justify-between bg-black/50 p-6 sm:p-8 border border-white/10">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/45">
              {t.kicker}
            </p>
            <h2 className="mt-2 font-serif text-[clamp(2rem,3.4vw,3rem)] font-normal text-white">
              {t.heading}
            </h2>
            <p className="mt-4 max-w-xl text-sm font-light leading-[1.7] text-white/60">
              {t.lead}
            </p>

            <dl className="mt-10 divide-y divide-white/10 border-y border-white/10">
              {SPECIFICATIONS.map((spec) => (
                <div
                  key={spec.label}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-6"
                >
                  <dt className="text-[11px] uppercase tracking-[0.16em] text-white/45">
                    {spec.label}
                  </dt>
                  <dd className="text-xs sm:text-sm font-normal text-white/90 tabular-nums">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-8">
            <button
              type="button"
              onClick={onPreOrder}
              className="border border-white/45 px-7 py-3 text-[10px] font-medium uppercase tracking-[0.22em] text-white transition-colors duration-200 hover:bg-white hover:text-black focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
            >
              {TRANSLATIONS[language].hero.cta}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
