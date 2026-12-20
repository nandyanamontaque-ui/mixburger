import { CSSProperties, useMemo } from 'react';
import { MIX_IMAGES } from '../data/mixCatalog';
import { TOPPING_SPRITES, ToppingSprite } from '../data/toppingSprites';

interface RectangularPizzaArtworkProps {
  name: string;
  ingredients: string[];
  extraQuantities?: Record<string, number>;
  crustStyle?: string;
  secondHalfName?: string;
  secondHalfIngredients?: string[];
  className?: string;
  interactiveBadge?: string;
}

interface PlacedToppingPiece {
  key: string;
  sprite: ToppingSprite;
  leftPct: number;
  topPct: number;
  widthPct: number;
  rotateDeg: number;
  zIndex: number;
  opacity: number;
  delayMs: number;
}

function hasAny(list: string[], keywords: string[]): boolean {
  const joined = list.join(' ').toLowerCase();
  return keywords.some((k) => joined.includes(k));
}

/** Deterministic pseudo-random helper in [-1, 1] for organic natural scatter */
function hashOffset(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 2001) / 1000 - 1;
}

interface ActiveToppingSpec {
  sprite: ToppingSprite;
  count: number; // 1 = standard coverage across slices, 2 = extra generous, 3 = loaded
}

function collectActiveToppings(
  ingredients: string[],
  extraQuantities: Record<string, number>
): ActiveToppingSpec[] {
  const specs: ActiveToppingSpec[] = [];

  const add = (sprite: ToppingSprite, count: number) => {
    if (count > 0) specs.push({ sprite, count: Math.min(count, 3) });
  };

  // Extra Double Muzzarella
  const doubleMuzza = extraQuantities['px-muzza'] || 0;
  if (doubleMuzza > 0) add(TOPPING_SPRITES.muzzarella, doubleMuzza);

  // Cheeses
  const provoloneCount =
    (hasAny(ingredients, ['provolone']) ? 1 : 0) + (extraQuantities['px-provolone'] || 0);
  add(TOPPING_SPRITES.provolone, provoloneCount);

  if (hasAny(ingredients, ['roquefort'])) {
    add(TOPPING_SPRITES.roquefort, 1);
  }

  // Meats
  const jamonCount =
    (hasAny(ingredients, ['jamón']) && !hasAny(ingredients, ['jamón crudo']) ? 1 : 0) +
    (extraQuantities['px-jamon'] || 0);
  add(TOPPING_SPRITES.jamon, jamonCount);

  if (hasAny(ingredients, ['matambre'])) {
    add(TOPPING_SPRITES.matambre, 1);
  }

  if (hasAny(ingredients, ['calabresa', 'longaniza', 'cantimpalo'])) {
    add(TOPPING_SPRITES.calabresa, 1);
  }

  const pancetaCount =
    (hasAny(ingredients, ['panceta']) ? 1 : 0) + (extraQuantities['px-panceta'] || 0);
  add(TOPPING_SPRITES.panceta, pancetaCount);

  // Veggies & Specialty
  if (hasAny(ingredients, ['cebolla'])) {
    add(TOPPING_SPRITES.cebolla, 1);
  }

  if (hasAny(ingredients, ['tomate en rodajas'])) {
    add(TOPPING_SPRITES.tomate, 1);
  }

  const morronCount =
    (hasAny(ingredients, ['morrón', 'morrones']) ? 1 : 0) + (extraQuantities['px-morron'] || 0);
  add(TOPPING_SPRITES.morron, morronCount);

  if (hasAny(ingredients, ['champiñ', 'champin'])) {
    add(TOPPING_SPRITES.champinones, 1);
  }

  if (hasAny(ingredients, ['palmitos'])) {
    add(TOPPING_SPRITES.palmitos, 1);
  }

  if (hasAny(ingredients, ['ananá', 'anana'])) {
    add(TOPPING_SPRITES.anana, 1);
  }

  if (hasAny(ingredients, ['ají', 'ajie'])) {
    add(TOPPING_SPRITES.ajies, 1);
  }

  if (hasAny(ingredients, ['anchoa'])) {
    add(TOPPING_SPRITES.anchoa, 1);
  }

  // Crown toppings
  const huevoCount =
    (hasAny(ingredients, ['huevo']) ? 1 : 0) + (extraQuantities['px-huevo'] || 0);
  add(TOPPING_SPRITES.huevo, huevoCount);

  const ruculaCount =
    (hasAny(ingredients, ['rúcula', 'rucula', 'apio']) ? 1 : 0) +
    (extraQuantities['px-rucula'] || 0);
  add(TOPPING_SPRITES.rucula, ruculaCount);

  const crudoCount =
    (hasAny(ingredients, ['jamón crudo']) ? 1 : 0) + (extraQuantities['px-crudo'] || 0);
  add(TOPPING_SPRITES.jamonCrudo, crudoCount);

  const garlicCount =
    (hasAny(ingredients, ['ajo', 'provenzal', 'perejil']) ? 1 : 0) +
    (extraQuantities['px-ajo'] || 0);
  add(TOPPING_SPRITES.ajoPerejil, garlicCount);

  // Finishing Olives
  const greenOlives =
    hasAny(ingredients, ['aceitunas verdes']) ||
    (hasAny(ingredients, ['aceitunas']) && !hasAny(ingredients, ['aceitunas negras']));
  if (greenOlives) {
    add(TOPPING_SPRITES.aceitunaVerde, 1);
  }

  const blackOlivesCount =
    (hasAny(ingredients, ['aceitunas negras']) ? 1 : 0) +
    (extraQuantities['px-aceitunas-neg'] || 0);
  add(TOPPING_SPRITES.aceitunaNegra, blackOlivesCount);

  return specs.sort((a, b) => a.sprite.zIndex - b.sprite.zIndex);
}

