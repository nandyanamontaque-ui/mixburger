import { useEffect, useMemo, useState } from 'react';
import { Check, Eye, Image as ImageIcon, Minus, Plus, Sparkles, UtensilsCrossed, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateCustomizedUnitPrice,
  CartLineItem,
  formatArs,
  MenuItem,
  SelectedExtra,
  VALIDATION_LIMITS,
} from '../types/menu';
import { FoodImage } from './FoodImage';
import { RectangularPizzaArtwork } from './RectangularPizzaArtwork';
import { resolveIngredientSprite } from '../data/toppingSprites';

interface ItemCustomizerModalProps {
  item: MenuItem | null;
  editingCartItem?: CartLineItem | null;
  onClose: () => void;
}

export function ItemCustomizerModal({
  item,
  editingCartItem,
  onClose,
}: ItemCustomizerModalProps) {
  const { language, menuItems, modifierGroups, addToCart, updateCartItem } = useApp();

  const isBurgerOrSandwich = item?.category === 'burger' || item?.category === 'sandwich';
  const isPizza = item?.category === 'pizza';
  const isDrink = item?.category === 'drink';

  const sizeOptions = useMemo(() => {
    if (!item) return [];
    if (isBurgerOrSandwich && item.giantPriceArs) {
      // Gigante 22 cm (sharing for 2) is MIX's signature default!
      return [
        {
          id: 'gigante',
          label:
            item.category === 'burger'
              ? language === 'es'
                ? 'Gigante 22 cm · 400 g (para 2, con papas)'
                : 'Giant 22 cm · 400g (serves 2, with fries)'
              : language === 'es'
              ? 'Gigante (para compartir entre 2)'
              : 'Giant (serves 2)',
          delta: item.giantPriceArs - item.basePriceArs,
        },
        {
          id: 'individual',
          label: language === 'es' ? 'Individual (con papas)' : 'Individual (with fries)',
          delta: 0,
        },
      ];
    }
    if (isPizza) {
      return modifierGroups.pizza_dough.options.map((opt) => ({
        id: opt.optionId,
        label: language === 'es' ? opt.labelEs : opt.labelEn,
        delta: opt.priceDeltaArs,
      }));
    }
    if (isDrink) {
      return modifierGroups.combo_drink.options.map((opt) => ({
        id: opt.optionId,
        label: language === 'es' ? opt.labelEs : opt.labelEn,
        delta: opt.priceDeltaArs,
      }));
    }
    return [];
  }, [item, isBurgerOrSandwich, isPizza, isDrink, language, modifierGroups]);

  const extrasGroup = useMemo(() => {
    if (!item) return null;
    if (isBurgerOrSandwich) return modifierGroups.burger_extras;
    if (isPizza) return modifierGroups.pizza_extras;
    return null;
  }, [item, isBurgerOrSandwich, isPizza, modifierGroups]);

  const pizzaHalfCandidates = useMemo(
    () => menuItems.filter((m) => m.category === 'pizza' && m.id !== item?.id),
    [menuItems, item?.id]
  );

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [isHalfAndHalf, setIsHalfAndHalf] = useState(false);
  const [secondHalfId, setSecondHalfId] = useState<string>('');
  const [removedIngredients, setRemovedIngredients] = useState<string[]>([]);
  const [extrasQty, setExtrasQty] = useState<Record<string, number>>({});
  const [isComboUpgrade, setIsComboUpgrade] = useState(false);
  const [comboSideId, setComboSideId] = useState('side-papas');
  const [comboDrinkId, setComboDrinkId] = useState('drk-pepsi');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [previewMode, setPreviewMode] = useState<'live' | 'photo'>('live');

  useEffect(() => {
    if (!item) return;
    setPreviewMode('live');
    if (editingCartItem) {
      const matchedVariant = sizeOptions.find((o) => o.label === editingCartItem.variantLabel);
      setSelectedVariantId(matchedVariant?.id || sizeOptions[0]?.id || '');
      setIsHalfAndHalf(Boolean(editingCartItem.secondHalfId));
      setSecondHalfId(editingCartItem.secondHalfId || pizzaHalfCandidates[0]?.id || '');
      setRemovedIngredients(editingCartItem.removedIngredients || []);
      const restoredExtras: Record<string, number> = {};
      editingCartItem.selectedExtras.forEach((ex) => {
        restoredExtras[ex.optionId] = ex.qty;
      });
      setExtrasQty(restoredExtras);
      setIsComboUpgrade(editingCartItem.isComboUpgrade);
      setSpecialInstructions(editingCartItem.specialInstructions || '');
      setQuantity(editingCartItem.quantity);
    } else {
      setSelectedVariantId(sizeOptions[0]?.id || '');
      setIsHalfAndHalf(false);
      setSecondHalfId(pizzaHalfCandidates[0]?.id || '');
      setRemovedIngredients([]);
      setExtrasQty({});
      setIsComboUpgrade(false);
      setComboSideId('side-papas');
      setComboDrinkId('drk-pepsi');
      setSpecialInstructions('');
      setQuantity(1);
    }
  }, [item, editingCartItem, sizeOptions, pizzaHalfCandidates]);

  if (!item) return null;

  const selectedVariant = sizeOptions.find((o) => o.id === selectedVariantId) || sizeOptions[0];
  const variantDelta = selectedVariant?.delta || 0;

  const secondHalfItem =
    isPizza && isHalfAndHalf
      ? pizzaHalfCandidates.find((p) => p.id === secondHalfId) || null
      : null;
  const halfAndHalfDelta = secondHalfItem
    ? Math.max(0, Math.round((secondHalfItem.basePriceArs - item.basePriceArs) / 2))
    : 0;

  const selectedExtras: SelectedExtra[] = extrasGroup
    ? extrasGroup.options
        .filter((opt) => (extrasQty[opt.optionId] || 0) > 0)
        .map((opt) => ({
          optionId: opt.optionId,
          label: language === 'es' ? opt.labelEs : opt.labelEn,
          qty: extrasQty[opt.optionId],
          unitPriceDeltaArs: opt.priceDeltaArs,
        }))
    : [];

  const totalExtraCount = selectedExtras.reduce((acc, e) => acc + e.qty, 0);

  // Live active ingredients driving real-time visual pizza updates!
  const activeBaseIngredients = item.defaultIngredients.filter(
    (ing) => !removedIngredients.includes(ing)
  );

  const selectedComboSide =
    modifierGroups.combo_side.options.find((o) => o.optionId === comboSideId) ||
    modifierGroups.combo_side.options[0];
  const selectedComboDrink =
    modifierGroups.combo_drink.options.find((o) => o.optionId === comboDrinkId) ||
    modifierGroups.combo_drink.options[0];

  const comboUpgradeTotalDelta = isComboUpgrade
    ? (item.comboUpgradeDeltaArs || 8900) +
      selectedComboSide.priceDeltaArs +
      selectedComboDrink.priceDeltaArs
    : 0;

  const unitTotalArs = calculateCustomizedUnitPrice({
    unitBasePriceArs: item.basePriceArs,
    variantPriceDeltaArs: variantDelta,
    halfAndHalfDeltaArs: halfAndHalfDelta,
    selectedExtras,
    isComboUpgrade,
    comboUpgradeDeltaArs: comboUpgradeTotalDelta,
  });

  const lineTotalArs = unitTotalArs * quantity;

  const toggleIngredient = (ing: string) => {
    setPreviewMode('live');
    setRemovedIngredients((prev) => {
      if (prev.includes(ing)) return prev.filter((x) => x !== ing);
      if (prev.length >= VALIDATION_LIMITS.MAX_REMOVED_INGREDIENTS) return prev;
      return [...prev, ing];
    });
  };

  const adjustExtra = (optionId: string, delta: number, maxQty: number) => {
    setPreviewMode('live');
    setExtrasQty((prev) => {
      const current = prev[optionId] || 0;
      const next = Math.max(0, Math.min(maxQty, current + delta));
      const newTotal = totalExtraCount - current + next;
      if (delta > 0 && extrasGroup && newTotal > extrasGroup.maxSelect) {
        return prev;
      }
      return { ...prev, [optionId]: next };
    });
  };

  const handleConfirm = () => {
    const payload: CartLineItem = {
      cartItemId:
        editingCartItem?.cartItemId ||
        `cart_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      itemType: 'menu',
      sourceId: item.id,
      title: secondHalfItem
        ? `Miti & Miti: ${item.name} / ${secondHalfItem.name}`
        : item.name,
      imageUrl: item.imageUrl,
      variantLabel: selectedVariant?.label,
      variantPriceDeltaArs: variantDelta,
      secondHalfId: secondHalfItem?.id,
      secondHalfName: secondHalfItem?.name,
      halfAndHalfDeltaArs: halfAndHalfDelta,
      quantity,
      unitBasePriceArs: item.basePriceArs,
      removedIngredients,
      selectedExtras,
      isComboUpgrade,
      comboSideLabel: isComboUpgrade
        ? language === 'es'
          ? selectedComboSide.labelEs
          : selectedComboSide.labelEn
        : undefined,
      comboDrinkLabel: isComboUpgrade
        ? language === 'es'
          ? selectedComboDrink.labelEs
          : selectedComboDrink.labelEn
        : undefined,
      comboUpgradeDeltaArs: comboUpgradeTotalDelta,
      specialInstructions: specialInstructions
        .trim()
        .slice(0, VALIDATION_LIMITS.MAX_SPECIAL_INSTRUCTIONS),
      unitTotalArs,
      lineTotalArs,
    };

    if (editingCartItem) {
      updateCartItem(payload);
    } else {
      addToCart(payload);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
    >
      <div className="bg-[#FAFAF8] w-full max-w-5xl h-full sm:h-[90vh] sm:rounded-2xl overflow-hidden flex flex-col border border-[#E5E2DC] shadow-2xl">
        {/* Top Modal Bar */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-white border-b border-[#E5E2DC] shrink-0">
          <div className="min-w-0">
            <p className="text-xs text-[#71717A]">
              {item.category === 'burger'
                ? language === 'es'
                  ? 'Personalizá tu Burger · Gigante 22 cm (para 2) o Individual'
                  : 'Customize Your Burger · 22cm Giant (serves 2) or Single'
                : item.category === 'pizza'
                ? language === 'es'
                  ? 'Pizza Rectangular a la Piedra · Cambios visuales en vivo'
                  : 'Rectangular Stone-Oven Pizza · Live Visual Builder'
                : language === 'es'
                ? 'Personalizá tu pedido'
                : 'Customize your item'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#18181B] truncate">
              {item.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-lg border border-[#E5E2DC] flex items-center justify-center text-[#52525B] hover:text-[#18181B] hover:bg-[#F2F0EC] transition-colors shrink-0"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contiguous Two-Column Purchase Module */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column: Sticky Interactive Live Visual + Live Price Breakdown */}
          <div className="lg:col-span-5 bg-white lg:border-r border-b lg:border-b-0 border-[#E5E2DC] p-5 sm:p-6 flex flex-col gap-4">
            {/* Live Interactive Pizza Builder / Real Burger Photo with Live HUD */}
            <div className="space-y-2">
              <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#141416] relative border border-[#E5E2DC]">
                {isPizza && previewMode === 'live' ? (
                  <RectangularPizzaArtwork
                    name={item.name}
                    ingredients={activeBaseIngredients}
                    extraQuantities={extrasQty}
                    crustStyle={selectedVariant?.id || 'piedra'}
                    secondHalfName={secondHalfItem?.name}
                    secondHalfIngredients={secondHalfItem?.defaultIngredients}
                    interactiveBadge={language === 'es' ? 'Vista en vivo' : 'Live preview'}
                  />
                ) : (
                  <>
                    <FoodImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                    {isBurgerOrSandwich && (
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-3.5 py-2.5 flex items-center justify-between gap-2 text-[11px] font-semibold">
                        <span className="text-[#F6EBD9] truncate">
                          {selectedVariant?.id === 'gigante'
                            ? language === 'es'
                              ? 'Gigante 22 cm · para 2'
                              : 'Giant 22 cm · serves 2'
                            : 'Individual'}
                        </span>
                        {(extrasQty['ex-medallon'] || 0) > 0 && (
                          <span className="text-[#F28C1B] font-bold shrink-0">
                            +{extrasQty['ex-medallon']}× {language === 'es' ? 'Medallón' : 'Patty'}
                          </span>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Clean Photographic Ingredient Tray for Burgers & Sandwiches (replaces text tags over photo) */}
              {isBurgerOrSandwich && (item.defaultIngredients.length > 0 || selectedExtras.length > 0) && (
                <div className="bg-[#FAFAF8] border border-[#E5E2DC] rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-[#71717A]">
                    <span className="font-semibold text-[#18181B]">
                      {language === 'es' ? 'Ingredientes activos' : 'Active ingredients'}
                    </span>
                    <span>
                      {language === 'es' ? 'Tocá para quitar o volver a sumar' : 'Tap to toggle'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {item.defaultIngredients.map((ing) => {
                      const isRemoved = removedIngredients.includes(ing);
                      const sprite = resolveIngredientSprite(ing);
                      return (
                        <button
                          key={ing}
                          type="button"
                          onClick={() => toggleIngredient(ing)}
                          title={ing}
                          className={`group relative flex items-center gap-2 pr-2.5 pl-1.5 py-1 rounded-lg border text-xs transition-all ${
                            isRemoved
                              ? 'border-[#E5E2DC] bg-[#F2F0EC] text-[#A1A1AA]'
                              : 'border-[#E5E2DC] bg-white text-[#18181B] hover:border-[#18181B]'
                          }`}
                        >
                          <span className="relative w-7 h-7 rounded-md bg-[#161210] flex items-center justify-center overflow-hidden shrink-0">
                            {sprite ? (
                              <img
                                src={sprite.src}
                                alt={ing}
                                referrerPolicy="no-referrer"
                                className={`w-6 h-6 object-contain transition-all ${
                                  isRemoved ? 'opacity-30 grayscale' : ''
                                }`}
                              />
                            ) : (
                              <span className="text-[10px] font-bold text-[#F28C1B]">
                                {ing.slice(0, 2).toUpperCase()}
                              </span>
                            )}
                            {isRemoved && (
                              <span
                                aria-hidden="true"
                                className="absolute inset-x-0.5 h-[1.5px] bg-[#D6361F] rotate-[-35deg]"
                              />
                            )}
                          </span>
                          <span className={`font-medium ${isRemoved ? 'line-through' : ''}`}>
                            {ing}
                          </span>
                        </button>
                      );
                    })}
                    {selectedExtras.map((ex) => {
                      const sprite = resolveIngredientSprite(ex.optionId) || resolveIngredientSprite(ex.label);
                      return (
                        <div
                          key={ex.optionId}
                          className="flex items-center gap-2 pr-2.5 pl-1.5 py-1 rounded-lg border border-[#F28C1B]/50 bg-[#FFF8EE] text-xs text-[#18181B]"
                        >
                          <span className="w-7 h-7 rounded-md bg-[#161210] flex items-center justify-center overflow-hidden shrink-0">
                            {sprite ? (
                              <img
                                src={sprite.src}
                                alt={ex.label}
                                referrerPolicy="no-referrer"
                                className="w-6 h-6 object-contain"
                              />
                            ) : (
                              <span className="text-[10px] font-bold text-[#F28C1B]">+</span>
                            )}
                          </span>
                          <span className="font-semibold">
                            +{ex.qty}× {ex.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {isPizza && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#71717A]">
                    {language === 'es'
                      ? 'Quitá aceitunas o sumá panceta para verlo en tu pizza rectangular.'
                      : 'Remove olives or add panceta to see it update live.'}
                  </span>
                  <div className="inline-flex p-0.5 bg-[#F2F0EC] rounded-lg shrink-0 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setPreviewMode('live')}
                      className={`px-2 py-1 rounded-md inline-flex items-center gap-1 ${
                        previewMode === 'live'
                          ? 'bg-white text-[#18181B] shadow-sm'
                          : 'text-[#71717A]'
                      }`}
                    >
                      <Eye className="w-3 h-3" />
                      Vivo
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode('photo')}
                      className={`px-2 py-1 rounded-md inline-flex items-center gap-1 ${
                        previewMode === 'photo'
                          ? 'bg-white text-[#18181B] shadow-sm'
                          : 'text-[#71717A]'
                      }`}
                    >
                      <ImageIcon className="w-3 h-3" />
                      Foto
                    </button>
                  </div>
                </div>
              )}
            </div>

            <p className="text-sm text-[#52525B] leading-relaxed">
              {language === 'es' ? item.descriptionEs : item.descriptionEn}
            </p>

            {/* Live Ticket Preview */}
            <div className="bg-[#FAFAF8] border border-[#E5E2DC] rounded-xl p-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#18181B]">
                  {language === 'es' ? 'Resumen en vivo' : 'Live Ticket Preview'}
                </span>
                <span className="tabular-price font-semibold text-[#18181B]">
                  {formatArs(item.basePriceArs + variantDelta)}
                </span>
              </div>

              {selectedVariant && (
                <div className="flex items-center justify-between text-xs text-[#52525B]">
                  <span>{selectedVariant.label}</span>
                  <span className="tabular-price">
                    {language === 'es' ? 'Seleccionado' : 'Selected'}
                  </span>
                </div>
              )}

              {secondHalfItem && (
                <div className="flex items-center justify-between text-xs text-[#52525B]">
                  <span>2da mitad rectangular: {secondHalfItem.name}</span>
                  <span className="tabular-price">
                    {halfAndHalfDelta > 0 ? `+${formatArs(halfAndHalfDelta)}` : '$0'}
                  </span>
                </div>
              )}

              {removedIngredients.length > 0 && (
                <div className="text-xs text-[#C25700] font-medium pt-1 border-t border-[#E5E2DC]">
                  {language === 'es' ? 'Quitados: ' : 'Removed: '}
                  {removedIngredients.join(', ')}
                </div>
              )}

              {selectedExtras.length > 0 && (
                <div className="space-y-1 pt-1 border-t border-[#E5E2DC]">
                  {selectedExtras.map((ex) => (
                    <div
                      key={ex.optionId}
                      className="flex items-center justify-between text-xs text-[#18181B]"
                    >
                      <span>
                        +{ex.qty}× {ex.label}
                      </span>
                      <span className="tabular-price">
                        +{formatArs(ex.qty * ex.unitPriceDeltaArs)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {isComboUpgrade && (
                <div className="flex items-start justify-between text-xs text-[#18181B] pt-1 border-t border-[#E5E2DC]">
                  <span className="pr-2">
                    Combo:{' '}
                    {language === 'es' ? selectedComboSide.labelEs : selectedComboSide.labelEn} +{' '}
                    {language === 'es' ? selectedComboDrink.labelEs : selectedComboDrink.labelEn}
                  </span>
                  <span className="tabular-price shrink-0">
                    +{formatArs(comboUpgradeTotalDelta)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between pt-2.5 border-t border-[#E5E2DC] text-base font-bold text-[#18181B]">
                <span>{language === 'es' ? 'Total unitario' : 'Unit total'}</span>
                <span className="tabular-price text-[#C25700]">{formatArs(unitTotalArs)}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Structured Customization Controls */}
          <div className="lg:col-span-7 p-5 sm:p-6 space-y-7">
            {/* 1. Variant / Size / Crust Selector */}
            {sizeOptions.length > 0 && (
              <section className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-xl font-bold text-[#18181B]">
                    {isBurgerOrSandwich
                      ? language === 'es'
                        ? '1. Elegí el tamaño'
                        : '1. Choose Size'
                      : isPizza
                      ? language === 'es'
                        ? '1. Masa rectangular y cocción'
                        : '1. Rectangular Crust & Bake Style'
                      : language === 'es'
                      ? '1. Elegí el sabor'
                      : '1. Choose Flavor'}
                  </h3>
                  <span className="text-xs font-semibold text-[#C25700]">
                    {language === 'es' ? 'Obligatorio' : 'Required'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {sizeOptions.map((opt) => {
                    const active = selectedVariant?.id === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setPreviewMode('live');
                          setSelectedVariantId(opt.id);
                        }}
                        className={`text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                          active
                            ? 'border-[#18181B] bg-[#EE8418]/12 ring-1 ring-[#EE8418]'
                            : 'border-[#E5E2DC] bg-white hover:border-[#A1A1AA]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#18181B] leading-snug">
                            {opt.label}
                          </div>
                        </div>
                        <span className="tabular-price text-xs font-bold text-[#18181B] shrink-0">
                          {formatArs(item.basePriceArs + opt.delta)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 1B. Rectangular Miti & Miti Half-and-Half Pizza Selector */}
            {isPizza && item.supportsHalfAndHalf && (
              <section className="space-y-3 pt-2 border-t border-[#E5E2DC]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-[#18181B]">
                      {language === 'es' ? '¿La querés Miti & Miti?' : 'Make it Half & Half?'}
                    </h3>
                    <p className="text-xs text-[#52525B]">
                      {language === 'es'
                        ? 'Combiná 4 porciones rectangulares de cada sabor en la misma pizza.'
                        : 'Combine 4 rectangular slices of each flavor on the same stone-oven slab.'}
                    </p>
                  </div>
                  <div className="inline-flex p-1 bg-[#F2F0EC] rounded-lg shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewMode('live');
                        setIsHalfAndHalf(false);
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        !isHalfAndHalf
                          ? 'bg-white text-[#18181B] shadow-sm'
                          : 'text-[#52525B] hover:text-[#18181B]'
                      }`}
                    >
                      {language === 'es' ? 'Entera' : 'Whole'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewMode('live');
                        setIsHalfAndHalf(true);
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        isHalfAndHalf
                          ? 'bg-[#141416] text-[#EE8418] shadow-sm'
                          : 'text-[#52525B] hover:text-[#18181B]'
                      }`}
                    >
                      Miti &amp; Miti
                    </button>
                  </div>
                </div>

                {isHalfAndHalf && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {pizzaHalfCandidates.map((p) => {
                      const active = secondHalfId === p.id;
                      const diff = Math.max(0, Math.round((p.basePriceArs - item.basePriceArs) / 2));
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setPreviewMode('live');
                            setSecondHalfId(p.id);
                          }}
                          className={`p-2.5 rounded-lg border text-left transition-colors ${
                            active
                              ? 'border-[#18181B] bg-[#EE8418]/12 text-[#18181B]'
                              : 'border-[#E5E2DC] bg-white text-[#52525B] hover:border-[#A1A1AA]'
                          }`}
                        >
                          <div className="text-xs font-semibold text-[#18181B] truncate">
                            ½ {p.name}
                          </div>
                          <div className="tabular-price text-[11px] text-[#71717A] mt-0.5">
                            {diff > 0
                              ? `+${formatArs(diff)}`
                              : language === 'es'
                              ? 'Sin recargo'
                              : 'No extra'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* 2. Base Ingredients (Toggle to Remove — live visual feedback!) */}
            {item.defaultIngredients.length > 0 && (
              <section className="space-y-3 pt-2 border-t border-[#E5E2DC]">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-xl font-bold text-[#18181B]">
                    {language === 'es' ? 'Ingredientes incluidos' : 'Included Base Ingredients'}
                  </h3>
                  <span className="text-xs text-[#71717A]">
                    {language === 'es' ? 'Tocá para quitar en vivo' : 'Tap to remove live'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {item.defaultIngredients.map((ing) => {
                    const isRemoved = removedIngredients.includes(ing);
                    const sprite = resolveIngredientSprite(ing);
                    return (
                      <button
                        key={ing}
                        type="button"
                        onClick={() => toggleIngredient(ing)}
                        className={`p-2 rounded-xl border text-left flex items-center justify-between gap-2.5 text-xs font-medium transition-all ${
                          isRemoved
                            ? 'border-[#E5E2DC] bg-[#F2F0EC] text-[#71717A]'
                            : 'border-[#18181B]/20 bg-white text-[#18181B] hover:border-[#18181B]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="relative w-9 h-9 rounded-lg bg-[#161210] flex items-center justify-center overflow-hidden shrink-0">
                            {sprite ? (
                              <img
                                src={sprite.src}
                                alt={ing}
                                referrerPolicy="no-referrer"
                                className={`w-7 h-7 object-contain transition-all ${
                                  isRemoved ? 'opacity-30 grayscale scale-90' : ''
                                }`}
                              />
                            ) : (
                              <span className="text-[11px] font-bold text-[#F28C1B]">
                                {ing.slice(0, 2).toUpperCase()}
                              </span>
                            )}
                            {isRemoved && (
                              <span
                                aria-hidden="true"
                                className="absolute inset-x-1 h-[2px] bg-[#D6361F] rotate-[-35deg]"
                              />
                            )}
                          </span>
                          <div className="min-w-0">
                            <span
                              className={`block text-xs font-semibold truncate ${
                                isRemoved ? 'line-through text-[#71717A]' : 'text-[#18181B]'
                              }`}
                            >
                              {ing}
                            </span>
                            <span className="block text-[10px] text-[#71717A]">
                              {isRemoved
                                ? language === 'es'
                                  ? 'Quitado · tocá para volver a poner'
                                  : 'Removed · tap to restore'
                                : language === 'es'
                                ? 'Incluido'
                                : 'Included'}
                            </span>
                          </div>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                            isRemoved ? 'bg-[#E5E2DC] text-[#71717A]' : 'bg-[#18181B] text-[#EE8418]'
                          }`}
                        >
                          {isRemoved ? <X className="w-3 h-3" /> : <Check className="w-3 h-3" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 3. Extra Toppings with Quantity Steppers (live visual feedback!) */}
            {extrasGroup && (
              <section className="space-y-3 pt-2 border-t border-[#E5E2DC]">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-xl font-bold text-[#18181B]">
                    {language === 'es' ? extrasGroup.titleEs : extrasGroup.titleEn}
                  </h3>
                  <span className="tabular-price text-xs text-[#52525B]">
                    {totalExtraCount} / {extrasGroup.maxSelect}{' '}
                    {language === 'es' ? 'extras' : 'selected'}
                  </span>
                </div>

                <div className="divide-y divide-[#E5E2DC] bg-white border border-[#E5E2DC] rounded-xl overflow-hidden">
                  {extrasGroup.options.map((opt) => {
                    const qty = extrasQty[opt.optionId] || 0;
                    const atLimit = totalExtraCount >= extrasGroup.maxSelect || qty >= opt.maxQty;
                    const sprite =
                      resolveIngredientSprite(opt.optionId) ||
                      resolveIngredientSprite(opt.labelEs);
                    return (
                      <div
                        key={opt.optionId}
                        className={`flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors ${
                          qty > 0 ? 'bg-[#FFFBF4]' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-lg bg-[#161210] flex items-center justify-center overflow-hidden shrink-0 border border-[#2C2420]">
                            {sprite ? (
                              <img
                                src={sprite.src}
                                alt={language === 'es' ? opt.labelEs : opt.labelEn}
                                referrerPolicy="no-referrer"
                                className="w-9 h-9 object-contain"
                              />
                            ) : (
                              <span className="text-xs font-bold text-[#F28C1B]">+</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-[#18181B] truncate">
                              {language === 'es' ? opt.labelEs : opt.labelEn}
                            </div>
                            <div className="tabular-price text-xs text-[#71717A]">
                              +{formatArs(opt.priceDeltaArs)}
                              {opt.maxQty > 1 ? ` · máx ${opt.maxQty}` : ''}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {qty > 0 && (
                            <>
                              <button
                                type="button"
                                onClick={() => adjustExtra(opt.optionId, -1, opt.maxQty)}
                                className="w-8 h-8 rounded-lg border border-[#E5E2DC] flex items-center justify-center text-[#18181B] hover:bg-[#F2F0EC] transition-colors"
                                aria-label={`Quitar ${opt.labelEs}`}
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="tabular-price w-5 text-center text-sm font-semibold text-[#18181B]">
                                {qty}
                              </span>
                            </>
                          )}
                          <button
                            type="button"
                            disabled={atLimit}
                            onClick={() => adjustExtra(opt.optionId, 1, opt.maxQty)}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                              qty > 0
                                ? 'bg-[#EE8418] text-[#141416] hover:bg-[#D9720E] disabled:opacity-40'
                                : 'border border-[#E5E2DC] text-[#18181B] hover:border-[#18181B] disabled:opacity-40'
                            }`}
                            aria-label={`Agregar ${opt.labelEs}`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 4. Make It a Combo Meal Upgrade */}
            {item.comboEligible && (
              <section className="space-y-3 pt-2 border-t border-[#E5E2DC]">
                <button
                  type="button"
                  onClick={() => setIsComboUpgrade((v) => !v)}
                  className={`w-full p-4 rounded-xl border text-left flex items-center justify-between gap-4 transition-all ${
                    isComboUpgrade
                      ? 'border-[#18181B] bg-[#EE8418]/12'
                      : 'border-[#E5E2DC] bg-white hover:border-[#A1A1AA]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        isComboUpgrade
                          ? 'bg-[#141416] text-[#EE8418]'
                          : 'bg-[#F2F0EC] text-[#18181B]'
                      }`}
                    >
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#18181B]">
                        {language === 'es'
                          ? 'Convertilo en Combo (Papas o Empanadas + Gaseosa 1,5 L)'
                          : 'Upgrade to a Combo Meal (Side + 1.5L Soda)'}
                      </div>
                      <p className="text-xs text-[#52525B] mt-0.5">
                        {language === 'es'
                          ? `Sumás acompañamiento + Pepsi/7Up/Mirinda 1,5 L por +${formatArs(item.comboUpgradeDeltaArs || 8900)} (ahorrás $2.600).`
                          : `Add side + 1.5L soda for +${formatArs(item.comboUpgradeDeltaArs || 8900)} (save $2,600 ARS).`}
                      </p>
                    </div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 ${
                      isComboUpgrade
                        ? 'bg-[#141416] border-[#141416] text-[#EE8418]'
                        : 'border-[#A1A1AA] bg-white'
                    }`}
                  >
                    {isComboUpgrade && <Check className="w-3.5 h-3.5" />}
                  </div>
                </button>

                {isComboUpgrade && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white border border-[#E5E2DC] rounded-xl p-4">
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-[#18181B] block">
                        {language === 'es' ? 'Elegí el acompañamiento' : 'Choose Side'}
                      </label>
                      <div className="space-y-1.5">
                        {modifierGroups.combo_side.options.map((opt) => (
                          <button
                            key={opt.optionId}
                            type="button"
                            onClick={() => setComboSideId(opt.optionId)}
                            className={`w-full px-3 py-2 rounded-lg border text-left text-xs font-medium transition-colors ${
                              comboSideId === opt.optionId
                                ? 'border-[#18181B] bg-[#EE8418]/12 text-[#18181B]'
                                : 'border-[#E5E2DC] text-[#52525B] hover:border-[#A1A1AA]'
                            }`}
                          >
                            {language === 'es' ? opt.labelEs : opt.labelEn}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-[#18181B] block">
                        {language === 'es' ? 'Elegí tu Gaseosa 1,5 L' : 'Choose 1.5L Drink'}
                      </label>
                      <div className="space-y-1.5">
                        {modifierGroups.combo_drink.options.map((opt) => (
                          <button
                            key={opt.optionId}
                            type="button"
                            onClick={() => setComboDrinkId(opt.optionId)}
                            className={`w-full px-3 py-2 rounded-lg border text-left text-xs font-medium transition-colors ${
                              comboDrinkId === opt.optionId
                                ? 'border-[#18181B] bg-[#EE8418]/12 text-[#18181B]'
                                : 'border-[#E5E2DC] text-[#52525B] hover:border-[#A1A1AA]'
                            }`}
                          >
                            {language === 'es' ? opt.labelEs : opt.labelEn}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* 5. Kitchen Instructions */}
            <section className="space-y-2 pt-2 border-t border-[#E5E2DC]">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="kitchen-notes"
                  className="text-sm font-semibold text-[#18181B] flex items-center gap-1.5"
                >
                  <UtensilsCrossed className="w-4 h-4 text-[#71717A]" />
                  {language === 'es'
                    ? 'Notas para la cocina (opcional)'
                    : 'Kitchen Notes (optional)'}
                </label>
                <span className="tabular-price text-xs text-[#71717A]">
                  {specialInstructions.length}/{VALIDATION_LIMITS.MAX_SPECIAL_INSTRUCTIONS}
                </span>
              </div>
              <textarea
                id="kitchen-notes"
                rows={2}
                maxLength={VALIDATION_LIMITS.MAX_SPECIAL_INSTRUCTIONS}
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder={
                  language === 'es'
                    ? 'Ej: Punto de la carne jugoso, cortada en 8 cuadraditos, sin sal en las papas...'
                    : 'E.g., Medium-rare patty, cut in 8 squares, light salt on fries...'
                }
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E2DC] rounded-xl focus:outline-none focus:border-[#18181B] resize-none"
              />
            </section>
          </div>
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="px-5 sm:px-6 py-4 bg-white border-t border-[#E5E2DC] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 border border-[#E5E2DC] rounded-xl p-1 bg-[#FAFAF8]">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#18181B] hover:bg-white transition-colors"
              aria-label="Restar cantidad"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="tabular-price w-8 text-center font-semibold text-[#18181B]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#18181B] hover:bg-white transition-colors"
              aria-label="Sumar cantidad"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 sm:flex-none sm:min-w-[280px] px-6 py-3 rounded-xl bg-[#EE8418] hover:bg-[#D9720E] text-[#141416] font-bold text-sm flex items-center justify-between gap-4 transition-colors"
          >
            <span className="whitespace-nowrap">
              {editingCartItem
                ? language === 'es'
                  ? 'Guardar cambios'
                  : 'Save Changes'
                : language === 'es'
                ? 'Agregar al pedido'
                : 'Add to Order'}
            </span>
            <span className="tabular-price font-bold">{formatArs(lineTotalArs)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
