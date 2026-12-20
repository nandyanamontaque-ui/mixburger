import { useEffect, useState } from 'react';
import {
  Bike,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  MapPin,
  MessageCircle,
  PackageCheck,
  Receipt,
  Store,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatArs, OrderLineItemDoc, OrderRecord, OrderStatus } from '../types/menu';

const DELIVERY_STAGES: { status: OrderStatus; es: string; en: string; descEs: string; descEn: string }[] = [
  {
    status: 'received',
    es: 'Recibido',
    en: 'Received',
    descEs: 'Alberti 2867 recibió tu comanda',
    descEn: 'Alberti 2867 received your ticket',
  },
  {
    status: 'preparing',
    es: 'En Plancha / Horno',
    en: 'Grill & Stone Oven',
    descEs: 'Preparando tus burgers y pizzas frescas',
    descEn: 'Cooking your burgers & stone-oven pizzas',
  },
  {
    status: 'quality_check',
    es: 'Control y Empaque',
    en: 'Quality Check',
    descEs: 'Verificando toppings y sellando caja',
    descEn: 'Checking toppings & boxing hot',
  },
  {
    status: 'on_the_way',
    es: 'En Camino',
    en: 'Out for Delivery',
    descEs: 'Nuestro repartidor salió hacia tu barrio',
    descEn: 'Our rider is heading to your neighborhood',
  },
  {
    status: 'completed',
    es: 'Entregado',
    en: 'Delivered',
    descEs: '¡A disfrutar! Puntos acreditados',
    descEn: 'Enjoy! Loyalty points credited',
  },
];

const PICKUP_STAGES: { status: OrderStatus; es: string; en: string; descEs: string; descEn: string }[] = [
  DELIVERY_STAGES[0],
  DELIVERY_STAGES[1],
  DELIVERY_STAGES[2],
  {
    status: 'ready',
    es: 'Listo en Mostrador',
    en: 'Ready for Pickup',
    descEs: 'Te esperamos en Alberti 2867',
    descEn: 'Ready at Alberti 2867 counter',
  },
  {
    status: 'completed',
    es: 'Retirado',
    en: 'Picked Up',
    descEs: '¡Gracias por elegir MIX desde 1991!',
    descEn: 'Thanks for choosing MIX since 1991!',
  },
];

function getStageIndex(order: OrderRecord): number {
  const stages = order.fulfillmentType === 'delivery' ? DELIVERY_STAGES : PICKUP_STAGES;
  if (order.status === 'cancelled') return -1;
  const idx = stages.findIndex((s) => s.status === order.status);
  if (idx >= 0) return idx;
  if (order.status === 'ready' || order.status === 'on_the_way') return 3;
  return 0;
}

