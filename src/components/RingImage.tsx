import { useState } from 'react';
import { Gem } from 'lucide-react';

interface RingImageProps {
  src: string;
  alt: string;
  className?: string;
  title?: string;
}

export function RingImage({ src, alt, className = '', title }: RingImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-b from-zinc-950 to-black border border-white/10 text-white/50 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Gem className="h-8 w-8 stroke-[1.25] text-white/40" />
        {title ? (
          <span className="mt-3 text-[11px] uppercase tracking-[0.2em] text-white/60">
            {title}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
