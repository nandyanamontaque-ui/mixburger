import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  DEFAULT_STORE_CONFIG,
  LOYALTY_REWARDS,
  MIX_COMBOS,
  MIX_MENU_ITEMS,
  MODIFIER_GROUPS,
} from '../data/mixCatalog';
import {
  CartLineItem,
  ComboMeal,
  computeLoyaltyTier,
  FulfillmentType,
  getLoyaltyMultiplier,
  Language,
  LoyaltyLedgerEntry,
  LoyaltyReward,
  MenuItem,
  ModifierGroup,
  OrderLineItemDoc,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  ReservationRecord,
  ReservationStatus,
  SeatingArea,
  StoreConfig,
  UserPrivateContact,
  UserProfile,
  VALIDATION_LIMITS,
} from '../types/menu';

const CART_STORAGE_KEY = 'mix_mdp_cart_v1';
const ADMIN_EMAIL = 'nandyanamontaque@gmail.com';

export type ActiveTab = 'menu' | 'combos' | 'tracker' | 'loyalty' | 'reservations' | 'kitchen';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'error';
}

export interface PlaceOrderInput {
  customerName: string;
  customerPhone: string;
  deliveryBarrio?: string;
  deliveryAddress?: string;
  deliveryApt?: string;
  tableNumber?: string;
  pickupTime?: string;
  paymentMethod: PaymentMethod;
  rewardId?: string | null;
}

export interface CreateReservationInput {
  guestName: string;
  guestPhone: string;
  partySize: number;
  date: string;
  timeSlot: string;
  area: SeatingArea;
  notes: string;
}

interface AppContextValue {
  // Navigation & UI
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  isBagOpen: boolean;
  setIsBagOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;

  // Auth & Profile
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  userProfile: UserProfile | null;
  privateContact: UserPrivateContact | null;
  loyaltyLedger: LoyaltyLedgerEntry[];
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  toggleFavorite: (itemId: string) => Promise<void>;

  // Catalog & Store Config
  menuItems: MenuItem[];
  modifierGroups: Record<string, ModifierGroup>;
  combos: ComboMeal[];
  rewards: LoyaltyReward[];
  storeConfig: StoreConfig;
  saveStoreConfig: (config: StoreConfig) => Promise<void>;

  // Fulfillment & Cart
  fulfillmentType: FulfillmentType;
  setFulfillmentType: (mode: FulfillmentType) => void;
  selectedZoneId: string;
  setSelectedZoneId: (zoneId: string) => void;
  selectedBarrio: string;
  setSelectedBarrio: (barrio: string) => void;
  cart: CartLineItem[];
  cartCount: number;
  cartSubtotalArs: number;
  deliveryFeeArs: number;
  activeZone: StoreConfig['deliveryZones'][number];
  addToCart: (item: CartLineItem) => void;
  updateCartItem: (item: CartLineItem) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQty: (cartItemId: string, delta: number) => void;
  clearCart: () => void;

