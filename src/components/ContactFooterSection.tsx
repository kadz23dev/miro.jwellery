import { FormEvent, useState } from 'react';
import { Check } from 'lucide-react';
import { LanguageCode, RINGS, TRANSLATIONS } from '../data/rings';

interface ContactFooterSectionProps {
  language: LanguageCode;
}

export function ContactFooterSection({ language }: ContactFooterSectionProps) {
  const t = TRANSLATIONS[language].contact;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [piece, setPiece] = useState(RINGS[0].name);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  return (
    <footer
      id="contact"
      className="border-t border-white/10 bg-black pt-24 pb-12 px-6 sm:px-10 lg:px-14"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-20 border-b border-white/10">
          <div className="lg:col-span-5">
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/45">
              {t.kicker}
            </p>
            <h2 className="mt-2 font-serif text-[clamp(2rem,3.4vw,3rem)] font-normal text-white">
              {t.heading}
            </h2>
            <p className="mt-4 max-w-md text-sm font-light leading-[1.7] text-white/55">
              {t.subtitle}
            </p>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div className="border border-white/20 p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <Check className="h-5 w-5 text-white mt-0.5 shrink-0" />
                  <div>
                    <h3 className="text-sm font-medium uppercase tracking-[0.14em] text-white">
                      Concierge Request Received
                    </h3>
                    <p className="mt-1.5 text-xs font-light text-white/60">
                      Thank you, {name}. Our atelier specialist will send private viewing availability for {piece} to {email}.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                  }}
                  className="border border-white/30 px-4 py-2 text-[10px] uppercase tracking-[0.16em] text-white hover:bg-white hover:text-black transition-colors whitespace-nowrap self-start"
                >
                  New Request
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 sm:grid-cols-2 gap-6"
              >
                <div>
                  <label
                    htmlFor="concierge-name"
                    className="block text-[10px] uppercase tracking-[0.18em] text-white/50"
                  >
                    Full Name
                  </label>
                  <input
                    id="concierge-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Claire Laurent"
                    className="mt-2 w-full border border-white/20 bg-black px-4 py-3 text-sm text-white placeholder:text-white/25 focus:border-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="concierge-email"
                    className="block text-[10px] uppercase tracking-[0.18em] text-white/50"
                  >
                    Email Address
                  </label>
                  <input
                    id="concierge-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="claire@domain.com"
                    className="mt-2 w-full border border-white/20 bg-black px-4 py-3 text-sm text-white placeholder:text-white/25 focus:border-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="concierge-piece"
                    className="block text-[10px] uppercase tracking-[0.18em] text-white/50"
                  >
                    Piece of Interest
                  </label>
                  <select
                    id="concierge-piece"
                    value={piece}
                    onChange={(e) => setPiece(e.target.value)}
                    className="mt-2 w-full border border-white/20 bg-black px-4 py-3 text-sm text-white focus:border-white focus:outline-none"
                  >
                    {RINGS.map((ring) => (
                      <option key={ring.id} value={ring.name} className="bg-black text-white">
                        {ring.name} — {ring.subtitle}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="border border-white/45 bg-transparent px-7 py-3 text-[10px] font-medium uppercase tracking-[0.22em] text-white transition-colors duration-200 hover:bg-white hover:text-black focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
                  >
                    {t.submit}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Quiet Footer Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] font-light tracking-[0.08em] text-white/45">
          <div className="flex items-center gap-6">
            <span className="font-serif text-base text-white">Blue Nile</span>
            <span>© 2026 Blue Nile Atelier</span>
          </div>

          <div className="flex items-center gap-6">
            <a href="#home" className="hover:text-white transition-colors">
              {TRANSLATIONS[language].nav.home}
            </a>
            <a href="#shop" className="hover:text-white transition-colors">
              {TRANSLATIONS[language].nav.shop}
            </a>
            <a href="#about" className="hover:text-white transition-colors">
              {TRANSLATIONS[language].nav.about}
            </a>
            <a href="#philosophy" className="hover:text-white transition-colors">
              {TRANSLATIONS[language].nav.philosophy}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
