import { AlertCircle, Calendar, CheckCircle2, Clock, RefreshCw, Server, Sparkles, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { formatUzs, getMaxBookingDate, getTodayTashkentDate } from '../data/assets';
import type { BarberProfile, BarberService, PublicBookingSummary } from '../shared/types';

interface BookingSectionProps {
  services: BarberService[];
  barbers: BarberProfile[];
  timeSlots: string[];
  selectedServiceId: string;
  selectedBarberId: string;
  onChangeServiceId: (id: string) => void;
  onChangeBarberId: (id: string) => void;
}

type BookingMode = 'server' | 'demo';

interface ServerReceipt extends PublicBookingSummary {
  cancelToken: string;
}

interface DemoBooking {
  id: string;
  bookingRef: string;
  serviceId: string;
  serviceName: string;
  servicePriceUzs: number;
  durationMinutes: number;
  barberId: string;
  barberName: string;
  date: string;
  time: string;
  clientName: string;
  notes?: string;
  status: 'confirmed' | 'cancelled';
  createdAt: string;
}

const DEMO_STORAGE_KEY = 'barber_pro_demo_bookings_v1';
const SERVER_RECEIPTS_KEY = 'barber_pro_my_receipts_v1';

function readStoredList<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeStoredList<T>(key: string, items: T[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export function BookingSection({
  services,
  barbers,
  timeSlots,
  selectedServiceId,
  selectedBarberId,
  onChangeServiceId,
  onChangeBarberId,
}: BookingSectionProps) {
  const [mode, setMode] = useState<BookingMode>('server');
  const [date, setDate] = useState<string>(getTodayTashkentDate);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [step, setStep] = useState<'form' | 'review' | 'success'>('form');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [serverBookedTimes, setServerBookedTimes] = useState<string[]>([]);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);

  const [demoBookings, setDemoBookings] = useState<DemoBooking[]>(() =>
    readStoredList<DemoBooking>(DEMO_STORAGE_KEY)
  );
  const [serverReceipts, setServerReceipts] = useState<ServerReceipt[]>(() =>
    readStoredList<ServerReceipt>(SERVER_RECEIPTS_KEY)
  );
  const [lastBookedRef, setLastBookedRef] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const minDate = getTodayTashkentDate();
  const maxDate = getMaxBookingDate();

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) || services[0],
    [services, selectedServiceId]
  );

  const selectedBarber = useMemo(
    () => barbers.find((b) => b.id === selectedBarberId) || barbers[0],
    [barbers, selectedBarberId]
  );

  const fetchAvailability = useCallback(async () => {
    if (mode !== 'server' || !selectedBarber?.id || !date) return;
    setLoadingAvailability(true);
    setAvailabilityError(null);
    try {
      const res = await fetch(
        `/api/availability?barberId=${encodeURIComponent(selectedBarber.id)}&date=${encodeURIComponent(date)}`
      );
      const data = (await res.json()) as { bookedTimes?: string[]; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Bo‘sh vaqtlarni yuklab bo‘lmadi.');
      }
      setServerBookedTimes(Array.isArray(data.bookedTimes) ? data.bookedTimes : []);
    } catch (err) {
      setAvailabilityError(
        err instanceof Error ? err.message : 'Server bilan aloqa o‘rnatilmadi.'
      );
    } finally {
      setLoadingAvailability(false);
    }
  }, [mode, selectedBarber?.id, date]);

  useEffect(() => {
    void fetchAvailability();
  }, [fetchAvailability]);

  const occupiedTimes = useMemo(() => {
    if (mode === 'server') {
      return new Set(serverBookedTimes);
    }
    return new Set(
      demoBookings
        .filter(
          (b) => b.barberId === selectedBarber?.id && b.date === date && b.status === 'confirmed'
        )
        .map((b) => b.time)
    );
  }, [mode, serverBookedTimes, demoBookings, selectedBarber?.id, date]);

  // Clear selected time if it becomes occupied when switching barber/date/mode
  useEffect(() => {
    if (selectedTime && occupiedTimes.has(selectedTime)) {
      setSelectedTime('');
    }
  }, [occupiedTimes, selectedTime]);

  const validateAndOpenReview = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!selectedService) {
      setFormError('Iltimos, xizmat turini tanlang.');
      return;
    }
    if (!selectedBarber) {
      setFormError('Iltimos, sartaroshni tanlang.');
      return;
    }
    if (!date || date < minDate) {
      setFormError('Iltimos, bugungi yoki kelgusi sanani tanlang.');
      return;
    }
    if (!selectedTime) {
      setFormError('Iltimos, bo‘sh vaqtlardan birini tanlang.');
      return;
    }
    if (occupiedTimes.has(selectedTime)) {
      setFormError('Tanlangan vaqt band. Iltimos, boshqa vaqt tanlang.');
      return;
    }
    const cleanName = clientName.trim();
    if (cleanName.length < 2) {
      setFormError('Ismingiz kamida 2 ta harfdan iborat bo‘lishi kerak.');
      return;
    }
    const cleanPhone = clientPhone.replace(/[\s\-()]/g, '');
    if (!/^\+?[0-9]{9,15}$/.test(cleanPhone)) {
      setFormError('Telefon raqamingizni to‘g‘ri kiriting (masalan: +998 90 123 45 67).');
      return;
    }

    setStep('review');
  };

  const confirmBooking = async () => {
    if (!selectedService || !selectedBarber) return;
    setSubmitting(true);
    setFormError(null);

    if (mode === 'demo') {
      const ref = `DEMO-${Math.floor(1000 + Math.random() * 9000)}`;
      const newDemo: DemoBooking = {
        id: crypto.randomUUID(),
        bookingRef: ref,
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        servicePriceUzs: selectedService.priceUzs,
        durationMinutes: selectedService.durationMinutes,
        barberId: selectedBarber.id,
        barberName: selectedBarber.name,
        date,
        time: selectedTime,
        clientName: clientName.trim(),
        notes: notes.trim() || undefined,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      };
      const updated = [newDemo, ...demoBookings];
      setDemoBookings(updated);
      writeStoredList(DEMO_STORAGE_KEY, updated);
      setLastBookedRef(ref);
      setSelectedTime('');
      setNotes('');
      setStep('success');
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: selectedService.id,
          barberId: selectedBarber.id,
          date,
          time: selectedTime,
          clientName: clientName.trim(),
          clientPhone: clientPhone.trim(),
          notes: notes.trim(),
        }),
      });
      const data = (await res.json()) as {
        booking?: PublicBookingSummary;
        cancelToken?: string;
        error?: string;
      };

      if (!res.ok || !data.booking || !data.cancelToken) {
        if (res.status === 409) {
          await fetchAvailability();
          setSelectedTime('');
        }
        setFormError(data.error || 'Bronni saqlashda xatolik yuz berdi.');
        setStep('form');
        return;
      }

      const receipt: ServerReceipt = {
        ...data.booking,
        cancelToken: data.cancelToken,
      };
      const updatedReceipts = [receipt, ...serverReceipts];
      setServerReceipts(updatedReceipts);
      writeStoredList(SERVER_RECEIPTS_KEY, updatedReceipts);
      setLastBookedRef(receipt.bookingRef);
      setSelectedTime('');
      setNotes('');
      setStep('success');
      await fetchAvailability();
    } catch {
      setFormError('Server bilan aloqada xatolik yuz berdi. Qayta urinib ko‘ring.');
      setStep('form');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelDemo = (id: string) => {
    const updated = demoBookings.map((item) =>
      item.id === id ? { ...item, status: 'cancelled' as const } : item
    );
    setDemoBookings(updated);
    writeStoredList(DEMO_STORAGE_KEY, updated);
  };

  const handleRemoveDemo = (id: string) => {
    const updated = demoBookings.filter((item) => item.id !== id);
    setDemoBookings(updated);
    writeStoredList(DEMO_STORAGE_KEY, updated);
  };

  const handleCancelServer = async (receipt: ServerReceipt) => {
    setCancellingId(receipt.id);
    try {
      const res = await fetch('/api/bookings/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingRef: receipt.bookingRef,
          cancelToken: receipt.cancelToken,
        }),
      });
      if (res.ok) {
        const updated = serverReceipts.map((item) =>
          item.id === receipt.id ? { ...item, status: 'cancelled' as const } : item
        );
        setServerReceipts(updated);
        writeStoredList(SERVER_RECEIPTS_KEY, updated);
        await fetchAvailability();
      }
    } finally {
      setCancellingId(null);
    }
  };

  const activeSavedList = mode === 'server' ? serverReceipts : demoBookings;

  return (
    <section id="booking" className="border-b border-white/10 bg-[#0D0D10] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.22em] text-[#D4AF37] uppercase">
              Uchrashuv belgilash
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-[#F8F6F1] sm:text-4xl">
              Onlayn navbat va vaqt band qilish
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-[#F8F6F1]/70">
              Server rejimida barcha bronlar himoyalangan bazada saqlanadi va ikki mijoz bir vaqtni band qilishining oldi avtomatik olinadi. Sinov uchun Demo rejimidan ham foydalanishingiz mumkin.
            </p>
          </div>

          {/* Mode Segmented Toggle */}
          <div
            role="group"
            aria-label="Bron rejimi"
            className="inline-flex border border-white/15 bg-[#121215] p-1 shrink-0"
          >
            <button
              type="button"
              onClick={() => {
                setMode('server');
                setStep('form');
                setFormError(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'server'
                  ? 'bg-[#D4AF37] text-[#09090B]'
                  : 'text-[#F8F6F1]/75 hover:text-[#F8F6F1]'
              }`}
            >
              <Server className="h-3.5 w-3.5" />
              <span>Server rejimi</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('demo');
                setStep('form');
                setFormError(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'demo'
                  ? 'bg-[#D4AF37] text-[#09090B]'
                  : 'text-[#F8F6F1]/75 hover:text-[#F8F6F1]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Demo rejimi</span>
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          {/* Left: Interactive Booking Form / Review / Confirmation */}
          <div className="border border-white/10 bg-[#121215] p-6 sm:p-8 lg:col-span-7">
            {step === 'form' && (
              <form onSubmit={validateAndOpenReview} noValidate className="space-y-7">
                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 border border-red-500/40 bg-red-950/35 p-4 text-sm text-red-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="booking-service" className="block text-xs font-medium tracking-wider text-[#F8F6F1]/75 uppercase">
                      1. Xizmat turi
                    </label>
                    <select
                      id="booking-service"
                      value={selectedService?.id || ''}
                      onChange={(e) => onChangeServiceId(e.target.value)}
                      className="mt-2 w-full border border-white/15 bg-[#09090B] px-3.5 py-3 text-sm text-[#F8F6F1] focus:border-[#D4AF37] focus:outline-none"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} — {formatUzs(s.priceUzs)} ({s.durationMinutes} daq)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="booking-barber" className="block text-xs font-medium tracking-wider text-[#F8F6F1]/75 uppercase">
                      2. Sartarosh
                    </label>
                    <select
                      id="booking-barber"
                      value={selectedBarber?.id || ''}
                      onChange={(e) => onChangeBarberId(e.target.value)}
                      className="mt-2 w-full border border-white/15 bg-[#09090B] px-3.5 py-3 text-sm text-[#F8F6F1] focus:border-[#D4AF37] focus:outline-none"
                    >
                      {barbers.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} ({b.role})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Date & Time Slots */}
                <div className="grid gap-5 sm:grid-cols-12">
                  <div className="sm:col-span-5">
                    <label htmlFor="booking-date" className="block text-xs font-medium tracking-wider text-[#F8F6F1]/75 uppercase">
                      3. Sana
                    </label>
                    <div className="relative mt-2">
                      <Calendar className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#D4AF37]" />
                      <input
                        id="booking-date"
                        type="date"
                        min={minDate}
                        max={maxDate}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full border border-white/15 bg-[#09090B] py-3 pr-3 pl-10 font-mono text-sm text-[#F8F6F1] tabular-nums focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-7">
                    <div className="flex items-center justify-between">
                      <span className="block text-xs font-medium tracking-wider text-[#F8F6F1]/75 uppercase">
                        4. Bo‘sh vaqt
                      </span>
                      {mode === 'server' && (
                        <button
                          type="button"
                          onClick={() => void fetchAvailability()}
                          className="inline-flex items-center gap-1 text-xs text-[#D4AF37] hover:underline cursor-pointer"
                        >
                          <RefreshCw className={`h-3 w-3 ${loadingAvailability ? 'animate-spin' : ''}`} />
                          <span>Yangilash</span>
                        </button>
                      )}
                    </div>

                    {availabilityError && mode === 'server' && (
                      <p className="mt-2 text-xs text-amber-300">{availabilityError}</p>
                    )}

                    <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {timeSlots.map((slot) => {
                        const isOccupied = occupiedTimes.has(slot);
                        const isSelected = selectedTime === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={isOccupied}
                            onClick={() => setSelectedTime(slot)}
                            className={`flex flex-col items-center justify-center border py-2.5 font-mono text-xs tabular-nums transition-colors ${
                              isOccupied
                                ? 'cursor-not-allowed border-white/8 bg-[#09090B]/60 text-[#F8F6F1]/30 line-through'
                                : isSelected
                                  ? 'cursor-pointer border-[#D4AF37] bg-[#D4AF37] font-semibold text-[#09090B]'
                                  : 'cursor-pointer border-white/15 bg-[#09090B] text-[#F8F6F1] hover:border-[#D4AF37]/60'
                            }`}
                          >
                            <span>{slot}</span>
                            {isOccupied && (
                              <span className="mt-0.5 font-sans text-[10px] no-underline">Band</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Client Details */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="client-name" className="block text-xs font-medium tracking-wider text-[#F8F6F1]/75 uppercase">
                      5. Ismingiz
                    </label>
                    <input
                      id="client-name"
                      type="text"
                      required
                      maxLength={80}
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Masalan: Jasur Toshmatov"
                      className="mt-2 w-full border border-white/15 bg-[#09090B] px-3.5 py-3 text-sm text-[#F8F6F1] placeholder:text-[#F8F6F1]/35 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="client-phone" className="block text-xs font-medium tracking-wider text-[#F8F6F1]/75 uppercase">
                      6. Telefon raqami
                    </label>
                    <input
                      id="client-phone"
                      type="tel"
                      required
                      maxLength={25}
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                      className="mt-2 w-full border border-white/15 bg-[#09090B] px-3.5 py-3 font-mono text-sm text-[#F8F6F1] placeholder:text-[#F8F6F1]/35 tabular-nums focus:border-[#D4AF37] focus:outline-none"
                    />
                    <p className="mt-1.5 text-[11px] text-[#F8F6F1]/45">
                      Telefon raqamingiz omma uchun yopiq saqlanadi, faqat administratorga ko‘rinadi.
                    </p>
                  </div>
                </div>

                <div>
                  <label htmlFor="client-notes" className="block text-xs font-medium tracking-wider text-[#F8F6F1]/75 uppercase">
                    Qo‘shimcha izoh (ixtiyoriy)
                  </label>
                  <input
                    id="client-notes"
                    type="text"
                    maxLength={200}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Masalan: Qisqa fade yoki soqol konturi haqida istak"
                    className="mt-2 w-full border border-white/15 bg-[#09090B] px-3.5 py-3 text-sm text-[#F8F6F1] placeholder:text-[#F8F6F1]/35 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs text-[#F8F6F1]/55">Tanlangan xizmat qiymati</p>
                    <p className="font-mono text-xl font-semibold text-[#D4AF37] tabular-nums">
                      {selectedService ? formatUzs(selectedService.priceUzs) : '—'}
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="bg-[#D4AF37] px-7 py-3.5 text-xs font-semibold tracking-wider text-[#09090B] uppercase transition-colors hover:bg-[#E2C25B] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Ma’lumotlarni tekshirish
                  </button>
                </div>
              </form>
            )}

            {/* Pre-Confirmation Review Summary */}
            {step === 'review' && selectedService && selectedBarber && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-medium tracking-[0.2em] text-[#D4AF37] uppercase">
                    Tasdiqlashdan oldin tekshiring
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-[#F8F6F1]">
                    Uchrashuv tafsilotlari
                  </h3>
                </div>

                <dl className="divide-y divide-white/10 border-t border-b border-white/10 text-sm">
                  <div className="flex justify-between gap-4 py-3.5">
                    <dt className="text-[#F8F6F1]/60">Rejim</dt>
                    <dd className="font-medium text-[#D4AF37]">
                      {mode === 'server' ? 'Server (Real bron)' : 'Demo rejim (Lokal)'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3.5">
                    <dt className="text-[#F8F6F1]/60">Xizmat</dt>
                    <dd className="text-right font-medium text-[#F8F6F1]">
                      {selectedService.name} ({selectedService.durationMinutes} daqiqa)
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3.5">
                    <dt className="text-[#F8F6F1]/60">Sartarosh</dt>
                    <dd className="font-medium text-[#F8F6F1]">{selectedBarber.name}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3.5">
                    <dt className="text-[#F8F6F1]/60">Sana va vaqt</dt>
                    <dd className="font-mono text-[#F8F6F1] tabular-nums">
                      {date} · {selectedTime}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3.5">
                    <dt className="text-[#F8F6F1]/60">Mijoz</dt>
                    <dd className="font-medium text-[#F8F6F1]">{clientName.trim()}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3.5">
                    <dt className="text-[#F8F6F1]/60">Telefon</dt>
                    <dd className="font-mono text-[#F8F6F1] tabular-nums">{clientPhone.trim()}</dd>
                  </div>
                  {notes.trim() && (
                    <div className="flex justify-between gap-4 py-3.5">
                      <dt className="text-[#F8F6F1]/60">Izoh</dt>
                      <dd className="text-right text-[#F8F6F1]/85">{notes.trim()}</dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-4 py-4">
                    <dt className="text-[#F8F6F1]/60">Namunaviy narx</dt>
                    <dd className="font-mono text-lg font-semibold text-[#D4AF37] tabular-nums">
                      {formatUzs(selectedService.priceUzs)}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setStep('form')}
                    className="border border-white/20 px-6 py-3 text-xs font-semibold tracking-wider text-[#F8F6F1] uppercase transition-colors hover:border-white/40 cursor-pointer"
                  >
                    Orqaga (O‘zgartirish)
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void confirmBooking()}
                    className="bg-[#D4AF37] px-7 py-3 text-xs font-semibold tracking-wider text-[#09090B] uppercase transition-colors hover:bg-[#E2C25B] disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? 'Saqlanmoqda...' : 'Bronni tasdiqlash'}
                  </button>
                </div>
              </div>
            )}

            {/* Confirmation Success State */}
            {step === 'success' && (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#D4AF37]" />
                <p className="mt-4 text-xs tracking-[0.2em] text-[#D4AF37] uppercase">
                  {mode === 'server' ? 'Serverda tasdiqlandi' : 'Demo bron saqlandi'}
                </p>
                <h3 className="mt-2 font-display text-3xl font-semibold text-[#F8F6F1]">
                  Uchrashuvingiz muvaffaqiyatli belgilandi
                </h3>
                {lastBookedRef && (
                  <p className="mt-3 font-mono text-sm text-[#F8F6F1]/80 tabular-nums">
                    Bron raqami: <strong className="text-[#D4AF37]">{lastBookedRef}</strong>
                  </p>
                )}
                <p className="mx-auto mt-3 max-w-md text-sm text-[#F8F6F1]/65">
                  Tanlangan vaqt band qilindi. O‘ng tarafdagi ro‘yxatdan bron holatini ko‘rishingiz yoki kerak bo‘lsa bekor qilishingiz mumkin.
                </p>
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="mt-8 bg-[#D4AF37] px-7 py-3 text-xs font-semibold tracking-wider text-[#09090B] uppercase transition-colors hover:bg-[#E2C25B] cursor-pointer"
                >
                  Yana uchrashuv belgilash
                </button>
              </div>
            )}
          </div>

          {/* Right: User's Saved / Active Bookings with Cancel Control */}
          <div className="flex flex-col border border-white/10 bg-[#121215] p-6 sm:p-8 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#F8F6F1]">
                  {mode === 'server' ? 'Mening server bronlarim' : 'Demo uchrashuvlar'}
                </h3>
                <p className="mt-1 text-xs text-[#F8F6F1]/55">
                  {mode === 'server'
                    ? 'Faqat siz yaratgan bronlar ko‘rinadi (telefon raqamlar yashirin)'
                    : 'Demo rejimida saqlangan va bekor qilinadigan lokal bronlar'}
                </p>
              </div>
              <Clock className="h-5 w-5 text-[#D4AF37]/70 shrink-0" />
            </div>

            {activeSavedList.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                <p className="text-sm text-[#F8F6F1]/60">
                  Hozircha saqlangan uchrashuvlar yo‘q.
                </p>
                <p className="mt-1 text-xs text-[#F8F6F1]/40">
                  Chap tarafdagi forma orqali vaqt tanlab bron yarating.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4 overflow-y-auto max-h-[460px] pr-1">
                {activeSavedList.map((item) => {
                  const isCancelled = item.status === 'cancelled';
                  return (
                    <div
                      key={item.id}
                      className={`border p-4 transition-colors ${
                        isCancelled
                          ? 'border-white/8 bg-[#09090B]/50 opacity-65'
                          : 'border-white/12 bg-[#09090B]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono text-[#D4AF37] tabular-nums">
                          {item.bookingRef}
                        </span>
                        <span
                          className={
                            isCancelled ? 'text-red-400' : 'text-emerald-400'
                          }
                        >
                          {isCancelled ? 'Bekor qilingan' : 'Tasdiqlangan'}
                        </span>
                      </div>

                      <h4 className="mt-2 font-display text-xl font-semibold text-[#F8F6F1]">
                        {item.serviceName}
                      </h4>
                      <p className="mt-1 text-xs text-[#F8F6F1]/70">
                        Usta: {item.barberName} · Mijoz: {item.clientName}
                      </p>

                      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                        <span className="font-mono text-xs text-[#F8F6F1]/85 tabular-nums">
                          {item.date} · {item.time}
                        </span>

                        {!isCancelled ? (
                          <button
                            type="button"
                            disabled={cancellingId === item.id}
                            onClick={() => {
                              if (mode === 'server') {
                                void handleCancelServer(item as ServerReceipt);
                              } else {
                                handleCancelDemo(item.id);
                              }
                            }}
                            className="border border-red-400/40 px-3 py-1.5 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20 cursor-pointer"
                          >
                            {cancellingId === item.id ? 'Bekor qilinmoqda...' : 'Bekor qilish'}
                          </button>
                        ) : mode === 'demo' ? (
                          <button
                            type="button"
                            onClick={() => handleRemoveDemo(item.id)}
                            aria-label="Ro‘yxatdan o‘chirish"
                            className="inline-flex items-center gap-1 text-xs text-[#F8F6F1]/45 hover:text-[#F8F6F1] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>O‘chirish</span>
                          </button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
