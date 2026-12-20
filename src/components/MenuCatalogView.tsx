import { useMemo, useState } from 'react';
import {
  Bike,
  Clock,
  Heart,
  MapPin,
  Plus,
  Search,
  SlidersHorizontal,
  Store,
  User,
  Utensils,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MIX_IMAGES } from '../data/mixCatalog';
import { ComboMeal, formatArs, MenuCategory, MenuItem } from '../types/menu';
import { FoodImage } from './FoodImage';
import { MixGiantSeal } from './MixLogo';

interface MenuCatalogViewProps {
  mode: 'menu' | 'combos';
  onCustomizeItem: (item: MenuItem) => void;
  onCustomizeCombo: (combo: ComboMeal) => void;
  onOpenAccount: () => void;
}

const CATEGORIES: { id: 'all' | MenuCategory; es: string; en: string }[] = [
  { id: 'all', es: 'Todo el menú', en: 'Full Menu' },
  { id: 'burger', es: 'Burgers Gigantes', en: 'Giant Burgers' },
  { id: 'pizza', es: 'Pizzas Rectangulares', en: 'Rectangular Pizzas' },
  { id: 'empanada', es: 'Empanadas', en: 'Empanadas' },
  { id: 'sandwich', es: 'Sándwiches', en: 'Sandwiches' },
  { id: 'side', es: 'Papas', en: 'Fries' },
  { id: 'drink', es: 'Bebidas', en: 'Drinks' },
];

