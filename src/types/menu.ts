export type Language = 'es' | 'en';
export type FulfillmentType = 'delivery' | 'pickup' | 'dine_in';
export type MenuCategory = 'burger' | 'pizza' | 'empanada' | 'sandwich' | 'side' | 'drink';
export type LoyaltyTier = 'vecino' | 'habitual' | 'leyenda';
export type PaymentMethod = 'efectivo' | 'mercadopago' | 'transferencia' | 'tarjeta';
export type SeatingArea = 'salon' | 'barra' | 'vereda';

export type OrderStatus =
  | 'received'
  | 'preparing'
  | 'quality_check'
  | 'on_the_way'
  | 'ready'
  | 'completed'
  | 'cancelled';

export type ReservationStatus = 'confirmed' | 'seated' | 'completed' | 'cancelled';

// Validation constraints synchronized verbatim with firebase-blueprint.json & firestore.rules
export const VALIDATION_LIMITS = {
  MAX_SPECIAL_INSTRUCTIONS: 160,
  MAX_RESERVATION_NOTES: 200,
  MAX_REMOVED_INGREDIENTS: 15,
  MAX_SELECTED_EXTRAS: 20,
  MAX_FAVORITES: 20,
  MAX_CUSTOMER_NAME: 80,
  MAX_PHONE: 30,
  MAX_ADDRESS: 200,
  MIN_PARTY_SIZE: 1,
  MAX_PARTY_SIZE: 12,
} as const;

export interface ModifierOption {
  optionId: string;
  labelEs: string;
  labelEn: string;
  priceDeltaArs: number;
  maxQty: number;
  isDefault?: boolean;
  isVeggie?: boolean;
}

export interface ModifierGroup {
  id: string;
  titleEs: string;
  titleEn: string;
  appliesTo: 'burger' | 'pizza' | 'combo' | 'all';
  selectionType: 'single' | 'multiple';
  minSelect: number;
  maxSelect: number;
  required: boolean;
  options: ModifierOption[];
}

export interface MenuItem {
  id: string;
  category: MenuCategory;
  name: string;
  descriptionEs: string;
  descriptionEn: string;
  basePriceArs: number;
  giantPriceArs?: number;
  imageUrl: string;
  hasUniquePhoto?: boolean;
  defaultIngredients: string[];
  modifierGroupIds: string[];
  supportsHalfAndHalf?: boolean;
  comboEligible: boolean;
  comboUpgradeDeltaArs?: number;
  isVeggie?: boolean;
  isSpicy?: boolean;
  isFeatured?: boolean;
  isAvailable: boolean;
  prepMinutes: number;
  sortOrder: number;
}

export interface ComboSlot {
  slotId: string;
  labelEs: string;
  labelEn: string;
  allowedCategories: MenuCategory[];
  allowCustomize: boolean;
  defaultItemId?: string;
}

export interface ComboMeal {
  id: string;
  nameEs: string;
  nameEn: string;
  descriptionEs: string;
  descriptionEn: string;
  bundlePriceArs: number;
  savingsArs: number;
  imageUrl: string;
  isAvailable: boolean;
  slots: ComboSlot[];
}

export interface DeliveryZone {
  id: string;
  nameEs: string;
  nameEn: string;
  barrios: string[];
  feeArs: number;
  freeOverArs: number;
  etaMinutes: number;
  etaLabel: string;
}

export interface DineInArea {
  id: SeatingArea;
  nameEs: string;
  nameEn: string;
  tablesCount: number;
  seatsPerTable: number;
}

export interface LoyaltyReward {
  id: string;
  pointsCost: number;
  discountArs: number;
  labelEs: string;
  labelEn: string;
  descriptionEs: string;
  descriptionEn: string;
}

export interface StoreConfig {
  storeName: string;
  address: string;
  whatsappPhone: string;
  hoursLabelEs: string;
  hoursLabelEn: string;
  arsPerPoint: number;
  reservationsEnabled: boolean;
  deliveryZones: DeliveryZone[];
  dineInAreas: DineInArea[];
}