/**
 * Generates evenly distributed photographic topping placements across the 4 rectangular
 * slices of one half of `pizza_builder_base_rect_1797799047212.jpg` (4 cols × 2 rows).
 * Every slice receives balanced coverage with subtle organic jitter & rotation so it
 * feels like a real Domino's-style interactive visual builder.
 */
function buildPlacedPiecesForHalf(
  ingredients: string[],
  extraQuantities: Record<string, number>,
  isRightHalf: boolean,
  halfPrefix: string
): PlacedToppingPiece[] {
  const specs = collectActiveToppings(ingredients, extraQuantities);
  const cols = isRightHalf ? [59.5, 77.5] : [22.5, 40.5];
  const rows = [35.5, 64.5];

  const sliceCenters = [
    { x: cols[0], y: rows[0], idx: 0 },
    { x: cols[1], y: rows[0], idx: 1 },
    { x: cols[0], y: rows[1], idx: 2 },
    { x: cols[1], y: rows[1], idx: 3 },
  ];

  const pieces: PlacedToppingPiece[] = [];

  specs.forEach(({ sprite, count }) => {
    // Give each topping type a distinct deterministic anchor angle inside each slice
    // so stacked ingredients (e.g. ham + morrón + egg + olive) spread naturally instead
    // of piling directly on top of the exact same center pixel.
    const typeAngle = hashOffset(`angle-${sprite.id}`) * Math.PI;
    const typeRadiusX = sprite.id === 'muzzarella' || sprite.id === 'cebolla' ? 1.5 : 4.2;
    const typeRadiusY = sprite.id === 'muzzarella' || sprite.id === 'cebolla' ? 1.8 : 5.4;

    const totalPerSlice = sprite.piecesPerSlice * count;

    sliceCenters.forEach((slice) => {
      for (let copy = 0; copy < totalPerSlice; copy++) {
        const seed = `${halfPrefix}-${sprite.id}-s${slice.idx}-c${copy}`;
        const spreadAngle =
          typeAngle +
          copy * 2.15 +
          (slice.idx % 2 === 0 ? 0.25 : -0.35) +
          hashOffset(`${seed}-a`) * 0.45;

        const radiusFactor = copy === 0 ? 0.65 : 1.0;
        const offsetX = Math.cos(spreadAngle) * typeRadiusX * radiusFactor;
        const offsetY = Math.sin(spreadAngle) * typeRadiusY * radiusFactor;

        // Clamp strictly within the melted cheese area of the half
        const minX = isRightHalf ? 53.5 : 15.5;
        const maxX = isRightHalf ? 84.5 : 46.5;
        const leftPct = Math.max(minX, Math.min(maxX, slice.x + offsetX));
        const topPct = Math.max(24.5, Math.min(75.5, slice.y + offsetY));

        const scaleJitter = 1 + hashOffset(`${seed}-sc`) * 0.1;
        const rotDeg =
          sprite.id === 'huevo' || sprite.id === 'tomate' || sprite.id === 'aceitunaNegra'
            ? hashOffset(`${seed}-r`) * 24
            : hashOffset(`${seed}-r`) * 42;

        pieces.push({
          key: seed,
          sprite,
          leftPct,
          topPct,
          widthPct: sprite.widthPct * scaleJitter,
          rotateDeg: Math.round(rotDeg),
          zIndex: sprite.zIndex + copy,
          opacity: sprite.opacity ?? 1,
          delayMs: (slice.idx * 28 + copy * 45) % 180,
        });
      }
    });
  });

  return pieces;
}

