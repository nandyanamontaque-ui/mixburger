import { ArrowUpRight, Award, Gift, History, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatArs, getLoyaltyMultiplier, LoyaltyTier } from '../types/menu';
import { MixLogo } from './MixLogo';

const TIERS: {
  id: LoyaltyTier;
  name: string;
  minPts: number;
  mult: string;
  perksEs: string;
  perksEn: string;
}[] = [
  {
    id: 'vecino',
    name: 'Vecino',
    minPts: 0,
    mult: '1×',
    perksEs: '+10 pts de bienvenida y 1 pt por cada $1.000 ARS.',
    perksEn: '+10 welcome pts & 1 pt per $1,000 ARS spent.',
  },
  {
    id: 'habitual',
    name: 'Habitual',
    minPts: 150,
    mult: '1.25×',
    perksEs: '25% más puntos en cada pedido + prioridad en promociones.',
    perksEn: '25% bonus points on every order + priority promos.',
  },
  {
    id: 'leyenda',
    name: 'Leyenda 1991',
    minPts: 400,
    mult: '1.5×',
    perksEs: '50% más puntos + envío gratis sin mínimo en Zona 1 y Zona 2.',
    perksEn: '50% bonus points + free delivery with no minimum in Zones 1 & 2.',
  },
];

export function LoyaltyHubView() {
  const {
    language,
    user,
    userProfile,
    loyaltyLedger,
    rewards,
    storeConfig,
    signInWithGoogle,
    setActiveTab,
    setIsBagOpen,
    cartCount,
  } = useApp();

  const currentPoints = userProfile?.loyaltyPoints ?? 0;
  const lifetimePoints = userProfile?.lifetimePoints ?? 0;
  const currentTier = userProfile?.loyaltyTier ?? 'vecino';
  const nextTier =
    currentTier === 'vecino'
      ? TIERS[1]
      : currentTier === 'habitual'
      ? TIERS[2]
      : null;

  const progressToNext = nextTier
    ? Math.min(100, Math.round((lifetimePoints / nextTier.minPts) * 100))
    : 100;

  return (
    <div className="space-y-8">
      {/* Hero Loyalty Card */}
      <section className="bg-[#0E0B09] text-[#F6EBD9] rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border border-[#261F1A]">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-4">
            <MixLogo className="h-16 sm:h-20 w-auto shrink-0" />
            <div className="font-display text-xs tracking-[0.14em] uppercase text-[#F28C1B] font-bold">
              Club MIX 1991 · {language === 'es' ? 'Mar del Plata nos conoce' : 'Mar del Plata Locals Rewards'}
            </div>
          </div>
          <h1 className="font-headline text-4xl sm:text-5xl leading-[0.98] text-[#F6EBD9]">
            {user
              ? language === 'es'
                ? `HOLA ${userProfile?.displayName?.split(' ')[0] || ''}, TENÉS ${currentPoints} PUNTOS.`
                : `HI ${userProfile?.displayName?.split(' ')[0] || ''}, YOU HAVE ${currentPoints} POINTS.`
              : language === 'es'
              ? 'HASTA EL LOGO TIENE HAMBRE.'
              : 'EVEN THE LOGO IS HUNGRY.'}
          </h1>
          <p className="text-sm text-[#F6EBD9]/75 max-w-xl leading-relaxed">
            {language === 'es'
              ? `Sumás 1 punto cada ${formatArs(storeConfig.arsPerPoint)} ARS en pedidos de delivery, retiro o salón. Canjealos directo en el carrito por gaseosas, papas, pizzas rectangulares o una Burger Gigante de 22 cm gratis.`
              : `Earn 1 point for every ${formatArs(storeConfig.arsPerPoint)} ARS spent on delivery, pickup, or dine-in. Redeem directly at checkout for free drinks, fries, pizzas, or a 22cm Giant Burger.`}
          </p>

          {!user && (
            <div className="pt-2">
              <button
                type="button"
                onClick={signInWithGoogle}
                className="px-6 py-3 rounded-xl bg-[#F28C1B] hover:bg-[#DC7A10] text-[#151110] text-sm font-bold transition-colors"
              >
                {language === 'es'
                  ? 'Sumarme gratis con Google (+10 pts de regalo)'
                  : 'Join Free with Google (+10 Welcome Pts)'}
              </button>
            </div>
          )}
        </div>

        {/* Status Summary Box */}
        <div className="lg:col-span-5 bg-[#F6EBD9]/[0.06] border border-[#F6EBD9]/12 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#B8B2A8]">
              {language === 'es' ? 'Nivel actual' : 'Current Tier'}
            </span>
            <span className="tabular-price text-xs font-semibold text-[#F28C1B]">
              {getLoyaltyMultiplier(currentTier)}× {language === 'es' ? 'multiplicador' : 'multiplier'}
            </span>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="font-display text-3xl font-bold capitalize text-[#F6EBD9]">
              {currentTier === 'leyenda' ? 'Leyenda 1991' : currentTier}
            </span>
            <span className="tabular-price text-3xl font-bold text-[#F28C1B]">
              {currentPoints} <span className="text-sm font-normal text-[#B8B2A8]">pts</span>
            </span>
          </div>

          <div className="space-y-2">
            <div className="h-2 bg-white/15 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#F28C1B] transition-all duration-500"
                style={{ width: `${progressToNext}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-white/65 tabular-price">
              <span>{lifetimePoints} pts históricos</span>
              <span>
                {nextTier
                  ? `${Math.max(0, nextTier.minPts - lifetimePoints)} pts → ${nextTier.name}`
                  : 'Nivel máximo alcanzado'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Tier Comparison Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {TIERS.map((tier) => {
          const isCurrent = user && currentTier === tier.id;
          return (
            <div
              key={tier.id}
              className={`p-5 rounded-2xl border bg-white space-y-2 ${
                isCurrent ? 'border-[#D97706] ring-1 ring-[#D97706]' : 'border-[#E5E2DC]'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="tabular-price font-semibold text-[#71717A]">
                  {tier.minPts}+ pts
                </span>
                <span className="tabular-price font-bold text-[#D97706]">{tier.mult}</span>
              </div>
              <h3 className="text-2xl font-bold text-[#18181B] flex items-center gap-2">
                {tier.name}
                {isCurrent && <Star className="w-4 h-4 text-[#D97706] fill-current" />}
              </h3>
              <p className="text-sm text-[#52525B]">
                {language === 'es' ? tier.perksEs : tier.perksEn}
              </p>
            </div>
          );
        })}
      </section>

      {/* Redeemable Rewards Catalog */}
      <section className="space-y-4">
        <div>
          <p className="text-xs font-semibold text-[#C25700]">
            {language === 'es' ? 'Catálogo de Canjes' : 'Rewards Catalog'}
          </p>
          <h2 className="text-3xl font-bold text-[#18181B]">
            {language === 'es' ? 'Canjeá tus puntos en el carrito' : 'Redeem Points at Checkout'}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {rewards.map((rw) => {
            const unlocked = user && currentPoints >= rw.pointsCost;
            const missing = Math.max(0, rw.pointsCost - currentPoints);

            return (
              <div
                key={rw.id}
                className="bg-white border border-[#E5E2DC] rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="tabular-price text-sm font-bold text-[#D97706] inline-flex items-center gap-1.5">
                      <Gift className="w-4 h-4" />
                      {rw.pointsCost} pts
                    </span>
                    <span className="tabular-price text-xs font-semibold text-[#52525B]">
                      -{formatArs(rw.discountArs)}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#18181B]">
                    {language === 'es' ? rw.labelEs : rw.labelEn}
                  </h3>
                  <p className="text-xs text-[#52525B] leading-relaxed">
                    {language === 'es' ? rw.descriptionEs : rw.descriptionEn}
                  </p>
                </div>

                {unlocked ? (
                  <button
                    type="button"
                    onClick={() => (cartCount > 0 ? setIsBagOpen(true) : setActiveTab('menu'))}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#151110] hover:bg-[#F28C1B] text-[#F6EBD9] hover:text-[#151110] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    {cartCount > 0
                      ? language === 'es'
                        ? 'Aplicar en mi pedido'
                        : 'Apply to Order Bag'
                      : language === 'es'
                      ? 'Disponible · Ir al Menú'
                      : 'Unlocked · Go to Menu'}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <div className="space-y-1.5">
                    <div className="h-1.5 bg-[#EFE2CE] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#F28C1B]"
                        style={{
                          width: `${Math.min(100, Math.round((currentPoints / rw.pointsCost) * 100))}%`,
                        }}
                      />
                    </div>
                    <p className="tabular-price text-[11px] text-[#71717A]">
                      {user
                        ? language === 'es'
                          ? `Te faltan ${missing} pts`
                          : `${missing} pts to unlock`
                        : language === 'es'
                        ? 'Ingresá para acumular puntos'
                        : 'Sign in to start earning'}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Points Ledger */}
      {user && (
        <section className="bg-white border border-[#E5E2DC] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-[#18181B] inline-flex items-center gap-2">
              <History className="w-5 h-5 text-[#71717A]" />
              {language === 'es' ? 'Historial de Movimientos' : 'Points Ledger'}
            </h2>
            <span className="text-xs text-[#71717A] tabular-price">
              {userProfile?.orderCount ?? 0} {language === 'es' ? 'pedidos' : 'orders'}
            </span>
          </div>

          {loyaltyLedger.length === 0 ? (
            <p className="text-sm text-[#71717A] py-4">
              {language === 'es'
                ? 'Tus movimientos de puntos aparecerán aquí.'
                : 'Your points transactions will appear here.'}
            </p>
          ) : (
            <div className="divide-y divide-[#E5E2DC]">
              {loyaltyLedger.map((entry) => (
                <div
                  key={entry.id}
                  className="py-3 flex items-center justify-between gap-4 text-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Award
                      className={`w-4 h-4 shrink-0 ${
                        entry.pointsDelta >= 0 ? 'text-[#D97706]' : 'text-[#C25700]'
                      }`}
                    />
                    <span className="font-medium text-[#18181B] truncate">{entry.label}</span>
                  </div>
                  <span
                    className={`tabular-price font-bold shrink-0 ${
                      entry.pointsDelta >= 0 ? 'text-[#15803D]' : 'text-[#C25700]'
                    }`}
                  >
                    {entry.pointsDelta > 0 ? `+${entry.pointsDelta}` : entry.pointsDelta} pts
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