export function MenuCatalogView({
  mode,
  onCustomizeItem,
  onCustomizeCombo,
  onOpenAccount,
}: MenuCatalogViewProps) {
  const {
    language,
    setLanguage,
    menuItems,
    combos,
    storeConfig,
    fulfillmentType,
    setFulfillmentType,
    selectedZoneId,
    setSelectedZoneId,
    selectedBarrio,
    setSelectedBarrio,
    activeZone,
    cartSubtotalArs,
    deliveryFeeArs,
    addToCart,
    user,
    userProfile,
    isAdmin,
    toggleFavorite,
    setActiveTab,
  } = useApp();

  const [category, setCategory] = useState<'all' | MenuCategory>('all');
  const [search, setSearch] = useState('');
  const [veggieOnly, setVeggieOnly] = useState(false);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (!item.isAvailable) return false;
      if (category !== 'all' && item.category !== category) return false;
      if (veggieOnly && !item.isVeggie) return false;
      if (q) {
        const hay =
          `${item.name} ${item.descriptionEs} ${item.descriptionEn} ${item.defaultIngredients.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [menuItems, category, veggieOnly, search]);

  const remainingForFreeDelivery = Math.max(0, activeZone.freeOverArs - cartSubtotalArs);

  const handleQuickAddSimple = (item: MenuItem) => {
    addToCart({
      cartItemId: `cart_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      itemType: 'menu',
      sourceId: item.id,
      title: item.name,
      imageUrl: item.imageUrl,
      variantPriceDeltaArs: 0,
      halfAndHalfDeltaArs: 0,
      quantity: 1,
      unitBasePriceArs: item.basePriceArs,
      removedIngredients: [],
      selectedExtras: [],
      isComboUpgrade: false,
      comboUpgradeDeltaArs: 0,
      specialInstructions: '',
      unitTotalArs: item.basePriceArs,
      lineTotalArs: item.basePriceArs,
    });
  };

  return (
    <div className="space-y-10">
      {/* Storefront Hero */}
      {mode === 'menu' && (
        <section className="bg-[#0E0B09] text-[#F6EBD9] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch border border-[#261F1A]">
          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-display text-xs sm:text-sm tracking-[0.14em] uppercase text-[#F28C1B] font-bold">
                <span>Alberti 2867 · Mar del Plata</span>
                <span aria-hidden="true">/</span>
                <span>{language === 'es' ? 'Desde 1991' : 'Since 1991'}</span>
              </div>
              <h1 className="font-headline text-5xl sm:text-6xl lg:text-[4.25rem] leading-[0.95] text-[#F6EBD9]">
                {language === 'es' ? (
                  <>
                    COMEN DOS.{' '}
                    <span className="text-[#F28C1B]">O NO.</span>
                  </>
                ) : (
                  <>
                    MADE FOR TWO.{' '}
                    <span className="text-[#F28C1B]">OR NOT.</span>
                  </>
                )}
              </h1>
              <p className="text-sm sm:text-base text-[#F6EBD9]/80 max-w-xl leading-relaxed">
                {language === 'es'
                  ? 'Pedí con hambre. Del resto nos ocupamos. Burgers gigantes de 22 cm con las dos manos y pizzas rectangulares a la piedra — personalizá cada ingrediente en vivo y seguí tu pedido por Mar del Plata.'
                  : 'Order hungry. We handle the rest. Massive 22cm sharing burgers and rectangular stone-oven pizzas — customize every topping live and track delivery across Mar del Plata.'}
              </p>
            </div>

            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3.5">
                <a
                  href="#mix-catalog"
                  className="px-6 py-3 rounded-xl bg-[#F28C1B] hover:bg-[#DC7A10] text-[#151110] text-sm font-bold transition-colors whitespace-nowrap"
                >
                  {language === 'es' ? 'Pedí con hambre' : 'Order Hungry'}
                </a>
                <button
                  type="button"
                  onClick={() => setActiveTab('combos')}
                  className="px-5 py-3 rounded-xl border border-[#F6EBD9]/25 text-[#F6EBD9] hover:bg-[#F6EBD9]/10 text-sm font-medium transition-colors whitespace-nowrap"
                >
                  {language === 'es' ? '¿Pizza o burger? Sí.' : 'Pizza or burger? Yes.'}
                </button>
              </div>

              <div className="pt-4 border-t border-[#F6EBD9]/12 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#B8B2A8]">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#F28C1B]" />
                  {language === 'es'
                    ? 'Martes a domingo · 20:00 a 00:30 · Los lunes descansamos.'
                    : 'Tue–Sun · 8:00 PM – 12:30 AM · Closed Mondays.'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#F28C1B]" />
                  {storeConfig.whatsappPhone}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-full">
            <FoodImage
              src={MIX_IMAGES.heroFeast}
              alt="MIX Burger Gigante 22cm cortada para compartir y Pizza Rectangular a la Piedra en Mar del Plata"
              className="w-full h-full object-cover lg:h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#151110]/65 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#151110]/35 lg:via-transparent" />
            <div className="absolute bottom-4 right-4 pointer-events-none select-none">
              <MixGiantSeal className="w-20 h-20 sm:w-24 sm:h-24 drop-shadow-md" />
            </div>
          </div>
        </section>
      )}

      {/* Domino's-style Fulfillment Mode & Mar del Plata Zone Workspace Bar */}
      <section className="bg-[#FFFDF9] border border-[#E3D5C0] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Fulfillment Mode Segmented Control */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex p-1 bg-[#F2E6D3] rounded-xl">
              {(
                [
                  { id: 'delivery', icon: Bike, es: 'Delivery', en: 'Delivery' },
                  { id: 'pickup', icon: Store, es: 'Retiro en Local', en: 'Pickup' },
                  { id: 'dine_in', icon: Utensils, es: 'Comer Acá', en: 'Dine-In' },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                const active = fulfillmentType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFulfillmentType(opt.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#151110] text-[#F28C1B] shadow-sm'
                        : 'text-[#5A514B] hover:text-[#151110]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {language === 'es' ? opt.es : opt.en}
                  </button>
                );
              })}
            </div>

            {fulfillmentType === 'delivery' && (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Barrio de Mar del Plata"
                  value={`${selectedZoneId}::${selectedBarrio}`}
                  onChange={(e) => {
                    const [zId, barrio] = e.target.value.split('::');
                    setSelectedZoneId(zId);
                    setSelectedBarrio(barrio);
                  }}
                  className="px-3 py-2 text-xs sm:text-sm font-medium bg-[#FAFAF8] border border-[#E5E2DC] rounded-xl text-[#18181B] focus:outline-none focus:border-[#18181B]"
                >
                  {storeConfig.deliveryZones.map((zone) => (
                    <optgroup
                      key={zone.id}
                      label={`${language === 'es' ? zone.nameEs : zone.nameEn} · ${formatArs(zone.feeArs)}`}
                    >
                      {zone.barrios.map((b) => (
                        <option key={`${zone.id}-${b}`} value={`${zone.id}::${b}`}>
                          {b} ({zone.etaLabel})
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <span className="text-xs text-[#52525B] tabular-price">
                  {deliveryFeeArs === 0
                    ? language === 'es'
                      ? 'Envío sin cargo'
                      : 'Free delivery'
                    : language === 'es'
                    ? `Envío ${formatArs(deliveryFeeArs)} · Gratis desde ${formatArs(activeZone.freeOverArs)}`
                    : `Delivery ${formatArs(deliveryFeeArs)} · Free over ${formatArs(activeZone.freeOverArs)}`}
                </span>
              </div>
            )}

            {fulfillmentType === 'pickup' && (
              <span className="text-xs sm:text-sm text-[#52525B]">
                Alberti 2867 · {language === 'es' ? 'Listo en 15–25 min · $0 envío' : 'Ready in 15–25 min · $0 fee'}
              </span>
            )}

            {fulfillmentType === 'dine_in' && (
              <div className="flex items-center gap-3 text-xs sm:text-sm text-[#52525B]">
                <span>Alberti 2867 · {language === 'es' ? 'Pedí directo a tu mesa' : 'Order straight to your table'}</span>
                <button
                  type="button"
                  onClick={() => setActiveTab('reservations')}
                  className="font-semibold text-[#C25700] hover:underline whitespace-nowrap"
                >
                  {language === 'es' ? 'Reservar mesa' : 'Reserve a table'}
                </button>
              </div>
            )}
          </div>

          {/* Right Workspace Utilities: Prominent Customer Account / Kitchen / ES-EN */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex p-0.5 bg-[#F2F0EC] rounded-lg text-xs font-semibold">
              <button
                type="button"
                onClick={() => setLanguage('es')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  language === 'es' ? 'bg-white text-[#18181B] shadow-sm' : 'text-[#71717A]'
                }`}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  language === 'en' ? 'bg-white text-[#18181B] shadow-sm' : 'text-[#71717A]'
                }`}
              >
                EN
              </button>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab('kitchen')}
                className="px-3 py-2 rounded-xl border border-[#18181B] text-xs font-semibold text-[#18181B] hover:bg-[#18181B] hover:text-white transition-colors whitespace-nowrap"
              >
                {language === 'es' ? 'Panel Cocina' : 'Kitchen Admin'}
              </button>
            )}

            <button
              type="button"
              onClick={onOpenAccount}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E5E2DC] bg-[#FAFAF8] hover:border-[#18181B] text-xs font-semibold text-[#18181B] transition-colors whitespace-nowrap"
            >
              <User className="w-3.5 h-3.5 text-[#C25700]" />
              {user ? (
                <span>
                  {userProfile?.displayName?.split(' ')[0] || 'Mi Cuenta'} ·{' '}
                  <strong className="tabular-price text-[#C25700]">
                    {userProfile?.loyaltyPoints ?? 0} pts
                  </strong>
                </span>
              ) : (
                <span>{language === 'es' ? 'Iniciar Sesión · Club MIX' : 'Log In · Club MIX'}</span>
              )}
            </button>
          </div>
        </div>

        {/* Free Delivery Progress Strip */}
        {fulfillmentType === 'delivery' && cartSubtotalArs > 0 && remainingForFreeDelivery > 0 && (
          <div className="pt-3 border-t border-[#E5E2DC] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="text-[#52525B]">
              {language === 'es' ? (
                <>
                  Te faltan{' '}
                  <strong className="tabular-price text-[#18181B]">
                    {formatArs(remainingForFreeDelivery)}
                  </strong>{' '}
                  para tener <strong>envío gratis</strong> en {selectedBarrio}.
                </>
              ) : (
                <>
                  Add{' '}
                  <strong className="tabular-price text-[#18181B]">
                    {formatArs(remainingForFreeDelivery)}
                  </strong>{' '}
                  more for <strong>free delivery</strong> in {selectedBarrio}.
                </>
              )}
            </span>
            <div className="w-full sm:w-48 h-1.5 bg-[#EFE2CE] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#F28C1B] transition-all duration-300"
                style={{
                  width: `${Math.min(100, Math.round((cartSubtotalArs / activeZone.freeOverArs) * 100))}%`,
                }}
              />
            </div>
          </div>
        )}
      </section>

      {/* COMBOS SECTION */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="font-display text-xs tracking-[0.14em] uppercase font-bold text-[#B85300]">
              {language === 'es'
                ? 'Combos Armables · Ojo: pesa.'
                : 'Customizable Bundles · Direct Savings'}
            </p>
            <h2 className="font-headline text-3xl sm:text-4xl text-[#151110]">
              {language === 'es' ? 'COMBOS PARA COMPARTIR' : 'MIX COMBO DEALS'}
            </h2>
          </div>
          {mode === 'menu' && (
            <button
              type="button"
              onClick={() => setActiveTab('combos')}
              className="text-sm font-semibold text-[#B85300] hover:underline self-start sm:self-auto"
            >
              {language === 'es' ? 'Ver todos los combos' : 'View all combos'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {combos.map((combo) => (
            <article
              key={combo.id}
              className="bg-[#FFFDF9] border border-[#E3D5C0] rounded-2xl overflow-hidden flex flex-col hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
            >
              <div className="aspect-[4/3] w-full bg-[#151110] overflow-hidden">
                <FoodImage
                  src={combo.imageUrl}
                  alt={language === 'es' ? combo.nameEs : combo.nameEn}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="font-display text-xs tracking-[0.08em] uppercase text-[#B85300] font-bold">
                    {language === 'es'
                      ? `Combo · Ahorrás ${formatArs(combo.savingsArs)}`
                      : `Combo · Save ${formatArs(combo.savingsArs)}`}
                  </div>
                  <h3 className="text-2xl font-bold text-[#151110] leading-tight">
                    {language === 'es' ? combo.nameEs : combo.nameEn}
                  </h3>
                  <p className="text-sm text-[#5A514B] leading-relaxed">
                    {language === 'es' ? combo.descriptionEs : combo.descriptionEn}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#E3D5C0]">
                  <div>
                    <div className="tabular-price text-lg font-bold text-[#151110]">
                      {formatArs(combo.bundlePriceArs)}
                    </div>
                    <div className="tabular-price text-xs text-[#7D726A] line-through">
                      {formatArs(combo.bundlePriceArs + combo.savingsArs)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onCustomizeCombo(combo)}
                    className="px-4 py-2.5 rounded-xl bg-[#151110] hover:bg-[#F28C1B] hover:text-[#151110] text-[#F6EBD9] text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    {language === 'es' ? 'Armar Combo' : 'Build Combo'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* FULL CUSTOMIZABLE MENU CATALOG */}
      {mode === 'menu' && (
        <section id="mix-catalog" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="font-display text-xs tracking-[0.14em] uppercase font-bold text-[#B85300]">
                {language === 'es'
                  ? 'La Carta · Tocá cualquier pizza o burger para personalizar en vivo'
                  : 'Full Menu · Tap any rectangular pizza or giant burger to customize live'}
              </p>
              <h2 className="font-headline text-3xl sm:text-4xl text-[#151110]">
                {language === 'es' ? 'LA CARTA MIX' : 'MIX BURGER & PIZZA MENU'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:flex-none sm:w-64">
                <Search className="w-4 h-4 text-[#7D726A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    language === 'es'
                      ? 'Buscar burger, pizza, ingrediente...'
                      : 'Search burger, pizza, topping...'
                  }
                  className="w-full pl-9 pr-3.5 py-2 text-sm bg-[#FFFDF9] border border-[#E3D5C0] rounded-xl focus:outline-none focus:border-[#151110]"
                />
              </div>
              <button
                type="button"
                onClick={() => setVeggieOnly((v) => !v)}
                className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                  veggieOnly
                    ? 'border-[#15803D] bg-[#15803D]/10 text-[#15803D]'
                    : 'border-[#E3D5C0] bg-[#FFFDF9] text-[#5A514B] hover:text-[#151110]'
                }`}
              >
                {language === 'es' ? 'Solo Veggie' : 'Veggie Only'}
              </button>
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#151110] text-[#F28C1B]'
                      : 'bg-[#FFFDF9] border border-[#E3D5C0] text-[#5A514B] hover:text-[#151110]'
                  }`}
                >
                  {language === 'es' ? cat.es : cat.en}
                </button>
              );
            })}
          </div>

          {/* 3-Column Uniform Menu Grid — Every item has its own unique nighttime MIX photograph */}
          {filteredItems.length === 0 ? (
            <div className="bg-[#FFFDF9] border border-[#E3D5C0] rounded-2xl p-10 text-center space-y-2">
              <p className="text-base font-semibold text-[#151110]">
                {language === 'es'
                  ? 'No encontramos platos con ese filtro.'
                  : 'No menu items match that filter.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setSearch('');
                  setVeggieOnly(false);
                }}
                className="text-sm font-semibold text-[#B85300] hover:underline"
              >
                {language === 'es' ? 'Limpiar filtros' : 'Reset filters'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map((item) => {
                const isFav = userProfile?.favoriteItemIds?.includes(item.id) ?? false;
                const isCustomizable =
                  item.category === 'burger' ||
                  item.category === 'pizza' ||
                  item.category === 'sandwich' ||
                  item.category === 'drink';

                return (
                  <article
                    key={item.id}
                    className="bg-[#FFFDF9] border border-[#E3D5C0] rounded-2xl overflow-hidden flex flex-col hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
                  >
                    <div className="aspect-[4/3] w-full bg-[#151110] relative overflow-hidden">
                      <FoodImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => void toggleFavorite(item.id)}
                        className={`absolute top-3 right-3 w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                          isFav
                            ? 'bg-[#F28C1B] text-[#151110]'
                            : 'bg-[#FFFDF9]/90 text-[#5A514B] hover:text-[#B85300]'
                        }`}
                        aria-label={`Guardar ${item.name} en favoritos`}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="text-xs text-[#7D726A] flex items-center gap-1.5 flex-wrap">
                          <span>
                            {item.category === 'burger'
                              ? language === 'es'
                                ? 'Gigante 22 cm · Con las dos manos'
                                : 'Giant 22cm · With both hands'
                              : item.category === 'pizza'
                              ? language === 'es'
                                ? 'Rectangular a la piedra · Miti & Miti'
                                : 'Rectangular stone-oven · Half & Half'
                              : item.category === 'empanada'
                              ? 'Empanada al horno'
                              : item.category === 'sandwich'
                              ? 'Gigante o Individual'
                              : language === 'es'
                              ? 'Acompañamiento'
                              : 'Side / Drink'}
                          </span>
                          {item.isVeggie && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#15803D] font-medium">Veggie</span>
                            </>
                          )}
                          {item.isSpicy && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#D6361F] font-semibold">
                                {language === 'es' ? 'Picante' : 'Spicy'}
                              </span>
                            </>
                          )}
                        </div>

                        <h3 className="text-2xl font-bold text-[#151110] leading-tight">
                          {item.name}
                        </h3>

                        <p className="text-sm text-[#5A514B] line-clamp-2 leading-relaxed">
                          {language === 'es' ? item.descriptionEs : item.descriptionEn}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E3D5C0]">
                        <div>
                          {item.giantPriceArs ? (
                            <>
                              <div className="tabular-price text-base font-bold text-[#151110]">
                                {formatArs(item.giantPriceArs)}{' '}
                                <span className="text-[11px] font-sans font-semibold text-[#B85300]">
                                  Gigante p/2
                                </span>
                              </div>
                              <div className="tabular-price text-[11px] text-[#7D726A]">
                                Individual {formatArs(item.basePriceArs)}
                              </div>
                            </>
                          ) : (
                            <div className="tabular-price text-base font-bold text-[#151110]">
                              {formatArs(item.basePriceArs)}
                            </div>
                          )}
                        </div>

                        {isCustomizable ? (
                          <button
                            type="button"
                            onClick={() => onCustomizeItem(item)}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#151110] hover:bg-[#F28C1B] hover:text-[#151110] text-[#F6EBD9] text-xs font-bold transition-colors whitespace-nowrap"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                            {language === 'es' ? 'Personalizar' : 'Customize'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleQuickAddSimple(item)}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#151110] hover:bg-[#F28C1B] hover:text-[#151110] text-[#F6EBD9] text-xs font-bold transition-colors whitespace-nowrap"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            {language === 'es' ? 'Agregar' : 'Quick Add'}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