export function OrderTrackerView() {
  const {
    language,
    user,
    orders,
    activeOrderId,
    setActiveOrderId,
    getOrderItems,
    cancelOrder,
    signInWithGoogle,
    setActiveTab,
    storeConfig,
  } = useApp();

  const activeOrder = orders.find((o) => o.id === activeOrderId) || orders[0] || null;
  const [lineItems, setLineItems] = useState<OrderLineItemDoc[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!activeOrder?.id) {
      setLineItems([]);
      return;
    }
    setLoadingItems(true);
    getOrderItems(activeOrder.id)
      .then((items) => {
        if (!cancelled) setLineItems(items);
      })
      .finally(() => {
        if (!cancelled) setLoadingItems(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeOrder?.id, getOrderItems]);

  if (!user) {
    return (
      <section className="max-w-xl mx-auto bg-white border border-[#E5E2DC] rounded-2xl p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-[#EE8418]/15 text-[#C25700] flex items-center justify-center mx-auto">
          <Bike className="w-6 h-6" />
        </div>
        <h2 className="text-3xl font-bold text-[#18181B]">
          {language === 'es' ? 'MIX Tracker en vivo' : 'Live MIX Order Tracker'}
        </h2>
        <p className="text-sm text-[#52525B]">
          {language === 'es'
            ? 'Iniciá sesión con Google para ver en tiempo real cuándo entra tu pedido a la plancha, al horno a la piedra y cuándo sale hacia tu casa en Mar del Plata.'
            : 'Sign in with Google to track your order live from the grill and stone oven to your door in Mar del Plata.'}
        </p>
        <button
          type="button"
          onClick={signInWithGoogle}
          className="px-6 py-3 rounded-xl bg-[#EE8418] hover:bg-[#D6710F] text-[#141416] text-sm font-bold transition-colors"
        >
          {language === 'es' ? 'Ingresar con Google' : 'Sign in with Google'}
        </button>
      </section>
    );
  }

  if (!activeOrder) {
    return (
      <section className="max-w-xl mx-auto bg-white border border-[#E5E2DC] rounded-2xl p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-[#F2F0EC] text-[#71717A] flex items-center justify-center mx-auto">
          <Receipt className="w-6 h-6" />
        </div>
        <h2 className="text-3xl font-bold text-[#18181B]">
          {language === 'es' ? 'Todavía no hiciste pedidos' : 'No orders yet'}
        </h2>
        <p className="text-sm text-[#52525B]">
          {language === 'es'
            ? 'Cuando confirmes tu primer pedido, acá vas a ver el seguimiento paso a paso en tiempo real.'
            : 'Once you place your first order, you will see real-time step-by-step tracking right here.'}
        </p>
        <button
          type="button"
          onClick={() => setActiveTab('menu')}
          className="px-6 py-3 rounded-xl bg-[#EE8418] hover:bg-[#D6710F] text-[#141416] text-sm font-bold transition-colors"
        >
          {language === 'es' ? 'Ir al Menú' : 'Explore Menu'}
        </button>
      </section>
    );
  }

  const stages = activeOrder.fulfillmentType === 'delivery' ? DELIVERY_STAGES : PICKUP_STAGES;
  const currentIdx = getStageIndex(activeOrder);
  const progressPercent =
    currentIdx < 0 ? 0 : Math.round(((currentIdx + 1) / stages.length) * 100);

  const waClean = storeConfig.whatsappPhone.replace(/[^\d]/g, '');
  const waText = encodeURIComponent(
    `Hola MIX! Hice el pedido ${activeOrder.orderNumber} (${formatArs(activeOrder.totalArs)} - ${activeOrder.fulfillmentType}).`
  );

  return (
    <div className="space-y-8">
      {/* Header + Recent Order Selector */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C25700]">
            {language === 'es' ? 'Seguimiento en tiempo real · Alberti 2867' : 'Real-Time Live Tracker · Alberti 2867'}
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-[#18181B]">
            MIX Tracker · <span className="tabular-price">{activeOrder.orderNumber}</span>
          </h1>
        </div>

        {orders.length > 1 && (
          <select
            value={activeOrder.id}
            onChange={(e) => setActiveOrderId(e.target.value)}
            className="px-3.5 py-2.5 text-sm bg-white border border-[#E5E2DC] rounded-xl font-medium text-[#18181B]"
          >
            {orders.map((ord) => (
              <option key={ord.id} value={ord.id}>
                {ord.orderNumber} · {formatArs(ord.totalArs)} ({ord.status})
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Iconic Domino's-style Horizontal Progress Bar */}
      <section className="bg-[#141416] text-white rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-white/65">
              {activeOrder.fulfillmentType === 'delivery'
                ? `Delivery · ${activeOrder.deliveryBarrio || 'Mar del Plata'}`
                : activeOrder.fulfillmentType === 'pickup'
                ? `Retiro en Alberti 2867 · ${activeOrder.pickupTime || '20 min'}`
                : `Comer en el local · ${activeOrder.tableNumber || 'Salón'}`}
            </div>
            <h2 className="text-3xl font-bold text-white">
              {activeOrder.status === 'cancelled'
                ? language === 'es'
                  ? 'Pedido cancelado'
                  : 'Order Cancelled'
                : language === 'es'
                ? stages[currentIdx]?.es
                : stages[currentIdx]?.en}
            </h2>
            {activeOrder.status !== 'cancelled' && (
              <p className="text-sm text-white/75">
                {language === 'es' ? stages[currentIdx]?.descEs : stages[currentIdx]?.descEn}
              </p>
            )}
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right">
              <div className="text-xs text-white/60">
                {language === 'es' ? 'Tiempo estimado' : 'Estimated Time'}
              </div>
              <div className="tabular-price text-2xl font-bold text-[#F59E0B] inline-flex items-center gap-1.5">
                <Clock className="w-5 h-5" />
                {activeOrder.status === 'completed'
                  ? language === 'es'
                    ? 'Listo'
                    : 'Done'
                  : `${activeOrder.etaMinutes} min`}
              </div>
            </div>
          </div>
        </div>

        {/* Visual Bar */}
        <div className="space-y-4">
          <div className="h-2.5 w-full bg-white/15 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                activeOrder.status === 'cancelled' ? 'bg-[#71717A]' : 'bg-[#EE8418]'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {stages.map((st, idx) => {
              const done = currentIdx >= idx && currentIdx >= 0;
              const isCurrent = currentIdx === idx;
              const Icons = [Receipt, Flame, PackageCheck, activeOrder.fulfillmentType === 'delivery' ? Bike : Store, CheckCircle2];
              const StageIcon = Icons[idx] || ChefHat;

              return (
                <div
                  key={st.status}
                  className={`p-3 rounded-xl border transition-colors ${
                    isCurrent
                      ? 'border-[#EE8418] bg-[#EE8418]/20'
                      : done
                      ? 'border-white/20 bg-white/5'
                      : 'border-white/10 bg-transparent opacity-50'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <StageIcon className={`w-4 h-4 ${isCurrent ? 'text-[#EE8418]' : 'text-white'}`} />
                    <span className="tabular-price text-[11px] text-white/60">0{idx + 1}</span>
                  </div>
                  <div className="text-xs font-semibold text-white">
                    {language === 'es' ? st.es : st.en}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Ticket Details + Delivery Address Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E5E2DC] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E2DC] pb-3">
            <h3 className="text-2xl font-bold text-[#18181B]">
              {language === 'es' ? 'Detalle de la Comanda' : 'Order Ticket'}
            </h3>
            <span className="tabular-price text-xs text-[#71717A]">
              {activeOrder.itemCount} {activeOrder.itemCount === 1 ? 'ítem' : 'ítems'}
            </span>
          </div>

          {loadingItems ? (
            <p className="text-sm text-[#71717A] py-4">
              {language === 'es' ? 'Cargando ítems del pedido...' : 'Loading order items...'}
            </p>
          ) : (
            <div className="divide-y divide-[#E5E2DC]">
              {lineItems.map((item, i) => (
                <div key={item.id || i} className="py-3.5 flex items-start justify-between gap-4">
                  <div className="space-y-1 text-sm">
                    <div className="font-bold text-[#18181B]">
                      {item.quantity}× {item.titleSnapshot}
                    </div>
                    {item.variantLabel && (
                      <div className="text-xs text-[#52525B]">{item.variantLabel}</div>
                    )}
                    {item.removedIngredients && item.removedIngredients.length > 0 && (
                      <div className="text-xs text-[#C25700] font-medium">
                        Sin: {item.removedIngredients.join(', ')}
                      </div>
                    )}
                    {item.selectedExtrasSummary && item.selectedExtrasSummary.length > 0 && (
                      <div className="text-xs text-[#52525B]">
                        Extras: {item.selectedExtrasSummary.join(' · ')}
                      </div>
                    )}
                    {item.comboSummary && (
                      <div className="text-xs font-medium text-[#18181B]">{item.comboSummary}</div>
                    )}
                    {item.specialInstructions && (
                      <div className="text-xs italic text-[#71717A]">“{item.specialInstructions}”</div>
                    )}
                  </div>
                  <span className="tabular-price text-sm font-semibold text-[#18181B] shrink-0">
                    {formatArs(item.lineTotalArs)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="pt-4 border-t border-[#E5E2DC] space-y-1.5 text-sm">
            <div className="flex justify-between text-[#52525B]">
              <span>Subtotal</span>
              <span className="tabular-price">{formatArs(activeOrder.subtotalArs)}</span>
            </div>
            {activeOrder.loyaltyDiscountArs > 0 && (
              <div className="flex justify-between text-[#15803D]">
                <span>{activeOrder.rewardLabel || 'Descuento Club MIX'}</span>
                <span className="tabular-price">-{formatArs(activeOrder.loyaltyDiscountArs)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#52525B]">
              <span>Delivery</span>
              <span className="tabular-price">
                {activeOrder.deliveryFeeArs === 0 ? '$0' : formatArs(activeOrder.deliveryFeeArs)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#E5E2DC] text-base font-bold text-[#18181B]">
              <span>Total ({activeOrder.paymentMethod})</span>
              <span className="tabular-price text-[#C25700]">{formatArs(activeOrder.totalArs)}</span>
            </div>
          </div>
        </div>

        {/* Right Info & Support Actions */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-[#E5E2DC] rounded-2xl p-6 space-y-4">
            <h3 className="text-2xl font-bold text-[#18181B]">
              {language === 'es' ? 'Entrega y Contacto' : 'Fulfillment & Contact'}
            </h3>
            <div className="space-y-2.5 text-sm text-[#52525B]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C25700] mt-0.5 shrink-0" />
                <div>
                  <div className="font-semibold text-[#18181B]">
                    {activeOrder.fulfillmentType === 'delivery'
                      ? `${activeOrder.deliveryAddress || ''} · ${activeOrder.deliveryBarrio || ''}`
                      : 'Alberti 2867, Mar del Plata'}
                  </div>
                  <div className="text-xs text-[#71717A]">
                    {activeOrder.customerName}
                    {activeOrder.customerPhone ? ` · ${activeOrder.customerPhone}` : ''}
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-[#E5E2DC] flex items-center justify-between text-xs">
                <span>{language === 'es' ? 'Puntos Club MIX ganados' : 'Club MIX Points Earned'}</span>
                <span className="tabular-price font-bold text-[#D97706]">
                  +{activeOrder.pointsEarned} pts
                </span>
              </div>
            </div>

            <div className="pt-2 flex flex-col gap-2.5">
              <a
                href={`https://wa.me/${waClean}?text=${waText}`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 px-4 rounded-xl bg-[#18181B] hover:bg-[#27272A] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                {language === 'es'
                  ? 'Consultar por WhatsApp (+54 223 592-0014)'
                  : 'Message MIX on WhatsApp'}
              </a>

              {activeOrder.status === 'received' && (
                <button
                  type="button"
                  onClick={() => void cancelOrder(activeOrder.id)}
                  className="w-full py-2.5 px-4 rounded-xl border border-[#E5E2DC] hover:border-[#C25700] text-xs font-semibold text-[#52525B] hover:text-[#C25700] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                  {language === 'es' ? 'Cancelar pedido (solo recién recibido)' : 'Cancel Order'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
