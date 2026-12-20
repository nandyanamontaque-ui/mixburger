import { useState } from 'react';
import { Flame } from 'lucide-react';

interface FoodImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function FoodImage({ src, alt, className = '' }: FoodImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#27272A] to-[#141416] text-white/80 p-4 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Flame className="w-7 h-7 text-[#C8321E] mb-2" />
        <span className="font-display text-lg font-bold tracking-wide text-center leading-tight">
          {alt}
        </span>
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
