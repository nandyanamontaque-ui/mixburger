export const MIX_LOGO_SRC =
  '/assets/branding/mix-logo-compact.svg';

export type MixLogoVariant = 'disc' | 'icon' | 'wordmark' | 'seal' | 'oval';
export type MixLogoTone = 'orange' | 'black' | 'cream';

interface MixLogoProps {
  variant?: MixLogoVariant;
  tone?: MixLogoTone;
  className?: string;
}

/**
 * Displays the user's attached Concept B "Óvalo 1991" MIX Burger & Pizza logo
 * (crossed pizza peel + burger spatula forming the X).
 * Designed to sit seamlessly on #0E0B09 dark surfaces.
 */
export function MixLogo({ className = 'h-14 w-auto' }: MixLogoProps) {
  return (
    <img
      src={MIX_LOGO_SRC}
      width={1199}
      height={650}
      alt="MIX Burger & Pizza · Desde 1991 · Mar del Plata"
      referrerPolicy="no-referrer"
      className={`object-contain select-none ${className}`}
    />
  );
}

/**
 * El sello Gigante — Mostaza (#FFC53D) starburst sticker for Gigantes.
 * Brand rule: small sticker accent only, never big areas.
 */
export function MixGiantSeal({ className = 'w-20 h-20' }: { className?: string }) {
  const points: string[] = [];
  const teeth = 22;
  for (let i = 0; i < teeth * 2; i++) {
    const angle = (i * Math.PI) / teeth - Math.PI / 2;
    const r = i % 2 === 0 ? 48 : 42.5;
    const x = 50 + r * Math.cos(angle);
    const y = 50 + r * Math.sin(angle);
    points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="Gigante de verdad"
    >
      <polygon points={points.join(' ')} fill="#FFC53D" />
      <g transform="rotate(-8 50 50)">
        <text
          x="50"
          y="48"
          textAnchor="middle"
          fill="#151110"
          fontFamily="'Anton', 'Barlow Condensed', sans-serif"
          fontSize="20"
          letterSpacing="0.5"
        >
          GIGANTE
        </text>
        <text
          x="50"
          y="63"
          textAnchor="middle"
          fill="#151110"
          fontFamily="'Barlow Condensed', sans-serif"
          fontWeight="800"
          fontSize="11"
          letterSpacing="1.2"
        >
          DE VERDAD
        </text>
      </g>
    </svg>
  );
}

/**
 * El óvalo — Retired oval shape sticker: "COMEN DOS." + Tomate "O NO."
 */
export function MixOvalSticker({ className = 'h-14 w-auto' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 210 104"
      className={className}
      role="img"
      aria-label="Comen dos. O no."
    >
      <ellipse cx="105" cy="52" rx="102" ry="49" fill="#F6EBD9" />
      <ellipse
        cx="105"
        cy="52"
        rx="92"
        ry="40"
        fill="none"
        stroke="#151110"
        strokeWidth="3.5"
      />
      <text
        x="105"
        y="48"
        textAnchor="middle"
        fill="#151110"
        fontFamily="'Anton', 'Barlow Condensed', sans-serif"
        fontSize="25"
        letterSpacing="0.6"
      >
        COMEN DOS.
      </text>
      <text
        x="105"
        y="76"
        textAnchor="middle"
        fill="#D6361F"
        fontFamily="'Anton', 'Barlow Condensed', sans-serif"
        fontSize="25"
        letterSpacing="0.8"
      >
        O NO.
      </text>
    </svg>
  );
}
