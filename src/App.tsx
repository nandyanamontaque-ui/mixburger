import { useState } from 'react';
import { ShoppingBag, User } from 'lucide-react';
import { ActiveTab, AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MenuCatalogView } from './components/MenuCatalogView';
import { ItemCustomizerModal } from './components/ItemCustomizerModal';
import { ComboBuilderModal } from './components/ComboBuilderModal';
import { CartDrawer } from './components/CartDrawer';
import { OrderTrackerView } from './components/OrderTrackerView';
import { LoyaltyHubView } from './components/LoyaltyHubView';
import { ReservationsView } from './components/ReservationsView';
import { KitchenAdminView } from './components/KitchenAdminView';
import { AccountModal } from './components/AccountModal';
import { PhotoGalleryModal } from './components/PhotoGalleryModal';
import { MixLogo } from './components/MixLogo';
import { CartLineItem, ComboMeal, MenuItem } from './types/menu';

const NAV_ITEMS: { id: ActiveTab; es: string; en: string }[] = [
  { id: 'menu', es: 'Menú', en: 'Menu' },
  { id: 'combos', es: 'Combos', en: 'Combos' },
  { id: 'tracker', es: 'Seguir Pedido', en: 'Track Order' },
  { id: 'loyalty', es: 'Club MIX', en: 'Club MIX' },
  { id: 'reservations', es: 'Reservas', en: 'Reservations' },
];

function MixAppShell() {
  const {
    activeTab,
    setActiveTab,
    language,
    cartCount,
    setIsBagOpen,
    menuItems,
    storeConfig,
    toasts,
    user,
    userProfile,
  } = useApp();

  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [editingCartItem, setEditingCartItem] = useState<CartLineItem | null>(null);
  const [customizingCombo, setCustomizingCombo] = useState<ComboMeal | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [photosOpen, setPhotosOpen] = useState(false);

  const handleOpenCustomize = (item: MenuItem) => {
    setEditingCartItem(null);
    setCustomizingItem(item);
  };

  const handleEditCartItem = (cartItem: CartLineItem) => {
    const found = menuItems.find((m) => m.id === cartItem.sourceId);
    if (!found) return;
    setIsBagOpen(false);
    setEditingCartItem(cartItem);
    setCustomizingItem(found);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6EBD9] text-[#151110]">
      {/* Clean 3-Zone Top Bar in #0E0B09 matching the new Óvalo 1991 MIX Logo */}
      <header className="sticky top-0 z-40 bg-[#0E0B09] border-b border-[#261F1A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between gap-6 sm:gap-8">
          {/* Zone 1: New Concept B Óvalo 1991 Logo seamlessly integrated */}
          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            className="flex items-center whitespace-nowrap shrink-0 cursor-pointer py-1"
            aria-label="MIX Burger & Pizza · Desde 1991 · Mar del Plata"
          >
            <MixLogo className="h-[60px] sm:h-[64px] w-auto shrink-0" />
          </button>

          {/* Zone 2: 5 Clean Single-Line Nav Links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#F6EBD9]/75"
          >
            {NAV_ITEMS.map((nav) => {
              const active = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setActiveTab(nav.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-[#F6EBD9] font-bold border-[#F28C1B]'
                      : 'border-transparent hover:text-[#F6EBD9]'
                  }`}
                >
                  {language === 'es' ? nav.es : nav.en}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Customer Login Link + 1 Primary Order Bag CTA */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#F6EBD9] hover:text-[#F28C1B] transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-4 h-4" />
              <span>
                {user
                  ? userProfile?.displayName?.split(' ')[0] || 'Cuenta'
                  : language === 'es'
                  ? 'Ingresar'
                  : 'Log In'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F28C1B] hover:bg-[#DC7A10] text-[#151110] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{language === 'es' ? 'Mi Pedido' : 'Order Bag'}</span>
              {cartCount > 0 && (
                <span className="tabular-price pl-1.5 border-l border-[#151110]/25">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Compact Horizontal Nav Strip */}
        <div className="md:hidden border-t border-[#261F1A] px-4 py-2 flex items-center gap-4 overflow-x-auto bg-[#0E0B09]">
          {NAV_ITEMS.map((nav) => {
            const active = activeTab === nav.id;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => setActiveTab(nav.id)}
                className={`text-xs font-semibold whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
                  active
                    ? 'text-[#F6EBD9] border-[#F28C1B]'
                    : 'text-[#B8B2A8] border-transparent'
                }`}
              >
                {language === 'es' ? nav.es : nav.en}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {(activeTab === 'menu' || activeTab === 'combos') && (
          <MenuCatalogView
            mode={activeTab}
            onCustomizeItem={handleOpenCustomize}
            onCustomizeCombo={(combo) => setCustomizingCombo(combo)}
            onOpenAccount={() => setAccountOpen(true)}
          />
        )}
        {activeTab === 'tracker' && <OrderTrackerView />}
        {activeTab === 'loyalty' && <LoyaltyHubView />}
        {activeTab === 'reservations' && <ReservationsView />}
        {activeTab === 'kitchen' && <KitchenAdminView />}
      </main>

      {/* Brand Footer in #0E0B09 with La Chapa Top Accent & New Óvalo 1991 Logo */}
      <footer className="bg-[#0E0B09] text-[#F6EBD9]/80 mt-12">
        <div className="h-2 w-full bg-[#F28C1B] bg-mix-chapa" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs">
          <div className="flex items-center gap-4">
            <MixLogo className="h-20 w-auto shrink-0" />
            <div className="space-y-1">
              <div className="font-headline text-xl tracking-wide text-[#F6EBD9]">
                COMEN DOS. <span className="text-[#F28C1B]">O NO.</span>
              </div>
              <div className="text-[#F6EBD9]/80">
                {storeConfig.address} · {storeConfig.whatsappPhone}
              </div>
              <div className="text-[#B8B2A8]">
                {language === 'es'
                  ? 'Martes a domingo · 20:00 a 00:30 · Los lunes descansamos.'
                  : 'Tuesday to Sunday · 8:00 PM – 12:30 AM · Closed Mondays.'}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-[#F6EBD9]/75 font-medium">
            <button
              type="button"
              onClick={() => setPhotosOpen(true)}
              className="hover:text-[#F28C1B] transition-colors cursor-pointer"
            >
              {language === 'es' ? 'Descargar Fotos' : 'Download Photos'}
            </button>
            <a
              href="https://www.instagram.com/mixburgerpizza/"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#F28C1B] transition-colors"
            >
              Instagram @mixburgerpizza
            </a>
            <a
              href="https://wa.me/5492235920014"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#F28C1B] transition-colors"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ItemCustomizerModal
        item={customizingItem}
        editingCartItem={editingCartItem}
        onClose={() => {
          setCustomizingItem(null);
          setEditingCartItem(null);
        }}
      />
      <ComboBuilderModal
        combo={customizingCombo}
        onClose={() => setCustomizingCombo(null)}
      />
      <CartDrawer onEditCartItem={handleEditCartItem} />
      <AccountModal open={accountOpen} onClose={() => setAccountOpen(false)} />
      <PhotoGalleryModal open={photosOpen} onClose={() => setPhotosOpen(false)} />

      {/* Non-blocking Toasts */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`px-4 py-3 rounded-xl text-xs font-semibold shadow-lg pointer-events-auto border ${
                t.tone === 'error'
                  ? 'bg-[#D6361F] text-white border-[#B32815]'
                  : 'bg-[#151110] text-[#F6EBD9] border-[#F28C1B]/50'
              }`}
            >
              {t.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <MixAppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
