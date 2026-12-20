import { useMemo, useState } from 'react';
import { Download, Images, X } from 'lucide-react';
import { MIX_IMAGES } from '../data/mixCatalog';
import { ALL_TOPPING_SPRITES } from '../data/toppingSprites';

interface PhotoAsset {
  id: string;
  label: string;
  category:
    | 'Nuevo Lote'
    | 'Burgers'
    | 'Pizzas'
    | 'Sándwiches'
    | 'Empanadas & Papas'
    | 'Promos'
    | 'Toppings PNG';
  filename: string;
  src: string;
  isNewBatch?: boolean;
  isTransparentPng?: boolean;
}

const TOPPING_ASSETS: PhotoAsset[] = ALL_TOPPING_SPRITES.map((sprite) => ({
  id: `topping-${sprite.id}`,
  label: sprite.labelEs,
  category: 'Toppings PNG',
  filename: sprite.filename,
  src: sprite.src,
  isTransparentPng: true,
}));

const PHOTO_ASSETS: PhotoAsset[] = [
  // Freshly Generated Pizza Especial con Huevo (v2)
  {
    id: 'pizza-especial',
    label: 'Pizza Especial con Huevo (Nueva · Rectangular)',
    category: 'Pizzas',
    filename: 'mix-pizza-especial-con-huevo.jpg',
    src: MIX_IMAGES.pizzaEspecial,
    isNewBatch: true,
  },
  // Batch 3 Newly Generated
  {
    id: 'pizza-panceta-ajies',
    label: 'Pizza Panceta y Ajíes (Rectangular)',
    category: 'Pizzas',
    filename: 'mix-pizza-panceta-ajies.jpg',
    src: MIX_IMAGES.pizzaPancetaAjies,
    isNewBatch: true,
  },
  {
    id: 'pizza-roque-panceta-cebolla',
    label: 'Pizza Muza, Roquefort, Panceta y Cebolla',
    category: 'Pizzas',
    filename: 'mix-pizza-muza-roquefort-panceta-cebolla.jpg',
    src: MIX_IMAGES.pizzaRoquePancetaCebolla,
    isNewBatch: true,
  },
  {
    id: 'pizza-napolitana-especial',
    label: 'Pizza Napolitana Especial (Rectangular)',
    category: 'Pizzas',
    filename: 'mix-pizza-napolitana-especial.jpg',
    src: MIX_IMAGES.pizzaNapolitanaEspecial,
    isNewBatch: true,
  },
  {
    id: 'pizza-apio-nuez-roque',
    label: 'Pizza Apio, Nuez y Roquefort (Rectangular)',
    category: 'Pizzas',
    filename: 'mix-pizza-apio-nuez-roquefort.jpg',
    src: MIX_IMAGES.pizzaApioNuezRoque,
    isNewBatch: true,
  },
  {
    id: 'pizza-champinones',
    label: 'Pizza Champiñones (Rectangular)',
    category: 'Pizzas',
    filename: 'mix-pizza-champinones.jpg',
    src: MIX_IMAGES.pizzaChampinones,
    isNewBatch: true,
  },
  {
    id: 'pizza-hawaiana',
    label: 'Pizza Hawaiana (Rectangular)',
    category: 'Pizzas',
    filename: 'mix-pizza-hawaiana.jpg',
    src: MIX_IMAGES.pizzaHawaiana,
    isNewBatch: true,
  },
  // Batch 2 Newly Generated
  {
    id: 'promo-cumple',
    label: 'Promo Cumple',
    category: 'Promos',
    filename: 'mix-promo-cumple.jpg',
    src: MIX_IMAGES.promoCumple,
    isNewBatch: true,
  },
  {
    id: 'pizza-fugazza',
    label: 'Pizza Fugazza (Rectangular)',
    category: 'Pizzas',
    filename: 'mix-pizza-fugazza.jpg',
    src: MIX_IMAGES.pizzaFugazza,
    isNewBatch: true,
  },
  {
    id: 'pizza-muzza-aceitunas',
    label: 'Pizza Muzza y Aceitunas (Rectangular)',
    category: 'Pizzas',
    filename: 'mix-pizza-muzza-aceitunas.jpg',
    src: MIX_IMAGES.pizzaMuzzaAceitunas,
    isNewBatch: true,
  },
  {
    id: 'pizza-provolone-muza',
    label: 'Pizza Provolone y Muza (Rectangular)',
    category: 'Pizzas',
    filename: 'mix-pizza-provolone-muza.jpg',
    src: MIX_IMAGES.pizzaProvoloneMuza,
    isNewBatch: true,
  },
  {
    id: 'pizza-muza-anchoas',
    label: 'Pizza Muza y Anchoas (Rectangular)',
    category: 'Pizzas',
    filename: 'mix-pizza-muza-anchoas.jpg',
    src: MIX_IMAGES.pizzaMuzaAnchoas,
    isNewBatch: true,
  },
  {
    id: 'pizza-cantimpalo',
    label: 'Pizza Cantimpalo (Rectangular)',
    category: 'Pizzas',
    filename: 'mix-pizza-cantimpalo.jpg',
    src: MIX_IMAGES.pizzaCantimpalo,
    isNewBatch: true,
  },
  // Batch 1 Newly Generated
  {
    id: 'burger-bomba',
    label: 'Burger BOMBA (22 cm)',
    category: 'Burgers',
    filename: 'mix-burger-bomba.jpg',
    src: MIX_IMAGES.burgerBomba,
    isNewBatch: true,
  },
  {
    id: 'sand-matambre',
    label: 'Sándwich Matambre Arrollado',
    category: 'Sándwiches',
    filename: 'mix-sandwich-matambre-arrollado.jpg',
    src: MIX_IMAGES.sandMatambre,
    isNewBatch: true,
  },
  {
    id: 'sand-tostado-matambre',
    label: 'Tostado de Matambre',
    category: 'Sándwiches',
    filename: 'mix-tostado-de-matambre.jpg',
    src: MIX_IMAGES.sandTostadoMatambre,
    isNewBatch: true,
  },
  {
    id: 'promo-muzza-empanadas',
    label: 'Promo Muzza y Empanadas',
    category: 'Promos',
    filename: 'mix-promo-muzza-y-empanadas.jpg',
    src: MIX_IMAGES.promoMuzzaEmpanadas,
    isNewBatch: true,
  },
  {
    id: 'promo-pareja',
    label: 'Promo Pareja',
    category: 'Promos',
    filename: 'mix-promo-pareja.jpg',
    src: MIX_IMAGES.promoPareja,
    isNewBatch: true,
  },
  {
    id: 'promo-familia',
    label: 'Promo Familia',
    category: 'Promos',
    filename: 'mix-promo-familia.jpg',
    src: MIX_IMAGES.promoFamilia,
    isNewBatch: true,
  },
  // All other MIX menu photos
  { id: 'hero-feast', label: 'Hero MIX Mesa Completa', category: 'Promos', filename: 'mix-hero-feast.jpg', src: MIX_IMAGES.heroFeast },
  { id: 'burger-mix', label: 'Burger MIX', category: 'Burgers', filename: 'mix-burger-mix.jpg', src: MIX_IMAGES.burgerMix },
  { id: 'burger-barbie', label: 'Burger BARBIE', category: 'Burgers', filename: 'mix-burger-barbie.jpg', src: MIX_IMAGES.burgerBarbie },
  { id: 'burger-diabla', label: 'Burger DIABLA', category: 'Burgers', filename: 'mix-burger-diabla.jpg', src: MIX_IMAGES.burgerDiabla },
  { id: 'burger-criolla', label: 'Burger CRIOLLA', category: 'Burgers', filename: 'mix-burger-criolla.jpg', src: MIX_IMAGES.burgerCriolla },
  { id: 'burger-americana', label: 'Burger AMERICANA', category: 'Burgers', filename: 'mix-burger-americana.jpg', src: MIX_IMAGES.burgerAmericana },
  { id: 'burger-royal', label: 'Burger ROYAL', category: 'Burgers', filename: 'mix-burger-royal.jpg', src: MIX_IMAGES.burgerRoyal },
  { id: 'burger-ali', label: 'Burger ALI', category: 'Burgers', filename: 'mix-burger-ali.jpg', src: MIX_IMAGES.burgerAli },
  { id: 'burger-latina', label: 'Burger LATINA', category: 'Burgers', filename: 'mix-burger-latina.jpg', src: MIX_IMAGES.burgerLatina },
  { id: 'burger-capi', label: 'Burger CAPI', category: 'Burgers', filename: 'mix-burger-capi.jpg', src: MIX_IMAGES.burgerCapi },
  { id: 'burger-champ', label: 'Burger CHAMP', category: 'Burgers', filename: 'mix-burger-champ.jpg', src: MIX_IMAGES.burgerChamp },
  { id: 'burger-demon', label: 'Burger DEMON', category: 'Burgers', filename: 'mix-burger-demon.jpg', src: MIX_IMAGES.burgerDemon },
  { id: 'burger-rocky', label: 'Burger ROCKY', category: 'Burgers', filename: 'mix-burger-rocky.jpg', src: MIX_IMAGES.burgerRocky },
  { id: 'pizza-muzza', label: 'Pizza Muzzarella', category: 'Pizzas', filename: 'mix-pizza-muzzarella.jpg', src: MIX_IMAGES.pizzaMuzza },
  { id: 'pizza-rucula-crudo', label: 'Pizza Rúcula y Jamón Crudo', category: 'Pizzas', filename: 'mix-pizza-rucula-crudo.jpg', src: MIX_IMAGES.pizzaRuculaCrudo },
  { id: 'pizza-fugazzeta', label: 'Pizza Fugazzeta', category: 'Pizzas', filename: 'mix-pizza-fugazzeta.jpg', src: MIX_IMAGES.pizzaFugazzeta },
  { id: 'pizza-napolitana', label: 'Pizza Napolitana', category: 'Pizzas', filename: 'mix-pizza-napolitana.jpg', src: MIX_IMAGES.pizzaNapolitana },
  { id: 'pizza-calabresa', label: 'Pizza Calabresa', category: 'Pizzas', filename: 'mix-pizza-calabresa.jpg', src: MIX_IMAGES.pizzaCalabresa },
  { id: 'pizza-roquefort', label: 'Pizza Roquefort y Muza', category: 'Pizzas', filename: 'mix-pizza-roquefort.jpg', src: MIX_IMAGES.pizzaRoquefort },
  { id: 'pizza-panceta-cebolla', label: 'Pizza Panceta, Muza y Cebolla', category: 'Pizzas', filename: 'mix-pizza-panceta-cebolla.jpg', src: MIX_IMAGES.pizzaPancetaCebolla },
  { id: 'pizza-abuela', label: 'Pizza De la Abuela', category: 'Pizzas', filename: 'mix-pizza-de-la-abuela.jpg', src: MIX_IMAGES.pizzaAbuela },
  { id: 'pizza-griega', label: 'Pizza Griega', category: 'Pizzas', filename: 'mix-pizza-griega.jpg', src: MIX_IMAGES.pizzaGriega },
  { id: 'pizza-matambrita', label: 'Pizza Matambrita', category: 'Pizzas', filename: 'mix-pizza-matambrita.jpg', src: MIX_IMAGES.pizzaMatambrita },
  { id: 'pizza-palmitos', label: 'Pizza Palmitos', category: 'Pizzas', filename: 'mix-pizza-palmitos.jpg', src: MIX_IMAGES.pizzaPalmitos },
  { id: 'sand-lomito', label: 'Lomito MIX', category: 'Sándwiches', filename: 'mix-lomito.jpg', src: MIX_IMAGES.sandLomito },
  { id: 'sand-milanesa', label: 'Sándwich de Milanesa', category: 'Sándwiches', filename: 'mix-milanesa.jpg', src: MIX_IMAGES.sandMilanesa },
  { id: 'emp-carne', label: 'Empanada de Carne', category: 'Empanadas & Papas', filename: 'mix-empanada-carne.jpg', src: MIX_IMAGES.empCarne },
  { id: 'emp-jq', label: 'Empanada Jamón y Queso', category: 'Empanadas & Papas', filename: 'mix-empanada-jamon-queso.jpg', src: MIX_IMAGES.empJq },
  { id: 'emp-pollo', label: 'Empanada de Pollo', category: 'Empanadas & Papas', filename: 'mix-empanada-pollo.jpg', src: MIX_IMAGES.empPollo },
  { id: 'emp-mpc', label: 'Empanada Muzza, Panceta y Cebolla', category: 'Empanadas & Papas', filename: 'mix-empanada-mpc.jpg', src: MIX_IMAGES.empMpc },
  { id: 'side-papas', label: 'Papas Fritas Clásicas', category: 'Empanadas & Papas', filename: 'mix-papas-clasicas.jpg', src: MIX_IMAGES.sidePapas },
  { id: 'side-papas-cheddar', label: 'Papas con Cheddar', category: 'Empanadas & Papas', filename: 'mix-papas-cheddar.jpg', src: MIX_IMAGES.sidePapasCheddar },
  { id: 'side-papas-provenzal', label: 'Papas a la Provenzal', category: 'Empanadas & Papas', filename: 'mix-papas-provenzal.jpg', src: MIX_IMAGES.sidePapasProvenzal },
  { id: 'drink-pepsi', label: 'Gaseosa Línea Pepsi 1,5 L', category: 'Empanadas & Papas', filename: 'mix-bebida-pepsi.jpg', src: MIX_IMAGES.drinkPepsi },
];

