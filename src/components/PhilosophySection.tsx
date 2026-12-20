import { LanguageCode, TRANSLATIONS } from '../data/rings';

interface PhilosophySectionProps {
  language: LanguageCode;
}

const PILLARS = [
  {
    index: '01.',
    title: 'Optical Geometry',
    body: 'Every facet angle and gallery curve is calibrated to minimize metal shadow, allowing ambient light to ignite the diamond from beneath.',
  },
  {
    index: '02.',
    title: 'Origin Transparency',
    body: 'Each rough crystal is traced from mine to atelier with independent GIA verification and 100% recycled 950 platinum casting.',
  },
  {
    index: '03.',
    title: 'Lifetime Stewardship',
    body: 'Complimentary ultrasonic conditioning, prong tension inspection, and bespoke resizing accompany every numbered Radiance edition.',
  },
];

export function PhilosophySection({ language }: PhilosophySectionProps) {
  const t = TRANSLATIONS[language].philosophy;

  return (
    <section
      id="philosophy"
      className="border-t border-white/10 bg-black/60 backdrop-blur-[2px] py-24 px-6 sm:px-10 lg:px-14"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="max-w-2xl">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/45">
            {t.kicker}
          </p>
          <h2 className="mt-3 font-serif text-[clamp(2.2rem,3.8vw,3.4rem)] font-normal leading-[1.08] text-white">
            {t.heading}
          </h2>
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-10 border-t border-white/10 pt-10">
          {PILLARS.map((pillar) => (
            <div key={pillar.index} className="space-y-3">
              <span className="block font-serif text-xl italic text-white/50 tabular-nums">
                {pillar.index}
              </span>
              <h3 className="text-sm font-medium uppercase tracking-[0.14em] text-white">
                {pillar.title}
              </h3>
              <p className="text-xs sm:text-sm font-light leading-[1.7] text-white/55">
                {pillar.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
