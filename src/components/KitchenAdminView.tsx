import { useEffect, useState } from 'react';
import {
  ChefHat,
  ChevronDown,
  ChevronUp,
  Save,
  Settings,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatArs, OrderLineItemDoc, OrderStatus, StoreConfig } from '../types/menu';

const NEXT_STATUS_DELIVERY: Record<OrderStatus, OrderStatus | null> = {
  received: 'preparing',
  preparing: 'quality_check',
  quality_check: 'on_the_way',
  on_the_way: 'completed',
  ready: 'completed',
  completed: null,
  cancelled: null,
};

const NEXT_STATUS_PICKUP: Record<OrderStatus, OrderStatus | null> = {
  received: 'preparing',
  preparing: 'quality_check',
  quality_check: 'ready',
  ready: 'completed',
  on_the_way: 'completed',
  completed: null,
  cancelled: null,
};

export function KitchenAdminView() {
  const {
    language,
    isAdmin,
    allStoreOrders,
    allReservations,
    getOrderItems,
    advanceOrderStatus,
    updateReservationStatus,
    storeConfig,
    saveStoreConfig,
  } = useApp();

  const [section, setSection] = useState<'orders' | 'reservations' | 'config'>('orders');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [itemsCache, setItemsCache] = useState<Record<string, OrderLineItemDoc[]>>({});
  const [draftConfig, setDraftConfig] = useState<StoreConfig>(storeConfig);
  const [savingConfig, setSavingConfig] = useState(false);

  useEffect(() => {
    setDraftConfig(storeConfig);
  }, [storeConfig]);

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto bg-white border border-[#E5E2DC] rounded-2xl p-8 text-center space-y-2">
        <h2 className="text-2xl font-bold text-[#18181B]">Acceso restringido</h2>
        <p className="text-sm text-[#52525B]">
          El Panel de Cocina y Configuración está reservado para el equipo administrador de MIX Burger &amp; Pizza.
        </p>
      </div>
    );
  }

  const toggleExpandOrder = async (orderId: string) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      return;
    }
    setExpandedOrderId(orderId);
    if (!itemsCache[orderId]) {
      const loaded = await getOrderItems(orderId);
      setItemsCache((prev) => ({ ...prev, [orderId]: loaded }));
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    try {
      await saveStoreConfig(draftConfig);
    } finally {
      setSavingConfig(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C25700]">Alberti 2867 · Administración en vivo</p>
          <h1 className="text-4xl font-bold text-[#18181B]">
            {language === 'es' ? 'Panel de Cocina y Local' : 'Kitchen & Store Admin'}
          </h1>
        </div>

        <div className="inline-flex p-1 bg-[#F2F0EC] rounded-xl text-xs font-semibold">
          <button
            type="button"
            onClick={() => setSection('orders')}
            className={`px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 ${
              section === 'orders' ? 'bg-white text-[#18181B] shadow-sm' : 'text-[#52525B]'
            }`}
          >
            <ChefHat className="w-3.5 h-3.5" />
            Pedidos ({allStoreOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setSection('reservations')}
            className={`px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 ${
              section === 'reservations' ? 'bg-white text-[#18181B] shadow-sm' : 'text-[#52525B]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Reservas ({allReservations.length})
          </button>
          <button
            type="button"
            onClick={() => setSection('config')}
            className={`px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 ${
              section === 'config' ? 'bg-white text-[#18181B] shadow-sm' : 'text-[#52525B]'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            Zonas, Club y Mesas
          </button>
        </div>
      </div>

      {/* LIVE ORDERS QUEUE */}
      {section === 'orders' && (
        <div className="space-y-3">
          {allStoreOrders.length === 0 ? (
            <div className="bg-white border border-[#E5E2DC] rounded-2xl p-8 text-center text-sm text-[#71717A]">
              No hay pedidos ingresados todavía.
            </div>
          ) : (
            allStoreOrders.map((ord) => {
              const nextMap =
                ord.fulfillmentType === 'delivery' ? NEXT_STATUS_DELIVERY : NEXT_STATUS_PICKUP;
              const nextStatus = nextMap[ord.status];
              const expanded = expandedOrderId === ord.id;
              const items = itemsCache[ord.id] || [];

              return (
                <div
                  key={ord.id}
                  className="bg-white border border-[#E5E2DC] rounded-2xl p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 text-xs text-[#71717A]">
                        <span className="tabular-price font-bold text-[#18181B]">
                          {ord.orderNumber}
                        </span>
                        <span>·</span>
                        <span className="uppercase font-semibold text-[#C25700]">
                          {ord.fulfillmentType}
                        </span>
                        <span>·</span>
                        <span>Estado: {ord.status}</span>
                      </div>
                      <div className="text-base font-bold text-[#18181B]">
                        {ord.customerName} ·{' '}
                        <span className="tabular-price">{formatArs(ord.totalArs)}</span>
                      </div>
                      <div className="text-xs text-[#52525B]">
                        {ord.fulfillmentType === 'delivery'
                          ? `${ord.deliveryBarrio || ''} · ${ord.deliveryAddress || ''}`
                          : ord.fulfillmentType === 'pickup'
                          ? `Retiro: ${ord.pickupTime || ''}`
                          : `Mesa: ${ord.tableNumber || ''}`}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void toggleExpandOrder(ord.id)}
                        className="px-3 py-2 rounded-lg border border-[#E5E2DC] text-xs font-semibold text-[#18181B] inline-flex items-center gap-1"
                      >
                        Comanda
                        {expanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {nextStatus && (
                        <button
                          type="button"
                          onClick={() => void advanceOrderStatus(ord.id, nextStatus)}
                          className="px-4 py-2 rounded-lg bg-[#EE8418] hover:bg-[#D6710F] text-[#141416] text-xs font-bold transition-colors"
                        >
                          Avanzar → {nextStatus}
                        </button>
                      )}
                    </div>
                  </div>

                  {expanded && (
                    <div className="pt-3 border-t border-[#E5E2DC] space-y-2 text-xs">
                      {items.map((it, idx) => (
                        <div key={it.id || idx} className="bg-[#FAFAF8] p-3 rounded-xl space-y-0.5">
                          <div className="font-bold text-[#18181B]">
                            {it.quantity}× {it.titleSnapshot} {it.variantLabel ? `(${it.variantLabel})` : ''}
                          </div>
                          {it.removedIngredients?.length ? (
                            <div className="text-[#C25700] font-semibold">
                              SIN: {it.removedIngredients.join(', ')}
                            </div>
                          ) : null}
                          {it.selectedExtrasSummary?.length ? (
                            <div className="text-[#18181B]">
                              EXTRAS: {it.selectedExtrasSummary.join(' · ')}
                            </div>
                          ) : null}
                          {it.comboSummary && (
                            <div className="text-[#52525B]">{it.comboSummary}</div>
                          )}
                          {it.specialInstructions && (
                            <div className="italic text-[#71717A]">Nota: {it.specialInstructions}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* RESERVATIONS QUEUE */}
      {section === 'reservations' && (
        <div className="space-y-3">
          {allReservations.length === 0 ? (
            <div className="bg-white border border-[#E5E2DC] rounded-2xl p-8 text-center text-sm text-[#71717A]">
              No hay reservas registradas todavía.
            </div>
          ) : (
            allReservations.map((res) => (
              <div
                key={res.id}
                className="bg-white border border-[#E5E2DC] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="tabular-price text-xs font-semibold text-[#C25700]">
                    {res.date} · {res.timeSlot} hs · {res.area}
                  </div>
                  <div className="text-base font-bold text-[#18181B]">
                    {res.guestName} ({res.partySize} personas)
                  </div>
                  <div className="text-xs text-[#52525B]">
                    {res.guestPhone || 'Sin teléfono'} · Estado: {res.status}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {res.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => void updateReservationStatus(res.id, 'seated')}
                      className="px-3.5 py-2 rounded-lg bg-[#18181B] text-white text-xs font-semibold"
                    >
                      Sentar mesa
                    </button>
                  )}
                  {res.status === 'seated' && (
                    <button
                      type="button"
                      onClick={() => void updateReservationStatus(res.id, 'completed')}
                      className="px-3.5 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold"
                    >
                      Completar
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* LIVE STORE CONFIG EDITOR (Delivery Zones, Loyalty Rate & Dine-In Table Capacity) */}
      {section === 'config' && (
        <form
          onSubmit={handleSaveConfig}
          className="bg-white border border-[#E5E2DC] rounded-2xl p-6 space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-[#18181B] block mb-1">
                Pesos ARS por cada 1 punto Club MIX
              </label>
              <input
                type="number"
                min={100}
                max={100000}
                step={100}
                value={draftConfig.arsPerPoint}
                onChange={(e) =>
                  setDraftConfig((prev) => ({
                    ...prev,
                    arsPerPoint: Number(e.target.value) || 1000,
                  }))
                }
                className="w-full px-3.5 py-2 text-sm tabular-price bg-[#FAFAF8] border border-[#E5E2DC] rounded-xl"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAFAF8] border border-[#E5E2DC]">
              <div>
                <div className="text-xs font-semibold text-[#18181B]">
                  Habilitar Reservas de Mesas
                </div>
                <div className="text-[11px] text-[#71717A]">
                  Activá o pausá la toma de reservas en vivo
                </div>
              </div>
              <input
                type="checkbox"
                checked={draftConfig.reservationsEnabled}
                onChange={(e) =>
                  setDraftConfig((prev) => ({
                    ...prev,
                    reservationsEnabled: e.target.checked,
                  }))
                }
                className="w-5 h-5 accent-[#EE8418]"
              />
            </div>
          </div>

          {/* Delivery Zones Pricing */}
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-[#18181B]">
              Zonas de Delivery (Mar del Plata)
            </h3>
            <div className="space-y-3">
              {draftConfig.deliveryZones.map((z, idx) => (
                <div
                  key={z.id}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-[#FAFAF8] border border-[#E5E2DC]"
                >
                  <div>
                    <div className="text-sm font-bold text-[#18181B]">{z.nameEs}</div>
                    <div className="text-xs text-[#71717A]">{z.barrios.join(', ')}</div>
                  </div>
                  <div>
                    <label className="text-[11px] text-[#71717A] block mb-1">Envío (ARS)</label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={z.feeArs}
                      onChange={(e) => {
                        const next = [...draftConfig.deliveryZones];
                        next[idx] = { ...next[idx], feeArs: Number(e.target.value) || 0 };
                        setDraftConfig((prev) => ({ ...prev, deliveryZones: next }));
                      }}
                      className="w-full px-3 py-1.5 text-sm tabular-price bg-white border border-[#E5E2DC] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#71717A] block mb-1">
                      Envío gratis desde (ARS)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={z.freeOverArs}
                      onChange={(e) => {
                        const next = [...draftConfig.deliveryZones];
                        next[idx] = { ...next[idx], freeOverArs: Number(e.target.value) || 0 };
                        setDraftConfig((prev) => ({ ...prev, deliveryZones: next }));
                      }}
                      className="w-full px-3 py-1.5 text-sm tabular-price bg-white border border-[#E5E2DC] rounded-lg"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Editable Dine-In Seating Capacity */}
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-[#18181B]">
              Capacidad de Mesas en Alberti 2867
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {draftConfig.dineInAreas.map((ar, idx) => (
                <div
                  key={ar.id}
                  className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E5E2DC] space-y-2.5"
                >
                  <div className="text-sm font-bold text-[#18181B]">{ar.nameEs}</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] text-[#71717A] block mb-1">Mesas</label>
                      <input
                        type="number"
                        min={0}
                        max={40}
                        value={ar.tablesCount}
                        onChange={(e) => {
                          const next = [...draftConfig.dineInAreas];
                          next[idx] = {
                            ...next[idx],
                            tablesCount: Number(e.target.value) || 0,
                          };
                          setDraftConfig((prev) => ({ ...prev, dineInAreas: next }));
                        }}
                        className="w-full px-2.5 py-1.5 text-sm tabular-price bg-white border border-[#E5E2DC] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-[#71717A] block mb-1">Sillas/mesa</label>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={ar.seatsPerTable}
                        onChange={(e) => {
                          const next = [...draftConfig.dineInAreas];
                          next[idx] = {
                            ...next[idx],
                            seatsPerTable: Number(e.target.value) || 2,
                          };
                          setDraftConfig((prev) => ({ ...prev, dineInAreas: next }));
                        }}
                        className="w-full px-2.5 py-1.5 text-sm tabular-price bg-white border border-[#E5E2DC] rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={savingConfig}
            className="px-6 py-3 rounded-xl bg-[#EE8418] hover:bg-[#D6710F] text-[#141416] text-sm font-bold inline-flex items-center gap-2 transition-colors"
          >
            <Save className="w-4 h-4" />
            {savingConfig ? 'Guardando...' : 'Guardar configuración en Firestore'}
          </button>
        </form>
      )}
    </div>
  );
}