  // Orders & Reservations
  orders: OrderRecord[];
  allStoreOrders: OrderRecord[];
  activeOrderId: string | null;
  setActiveOrderId: (id: string | null) => void;
  getOrderItems: (orderId: string) => Promise<OrderLineItemDoc[]>;
  placeOrder: (input: PlaceOrderInput) => Promise<OrderRecord>;
  cancelOrder: (orderId: string) => Promise<void>;
  advanceOrderStatus: (orderId: string, nextStatus: OrderStatus) => Promise<void>;
  reservations: ReservationRecord[];
  allReservations: ReservationRecord[];
  createReservation: (input: CreateReservationInput) => Promise<ReservationRecord>;
  cancelReservation: (reservationId: string) => Promise<void>;
  updateReservationStatus: (reservationId: string, status: ReservationStatus) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialCart(): CartLineItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function generateOrderNumber(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `MIX-${num}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('menu');
  const [language, setLanguage] = useState<Language>('es');
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminFlag, setIsAdminFlag] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [privateContact, setPrivateContact] = useState<UserPrivateContact | null>(null);
  const [loyaltyLedger, setLoyaltyLedger] = useState<LoyaltyLedgerEntry[]>([]);

  const [storeConfig, setStoreConfig] = useState<StoreConfig>(DEFAULT_STORE_CONFIG);
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>('delivery');
  const [selectedZoneId, setSelectedZoneId] = useState<string>(DEFAULT_STORE_CONFIG.deliveryZones[0].id);
  const [selectedBarrio, setSelectedBarrio] = useState<string>(DEFAULT_STORE_CONFIG.deliveryZones[0].barrios[0]);

  const [cart, setCart] = useState<CartLineItem[]>(loadInitialCart);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [allStoreOrders, setAllStoreOrders] = useState<OrderRecord[]>([]);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [allReservations, setAllReservations] = useState<ReservationRecord[]>([]);

  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  // Persist cart to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  // Load Store Config once on mount
  useEffect(() => {
    let cancelled = false;
    async function fetchConfig() {
      try {
        const snap = await getDoc(doc(db, 'storeConfig', 'main'));
        if (!cancelled && snap.exists()) {
          const data = snap.data() as StoreConfig;
          if (data.deliveryZones?.length && data.dineInAreas?.length) {
            setStoreConfig({
              ...DEFAULT_STORE_CONFIG,
              ...data,
            });
          }
        }
      } catch {
        // Fallback to DEFAULT_STORE_CONFIG silently on unseeded storeConfig
      }
    }
    void fetchConfig();
    return () => {
      cancelled = true;
    };
  }, []);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);

      if (!firebaseUser) {
        setIsAdminFlag(false);
        setUserProfile(null);
        setPrivateContact(null);
        setLoyaltyLedger([]);
        setOrders([]);
        setAllStoreOrders([]);
        setReservations([]);
        setAllReservations([]);
        return;
      }

      const emailAdmin =
        firebaseUser.emailVerified && firebaseUser.email?.toLowerCase() === ADMIN_EMAIL;

      let registryAdmin = false;
      try {
        const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
        registryAdmin = adminSnap.exists();
      } catch {
        registryAdmin = false;
      }
      setIsAdminFlag(Boolean(emailAdmin || registryAdmin));

      // Ensure user profile exists on first verified login
      if (firebaseUser.emailVerified) {
        const userRef = doc(db, 'users', firebaseUser.uid);
        try {
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            const batch = writeBatch(db);
            const displayName = (firebaseUser.displayName || 'Cliente MIX').slice(
              0,
              VALIDATION_LIMITS.MAX_CUSTOMER_NAME
            );
            batch.set(userRef, {
              userId: firebaseUser.uid,
              displayName,
              loyaltyPoints: 10,
              lifetimePoints: 10,
              loyaltyTier: 'vecino',
              orderCount: 0,
              favoriteItemIds: [],
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            batch.set(doc(db, 'users', firebaseUser.uid, 'private', 'contact'), {
              userId: firebaseUser.uid,
              email: (firebaseUser.email || 'cliente@mix.com.ar').slice(0, 120),
              phone: '',
              defaultBarrio: DEFAULT_STORE_CONFIG.deliveryZones[0].barrios[0],
              defaultStreet: '',
              defaultApt: '',
              updatedAt: serverTimestamp(),
            });
            batch.set(doc(db, 'users', firebaseUser.uid, 'loyaltyLedger', 'welcome_bonus'), {
              userId: firebaseUser.uid,
              type: 'welcome',
              pointsDelta: 10,
              label: 'Bienvenida Club MIX 1991',
              createdAt: serverTimestamp(),
            });
            await batch.commit();
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${firebaseUser.uid}`);
        }
      }
    });

    return unsubscribe;
  }, []);

  // Subscribe to signed-in user's profile, private contact, loyalty ledger, orders & reservations
  const uid = user?.uid ?? null;
  useEffect(() => {
    if (!authReady || !uid) return;

    const unsubProfile = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          setUserProfile(snap.data() as UserProfile);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    );

    const unsubContact = onSnapshot(
      doc(db, 'users', uid, 'private', 'contact'),
      (snap) => {
        if (snap.exists()) {
          const contact = snap.data() as UserPrivateContact;
          setPrivateContact(contact);
          if (contact.defaultBarrio) {
            setSelectedBarrio(contact.defaultBarrio);
          }
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}/private/contact`)
    );

    const ledgerQ = query(collection(db, 'users', uid, 'loyaltyLedger'), limit(25));
    const unsubLedger = onSnapshot(
      ledgerQ,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<LoyaltyLedgerEntry, 'id'>),
        }));
        list.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
        setLoyaltyLedger(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/loyaltyLedger`)
    );

    const ordersQ = query(collection(db, 'orders'), where('userId', '==', uid), limit(25));
    const unsubOrders = onSnapshot(
      ordersQ,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<OrderRecord, 'id'>),
        }));
        list.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
        setOrders(list);
        setActiveOrderId((prev) => prev || list[0]?.id || null);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const resQ = query(collection(db, 'reservations'), where('userId', '==', uid), limit(20));
    const unsubRes = onSnapshot(
      resQ,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ReservationRecord, 'id'>),
        }));
        list.sort((a, b) => b.date.localeCompare(a.date));
        setReservations(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'reservations')
    );

    return () => {
      unsubProfile();
      unsubContact();
      unsubLedger();
      unsubOrders();
      unsubRes();
    };
  }, [authReady, uid]);

  // Admin subscriptions for Kitchen & Dispatch view
  useEffect(() => {
    if (!authReady || !uid || !isAdminFlag) return;

    const allOrdersQ = query(collection(db, 'orders'), limit(40));
    const unsubAllOrders = onSnapshot(
      allOrdersQ,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<OrderRecord, 'id'>),
        }));
        list.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
        setAllStoreOrders(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const allResQ = query(collection(db, 'reservations'), limit(30));
    const unsubAllRes = onSnapshot(
      allResQ,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ReservationRecord, 'id'>),
        }));
        list.sort((a, b) => b.date.localeCompare(a.date));
        setAllReservations(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'reservations')
    );

    return () => {
      unsubAllOrders();
      unsubAllRes();
    };
  }, [authReady, uid, isAdminFlag]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      pushToast(
        language === 'es'
          ? 'Sesión iniciada en Club MIX 1991'
          : 'Signed in to Club MIX 1991',
        'success'
      );
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Sign-in cancelled';
      if (!msg.includes('popup-closed-by-user')) {
        pushToast(msg, 'error');
      }
    }
  }, [language, pushToast]);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    pushToast(language === 'es' ? 'Sesión cerrada' : 'Signed out', 'info');
  }, [language, pushToast]);

  const activeZone = useMemo(() => {
    return (
      storeConfig.deliveryZones.find((z) => z.id === selectedZoneId) ||
      storeConfig.deliveryZones[0]
    );
  }, [storeConfig.deliveryZones, selectedZoneId]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotalArs = useMemo(
    () => cart.reduce((sum, item) => sum + item.lineTotalArs, 0),
    [cart]
  );

  const deliveryFeeArs = useMemo(() => {
    if (fulfillmentType !== 'delivery') return 0;
    const isLeyendaFree =
      userProfile?.loyaltyTier === 'leyenda' &&
      (activeZone.id === 'zona-1' || activeZone.id === 'zona-2');
    if (isLeyendaFree) return 0;
    if (cartSubtotalArs >= activeZone.freeOverArs) return 0;
    return activeZone.feeArs;
  }, [fulfillmentType, userProfile?.loyaltyTier, activeZone, cartSubtotalArs]);

  const addToCart = useCallback(
    (item: CartLineItem) => {
      setCart((prev) => [...prev, item]);
      pushToast(
        language === 'es'
          ? `Agregado: ${item.title}`
          : `Added: ${item.title}`,
        'success'
      );
    },
    [language, pushToast]
  );

  const updateCartItem = useCallback(
    (updated: CartLineItem) => {
      setCart((prev) =>
        prev.map((item) => (item.cartItemId === updated.cartItemId ? updated : item))
      );
      pushToast(
        language === 'es'
          ? `Actualizado: ${updated.title}`
          : `Updated: ${updated.title}`,
        'info'
      );
    },
    [language, pushToast]
  );

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prev) => prev.filter((i) => i.cartItemId !== cartItemId));
  }, []);

  const updateCartQty = useCallback((cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.cartItemId !== cartItemId) return item;
          const nextQty = Math.min(20, item.quantity + delta);
          if (nextQty <= 0) return null;
          return {
            ...item,
            quantity: nextQty,
            lineTotalArs: item.unitTotalArs * nextQty,
          };
        })
        .filter((x): x is CartLineItem => x !== null)
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleFavorite = useCallback(
    async (itemId: string) => {
      if (!user || !userProfile) {
        pushToast(
          language === 'es'
            ? 'Iniciá sesión para guardar favoritos'
            : 'Sign in to save favorites',
          'info'
        );
        return;
      }
      const exists = userProfile.favoriteItemIds.includes(itemId);
      const nextFavs = exists
        ? userProfile.favoriteItemIds.filter((id) => id !== itemId)
        : [...userProfile.favoriteItemIds, itemId].slice(0, VALIDATION_LIMITS.MAX_FAVORITES);

      try {
        await updateDoc(doc(db, 'users', user.uid), {
          favoriteItemIds: nextFavs,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    },
    [user, userProfile, language, pushToast]
  );

  const getOrderItems = useCallback(async (orderId: string): Promise<OrderLineItemDoc[]> => {
    const path = `orders/${orderId}/items`;
    try {
      const snap = await getDocs(query(collection(db, path), limit(50)));
      return snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<OrderLineItemDoc, 'id'>),
      }));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }, []);

  const placeOrder = useCallback(
    async (input: PlaceOrderInput): Promise<OrderRecord> => {
      if (!user || !userProfile) {
        throw new Error('Authentication required');
      }
      if (cart.length === 0) {
        throw new Error('Cart is empty');
      }

      const selectedReward = input.rewardId
        ? LOYALTY_REWARDS.find((r) => r.id === input.rewardId) || null
        : null;

      const canRedeem =
        selectedReward && userProfile.loyaltyPoints >= selectedReward.pointsCost;
      const pointsRedeemed = canRedeem ? selectedReward.pointsCost : 0;
      const loyaltyDiscountArs = canRedeem
        ? Math.min(cartSubtotalArs, selectedReward.discountArs)
        : 0;

      const totalArs = Math.max(0, cartSubtotalArs - loyaltyDiscountArs + deliveryFeeArs);
      const multiplier = getLoyaltyMultiplier(userProfile.loyaltyTier);
      const baseEarned = Math.floor(totalArs / Math.max(100, storeConfig.arsPerPoint));
      const pointsEarned = Math.min(1500, Math.round(baseEarned * multiplier));

      const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const orderNumber = generateOrderNumber();
      const etaMinutes =
        fulfillmentType === 'delivery'
          ? activeZone.etaMinutes
          : fulfillmentType === 'pickup'
          ? 20
          : 15;

      const orderPayload: Record<string, unknown> = {
        orderNumber,
        userId: user.uid,
        customerName: input.customerName.trim().slice(0, VALIDATION_LIMITS.MAX_CUSTOMER_NAME),
        customerPhone: input.customerPhone.trim().slice(0, VALIDATION_LIMITS.MAX_PHONE),
        fulfillmentType,
        status: 'received',
        paymentMethod: input.paymentMethod,
        subtotalArs: cartSubtotalArs,
        deliveryFeeArs,
        loyaltyDiscountArs,
        totalArs,
        pointsEarned,
        pointsRedeemed,
        etaMinutes,
        itemCount: cartCount,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (fulfillmentType === 'delivery') {
        orderPayload.deliveryZoneId = activeZone.id;
        orderPayload.deliveryBarrio = (input.deliveryBarrio || selectedBarrio).slice(0, 80);
        const fullAddr = input.deliveryApt?.trim()
          ? `${input.deliveryAddress?.trim() || ''} (${input.deliveryApt.trim()})`
          : input.deliveryAddress?.trim() || '';
        orderPayload.deliveryAddress = fullAddr.slice(0, VALIDATION_LIMITS.MAX_ADDRESS);
      } else if (fulfillmentType === 'pickup') {
        orderPayload.pickupTime = (input.pickupTime || 'Lo antes posible (20 min)').slice(0, 40);
      } else {
        orderPayload.tableNumber = (input.tableNumber || 'Salón').slice(0, 20);
      }

      if (canRedeem && selectedReward) {
        orderPayload.rewardLabel = (
          language === 'es' ? selectedReward.labelEs : selectedReward.labelEn
        ).slice(0, 100);
      }

      const nextLifetime = userProfile.lifetimePoints + pointsEarned;
      const nextPoints = Math.max(
        0,
        userProfile.loyaltyPoints - pointsRedeemed + pointsEarned
      );
      const nextTier = computeLoyaltyTier(nextLifetime);

      const batch = writeBatch(db);
      const orderRef = doc(db, 'orders', orderId);
      batch.set(orderRef, orderPayload);

      cart.forEach((item, idx) => {
        const lineId = `item_${idx + 1}_${Math.random().toString(36).slice(2, 6)}`;
        const lineRef = doc(db, 'orders', orderId, 'items', lineId);
        const lineDoc: Record<string, unknown> = {
          orderId,
          userId: user.uid,
          itemType: item.itemType,
          sourceId: item.sourceId.slice(0, 80),
          titleSnapshot: item.title.slice(0, 120),
          quantity: item.quantity,
          unitBasePriceArs: item.unitBasePriceArs,
          lineTotalArs: item.lineTotalArs,
        };
        if (item.variantLabel) lineDoc.variantLabel = item.variantLabel.slice(0, 80);
        if (item.secondHalfName) lineDoc.secondHalfName = item.secondHalfName.slice(0, 80);
        if (item.removedIngredients.length > 0) {
          lineDoc.removedIngredients = item.removedIngredients.slice(
            0,
            VALIDATION_LIMITS.MAX_REMOVED_INGREDIENTS
          );
        }
        if (item.selectedExtras.length > 0) {
          lineDoc.selectedExtrasSummary = item.selectedExtras
            .slice(0, VALIDATION_LIMITS.MAX_SELECTED_EXTRAS)
            .map((e) => `${e.qty}× ${e.label}`);
        }
        const comboParts: string[] = [];
        if (item.isComboUpgrade && item.comboSideLabel && item.comboDrinkLabel) {
          comboParts.push(`Combo: ${item.comboSideLabel} + ${item.comboDrinkLabel}`);
        }
        if (item.comboSlotSummaries?.length) {
          comboParts.push(item.comboSlotSummaries.join(' · '));
        }
        if (comboParts.length > 0) {
          lineDoc.comboSummary = comboParts.join(' · ').slice(0, 200);
        }
        if (item.specialInstructions.trim()) {
          lineDoc.specialInstructions = item.specialInstructions
            .trim()
            .slice(0, VALIDATION_LIMITS.MAX_SPECIAL_INSTRUCTIONS);
        }
        batch.set(lineRef, lineDoc);
      });

      // Update user loyalty totals atomically
      batch.update(doc(db, 'users', user.uid), {
        loyaltyPoints: nextPoints,
        lifetimePoints: nextLifetime,
        loyaltyTier: nextTier,
        orderCount: userProfile.orderCount + 1,
        updatedAt: serverTimestamp(),
      });

      // Record loyalty ledger entries
      if (pointsEarned > 0) {
        const earnId = `earn_${orderId}`;
        batch.set(doc(db, 'users', user.uid, 'loyaltyLedger', earnId), {
          userId: user.uid,
          type: 'earn',
          pointsDelta: pointsEarned,
          orderId,
          label: `Pedido ${orderNumber} (${fulfillmentType})`,
          createdAt: serverTimestamp(),
        });
      }
      if (pointsRedeemed > 0 && selectedReward) {
        const redeemId = `redeem_${orderId}`;
        batch.set(doc(db, 'users', user.uid, 'loyaltyLedger', redeemId), {
          userId: user.uid,
          type: 'redeem',
          pointsDelta: -pointsRedeemed,
          orderId,
          label: `Canje: ${selectedReward.labelEs}`.slice(0, 140),
          createdAt: serverTimestamp(),
        });
      }

      // Save customer contact in private PII subcollection
      batch.set(
        doc(db, 'users', user.uid, 'private', 'contact'),
        {
          userId: user.uid,
          email: (user.email || privateContact?.email || 'cliente@mix.com.ar').slice(0, 120),
          phone: input.customerPhone.trim().slice(0, VALIDATION_LIMITS.MAX_PHONE),
          defaultBarrio: (input.deliveryBarrio || selectedBarrio).slice(0, 80),
          defaultStreet: (input.deliveryAddress || privateContact?.defaultStreet || '').slice(0, 160),
          defaultApt: (input.deliveryApt || privateContact?.defaultApt || '').slice(0, 60),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`);
      }

      clearCart();
      setIsBagOpen(false);
      setActiveOrderId(orderId);
      setActiveTab('tracker');
      pushToast(
        language === 'es'
          ? `¡Pedido ${orderNumber} confirmado! Sumaste +${pointsEarned} pts`
          : `Order ${orderNumber} confirmed! You earned +${pointsEarned} pts`,
        'success'
      );

      return {
        id: orderId,
        ...(orderPayload as Omit<OrderRecord, 'id'>),
      };
    },
    [
      user,
      userProfile,
      cart,
      cartSubtotalArs,
      deliveryFeeArs,
      storeConfig.arsPerPoint,
      fulfillmentType,
      activeZone,
      cartCount,
      selectedBarrio,
      language,
      privateContact,
      clearCart,
      pushToast,
    ]
  );

  const cancelOrder = useCallback(
    async (orderId: string) => {
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status: 'cancelled',
          updatedAt: serverTimestamp(),
        });
        pushToast(
          language === 'es' ? 'Pedido cancelado' : 'Order cancelled',
          'info'
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    [language, pushToast]
  );

  const advanceOrderStatus = useCallback(
    async (orderId: string, nextStatus: OrderStatus) => {
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
        pushToast(
          language === 'es'
            ? `Estado actualizado a: ${nextStatus}`
            : `Order updated to: ${nextStatus}`,
          'success'
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    [language, pushToast]
  );

  const saveStoreConfig = useCallback(
    async (nextConfig: StoreConfig) => {
      try {
        await setDoc(doc(db, 'storeConfig', 'main'), {
          ...nextConfig,
          updatedAt: serverTimestamp(),
        });
        setStoreConfig(nextConfig);
        pushToast(
          language === 'es'
            ? 'Configuración del local guardada en vivo'
            : 'Store configuration saved live',
          'success'
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'storeConfig/main');
      }
    },
    [language, pushToast]
  );

  const createReservation = useCallback(
    async (input: CreateReservationInput): Promise<ReservationRecord> => {
      if (!user) throw new Error('Authentication required');
      const resId = `res_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const payload: Record<string, unknown> = {
        userId: user.uid,
        guestName: input.guestName.trim().slice(0, VALIDATION_LIMITS.MAX_CUSTOMER_NAME),
        guestPhone: input.guestPhone.trim().slice(0, VALIDATION_LIMITS.MAX_PHONE),
        partySize: Math.min(
          VALIDATION_LIMITS.MAX_PARTY_SIZE,
          Math.max(VALIDATION_LIMITS.MIN_PARTY_SIZE, input.partySize)
        ),
        date: input.date,
        timeSlot: input.timeSlot,
        area: input.area,
        status: 'confirmed',
        notes: input.notes.trim().slice(0, VALIDATION_LIMITS.MAX_RESERVATION_NOTES),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(doc(db, 'reservations', resId), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `reservations/${resId}`);
      }

      pushToast(
        language === 'es'
          ? `Mesa reservada para ${input.partySize} personas · ${input.date} ${input.timeSlot}`
          : `Table reserved for ${input.partySize} guests · ${input.date} ${input.timeSlot}`,
        'success'
      );

      return {
        id: resId,
        ...(payload as Omit<ReservationRecord, 'id'>),
      };
    },
    [user, language, pushToast]
  );

  const cancelReservation = useCallback(
    async (reservationId: string) => {
      try {
        await updateDoc(doc(db, 'reservations', reservationId), {
          status: 'cancelled',
          updatedAt: serverTimestamp(),
        });
        pushToast(
          language === 'es' ? 'Reserva cancelada' : 'Reservation cancelled',
          'info'
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `reservations/${reservationId}`);
      }
    },
    [language, pushToast]
  );

  const updateReservationStatus = useCallback(
    async (reservationId: string, status: ReservationStatus) => {
      try {
        await updateDoc(doc(db, 'reservations', reservationId), {
          status,
          updatedAt: serverTimestamp(),
        });
        pushToast(
          language === 'es' ? `Reserva marcada como ${status}` : `Reservation set to ${status}`,
          'success'
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `reservations/${reservationId}`);
      }
    },
    [language, pushToast]
  );

  const value: AppContextValue = {
    activeTab,
    setActiveTab,
    language,
    setLanguage,
    isBagOpen,
    setIsBagOpen,
    toasts,
    pushToast,
    user,
    authReady,
    isAdmin: isAdminFlag,
    userProfile,
    privateContact,
    loyaltyLedger,
    signInWithGoogle,
    signOut,
    toggleFavorite,
    menuItems: MIX_MENU_ITEMS,
    modifierGroups: MODIFIER_GROUPS,
    combos: MIX_COMBOS,
    rewards: LOYALTY_REWARDS,
    storeConfig,
    saveStoreConfig,
    fulfillmentType,
    setFulfillmentType,
    selectedZoneId,
    setSelectedZoneId,
    selectedBarrio,
    setSelectedBarrio,
    cart,
    cartCount,
    cartSubtotalArs,
    deliveryFeeArs,
    activeZone,
    addToCart,
    updateCartItem,
    removeFromCart,
    updateCartQty,
    clearCart,
    orders,
    allStoreOrders,
    activeOrderId,
    setActiveOrderId,
    getOrderItems,
    placeOrder,
    cancelOrder,
    advanceOrderStatus,
    reservations,
    allReservations,
    createReservation,
    cancelReservation,
    updateReservationStatus,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
