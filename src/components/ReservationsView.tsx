import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Loader2, MapPin, Users, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SeatingArea, VALIDATION_LIMITS } from '../types/menu';

const TIME_SLOTS = ['20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00', '23:30'];

function getDefaultDate(): string {
  const d = new Date();
  // If Monday (1), suggest Tuesday
  if (d.getDay() === 1) {
    d.setDate(d.getDate() + 1);
  }
  return d.toISOString().slice(0, 10);
}

export function ReservationsView() {
  const {
    language,
    user,
    userProfile,
    privateContact,
    storeConfig,
    reservations,
    createReservation,
    cancelReservation,
    signInWithGoogle,
    pushToast,
  } = useApp();

  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [date, setDate] = useState(getDefaultDate);
  const [timeSlot, setTimeSlot] = useState('21:00');
  const [partySize, setPartySize] = useState(4);
  const [area, setArea] = useState<SeatingArea>('salon');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (userProfile?.displayName && !guestName) setGuestName(userProfile.displayName);
    if (privateContact?.phone && !guestPhone) setGuestPhone(privateContact.phone);
  }, [userProfile, privateContact, guestName, guestPhone]);

  const isSelectedMonday = (() => {
    if (!date) return false;
    const [y, m, d] = date.split('-').map(Number);
    return new Date(y, m - 1, d).getDay() === 1;
  })();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    if (isSelectedMonday) {
      pushToast(
        language === 'es'
          ? 'Los lunes cerramos. Elegí de martes a domingo.'
          : 'We are closed on Mondays. Please pick Tue–Sun.',
        'error'
      );
      return;
    }
    if (!guestName.trim()) {
      pushToast(
        language === 'es' ? 'Ingresá un nombre para la reserva.' : 'Please enter a guest name.',
        'error'
      );
      return;
    }
    setSubmitting(true);
    try {
      await createReservation({
        guestName,
        guestPhone,
        partySize,
        date,
        timeSlot,
        area,
        notes,
      });
      setNotes('');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Error al reservar', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const totalSeats = storeConfig.dineInAreas.reduce(
    (sum, a) => sum + a.tablesCount * a.seatsPerTable,
    0
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#C25700]">
            Alberti 2867 · Mar del Plata
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-[#18181B]">
            {language === 'es' ? 'Reservá tu Mesa en MIX' : 'Book a Table at MIX'}
          </h1>
          <p className="text-sm text-[#52525B] mt-1">
            {language === 'es'
              ? `${storeConfig.hoursLabelEs} · Capacidad estimada: ${totalSeats} cubiertos configurables desde el panel.`
              : `${storeConfig.hoursLabelEn} · Configured seating capacity: ${totalSeats} seats.`}
          </p>
        </div>
      </div>

      {!storeConfig.reservationsEnabled ? (
        <div className="bg-white border border-[#E5E2DC] rounded-2xl p-8 text-center space-y-2">
          <h2 className="text-2xl font-bold text-[#18181B]">
            {language === 'es'
              ? 'Reservas pausadas temporalmente'
              : 'Table reservations are currently paused'}
          </h2>
          <p className="text-sm text-[#52525B]">
            {language === 'es'
              ? `Consultá disponibilidad directa por WhatsApp al ${storeConfig.whatsappPhone}.`
              : `Message us on WhatsApp at ${storeConfig.whatsappPhone} for table availability.`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Booking Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white border border-[#E5E2DC] rounded-2xl p-6 space-y-5"
          >
            {!user && (
              <div className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E5E2DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs text-[#52525B]">
                  {language === 'es'
                    ? 'Iniciá sesión con Google para confirmar y administrar tu reserva.'
                    : 'Sign in with Google to confirm and manage your table booking.'}
                </span>
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="px-4 py-2 rounded-lg bg-[#18181B] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  {language === 'es' ? 'Ingresar con Google' : 'Sign in with Google'}
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-[#18181B] block mb-1.5">
                  {language === 'es' ? 'Fecha (Mar a Dom)' : 'Date (Tue–Sun)'}
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E5E2DC] rounded-xl"
                  />
                </div>
                {isSelectedMonday && (
                  <p className="text-xs text-[#C25700] font-medium mt-1">
                    {language === 'es'
                      ? 'Los lunes cerramos. Elegí otro día.'
                      : 'Closed Mondays. Choose Tue–Sun.'}
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-[#18181B] block mb-1.5">
                  {language === 'es' ? 'Cantidad de personas' : 'Party Size'}
                </label>
                <div className="flex items-center justify-between bg-[#FAFAF8] border border-[#E5E2DC] rounded-xl px-3 py-1.5">
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-[#18181B]">
                    <Users className="w-4 h-4 text-[#71717A]" />
                    <span className="tabular-price font-bold">{partySize}</span>{' '}
                    {language === 'es' ? 'personas' : 'guests'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPartySize((n) => Math.max(1, n - 1))}
                      className="w-8 h-8 rounded-lg bg-white border border-[#E5E2DC] font-semibold"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => setPartySize((n) => Math.min(12, n + 1))}
                      className="w-8 h-8 rounded-lg bg-white border border-[#E5E2DC] font-semibold"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Time Slots */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#18181B] block">
                {language === 'es' ? 'Turno disponible' : 'Available Time Slot'}
              </label>
              <div className="grid grid-cols-4 gap-2">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTimeSlot(slot)}
                    className={`py-2.5 rounded-xl border text-xs font-bold tabular-price transition-colors ${
                      timeSlot === slot
                        ? 'border-[#EE8418] bg-[#EE8418] text-[#141416]'
                        : 'border-[#E5E2DC] bg-white text-[#18181B] hover:border-[#18181B]'
                    }`}
                  >
                    {slot} hs
                  </button>
                ))}
              </div>
            </div>

            {/* Seating Area */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#18181B] block">
                {language === 'es' ? 'Sector preferido' : 'Seating Preference'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {storeConfig.dineInAreas.map((ar) => {
                  const active = area === ar.id;
                  return (
                    <button
                      key={ar.id}
                      type="button"
                      onClick={() => setArea(ar.id)}
                      className={`p-3.5 rounded-xl border text-left transition-colors ${
                        active
                          ? 'border-[#EE8418] bg-[#EE8418]/[0.08]'
                          : 'border-[#E5E2DC] bg-white hover:border-[#A1A1AA]'
                      }`}
                    >
                      <div className="text-sm font-bold text-[#18181B]">
                        {language === 'es' ? ar.nameEs : ar.nameEn}
                      </div>
                      <div className="tabular-price text-xs text-[#71717A] mt-0.5">
                        {ar.tablesCount} mesas · {ar.tablesCount * ar.seatsPerTable} lugares
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Contact Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-[#18181B] block mb-1">
                  {language === 'es' ? 'Nombre de la reserva' : 'Guest Name'}
                </label>
                <input
                  required
                  maxLength={VALIDATION_LIMITS.MAX_CUSTOMER_NAME}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Ej: Lucas Fernández"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E5E2DC] rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#18181B] block mb-1">
                  WhatsApp
                </label>
                <input
                  required
                  maxLength={VALIDATION_LIMITS.MAX_PHONE}
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="+54 223 555-9876"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E5E2DC] rounded-xl"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs font-semibold text-[#18181B]">
                  {language === 'es' ? 'Comentarios (cumpleaños, silla bebé, etc.)' : 'Special Requests'}
                </label>
                <span className="tabular-price text-[11px] text-[#71717A]">
                  {notes.length}/{VALIDATION_LIMITS.MAX_RESERVATION_NOTES}
                </span>
              </div>
              <input
                type="text"
                maxLength={VALIDATION_LIMITS.MAX_RESERVATION_NOTES}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  language === 'es'
                    ? 'Ej: Vamos a pedir 2 Burgers Gigantes para compartir...'
                    : 'E.g., Birthday dinner, high chair needed...'
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E5E2DC] rounded-xl"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || isSelectedMonday}
              className="w-full py-3.5 px-6 rounded-xl bg-[#EE8418] hover:bg-[#D6710F] disabled:opacity-50 text-[#141416] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {language === 'es' ? 'Confirmar Reserva en Alberti 2867' : 'Confirm Table Reservation'}
            </button>
          </form>

          {/* My Reservations Sidebar */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-[#E5E2DC] rounded-2xl p-6 space-y-4">
              <h2 className="text-2xl font-bold text-[#18181B]">
                {language === 'es' ? 'Mis Reservas' : 'My Reservations'}
              </h2>

              {!user ? (
                <p className="text-sm text-[#71717A]">
                  {language === 'es'
                    ? 'Iniciá sesión para ver tus reservas confirmadas.'
                    : 'Sign in to view your upcoming reservations.'}
                </p>
              ) : reservations.length === 0 ? (
                <p className="text-sm text-[#71717A]">
                  {language === 'es'
                    ? 'Aún no tenés mesas reservadas en MIX.'
                    : 'You have no table bookings yet.'}
                </p>
              ) : (
                <div className="space-y-3">
                  {reservations.map((res) => (
                    <div
                      key={res.id}
                      className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E5E2DC] space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="tabular-price font-bold text-[#18181B] inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#C25700]" />
                          {res.date} · {res.timeSlot} hs
                        </span>
                        <span
                          className={`font-semibold capitalize ${
                            res.status === 'confirmed'
                              ? 'text-[#15803D]'
                              : res.status === 'cancelled'
                              ? 'text-[#71717A]'
                              : 'text-[#18181B]'
                          }`}
                        >
                          {res.status === 'confirmed'
                            ? language === 'es'
                              ? 'Confirmada'
                              : 'Confirmed'
                            : res.status === 'cancelled'
                            ? language === 'es'
                              ? 'Cancelada'
                              : 'Cancelled'
                            : res.status}
                        </span>
                      </div>

                      <div className="text-sm font-semibold text-[#18181B]">
                        {res.guestName} · {res.partySize}{' '}
                        {language === 'es' ? 'personas' : 'guests'} ({res.area})
                      </div>

                      {res.notes && (
                        <p className="text-xs text-[#52525B] italic">“{res.notes}”</p>
                      )}

                      {res.status === 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => void cancelReservation(res.id)}
                          className="text-xs font-semibold text-[#71717A] hover:text-[#C25700] inline-flex items-center gap-1 pt-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          {language === 'es' ? 'Cancelar reserva' : 'Cancel booking'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-[#141416] text-white rounded-2xl p-5 space-y-2 text-xs">
              <div className="font-semibold text-sm flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#F59E0B]" />
                Alberti 2867 · Mar del Plata
              </div>
              <p className="text-white/70 leading-relaxed">
                {language === 'es'
                  ? '¿Venís con un grupo de más de 12 personas o evento? Escribinos un día antes por WhatsApp y te preparamos un menú especial.'
                  : 'Planning a party of 12+ guests? Message us a day ahead on WhatsApp and we will prepare a custom group feast.'}
              </p>
              <div className="inline-flex items-center gap-1.5 text-[#F59E0B] pt-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Tolerancia de reserva: 15 minutos
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