interface PhotoGalleryModalProps {
  open: boolean;
  onClose: () => void;
}

export function PhotoGalleryModal({ open, onClose }: PhotoGalleryModalProps) {
  const [filter, setFilter] = useState<'toppings' | 'new' | 'all'>('toppings');

  const visiblePhotos = useMemo(() => {
    if (filter === 'toppings') return TOPPING_ASSETS;
    if (filter === 'new') return PHOTO_ASSETS.filter((p) => p.isNewBatch);
    return [...PHOTO_ASSETS, ...TOPPING_ASSETS];
  }, [filter]);

  if (!open) return null;

  const triggerDownload = (asset: PhotoAsset) => {
    const a = document.createElement('a');
    a.href = asset.src;
    a.download = asset.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadVisible = () => {
    visiblePhotos.forEach((asset, idx) => {
      window.setTimeout(() => triggerDownload(asset), idx * 180);
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Descargar fotos del menú MIX"
    >
      <div className="bg-[#F6EBD9] w-full max-w-5xl max-h-[88vh] rounded-2xl overflow-hidden border border-[#E3D5C0] shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0E0B09] border-b border-[#261F1A] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <Images className="w-5 h-5 text-[#F28C1B] shrink-0" />
            <div>
              <p className="font-display text-xs tracking-[0.14em] uppercase font-bold text-[#F28C1B]">
                MIX Burger &amp; Pizza · Archivo de Fotos
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-[#F6EBD9]">
                Descargar Fotos del Menú
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg border border-[#F6EBD9]/20 flex items-center justify-center text-[#F6EBD9]/75 hover:text-[#F6EBD9]"
            aria-label="Cerrar galería"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter & Batch Download Bar */}
        <div className="px-6 py-3.5 bg-[#FFFDF9] border-b border-[#E3D5C0] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="inline-flex flex-wrap p-1 bg-[#F2E6D3] rounded-xl text-xs font-semibold gap-1">
            <button
              type="button"
              onClick={() => setFilter('toppings')}
              className={`px-3.5 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                filter === 'toppings'
                  ? 'bg-[#151110] text-[#F28C1B]'
                  : 'text-[#5A514B] hover:text-[#151110]'
              }`}
            >
              Toppings PNG ({TOPPING_ASSETS.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('new')}
              className={`px-3.5 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                filter === 'new'
                  ? 'bg-[#151110] text-[#F28C1B]'
                  : 'text-[#5A514B] hover:text-[#151110]'
              }`}
            >
              Nuevas + Especial ({PHOTO_ASSETS.filter((p) => p.isNewBatch).length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3.5 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                filter === 'all'
                  ? 'bg-[#151110] text-[#F28C1B]'
                  : 'text-[#5A514B] hover:text-[#151110]'
              }`}
            >
              Todas ({PHOTO_ASSETS.length + TOPPING_ASSETS.length})
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadVisible}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F28C1B] hover:bg-[#DC7A10] text-[#151110] text-xs font-bold transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            {filter === 'toppings'
              ? `Descargar los ${visiblePhotos.length} toppings PNG`
              : filter === 'new'
              ? `Descargar las ${visiblePhotos.length} fotos nuevas`
              : `Descargar todas (${visiblePhotos.length})`}
          </button>
        </div>

        {/* Grid */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visiblePhotos.map((asset) => (
            <div
              key={asset.id}
              className="bg-[#FFFDF9] border border-[#E3D5C0] rounded-xl overflow-hidden flex flex-col"
            >
              <div
                className={`aspect-[4/3] w-full overflow-hidden flex items-center justify-center ${
                  asset.isTransparentPng ? 'bg-[#171310] p-5' : 'bg-[#0E0B09]'
                }`}
              >
                <img
                  src={asset.src}
                  alt={asset.label}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className={
                    asset.isTransparentPng
                      ? 'max-w-full max-h-full object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)]'
                      : 'w-full h-full object-cover'
                  }
                />
              </div>
              <div className="p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#151110] truncate">
                    {asset.label}
                  </div>
                  <div className="text-[11px] text-[#7D726A] truncate">
                    {asset.category} · {asset.filename}
                  </div>
                </div>
                <a
                  href={asset.src}
                  download={asset.filename}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#151110] hover:bg-[#F28C1B] hover:text-[#151110] text-[#F6EBD9] text-xs font-bold transition-colors shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  {asset.isTransparentPng ? 'PNG' : 'JPG'}
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
