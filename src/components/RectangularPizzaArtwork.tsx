import { MIX_IMAGES } from '../data/mixCatalog';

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

function hasAny(list: string[], keywords: string[]): boolean {
  const joined = list.join(' ').toLowerCase();
  return keywords.some((k) => joined.includes(k));
}

/**
 * Photorealistic-composite live topping renderer aligned to the exact 4x2 rectangular
 * grid of `pizza_builder_base_rect_1797799047212.jpg` (viewBox 0 0 400 300):
 *  - Pizza bounds: x 36..364, y 52..248
 *  - Left half (slices 0..3):  cols x ≈ 80, 158 | rows y ≈ 104, 196
 *  - Right half (slices 4..7): cols x ≈ 242, 320 | rows y ≈ 104, 196
 */
function renderRealisticToppingsForHalf(
  ingredients: string[],
  extraQuantities: Record<string, number>,
  isRightHalf: boolean,
  seedPrefix: string
) {
  const isFugazzeta = hasAny(ingredients, ['fugazza']) || (!hasAny(ingredients, ['salsa de tomate']) && hasAny(ingredients, ['cebolla']));
  const doubleMuzza = (extraQuantities['px-muzza'] || 0) > 0;
  const hasRoquefort = hasAny(ingredients, ['roquefort']);
  const hasProvolone =
    hasAny(ingredients, ['provolone']) || (extraQuantities['px-provolone'] || 0) > 0;
  const hasCebolla = hasAny(ingredients, ['cebolla']);
  const hasTomateRodajas = hasAny(ingredients, ['tomate en rodajas']);
  const hasCalabresa = hasAny(ingredients, ['calabresa', 'longaniza']);
  const hasJamon =
    (hasAny(ingredients, ['jamón']) && !hasAny(ingredients, ['jamón crudo'])) ||
    (extraQuantities['px-jamon'] || 0) > 0;
  const hasJamonCrudo =
    hasAny(ingredients, ['jamón crudo']) || (extraQuantities['px-crudo'] || 0) > 0;
  const hasMatambre = hasAny(ingredients, ['matambre']);
  const pancetaCount =
    (hasAny(ingredients, ['panceta']) ? 1 : 0) + (extraQuantities['px-panceta'] || 0);
  const morronCount =
    (hasAny(ingredients, ['morrón', 'morrones']) ? 1 : 0) + (extraQuantities['px-morron'] || 0);
  const huevoCount =
    (hasAny(ingredients, ['huevo']) ? 1 : 0) + (extraQuantities['px-huevo'] || 0);
  const ruculaCount =
    (hasAny(ingredients, ['rúcula', 'rucula']) ? 1 : 0) + (extraQuantities['px-rucula'] || 0);
  const hasPalmitos = hasAny(ingredients, ['palmitos']);
  const hasSalsaGolf = hasAny(ingredients, ['salsa golf']);
  const hasBlackOlives =
    hasAny(ingredients, ['aceitunas negras']) || (extraQuantities['px-aceitunas-neg'] || 0) > 0;
  const hasGreenOlives =
    hasAny(ingredients, ['aceitunas verdes']) ||
    (hasAny(ingredients, ['aceitunas']) && !hasAny(ingredients, ['aceitunas negras']));
  const hasOregano = hasAny(ingredients, ['orégano', 'oregano']);
  const hasGarlicOil =
    hasAny(ingredients, ['ajo', 'provenzal']) || (extraQuantities['px-ajo'] || 0) > 0;

  const colA = isRightHalf ? 242 : 82;
  const colB = isRightHalf ? 318 : 158;
  const sliceCenters = [
    { x: colA, y: 104 },
    { x: colB, y: 104 },
    { x: colA, y: 196 },
    { x: colB, y: 196 },
  ];
  const halfX = isRightHalf ? 202 : 44;
  const halfW = 154;

  return (
    <g key={seedPrefix} filter="url(#mix-topping-shadow)">
      {/* White cheese tint for Fugazzeta (no red tomato sauce) */}
      {isFugazzeta && (
        <rect
          x={halfX}
          y={58}
          width={halfW}
          height={184}
          rx={12}
          fill="#FFFBEB"
          opacity={0.48}
        />
      )}

      {/* Extra Double Muzzarella glossy molten patches */}
      {doubleMuzza &&
        sliceCenters.map((c, i) => (
          <g key={`${seedPrefix}-dmuzza-${i}`}>
            <ellipse
              cx={c.x - 4}
              cy={c.y + 2}
              rx={28}
              ry={24}
              fill="url(#mix-extra-cheese)"
              opacity={0.78}
            />
            <ellipse
              cx={c.x + 12}
              cy={c.y - 10}
              rx={16}
              ry={13}
              fill="#FEF9C3"
              opacity={0.62}
            />
          </g>
        ))}

      {/* Provolone gratin golden toasted pools */}
      {hasProvolone &&
        sliceCenters.map((c, i) => (
          <g key={`${seedPrefix}-prov-${i}`}>
            <ellipse
              cx={c.x + (i % 2 ? 7 : -7)}
              cy={c.y - 6}
              rx={24}
              ry={16}
              fill="#F59E0B"
              opacity={0.38}
            />
            <circle cx={c.x + (i % 2 ? 12 : -10)} cy={c.y - 8} r={5} fill="#B45309" opacity={0.45} />
          </g>
        ))}

      {/* Roquefort creamy blue-veined crumbles */}
      {hasRoquefort &&
        sliceCenters.map((c, i) => (
          <g key={`${seedPrefix}-roq-${i}`}>
            <ellipse cx={c.x - 12} cy={c.y - 10} rx={13} ry={9} fill="#F1F5F9" opacity={0.95} />
            <circle cx={c.x - 14} cy={c.y - 10} r={3} fill="#475569" opacity={0.85} />
            <circle cx={c.x - 8} cy={c.y - 8} r={2} fill="#334155" opacity={0.85} />
            <ellipse cx={c.x + 12} cy={c.y + 12} rx={12} ry={8} fill="#E2E8F0" opacity={0.92} />
            <circle cx={c.x + 13} cy={c.y + 12} r={2.8} fill="#475569" opacity={0.85} />
          </g>
        ))}

      {/* Cooked Ham (Jamón Cocido) folded ribbons */}
      {hasJamon &&
        sliceCenters.map((c, i) => (
          <g
            key={`${seedPrefix}-jamon-${i}`}
            transform={`translate(${c.x - 6}, ${c.y + 3}) rotate(${i % 2 ? 16 : -14})`}
          >
            <path
              d="M-20,-10 C-10,-15 8,-14 20,-7 C23,2 14,13 0,12 C-14,13 -24,3 -20,-10 Z"
              fill="url(#mix-ham-grad)"
              stroke="#BE6B78"
              strokeWidth="0.8"
            />
            <path
              d="M-14,-2 C-4,-6 6,-4 15,2"
              stroke="#FBCFE8"
              strokeWidth="1.4"
              fill="none"
              opacity={0.55}
            />
          </g>
        ))}

      {/* Homemade Rolled Matambre beef slices */}
      {hasMatambre &&
        sliceCenters.map((c, i) => (
          <g
            key={`${seedPrefix}-mat-${i}`}
            transform={`translate(${c.x}, ${c.y}) rotate(${i % 2 ? -10 : 12})`}
          >
            <ellipse cx={0} cy={0} rx={21} ry={14} fill="#78350F" stroke="#451A03" strokeWidth="1.2" />
            <ellipse cx={0} cy={0} rx={16} ry={10} fill="#9A5B40" />
            <path
              d="M-11,-3 Q0,6 12,-2"
              stroke="#FDE68A"
              strokeWidth="2.2"
              fill="none"
              opacity={0.75}
            />
            <circle cx={-5} cy={3} r={2.2} fill="#EA580C" />
            <circle cx={6} cy={-2} r={2} fill="#15803D" />
          </g>
        ))}

      {/* Sweet Oven-Caramelized Onions (Fugazzeta / Abuela / Panceta y Cebolla) */}
      {hasCebolla &&
        sliceCenters.map((c, i) => (
          <g key={`${seedPrefix}-ceb-${i}`}>
            <path
              d={`M${c.x - 24},${c.y - 16} Q${c.x - 2},${c.y - 26} ${c.x + 22},${c.y - 11}`}
              stroke="#FEF3C7"
              strokeWidth="3.8"
              strokeLinecap="round"
              fill="none"
              opacity={0.92}
            />
            <path
              d={`M${c.x - 22},${c.y - 15} Q${c.x - 2},${c.y - 24} ${c.x + 20},${c.y - 10}`}
              stroke="#B45309"
              strokeWidth="1.3"
              strokeLinecap="round"
              fill="none"
              opacity={0.7}
            />
            <path
              d={`M${c.x - 20},${c.y + 4} Q${c.x + 3},${c.y - 8} ${c.x + 24},${c.y + 9}`}
              stroke="#FDE68A"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
              opacity={0.9}
            />
            <path
              d={`M${c.x - 16},${c.y + 20} Q${c.x + 4},${c.y + 11} ${c.x + 21},${c.y + 22}`}
              stroke="#D97706"
              strokeWidth="2.6"
              strokeLinecap="round"
              fill="none"
              opacity={0.85}
            />
          </g>
        ))}

      {/* Fresh Red Tomato Slices (Napolitana / Griega / Matambrita) */}
      {hasTomateRodajas &&
        sliceCenters.map((c, i) => (
          <g key={`${seedPrefix}-tom-${i}`} transform={`translate(${c.x + (i % 2 ? -3 : 3)}, ${c.y})`}>
            <circle cx={0} cy={0} r={19} fill="url(#mix-tomato-grad)" stroke="#991B1B" strokeWidth="1.2" />
            <circle cx={0} cy={0} r={14.5} fill="#EF4444" opacity={0.85} />
            <ellipse cx={-5} cy={-4} rx={4.5} ry={2.5} fill="#FCA5A5" opacity={0.65} />
            <ellipse cx={5} cy={4} rx={4.5} ry={2.5} fill="#FCA5A5" opacity={0.65} />
            <circle cx={-5} cy={-4} r={1.2} fill="#FEF08A" />
            <circle cx={5} cy={4} r={1.2} fill="#FEF08A" />
            <circle cx={5} cy={-5} r={1.2} fill="#FEF08A" />
            <circle cx={-5} cy={5} r={1.2} fill="#FEF08A" />
          </g>
        ))}

      {/* Calabresa Spiced Longaniza Sausage Rounds */}
      {hasCalabresa &&
        sliceCenters.map((c, i) => (
          <g key={`${seedPrefix}-cal-${i}`}>
            {[
              { dx: -14, dy: -11 },
              { dx: 13, dy: -7 },
              { dx: -6, dy: 14 },
              { dx: 15, dy: 15 },
            ].map((pt, j) => (
              <g key={j} transform={`translate(${c.x + pt.dx}, ${c.y + pt.dy})`}>
                <circle r={11.5} fill="url(#mix-calabresa-grad)" stroke="#450A0A" strokeWidth="1.2" />
                <circle cx={-3} cy={-3} r={1.6} fill="#FDE68A" opacity={0.75} />
                <circle cx={4} cy={1} r={1.4} fill="#FDE68A" opacity={0.7} />
                <circle cx={-2} cy={4} r={1.3} fill="#FDE68A" opacity={0.65} />
                <circle cx={3} cy={-4} r={1.2} fill="#FEF08A" opacity={0.55} />
              </g>
            ))}
          </g>
        ))}

      {/* Crispy Smoked Panceta Strips (scales 1x / 2x+ live!) */}
      {pancetaCount > 0 &&
        sliceCenters.map((c, i) => (
          <g key={`${seedPrefix}-panc-${i}`}>
            <g transform={`translate(${c.x - 10}, ${c.y - 9}) rotate(${i % 2 ? -24 : 18})`}>
              <path
                d="M-16,-4 Q-6,-7 4,-3 Q12,0 18,-3 L17,5 Q8,8 -2,4 Q-10,2 -17,5 Z"
                fill="url(#mix-panceta-grad)"
                stroke="#431407"
                strokeWidth="0.9"
              />
              <path d="M-14,0 Q-2,-2 15,1" stroke="#FDBA74" strokeWidth="1.6" fill="none" opacity={0.85} />
            </g>
            <g transform={`translate(${c.x + 11}, ${c.y + 11}) rotate(${i % 2 ? 26 : -22})`}>
              <path
                d="M-15,-4 Q-4,-6 6,-2 Q13,0 16,-3 L15,5 Q6,7 -4,3 Q-11,2 -15,4 Z"
                fill="url(#mix-panceta-grad)"
                stroke="#431407"
                strokeWidth="0.9"
              />
              <path d="M-12,0 Q0,-2 13,1" stroke="#FED7AA" strokeWidth="1.5" fill="none" opacity={0.85} />
            </g>
            {pancetaCount >= 2 && (
              <g transform={`translate(${c.x + 12}, ${c.y - 12}) rotate(${i % 2 ? -14 : 34})`}>
                <path
                  d="M-14,-4 Q0,-6 14,-2 L13,5 Q0,3 -14,5 Z"
                  fill="url(#mix-panceta-grad)"
                  stroke="#431407"
                  strokeWidth="0.9"
                />
                <path d="M-11,0 Q0,-1 11,1" stroke="#FDBA74" strokeWidth="1.4" fill="none" opacity={0.85} />
              </g>
            )}
          </g>
        ))}

      {/* Roasted Red Peppers (Morrones Asados) */}
      {morronCount > 0 &&
        sliceCenters.map((c, i) => (
          <g key={`${seedPrefix}-mor-${i}`}>
            <path
              d={`M${c.x - 19},${c.y + 8} Q${c.x - 2},${c.y - 12} ${c.x + 19},${c.y - 2}`}
              stroke="#DC2626"
              strokeWidth="5.2"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d={`M${c.x - 17},${c.y + 7} Q${c.x - 2},${c.y - 11} ${c.x + 17},${c.y - 2}`}
              stroke="#F87171"
              strokeWidth="1.4"
              strokeLinecap="round"
              fill="none"
              opacity={0.7}
            />
            {morronCount >= 2 && (
              <path
                d={`M${c.x - 12},${c.y - 16} Q${c.x + 6},${c.y + 6} ${c.x + 17},${c.y + 18}`}
                stroke="#B91C1C"
                strokeWidth="4.6"
                strokeLinecap="round"
                fill="none"
              />
            )}
          </g>
        ))}

      {/* Palmitos (Hearts of Palm) */}
      {hasPalmitos &&
        sliceCenters.map((c, i) => (
          <g key={`${seedPrefix}-palm-${i}`}>
            {[
              { dx: -12, dy: -12 },
              { dx: 14, dy: 12 },
            ].map((pt, j) => (
              <g key={j} transform={`translate(${c.x + pt.dx}, ${c.y + pt.dy})`}>
                <circle r={9.5} fill="#FEF9C3" stroke="#CA8A04" strokeWidth="1" />
                <circle r={6} fill="none" stroke="#EAB308" strokeWidth="0.9" opacity={0.6} />
                <circle r={2.5} fill="#FDE047" />
              </g>
            ))}
          </g>
        ))}

      {/* Eggs (Hard-boiled or Sunny-side-up Fried Egg) */}
      {huevoCount > 0 &&
        sliceCenters.map((c, i) => (
          <g key={`${seedPrefix}-egg-${i}`} transform={`translate(${c.x + (i % 2 ? 7 : -7)}, ${c.y + (i % 2 ? -6 : 6)})`}>
            <path
              d="M-13,-5 C-14,-13 0,-16 10,-11 C17,-7 16,6 9,12 C1,16 -12,12 -14,3 Z"
              fill="#FFFFFF"
              stroke="#E5E7EB"
              strokeWidth="0.9"
            />
            <circle cx={1} cy={0} r={6.5} fill="url(#mix-yolk-grad)" />
            <ellipse cx={-1.2} cy={-2} rx={2.2} ry={1.3} fill="#FEF9C3" opacity={0.75} />
          </g>
        ))}

      {/* Fresh Wild Arugula (Rúcula) */}
      {ruculaCount > 0 &&
        sliceCenters.map((c, i) => (
          <g key={`${seedPrefix}-ruc-${i}`}>
            {[
              { dx: -14, dy: -8, rot: -28 },
              { dx: 8, dy: -12, rot: 22 },
              { dx: -4, dy: 11, rot: 14 },
              { dx: 15, dy: 8, rot: -32 },
            ].map((leaf, j) => (
              <path
                key={j}
                d="M-13,0 C-9,-6 -2,-7 3,-3 C7,-6 12,-4 14,0 C12,4 7,6 3,3 C-2,7 -9,6 -13,0 Z"
                transform={`translate(${c.x + leaf.dx}, ${c.y + leaf.dy}) rotate(${leaf.rot})`}
                fill={j % 2 === 0 ? '#15803D' : '#166534'}
                stroke="#14532D"
                strokeWidth="0.7"
              />
            ))}
          </g>
        ))}

      {/* Cured Jamón Crudo ribbons */}
      {hasJamonCrudo &&
        sliceCenters.map((c, i) => (
          <g
            key={`${seedPrefix}-crudo-${i}`}
            transform={`translate(${c.x + (i % 2 ? -5 : 5)}, ${c.y - 2}) rotate(${i % 2 ? 18 : -16})`}
          >
            <path
              d="M-18,-6 C-9,-14 6,-9 18,-3 C21,4 12,11 1,7 C-10,12 -21,4 -18,-6 Z"
              fill="url(#mix-crudo-grad)"
              stroke="#7F1D1D"
              strokeWidth="0.8"
            />
            <path
              d="M-13,-2 C-4,-6 6,-1 14,2"
              stroke="#FFE4E6"
              strokeWidth="1.8"
              fill="none"
              opacity={0.75}
            />
          </g>
        ))}

      {/* Argentine Salsa Golf rosy zigzag */}
      {hasSalsaGolf && (
        <path
          d={`M${halfX + 14},86 Q${halfX + 42},72 ${halfX + 72},90 T${halfX + 134},86 M${halfX + 18},184 Q${halfX + 54},170 ${halfX + 86},190 T${halfX + 138},184`}
          stroke="#FDA4AF"
          strokeWidth="3.6"
          strokeLinecap="round"
          fill="none"
          opacity={0.92}
        />
      )}

      {/* Garlic & Parsley Provenzal Oil */}
      {hasGarlicOil &&
        sliceCenters.map((c, i) => (
          <g key={`${seedPrefix}-garlic-${i}`}>
            {[
              { dx: -11, dy: -6 },
              { dx: 10, dy: -8 },
              { dx: 2, dy: 9 },
              { dx: -9, dy: 12 },
              { dx: 13, dy: 4 },
            ].map((pt, j) => (
              <g key={j}>
                <circle cx={c.x + pt.dx} cy={c.y + pt.dy} r={2.3} fill="#15803D" />
                <circle cx={c.x + pt.dx + 2.5} cy={c.y + pt.dy - 1.5} r={1.6} fill="#FEF9C3" />
              </g>
            ))}
          </g>
        ))}

      {/* Green Olives (disappear instantly when user clicks to remove!) */}
      {hasGreenOlives &&
        sliceCenters.map((c, i) => (
          <g
            key={`${seedPrefix}-golive-${i}`}
            transform={`translate(${c.x + (i % 2 ? -2 : 2)}, ${c.y + (i % 2 ? 2 : -2)})`}
          >
            <ellipse cx={0} cy={0} rx={8.5} ry={7.2} fill="url(#mix-green-olive)" stroke="#3F6212" strokeWidth="0.9" />
            <ellipse cx={-2.5} cy={-2} rx={2.5} ry={1.4} fill="#D9F99D" opacity={0.55} />
            <circle cx={2.2} cy={0.5} r={2.3} fill="#DC2626" />
          </g>
        ))}

      {/* Black Olives */}
      {hasBlackOlives &&
        sliceCenters.map((c, i) => (
          <g
            key={`${seedPrefix}-bolive-${i}`}
            transform={`translate(${c.x + (hasGreenOlives ? 15 : 0)}, ${c.y + (hasGreenOlives ? -14 : 0)})`}
          >
            <ellipse cx={0} cy={0} rx={8.2} ry={6.8} fill="url(#mix-black-olive)" stroke="#09090B" strokeWidth="0.9" />
            <ellipse cx={-2.5} cy={-2} rx={2.4} ry={1.2} fill="#71717A" opacity={0.6} />
          </g>
        ))}

      {/* Dried Oregano Flakes */}
      {hasOregano &&
        sliceCenters.map((c, i) => (
          <g key={`${seedPrefix}-oreg-${i}`} opacity={0.85}>
            {[
              [-20, -14],
              [-6, -20],
              [14, -15],
              [22, -4],
              [-18, 4],
              [4, 2],
              [18, 14],
              [-10, 18],
              [6, 20],
            ].map(([dx, dy], k) => (
              <ellipse
                key={k}
                cx={c.x + dx}
                cy={c.y + dy}
                rx={2.1}
                ry={1.1}
                transform={`rotate(${(k * 37) % 180} ${c.x + dx} ${c.y + dy})`}
                fill={k % 2 === 0 ? '#3F6212' : '#365314'}
              />
            ))}
          </g>
        ))}
    </g>
  );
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

  return (
    <div
      className={`relative w-full h-full bg-[#141416] overflow-hidden select-none ${className}`}
    >
      {/* REAL High-Resolution Overhead Rectangular Stone-Oven Muzzarella Base Photo */}
      <img
        src={MIX_IMAGES.pizzaBuilderBase}
        alt={`Pizza Rectangular ${name}`}
        className="w-full h-full object-cover transition-all duration-300"
        style={{
          filter: isWellDone
            ? 'contrast(1.14) saturate(1.12) brightness(0.9)'
            : isMediaMasa
            ? 'brightness(1.04) saturate(1.04)'
            : 'none',
          transform: isMediaMasa ? 'scale(1.03)' : 'scale(1)',
        }}
      />

      {/* Precision-Aligned Live Realistic Topping Composite Layer */}
      <svg
        viewBox="0 0 400 300"
        className="absolute inset-0 w-full h-full pointer-events-none"
        role="img"
        aria-label={
          isHalfAndHalf
            ? `Pizza rectangular Miti y Miti: ${name} y ${secondHalfName}`
            : `Pizza rectangular a la piedra ${name}`
        }
      >
        <defs>
          <filter id="mix-topping-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="1.2" dy="2.2" stdDeviation="2.1" floodColor="#09090B" floodOpacity="0.52" />
          </filter>
          <radialGradient id="mix-extra-cheese" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="65%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.4" />
          </radialGradient>
          <radialGradient id="mix-green-olive" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#A3E635" />
            <stop offset="55%" stopColor="#65A30D" />
            <stop offset="100%" stopColor="#3F6212" />
          </radialGradient>
          <radialGradient id="mix-black-olive" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#52525B" />
            <stop offset="50%" stopColor="#18181B" />
            <stop offset="100%" stopColor="#09090B" />
          </radialGradient>
          <radialGradient id="mix-tomato-grad" cx="38%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#F87171" />
            <stop offset="65%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#991B1B" />
          </radialGradient>
          <radialGradient id="mix-calabresa-grad" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#DC2626" />
            <stop offset="65%" stopColor="#991B1B" />
            <stop offset="100%" stopColor="#450A0A" />
          </radialGradient>
          <linearGradient id="mix-panceta-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7C2D12" />
            <stop offset="45%" stopColor="#B91C1C" />
            <stop offset="100%" stopColor="#450A0A" />
          </linearGradient>
          <linearGradient id="mix-ham-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FBCFE8" />
            <stop offset="55%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#DB2777" />
          </linearGradient>
          <linearGradient id="mix-crudo-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#BE123C" />
            <stop offset="60%" stopColor="#881337" />
            <stop offset="100%" stopColor="#4C0519" />
          </linearGradient>
          <radialGradient id="mix-yolk-grad" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#EA580C" />
          </radialGradient>
        </defs>

        {/* Left 4 rectangular slices */}
        {renderRealisticToppingsForHalf(ingredients, extraQuantities, false, 'left')}

        {/* Right 4 rectangular slices */}
        {renderRealisticToppingsForHalf(
          isHalfAndHalf && secondHalfIngredients ? secondHalfIngredients : ingredients,
          extraQuantities,
          true,
          'right'
        )}

        {/* Crisp center divider line for Miti & Miti */}
        {isHalfAndHalf && (
          <line
            x1="200"
            y1="44"
            x2="200"
            y2="256"
            stroke="#EE8418"
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />
        )}
      </svg>

      {/* Subtle Bottom Label Bar */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3.5 py-2.5 flex items-center justify-between gap-2 text-[11px] font-semibold">
        {isHalfAndHalf ? (
          <>
            <span className="text-[#EE8418] truncate">½ {name}</span>
            <span className="text-white/50">|</span>
            <span className="text-white truncate">½ {secondHalfName}</span>
          </>
        ) : (
          <>
            <span className="text-white/90 truncate">{name} · Rectangular 8 porciones</span>
            {interactiveBadge && (
              <span className="px-2 py-0.5 rounded bg-[#EE8418] text-[#141416] text-[10px] font-bold shrink-0">
                {interactiveBadge}
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
}