export interface UserProfile {
  userId: string;
  displayName: string;
  loyaltyPoints: number;
  lifetimePoints: number;
  loyaltyTier: LoyaltyTier;
  orderCount: number;
  favoriteItemIds: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPrivateContact {
  userId: string;
  email: string;
  phone?: string;
  defaultBarrio?: string;
  defaultStreet?: string;
  defaultApt?: string;
  updatedAt?: unknown;
}

export interface LoyaltyLedgerEntry {
  id: string;
  userId: string;
  type: 'earn' | 'redeem' | 'welcome';
  pointsDelta: number;
  orderId?: string;
  label: string;
  createdAt?: { seconds: number; nanoseconds: number } | null;
}

export interface SelectedExtra {
  optionId: string;
  label: string;
  qty: number;
  unitPriceDeltaArs: number;
}

export interface CartLineItem {
  cartItemId: string;
  itemType: 'menu' | 'combo';
  sourceId: string;
  title: string;
  imageUrl: string;
  variantLabel?: string;
  variantPriceDeltaArs: number;
  secondHalfId?: string;
  secondHalfName?: string;
  halfAndHalfDeltaArs: number;
  quantity: number;
  unitBasePriceArs: number;
  removedIngredients: string[];
  selectedExtras: SelectedExtra[];
  isComboUpgrade: boolean;
  comboSideLabel?: string;
  comboDrinkLabel?: string;
  comboUpgradeDeltaArs: number;
  comboSlotSummaries?: string[];
  specialInstructions: string;
  unitTotalArs: number;
  lineTotalArs: number;
}

export interface OrderLineItemDoc {
  id?: string;
  orderId: string;
  userId: string;
  itemType: 'menu' | 'combo';
  sourceId: string;
  titleSnapshot: string;
  variantLabel?: string;
  secondHalfName?: string;
  quantity: number;
  unitBasePriceArs: number;
  lineTotalArs: number;
  removedIngredients?: string[];
  selectedExtrasSummary?: string[];
  comboSummary?: string;
  specialInstructions?: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerPhone?: string;
  fulfillmentType: FulfillmentType;
  status: OrderStatus;
  deliveryZoneId?: string;
  deliveryBarrio?: string;
  deliveryAddress?: string;
  tableNumber?: string;
  pickupTime?: string;
  paymentMethod: PaymentMethod;
  subtotalArs: number;
  deliveryFeeArs: number;
  loyaltyDiscountArs: number;
  totalArs: number;
  pointsEarned: number;
  pointsRedeemed: number;
  rewardLabel?: string;
  etaMinutes: number;
  itemCount: number;
  createdAt?: { seconds: number; nanoseconds: number } | null;
  updatedAt?: { seconds: number; nanoseconds: number } | null;
  items?: OrderLineItemDoc[];
}

export interface ReservationRecord {
  id: string;
  userId: string;
  guestName: string;
  guestPhone?: string;
  partySize: number;
  date: string;
  timeSlot: string;
  area: SeatingArea;
  status: ReservationStatus;
  notes?: string;
  createdAt?: { seconds: number; nanoseconds: number } | null;
  updatedAt?: { seconds: number; nanoseconds: number } | null;
}

export function formatArs(amount: number): string {
  return `$${Math.round(amount).toLocaleString('es-AR')}`;
}

export function computeLoyaltyTier(lifetimePoints: number): LoyaltyTier {
  if (lifetimePoints >= 400) return 'leyenda';
  if (lifetimePoints >= 150) return 'habitual';
  return 'vecino';
}

export function getLoyaltyMultiplier(tier: LoyaltyTier): number {
  if (tier === 'leyenda') return 1.5;
  if (tier === 'habitual') return 1.25;
  return 1.0;
}

export function calculateCustomizedUnitPrice(params: {
  unitBasePriceArs: number;
  variantPriceDeltaArs: number;
  halfAndHalfDeltaArs: number;
  selectedExtras: SelectedExtra[];
  isComboUpgrade: boolean;
  comboUpgradeDeltaArs: number;
}): number {
  const extrasSum = params.selectedExtras.reduce(
    (sum, ex) => sum + ex.qty * ex.unitPriceDeltaArs,
    0
  );
  const comboSum = params.isComboUpgrade ? params.comboUpgradeDeltaArs : 0;
  return (
    params.unitBasePriceArs +
    params.variantPriceDeltaArs +
    params.halfAndHalfDeltaArs +
    extrasSum +
    comboSum
  );
}