export function RectangularPizzaArtwork({
  name,
  ingredients,
  extraQuantities = {},
  crustStyle = 'piedra',
  secondHalfName,
  secondHalfIngredients,
  className = '',
  interactiveBadge,
}: RectangularPizzaArtworkProps) {
  const isHalfAndHalf = Boolean(secondHalfName && secondHalfIngredients);
  const isWellDone = crustStyle === 'bien-cocida';
  const isMediaMasa = crustStyle === 'media-masa';

  const leftWhiteBase =
    !hasAny(ingredients, ['salsa de tomate']) && hasAny(ingredients, ['cebolla', 'roquefort']);
  const rightIngredients =
    isHalfAndHalf && secondHalfIngredients ? secondHalfIngredients : ingredients;
  const rightWhiteBase =
    !hasAny(rightIngredients, ['salsa de tomate']) &&
    hasAny(rightIngredients, ['cebolla', 'roquefort']);

  const placedPieces = useMemo(() => {
    const left = buildPlacedPiecesForHalf(ingredients, extraQuantities, false, 'L');
    const right = buildPlacedPiecesForHalf(rightIngredients, extraQuantities, true, 'R');
    return [...left, ...right];
  }, [ingredients, rightIngredients, extraQuantities]);

  const hasOreganoLeft = hasAny(ingredients, ['orégano', 'oregano']);
  const hasOreganoRight = hasAny(rightIngredients, ['orégano', 'oregano']);

  return (
    <div
      className={`relative w-full h-full bg-[#141416] overflow-hidden select-none ${className}`}
      role="img"
      aria-label={
        isHalfAndHalf
          ? `Pizza rectangular Miti y Miti: ${name} y ${secondHalfName}`
          : `Pizza rectangular a la piedra ${name}`
      }
    >
      {/* REAL Overhead Rectangular 8-Slice Stone-Oven Muzzarella Base Photo */}
      <img
        src={MIX_IMAGES.pizzaBuilderBase}
        alt={`Pizza Rectangular ${name}`}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover transition-all duration-300"
        style={{
          filter: isWellDone
            ? 'contrast(1.14) saturate(1.12) brightness(0.88)'
            : isMediaMasa
            ? 'brightness(1.04) saturate(1.04)'
            : 'none',
          transform: isMediaMasa ? 'scale(1.03)' : 'scale(1)',
        }}
      />

      {/* Subtle creamy white-pizza cheese glaze when tomato sauce is absent (Fugazza / Fugazzeta) */}
      {leftWhiteBase && (
        <div
          aria-hidden="true"
          className="absolute pointer-events-none transition-opacity duration-300"
          style={{
            left: '13%',
            top: '20%',
            width: '36.5%',
            height: '60%',
            borderRadius: '18px 4px 4px 18px',
            background:
              'radial-gradient(ellipse at center, rgba(255,250,235,0.42) 0%, rgba(253,238,200,0.22) 72%, transparent 100%)',
          }}
        />
      )}
      {rightWhiteBase && (
        <div
          aria-hidden="true"
          className="absolute pointer-events-none transition-opacity duration-300"
          style={{
            left: '50.5%',
            top: '20%',
            width: '36.5%',
            height: '60%',
            borderRadius: '4px 18px 18px 4px',
            background:
              'radial-gradient(ellipse at center, rgba(255,250,235,0.42) 0%, rgba(253,238,200,0.22) 72%, transparent 100%)',
          }}
        />
      )}

      {/* Subtle natural dried oregano micro-sprinkle when active */}
      {(hasOreganoLeft || hasOreganoRight) && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            zIndex: 55,
            backgroundImage:
              'radial-gradient(circle, rgba(46,66,22,0.55) 1px, transparent 1.3px), radial-gradient(circle, rgba(65,86,28,0.45) 0.9px, transparent 1.2px)',
            backgroundSize: '26px 22px, 19px 27px',
            backgroundPosition: '6px 4px, 13px 15px',
            clipPath:
              hasOreganoLeft && hasOreganoRight
                ? 'inset(22% 14% 22% 14% round 14px)'
                : hasOreganoLeft
                ? 'inset(22% 51% 22% 14% round 14px)'
                : 'inset(22% 14% 22% 51% round 14px)',
          }}
        />
      )}

      {/* REAL Photorealistic Transparent PNG Toppings — Pop Onto the 8 Slices Evenly */}
      <div className="absolute inset-0 pointer-events-none">
        {placedPieces.map((piece) => {
          const style: CSSProperties & {
            '--topping-rot': string;
            '--topping-opacity': number;
          } = {
            left: `${piece.leftPct}%`,
            top: `${piece.topPct}%`,
            width: `${piece.widthPct}%`,
            zIndex: piece.zIndex,
            animationDelay: `${piece.delayMs}ms`,
            '--topping-rot': `${piece.rotateDeg}deg`,
            '--topping-opacity': piece.opacity,
            filter: piece.sprite.softBlend
              ? 'drop-shadow(0 1px 2px rgba(20, 12, 6, 0.35))'
              : 'drop-shadow(0 3px 4px rgba(14, 11, 9, 0.6))',
          };

          return (
            <img
              key={piece.key}
              src={piece.sprite.src}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="mix-topping-piece absolute h-auto object-contain will-change-transform"
              style={style}
            />
          );
        })}
      </div>

      {/* Crisp center divider line for Miti & Miti */}
      {isHalfAndHalf && (
        <div
          aria-hidden="true"
          className="absolute top-[14%] bottom-[16%] left-1/2 -translate-x-1/2 w-[2px] pointer-events-none z-[60]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(to bottom, #F28C1B 0px, #F28C1B 7px, transparent 7px, transparent 12px)',
          }}
        />
      )}

      {/* Subtle Bottom Label Bar */}
      <div className="absolute inset-x-0 bottom-0 z-[70] bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3.5 py-2.5 flex items-center justify-between gap-2 text-[11px] font-semibold">
        {isHalfAndHalf ? (
          <>
            <span className="text-[#F28C1B] truncate">½ {name}</span>
            <span className="text-white/50">|</span>
            <span className="text-white truncate">½ {secondHalfName}</span>
          </>
        ) : (
          <>
            <span className="text-white/95 truncate">{name} · Rectangular 8 porciones</span>
            {interactiveBadge && (
              <span className="text-[#F28C1B] text-[11px] font-bold shrink-0">
                {interactiveBadge}
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
}
