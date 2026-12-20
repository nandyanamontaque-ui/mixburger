import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  Edit3,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CartLineItem, formatArs, PaymentMethod, VALIDATION_LIMITS } from '../types/menu';

interface CartDrawerProps {
  onEditCartItem: (item: CartLineItem) => void;
}

export function CartDrawer({ onEditCartItem }: CartDrawerProps) {
  const {
    language,
    isBagOpen,
    setIsBagOpen,
    cart,
    cartCount,
    cartSubtotalArs,
    deliveryFeeArs,
    fulfillmentType,
    setFulfillmentType,
    storeConfig,
    selectedZoneId,
    setSelectedZoneId,
    selectedBarrio,
    setSelectedBarrio,
    activeZone,
    updateCartQty,
    removeFromCart,
    user,
    userProfile,
    privateContact,
    rewards,
    signInWithGoogle,
    placeOrder,
    pushToast,
  } = useApp();

  const [step, setStep] = useState<'bag' | 'checkout'>('bag');
  const [selectedRewardId, setSelectedRewardId] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [street, setStreet] = useState('');
  const [apt, setApt] = useState('');
  const [pickupTime, setPickupTime] = useState('Lo antes posible (20 min)');
  const [tableNumber, setTableNumber] = useState('Mesa 4');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mercadopago');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (userProfile?.displayName && !customerName) {
      setCustomerName(userProfile.displayName);
    }
    if (privateContact?.phone && !customerPhone) {
      setCustomerPhone(privateContact.phone);
    }
    if (privateContact?.defaultStreet && !street) {
      setStreet(privateContact.defaultStreet);
    }
    if (privateContact?.defaultApt && !apt) {
      setApt(privateContact.defaultApt);
    }
  }, [userProfile, privateContact, customerName, customerPhone, street, apt]);

  useEffect(() => {
    if (!isBagOpen) setStep('bag');
  }, [isBagOpen]);

  if (!isBagOpen) return null;

  const eligibleRewards = rewards.filter(
    (r) => (userProfile?.loyaltyPoints ?? 0) >= r.pointsCost
  );
  const activeReward = eligibleRewards.find((r) => r.id === selectedRewardId) || null;
  const loyaltyDiscountArs = activeReward
    ? Math.min(cartSubtotalArs, activeReward.discountArs)
    : 0;
  const finalTotalArs = Math.max(0, cartSubtotalArs - loyaltyDiscountArs + deliveryFeeArs);
  const estimatedPoints = Math.floor(finalTotalArs / Math.max(100, storeConfig.arsPerPoint));

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    if (!customerName.trim() || !customerPhone.trim()) {
      pushToast(
        language === 'es'
          ? 'Completá tu nombre y WhatsApp para confirmar.'
          : 'Please enter your name and phone number.',
        'error'
      );
      return;
    }
    if (fulfillmentType === 'delivery' && !street.trim()) {
      pushToast(
        language === 'es'
          ? 'Ingresá la dirección de entrega en Mar del Plata.'
          : 'Please enter your Mar del Plata delivery address.',
        'error'
      );
      return;
    }

    setSubmitting(true);
    try {
      await placeOrder({
        customerName,
        customerPhone,
        deliveryBarrio: selectedBarrio,
        deliveryAddress: street,
        deliveryApt: apt,
        pickupTime,
        tableNumber,
        paymentMethod,
        rewardId: activeReward?.id || null,
      });
      setSelectedRewardId('');
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : 'Error al confirmar el pedido',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Mi Pedido"
    >
      <div className="w-full max-w-md bg-[#FAFAF8] h-full flex flex-col border-l border-[#E5E2DC] shadow-2xl">
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-white border-b border-[#E5E2DC] flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-2xl font-bold text-[#18181B]">
              {step === 'bag'
                ? language === 'es'
                  ? `Mi Pedido (${cartCount})`
                  : `Order Bag (${cartCount})`
                : language === 'es'
                ? 'Confirmar Pedido'
                : 'Checkout'}
            </h2>
            <p className="text-xs text-[#71717A]">
              {fulfillmentType === 'delivery'
                ? `Delivery · ${selectedBarrio} (${activeZone.etaLabel})`
                : fulfillmentType === 'pickup'
                ? 'Retiro · Alberti 2867, Mar del Plata'
                : 'Comer en el local · Alberti 2867'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsBagOpen(false)}
            className="w-9 h-9 rounded-lg border border-[#E5E2DC] flex items-center justify-center text-[#52525B] hover:text-[#18181B]"
            aria-label="Cerrar carrito"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#F2F0EC] text-[#71717A] flex items-center justify-center">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#18181B]">
              {language === 'es' ? 'Tu pedido está vacío' : 'Your bag is empty'}
            </h3>
            <p className="text-sm text-[#52525B] max-w-xs">
              {language === 'es'
                ? 'Elegí una Burger Gigante de 22 cm para 2, una Pizza Rectangular a la Piedra o armá un Combo MIX.'
                : 'Pick a 22cm Sharing Burger for 2, a Rectangular Stone-Oven Pizza, or customize a MIX Combo deal.'}
            </p>
            <button
              type="button"
              onClick={() => setIsBagOpen(false)}
              className="mt-2 px-5 py-2.5 rounded-xl bg-[#18181B] text-white text-xs font-semibold"
            >
              {language === 'es' ? 'Explorar menú' : 'Browse Menu'}
            </button>
          </div>
        ) : step === 'bag' ? (
          <>
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {cart.map((item) => (
                <div
                  key={item.cartItemId}
                  className="bg-white border border-[#E5E2DC] rounded-xl p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-[#18181B] leading-snug">
                        {item.title}
                      </h4>
                      {item.variantLabel && (
                        <p className="text-xs text-[#52525B] mt-0.5">{item.variantLabel}</p>
                      )}
                    </div>
                    <span className="tabular-price text-sm font-bold text-[#18181B] shrink-0">
                      {formatArs(item.lineTotalArs)}
                    </span>
                  </div>

                  {/* Customization Diff */}
                  <div className="space-y-1 text-xs text-[#52525B]">
                    {item.comboSlotSummaries && item.comboSlotSummaries.length > 0 && (
                      <p className="text-[#18181B] font-medium">
                        {item.comboSlotSummaries.join(' · ')}
                      </p>
                    )}
                    {item.removedIngredients.length > 0 && (
                      <p className="text-[#C25700] font-medium">
                        {language === 'es' ? 'Sin: ' : 'No: '}
                        {item.removedIngredients.join(', ')}
                      </p>
                    )}
                    {item.selectedExtras.length > 0 && (
                      <p>
                        {item.selectedExtras.map((ex) => `+${ex.qty}× ${ex.label}`).join(' · ')}
                      </p>
                    )}
                    {item.isComboUpgrade && item.comboSideLabel && item.comboDrinkLabel && (
                      <p className="text-[#18181B] font-medium">
                        Combo: {item.comboSideLabel} + {item.comboDrinkLabel}
                      </p>
                    )}
                    {item.specialInstructions && (
                      <p className="italic text-[#71717A]">“{item.specialInstructions}”</p>
                    )}
                  </div>

                  {/* Item Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-[#E5E2DC]">
                    <div className="flex items-center gap-2">
                      {item.itemType === 'menu' && (
                        <button
                          type="button"
                          onClick={() => onEditCartItem(item)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#52525B] hover:text-[#18181B]"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          {language === 'es' ? 'Editar' : 'Edit'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartItemId)}
                        className="inline-flex items-center gap-1 text-xs text-[#71717A] hover:text-[#C25700]"
                        aria-label="Eliminar"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 border border-[#E5E2DC] rounded-lg p-0.5 bg-[#FAFAF8]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.cartItemId, -1)}
                        className="w-7 h-7 rounded flex items-center justify-center hover:bg-white"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="tabular-price text-xs font-semibold w-5 text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.cartItemId, 1)}
                        className="w-7 h-7 rounded flex items-center justify-center hover:bg-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* Club MIX 1991 Reward Redemption */}
              {user && userProfile && (
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#18181B] inline-flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-[#D97706]" />
                      Club MIX 1991
                    </span>
                    <span className="tabular-price font-bold text-[#D97706]">
                      {userProfile.loyaltyPoints} pts
                    </span>
                  </div>
                  {eligibleRewards.length > 0 ? (
                    <select
                      value={selectedRewardId}
                      onChange={(e) => setSelectedRewardId(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#FAFAF8] border border-[#E5E2DC] rounded-lg text-[#18181B]"
                    >
                      <option value="">
                        {language === 'es'
                          ? 'No canjear puntos en este pedido'
                          : 'Do not redeem points on this order'}
                      </option>
                      {eligibleRewards.map((rw) => (
                        <option key={rw.id} value={rw.id}>
                          {rw.pointsCost} pts → -{formatArs(rw.discountArs)} (
                          {language === 'es' ? rw.labelEs : rw.labelEn})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className="text-xs text-[#71717A]">
                      {language === 'es'
                        ? `Te faltan ${Math.max(0, 30 - userProfile.loyaltyPoints)} pts para tu primer canje (Gaseosa 1,5 L gratis).`
                        : `${Math.max(0, 30 - userProfile.loyaltyPoints)} pts away from your first reward (Free 1.5L Soda).`}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Bag Summary Footer */}
            <div className="p-5 bg-white border-t border-[#E5E2DC] space-y-3 shrink-0">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#52525B]">
                  <span>Subtotal</span>
                  <span className="tabular-price">{formatArs(cartSubtotalArs)}</span>
                </div>
                {loyaltyDiscountArs > 0 && (
                  <div className="flex justify-between text-[#15803D] font-medium">
                    <span>Club MIX</span>
                    <span className="tabular-price">-{formatArs(loyaltyDiscountArs)}</span>
                  </div>
                )}
                {fulfillmentType === 'delivery' && (
                  <div className="flex justify-between text-[#52525B]">
                    <span>Delivery ({selectedBarrio})</span>
                    <span className="tabular-price">
                      {deliveryFeeArs === 0
                        ? language === 'es'
                          ? 'Gratis'
                          : 'Free'
                        : formatArs(deliveryFeeArs)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-[#E5E2DC] text-base font-bold text-[#18181B]">
                  <span>Total</span>
                  <span className="tabular-price text-[#C25700]">{formatArs(finalTotalArs)}</span>
                </div>
                <p className="text-[11px] text-[#71717A]">
                  {language === 'es'
                    ? `Sumás aprox. +${estimatedPoints} puntos Club MIX 1991 con este pedido.`
                    : `You'll earn approx. +${estimatedPoints} Club MIX 1991 points on this order.`}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 px-5 rounded-xl bg-[#EE8418] hover:bg-[#D6710F] text-[#141416] font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                {language === 'es' ? 'Continuar al pago' : 'Proceed to Checkout'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handlePlaceOrder} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {!user && (
                <div className="bg-white border border-[#EE8418]/50 rounded-xl p-4 space-y-2.5">
                  <p className="text-sm font-semibold text-[#18181B]">
                    {language === 'es'
                      ? 'Iniciá sesión con Google para confirmar y seguir tu pedido en vivo'
                      : 'Sign in with Google to place & live-track your order'}
                  </p>
                  <button
                    type="button"
                    onClick={signInWithGoogle}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#18181B] text-white text-xs font-semibold hover:bg-[#27272A]"
                  >
                    {language === 'es' ? 'Continuar con Google' : 'Continue with Google'}
                  </button>
                </div>
              )}

              {/* Fulfillment Switcher */}
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F2F0EC] rounded-xl text-xs font-semibold">
                {(
                  [
                    { id: 'delivery', es: 'Delivery', en: 'Delivery' },
                    { id: 'pickup', es: 'Retiro', en: 'Pickup' },
                    { id: 'dine_in', es: 'En Local', en: 'Dine-In' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setFulfillmentType(m.id)}
                    className={`py-2 rounded-lg transition-colors ${
                      fulfillmentType === m.id
                        ? 'bg-white text-[#18181B] shadow-sm'
                        : 'text-[#52525B]'
                    }`}
                  >
                    {language === 'es' ? m.es : m.en}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-[#18181B] block mb-1">
                    {language === 'es' ? 'Nombre y Apellido' : 'Full Name'}
                  </label>
                  <input
                    required
                    maxLength={VALIDATION_LIMITS.MAX_CUSTOMER_NAME}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ej: Martina Gómez"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E2DC] rounded-xl focus:outline-none focus:border-[#18181B]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#18181B] block mb-1">
                    WhatsApp / Teléfono (Mar del Plata)
                  </label>
                  <input
                    required
                    maxLength={VALIDATION_LIMITS.MAX_PHONE}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+54 223 555-1234"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E2DC] rounded-xl focus:outline-none focus:border-[#18181B]"
                  />
                </div>

                {fulfillmentType === 'delivery' && (
                  <>
                    <div>
                      <label className="text-xs font-semibold text-[#18181B] block mb-1">
                        {language === 'es' ? 'Barrio (Mar del Plata)' : 'Neighborhood (Mar del Plata)'}
                      </label>
                      <select
                        value={`${selectedZoneId}::${selectedBarrio}`}
                        onChange={(e) => {
                          const [zId, b] = e.target.value.split('::');
                          setSelectedZoneId(zId);
                          setSelectedBarrio(b);
                        }}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E2DC] rounded-xl"
                      >
                        {storeConfig.deliveryZones.map((zone) => (
                          <optgroup key={zone.id} label={zone.nameEs}>
                            {zone.barrios.map((b) => (
                              <option key={`${zone.id}-${b}`} value={`${zone.id}::${b}`}>
                                {b} · {formatArs(zone.feeArs)} ({zone.etaLabel})
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-2">
                        <label className="text-xs font-semibold text-[#18181B] block mb-1">
                          {language === 'es' ? 'Calle y altura' : 'Street Address'}
                        </label>
                        <input
                          required
                          maxLength={140}
                          value={street}
                          onChange={(e) => setStreet(e.target.value)}
                          placeholder="Ej: Güemes 2640"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E2DC] rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-[#18181B] block mb-1">
                          {language === 'es' ? 'Piso/Depto' : 'Apt/Floor'}
                        </label>
                        <input
                          maxLength={40}
                          value={apt}
                          onChange={(e) => setApt(e.target.value)}
                          placeholder="4° B"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E2DC] rounded-xl"
                        />
                      </div>
                    </div>
                  </>
                )}

                {fulfillmentType === 'pickup' && (
                  <div>
                    <label className="text-xs font-semibold text-[#18181B] block mb-1">
                      {language === 'es' ? 'Horario de retiro en Alberti 2867' : 'Pickup window at Alberti 2867'}
                    </label>
                    <select
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E2DC] rounded-xl"
                    >
                      <option value="Lo antes posible (20 min)">Lo antes posible (20 min)</option>
                      <option value="20:30 hs">20:30 hs</option>
                      <option value="21:00 hs">21:00 hs</option>
                      <option value="21:30 hs">21:30 hs</option>
                      <option value="22:00 hs">22:00 hs</option>
                      <option value="22:30 hs">22:30 hs</option>
                      <option value="23:00 hs">23:00 hs</option>
                    </select>
                  </div>
                )}

                {fulfillmentType === 'dine_in' && (
                  <div>
                    <label className="text-xs font-semibold text-[#18181B] block mb-1">
                      {language === 'es' ? 'Número de Mesa / Sector' : 'Table Number / Area'}
                    </label>
                    <input
                      maxLength={20}
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      placeholder="Mesa 4 · Salón"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E2DC] rounded-xl"
                    />
                  </div>
                )}

                <div>
                  <label className="text-xs font-semibold text-[#18181B] block mb-1.5">
                    {language === 'es' ? 'Medio de Pago' : 'Payment Method'}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'mercadopago', label: 'Mercado Pago' },
                        { id: 'efectivo', label: language === 'es' ? 'Efectivo' : 'Cash (ARS)' },
                        { id: 'transferencia', label: language === 'es' ? 'Transferencia' : 'Bank Transfer' },
                        { id: 'tarjeta', label: language === 'es' ? 'Tarjeta (Posnet)' : 'Card on delivery' },
                      ] as const
                    ).map((pm) => (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-semibold text-left transition-colors ${
                          paymentMethod === pm.id
                            ? 'border-[#EE8418] bg-[#EE8418]/[0.08] text-[#18181B]'
                            : 'border-[#E5E2DC] bg-white text-[#52525B]'
                        }`}
                      >
                        {pm.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 bg-white border-t border-[#E5E2DC] space-y-3 shrink-0">
              <div className="flex justify-between text-base font-bold text-[#18181B]">
                <span>Total a pagar</span>
                <span className="tabular-price text-[#C25700]">{formatArs(finalTotalArs)}</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="px-4 py-3 rounded-xl border border-[#E5E2DC] text-xs font-semibold text-[#52525B] hover:text-[#18181B]"
                >
                  {language === 'es' ? 'Volver' : 'Back'}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 px-5 rounded-xl bg-[#EE8418] hover:bg-[#D6710F] disabled:opacity-60 text-[#141416] font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {language === 'es' ? 'Confirmar Pedido' : 'Place Order'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
