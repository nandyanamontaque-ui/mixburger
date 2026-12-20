import { useEffect, useState } from 'react';
import {
  Award,
  Bike,
  ChefHat,
  LogOut,
  MapPin,
  Save,
  UserCheck,
  X,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { VALIDATION_LIMITS } from '../types/menu';
import { MixLogo } from './MixLogo';

interface AccountModalProps {
  open: boolean;
  onClose: () => void;
}

export function AccountModal({ open, onClose }: AccountModalProps) {
  const {
    language,
    user,
    userProfile,
    privateContact,
    isAdmin,
    storeConfig,
    signInWithGoogle,
    signOut,
    setActiveTab,
    pushToast,
  } = useApp();

  const [phone, setPhone] = useState('');
  const [barrio, setBarrio] = useState('Centro');
  const [street, setStreet] = useState('');
  const [apt, setApt] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (privateContact) {
      setPhone(privateContact.phone || '');
      setBarrio(privateContact.defaultBarrio || storeConfig.deliveryZones[0].barrios[0]);
      setStreet(privateContact.defaultStreet || '');
      setApt(privateContact.defaultApt || '');
    }
  }, [privateContact, storeConfig.deliveryZones]);

  if (!open) return null;

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await setDoc(
        doc(db, 'users', user.uid, 'private', 'contact'),
        {
          userId: user.uid,
          email: (user.email || privateContact?.email || 'cliente@mix.com.ar').slice(0, 120),
          phone: phone.trim().slice(0, VALIDATION_LIMITS.MAX_PHONE),
          defaultBarrio: barrio.slice(0, 80),
          defaultStreet: street.trim().slice(0, 160),
          defaultApt: apt.trim().slice(0, 60),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      pushToast(
        language === 'es'
          ? 'Datos de entrega guardados en tu cuenta'
          : 'Saved Mar del Plata delivery info updated',
        'success'
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/private/contact`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Cuenta de Cliente MIX"
    >
      <div className="bg-[#F6EBD9] w-full max-w-lg rounded-2xl overflow-hidden border border-[#E3D5C0] shadow-2xl">
        <div className="px-6 py-4 bg-[#0E0B09] border-b border-[#261F1A] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MixLogo className="h-14 w-auto shrink-0" />
            <div>
              <p className="font-display text-xs tracking-[0.12em] uppercase font-bold text-[#F28C1B]">
                Club MIX 1991
              </p>
              <h2 className="text-2xl font-bold text-[#F6EBD9]">
                {user
                  ? language === 'es'
                    ? 'Mi Cuenta'
                    : 'My Account'
                  : language === 'es'
                  ? 'Iniciar Sesión'
                  : 'Customer Sign In'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg border border-[#F6EBD9]/20 flex items-center justify-center text-[#F6EBD9]/75 hover:text-[#F6EBD9]"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!user ? (
          <div className="p-6 space-y-6">
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-[#151110]">
                {language === 'es'
                  ? 'Ingresá en un clic y sumá +10 puntos de regalo'
                  : 'Sign in with one click and get +10 welcome points'}
              </h3>
              <p className="text-sm text-[#5A514B] leading-relaxed">
                {language === 'es'
                  ? 'Con tu cuenta de cliente podés pedir más rápido en Mar del Plata, seguir tu pedido en vivo y canjear premios en Alberti 2867.'
                  : 'Order faster in Mar del Plata, live-track every burger and rectangular pizza, and redeem Club MIX 1991 rewards.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#5A514B]">
              <div className="p-3.5 rounded-xl bg-[#FFFDF9] border border-[#E3D5C0] space-y-1">
                <Bike className="w-4 h-4 text-[#B85300]" />
                <div className="font-semibold text-[#151110]">MIX Tracker en vivo</div>
                <div>Seguí plancha, horno a la piedra y reparto en tiempo real.</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FFFDF9] border border-[#E3D5C0] space-y-1">
                <Award className="w-4 h-4 text-[#F28C1B]" />
                <div className="font-semibold text-[#151110]">Club MIX 1991</div>
                <div>1 punto cada $1.000 ARS + beneficios locales.</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FFFDF9] border border-[#E3D5C0] space-y-1">
                <MapPin className="w-4 h-4 text-[#151110]" />
                <div className="font-semibold text-[#151110]">Dirección guardada</div>
                <div>Guardá tu barrio y calle de Mar del Plata de forma privada.</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FFFDF9] border border-[#E3D5C0] space-y-1">
                <UserCheck className="w-4 h-4 text-[#15803D]" />
                <div className="font-semibold text-[#151110]">Reservas y Favoritos</div>
                <div>Reservá mesa en Alberti 2867 y guardá tus burgers favoritas.</div>
              </div>
            </div>

            <button
              type="button"
              onClick={async () => {
                await signInWithGoogle();
                onClose();
              }}
              className="w-full py-3.5 px-5 rounded-xl bg-[#151110] hover:bg-[#F28C1B] hover:text-[#151110] text-[#F6EBD9] font-bold text-sm flex items-center justify-center gap-2.5 transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.86-3c-.98.66-2.23 1.06-3.42 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              </svg>
              {language === 'es' ? 'Continuar con Google' : 'Continue with Google'}
            </button>
          </div>
        ) : (
          <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
            {/* Profile & Loyalty Banner */}
            <div className="bg-[#151110] text-[#F6EBD9] rounded-xl p-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-base font-bold truncate">
                  {userProfile?.displayName || user.displayName}
                </div>
                <div className="text-xs text-[#B8B2A8] truncate">{user.email}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="tabular-price text-xl font-bold text-[#F28C1B]">
                  {userProfile?.loyaltyPoints ?? 0} pts
                </div>
                <div className="text-[11px] text-[#B8B2A8] capitalize">
                  {userProfile?.loyaltyTier === 'leyenda'
                    ? 'Leyenda 1991'
                    : userProfile?.loyaltyTier || 'vecino'}
                </div>
              </div>
            </div>

            {/* Quick Account Shortcuts */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('tracker');
                  onClose();
                }}
                className="py-2.5 px-3 rounded-xl bg-white border border-[#E5E2DC] text-xs font-semibold text-[#18181B] hover:border-[#18181B]"
              >
                {language === 'es' ? 'Mis Pedidos' : 'My Orders'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('loyalty');
                  onClose();
                }}
                className="py-2.5 px-3 rounded-xl bg-white border border-[#E5E2DC] text-xs font-semibold text-[#18181B] hover:border-[#18181B]"
              >
                Club MIX
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('reservations');
                  onClose();
                }}
                className="py-2.5 px-3 rounded-xl bg-white border border-[#E5E2DC] text-xs font-semibold text-[#18181B] hover:border-[#18181B]"
              >
                {language === 'es' ? 'Mis Reservas' : 'Reservations'}
              </button>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('kitchen');
                  onClose();
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#C8321E]/10 border border-[#C8321E]/30 text-[#C8321E] text-xs font-bold inline-flex items-center justify-center gap-2 hover:bg-[#C8321E] hover:text-white transition-colors"
              >
                <ChefHat className="w-4 h-4" />
                {language === 'es'
                  ? 'Abrir Panel de Cocina y Configuración (Admin)'
                  : 'Open Kitchen & Store Admin Panel'}
              </button>
            )}

            {/* Saved Private Mar del Plata Delivery Details */}
            <form
              onSubmit={handleSaveAddress}
              className="bg-white border border-[#E5E2DC] rounded-xl p-4 space-y-3"
            >
              <div className="text-xs font-bold text-[#18181B]">
                {language === 'es'
                  ? 'Dirección y WhatsApp guardados (Privado)'
                  : 'Saved Delivery Details (Private)'}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#71717A] block mb-1">WhatsApp</label>
                  <input
                    maxLength={VALIDATION_LIMITS.MAX_PHONE}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+54 223 555-1234"
                    className="w-full px-3 py-2 text-xs bg-[#FAFAF8] border border-[#E5E2DC] rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#71717A] block mb-1">Barrio (MdP)</label>
                  <select
                    value={barrio}
                    onChange={(e) => setBarrio(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FAFAF8] border border-[#E5E2DC] rounded-lg"
                  >
                    {storeConfig.deliveryZones.flatMap((z) =>
                      z.barrios.map((b) => (
                        <option key={`${z.id}-${b}`} value={b}>
                          {b}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="text-[11px] text-[#71717A] block mb-1">Calle y altura</label>
                  <input
                    maxLength={140}
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Ej: Alberti 2867"
                    className="w-full px-3 py-2 text-xs bg-[#FAFAF8] border border-[#E5E2DC] rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#71717A] block mb-1">Piso / Depto</label>
                  <input
                    maxLength={40}
                    value={apt}
                    onChange={(e) => setApt(e.target.value)}
                    placeholder="3° A"
                    className="w-full px-3 py-2 text-xs bg-[#FAFAF8] border border-[#E5E2DC] rounded-lg"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 px-4 rounded-lg bg-[#18181B] hover:bg-[#27272A] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                {saving
                  ? language === 'es'
                    ? 'Guardando...'
                    : 'Saving...'
                  : language === 'es'
                  ? 'Guardar dirección'
                  : 'Save Address'}
              </button>
            </form>

            <button
              type="button"
              onClick={async () => {
                await signOut();
                onClose();
              }}
              className="w-full py-2.5 px-4 rounded-xl border border-[#E5E2DC] text-xs font-semibold text-[#52525B] hover:text-[#C8321E] hover:border-[#C8321E] inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              {language === 'es' ? 'Cerrar sesión' : 'Sign Out'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
