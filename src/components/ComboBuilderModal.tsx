import { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ComboMeal, formatArs, SelectedExtra, VALIDATION_LIMITS } from '../types/menu';
import { FoodImage } from './FoodImage';
import { RectangularPizzaArtwork } from './RectangularPizzaArtwork';

interface ComboBuilderModalProps {
  combo: ComboMeal | null;
  onClose: () => void;
}

export function ComboBuilderModal({ combo, onClose }: ComboBuilderModalProps) {
  const { language, menuItems, modifierGroups, addToCart } = useApp();

  const [slotSelections, setSlotSelections] = useState<Record<string, string>>({});
  const [removedMainIngredients, setRemovedMainIngredients] = useState<string[]>([]);
  const [extrasQty, setExtrasQty] = useState<Record<string, number>>({});
  const [drinkFlavor, setDrinkFlavor] = useState('Pepsi 1,5 L');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!combo) return;
    const defaults: Record<string, string> = {};
    combo.slots.forEach((slot) => {
      const candidates = menuItems.filter((m) => slot.allowedCategories.includes(m.category));
      defaults[slot.slotId] = slot.defaultItemId || candidates[0]?.id || '';
    });
    setSlotSelections(defaults);
    setRemovedMainIngredients([]);
    setExtrasQty({});
    setDrinkFlavor('Pepsi 1,5 L');
    setQuantity(1);
    setNotes('');
  }, [combo, menuItems]);

  if (!combo) return null;

  const firstCustomizableSlot = combo.slots.find((s) => s.allowCustomize);
  const primaryItem = firstCustomizableSlot
    ? menuItems.find((m) => m.id === slotSelections[firstCustomizableSlot.slotId]) || null
    : null;

  const extrasGroup =
    primaryItem?.category === 'pizza'
      ? modifierGroups.pizza_extras
      : modifierGroups.burger_extras;

  const selectedExtras: SelectedExtra[] = extrasGroup.options
    .filter((o) => (extrasQty[o.optionId] || 0) > 0)
    .map((o) => ({
      optionId: o.optionId,
      label: language === 'es' ? o.labelEs : o.labelEn,
      qty: extrasQty[o.optionId],
      unitPriceDeltaArs: o.priceDeltaArs,
    }));

  const extrasDelta = selectedExtras.reduce((sum, e) => sum + e.qty * e.unitPriceDeltaArs, 0);
  const unitTotalArs = combo.bundlePriceArs + extrasDelta;
  const lineTotalArs = unitTotalArs * quantity;

  const toggleMainIng = (ing: string) => {
    setRemovedMainIngredients((prev) =>
      prev.includes(ing) ? prev.filter((x) => x !== ing) : [...prev, ing].slice(0, 15)
    );
  };

  const adjustExtra = (optionId: string, delta: number, maxQty: number) => {
    setExtrasQty((prev) => {
      const cur = prev[optionId] || 0;
      const next = Math.max(0, Math.min(maxQty, cur + delta));
      return { ...prev, [optionId]: next };
    });
  };

  const handleAddCombo = () => {
    const slotSummaries = combo.slots.map((slot) => {
      const chosen = menuItems.find((m) => m.id === slotSelections[slot.slotId]);
      if (!chosen) return '';
      if (chosen.category === 'drink') return drinkFlavor;
      return chosen.name;
    }).filter(Boolean);

    addToCart({
      cartItemId: `combo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      itemType: 'combo',
      sourceId: combo.id,
      title: language === 'es' ? combo.nameEs : combo.nameEn,
      imageUrl: combo.imageUrl,
      variantLabel: language === 'es' ? `Ahorrás ${formatArs(combo.savingsArs)}` : `Save ${formatArs(combo.savingsArs)}`,
      variantPriceDeltaArs: 0,
      halfAndHalfDeltaArs: 0,
      quantity,
      unitBasePriceArs: combo.bundlePriceArs,
      removedIngredients: removedMainIngredients,
      selectedExtras,
      isComboUpgrade: false,
      comboUpgradeDeltaArs: 0,
      comboSlotSummaries: slotSummaries,
      specialInstructions: notes.trim().slice(0, VALIDATION_LIMITS.MAX_SPECIAL_INSTRUCTIONS),
      unitTotalArs,
      lineTotalArs,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={combo.nameEs}
    >
      <div className="bg-[#FAFAF8] w-full max-w-4xl h-full sm:h-[88vh] sm:rounded-2xl overflow-hidden flex flex-col border border-[#E5E2DC] shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#E5E2DC] shrink-0">
          <div>
            <p className="text-xs font-semibold text-[#C25700]">
              {language === 'es'
                ? `Combo MIX · Ahorrás ${formatArs(combo.savingsArs)}`
                : `MIX Combo Deal · Save ${formatArs(combo.savingsArs)}`}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#18181B]">
              {language === 'es' ? combo.nameEs : combo.nameEn}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-lg border border-[#E5E2DC] flex items-center justify-center text-[#52525B] hover:text-[#18181B]"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 bg-white border border-[#E5E2DC] rounded-xl p-4">
            <div className="md:col-span-5 aspect-[4/3] rounded-lg overflow-hidden bg-[#141416] flex items-center justify-center">
              {primaryItem?.category === 'pizza' ? (
                <RectangularPizzaArtwork
                  name={primaryItem.name}
                  ingredients={primaryItem.defaultIngredients.filter(
                    (ing) => !removedMainIngredients.includes(ing)
                  )}
                  extraQuantities={extrasQty}
                  interactiveBadge={language === 'es' ? 'Vista en vivo' : 'Live Preview'}
                  className="w-full h-full"
                />
              ) : (
                <FoodImage
                  src={primaryItem?.imageUrl || combo.imageUrl}
                  alt={primaryItem?.name || combo.nameEs}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="md:col-span-7 flex flex-col justify-center space-y-2">
              <p className="text-sm text-[#52525B]">
                {language === 'es' ? combo.descriptionEs : combo.descriptionEn}
              </p>
              {primaryItem && (
                <p className="text-xs font-medium text-[#C25700]">
                  {language === 'es'
                    ? `Vista en vivo de ${primaryItem.name}: quitá o agregá ingredientes abajo para ver el cambio al instante.`
                    : `Live preview of ${primaryItem.name}: remove or add toppings below to see it update live.`}
                </p>
              )}
              <div className="flex items-baseline gap-3 pt-1">
                <span className="tabular-price text-2xl font-bold text-[#18181B]">
                  {formatArs(combo.bundlePriceArs)}
                </span>
                <span className="tabular-price text-sm text-[#71717A] line-through">
                  {formatArs(combo.bundlePriceArs + combo.savingsArs)}
                </span>
              </div>
            </div>
          </div>

          {/* Slot Pickers */}
          {combo.slots.map((slot, index) => {
            const candidates = menuItems.filter((m) => slot.allowedCategories.includes(m.category));
            const isDrinkSlot = slot.allowedCategories.includes('drink');

            return (
              <section key={slot.slotId} className="space-y-3">
                <h3 className="text-xl font-bold text-[#18181B]">
                  {index + 1}. {language === 'es' ? slot.labelEs : slot.labelEn}
                </h3>
                {isDrinkSlot ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {modifierGroups.combo_drink.options.map((opt) => {
                      const label = language === 'es' ? opt.labelEs : opt.labelEn;
                      const active = drinkFlavor === label;
                      return (
                        <button
                          key={opt.optionId}
                          type="button"
                          onClick={() => setDrinkFlavor(label)}
                          className={`p-3 rounded-xl border text-left text-xs font-semibold transition-colors ${
                            active
                              ? 'border-[#EE8418] bg-[#EE8418]/[0.08] text-[#18181B]'
                              : 'border-[#E5E2DC] bg-white text-[#52525B] hover:border-[#A1A1AA]'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {candidates.map((cand) => {
                      const active = slotSelections[slot.slotId] === cand.id;
                      return (
                        <button
                          key={cand.id}
                          type="button"
                          onClick={() => {
                            setSlotSelections((prev) => ({ ...prev, [slot.slotId]: cand.id }));
                            if (slot.slotId === firstCustomizableSlot?.slotId) {
                              setRemovedMainIngredients([]);
                            }
                          }}
                          className={`p-3 rounded-xl border text-left transition-colors ${
                            active
                              ? 'border-[#EE8418] bg-[#EE8418]/[0.08]'
                              : 'border-[#E5E2DC] bg-white hover:border-[#A1A1AA]'
                          }`}
                        >
                          <div className="text-sm font-semibold text-[#18181B]">{cand.name}</div>
                          <div className="text-xs text-[#71717A] line-clamp-1 mt-0.5">
                            {cand.defaultIngredients.slice(0, 3).join(', ')}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}

          {/* Inline Customization for Primary Main Item */}
          {primaryItem && primaryItem.defaultIngredients.length > 0 && (
            <section className="space-y-3 pt-4 border-t border-[#E5E2DC]">
              <div className="flex items-baseline justify-between">
                <h3 className="text-xl font-bold text-[#18181B]">
                  {language === 'es'
                    ? `Personalizar ${primaryItem.name}`
                    : `Customize ${primaryItem.name}`}
                </h3>
                <span className="text-xs text-[#71717A]">
                  {language === 'es' ? 'Quitá ingredientes sin cargo' : 'Remove base ingredients free'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {primaryItem.defaultIngredients.map((ing) => {
                  const removed = removedMainIngredients.includes(ing);
                  return (
                    <button
                      key={ing}
                      type="button"
                      onClick={() => toggleMainIng(ing)}
                      className={`px-3 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                        removed
                          ? 'border-[#E5E2DC] bg-[#F2F0EC] text-[#71717A] line-through'
                          : 'border-[#18181B]/20 bg-white text-[#18181B]'
                      }`}
                    >
                      {removed ? <X className="w-3 h-3" /> : <Check className="w-3 h-3" />}
                      {ing}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Optional Extra Toppings for the Main Item */}
          <section className="space-y-3 pt-4 border-t border-[#E5E2DC]">
            <h3 className="text-xl font-bold text-[#18181B]">
              {language === 'es' ? '¿Sumás toppings extras?' : 'Add Extra Toppings?'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {extrasGroup.options.slice(0, 6).map((opt) => {
                const qty = extrasQty[opt.optionId] || 0;
                return (
                  <div
                    key={opt.optionId}
                    className="flex items-center justify-between px-3.5 py-2.5 bg-white border border-[#E5E2DC] rounded-xl"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="text-xs font-semibold text-[#18181B] truncate">
                        {language === 'es' ? opt.labelEs : opt.labelEn}
                      </div>
                      <div className="tabular-price text-[11px] text-[#71717A]">
                        +{formatArs(opt.priceDeltaArs)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {qty > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={() => adjustExtra(opt.optionId, -1, opt.maxQty)}
                            className="w-7 h-7 rounded-md border border-[#E5E2DC] flex items-center justify-center"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="tabular-price text-xs font-semibold w-4 text-center">
                            {qty}
                          </span>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => adjustExtra(opt.optionId, 1, opt.maxQty)}
                        className="w-7 h-7 rounded-md bg-[#18181B] text-white flex items-center justify-center"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="space-y-2 pt-2">
            <label className="text-xs font-semibold text-[#18181B] block">
              {language === 'es' ? 'Indicaciones para el combo (opcional)' : 'Combo notes (optional)'}
            </label>
            <input
              type="text"
              maxLength={VALIDATION_LIMITS.MAX_SPECIAL_INSTRUCTIONS}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                language === 'es'
                  ? 'Ej: Empanadas surtidas (3 carne, 3 jamón y queso)...'
                  : 'E.g., Mixed empanadas (3 beef, 3 ham & cheese)...'
              }
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E2DC] rounded-xl focus:outline-none focus:border-[#18181B]"
            />
          </section>
        </div>

        <div className="px-6 py-4 bg-white border-t border-[#E5E2DC] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 border border-[#E5E2DC] rounded-xl p-1 bg-[#FAFAF8]">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-9 h-9 rounded-lg flex items-center justify-center"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="tabular-price w-8 text-center font-semibold">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(10, q + 1))}
              className="w-9 h-9 rounded-lg flex items-center justify-center"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={handleAddCombo}
            className="flex-1 sm:flex-none sm:min-w-[260px] px-6 py-3 rounded-xl bg-[#EE8418] hover:bg-[#D6710F] text-[#141416] font-bold text-sm flex items-center justify-between gap-4 transition-colors"
          >
            <span>{language === 'es' ? 'Agregar Combo' : 'Add Combo Deal'}</span>
            <span className="tabular-price font-bold">{formatArs(lineTotalArs)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
