import { AlertCircle, Check, Lock, LogOut, Plus, RefreshCw, ShieldCheck, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { SERVICE_CATEGORIES, formatUzs } from '../data/assets';
import type {
  AdminBookingRecord,
  AdminStatusResponse,
  BarberService,
  BookingStatus,
  ServiceCategory,
} from '../shared/types';

interface AdminModalProps {
  open: boolean;
  onClose: () => void;
  onCatalogUpdated: () => Promise<void>;
}

export function AdminModal({ open, onClose, onCatalogUpdated }: AdminModalProps) {
  // Token kept strictly in React state memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AdminStatusResponse | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<'bookings' | 'services'>('bookings');
  const [bookings, setBookings] = useState<AdminBookingRecord[]>([]);
  const [services, setServices] = useState<BarberService[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // New Service Form
  const [showNewService, setShowNewService] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<ServiceCategory>('Soch oldirish');
  const [newDesc, setNewDesc] = useState('');
  const [newDuration, setNewDuration] = useState('45');
  const [newPrice, setNewPrice] = useState('150000');

  // Inline service price/duration draft map
  const [draftEdits, setDraftEdits] = useState<
    Record<string, { priceUzs: string; durationMinutes: string; name: string }>
  >({});

  const loadAdminStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/status');
      const data = (await res.json()) as AdminStatusResponse;
      setAuthStatus(data);
    } catch {
      setAuthError('Server holatini tekshirib bo‘lmadi.');
    }
  }, []);

  const loadAdminData = useCallback(
    async (bearer: string) => {
      setDataLoading(true);
      setActionError(null);
      try {
        const [bRes, sRes] = await Promise.all([
          fetch('/api/admin/bookings', { headers: { Authorization: `Bearer ${bearer}` } }),
          fetch('/api/admin/services', { headers: { Authorization: `Bearer ${bearer}` } }),
        ]);

        if (bRes.status === 401 || sRes.status === 401) {
          setToken(null);
          setAuthError('Sessiya muddati tugadi. Qayta kiring.');
          return;
        }

        const bJson = (await bRes.json()) as { bookings?: AdminBookingRecord[]; error?: string };
        const sJson = (await sRes.json()) as { services?: BarberService[]; error?: string };

        if (bJson.bookings) setBookings(bJson.bookings);
        if (sJson.services) {
          setServices(sJson.services);
          const nextDrafts: Record<string, { priceUzs: string; durationMinutes: string; name: string }> = {};
          for (const srv of sJson.services) {
            nextDrafts[srv.id] = {
              priceUzs: String(srv.priceUzs),
              durationMinutes: String(srv.durationMinutes),
              name: srv.name,
            };
          }
          setDraftEdits(nextDrafts);
        }
      } catch {
        setActionError('Admin ma’lumotlarini yuklashda xatolik yuz berdi.');
      } finally {
        setDataLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!open) return;
    void loadAdminStatus();
    if (token) {
      void loadAdminData(token);
    }
  }, [open, token, loadAdminStatus, loadAdminData]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleFirstRunSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (password.length < 8) {
      setAuthError('Parol kamida 8 ta belgidan iborat bo‘lishi kerak.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Parollar bir-biriga mos kelmadi.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Admin parolini o‘rnatib bo‘lmadi.');
        await loadAdminStatus();
        return;
      }
      setToken(data.token);
      setPassword('');
      setConfirmPassword('');
    } catch {
      setAuthError('Server bilan aloqa xatoligi.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!password) {
      setAuthError('Admin parolini kiriting.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Kirish rad etildi.');
        return;
      }
      setToken(data.token);
      setPassword('');
    } catch {
      setAuthError('Server bilan aloqa xatoligi.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleUpdateBookingStatus = async (id: string, status: BookingStatus) => {
    if (!token) return;
    setActionError(null);
    const res = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setActionError(data.error || 'Bron holatini yangilab bo‘lmadi.');
      return;
    }
    await loadAdminData(token);
  };

  const handleDeleteBooking = async (id: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await loadAdminData(token);
    }
  };

  const handleSaveService = async (service: BarberService) => {
    if (!token) return;
    const draft = draftEdits[service.id];
    if (!draft) return;
    setActionError(null);

    const res = await fetch(`/api/admin/services/${encodeURIComponent(service.id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: draft.name,
        priceUzs: Number(draft.priceUzs),
        durationMinutes: Number(draft.durationMinutes),
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setActionError(data.error || 'Xizmatni saqlashda xatolik yuz berdi.');
      return;
    }
    await loadAdminData(token);
    await onCatalogUpdated();
  };

  const handleToggleServiceActive = async (service: BarberService) => {
    if (!token) return;
    const res = await fetch(`/api/admin/services/${encodeURIComponent(service.id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ active: !service.active }),
    });
    if (res.ok) {
      await loadAdminData(token);
      await onCatalogUpdated();
    }
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setActionError(null);

    const res = await fetch('/api/admin/services', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: newName,
        category: newCategory,
        description: newDesc,
        durationMinutes: Number(newDuration),
        priceUzs: Number(newPrice),
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setActionError(data.error || 'Yangi xizmat qo‘shib bo‘lmadi.');
      return;
    }
    setNewName('');
    setNewDesc('');
    setShowNewService(false);
    await loadAdminData(token);
    await onCatalogUpdated();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Barber Pro Admin Panel"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden border border-white/15 bg-[#0D0D10]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#D4AF37]" />
            <h2 className="font-display text-2xl font-semibold text-[#F8F6F1]">
              Admin Boshqaruv Paneli
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {token && (
              <button
                type="button"
                onClick={() => {
                  setToken(null);
                  setBookings([]);
                }}
                className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 text-xs text-[#F8F6F1]/75 hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Chiqish</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="inline-flex h-9 w-9 items-center justify-center border border-white/15 text-[#F8F6F1] hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {!token ? (
            <div className="mx-auto max-w-md py-8">
              <div className="border border-white/10 bg-[#121215] p-7">
                <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-[#D4AF37] uppercase">
                  <Lock className="h-4 w-4" />
                  <span>Server himoyalangan kirish</span>
                </div>

                {authStatus?.mode === 'unclaimed' ? (
                  <form onSubmit={handleFirstRunSetup} className="mt-4 space-y-4">
                    <h3 className="font-display text-2xl font-semibold text-[#F8F6F1]">
                      Birinchi ishga tushirish: Parol o‘rnating
                    </h3>
                    <p className="text-xs leading-relaxed text-[#F8F6F1]/65">
                      Serverda hali admin paroli o‘rnatilmagan. Xizmatlar, narxlar va mijoz bronlarini boshqarish uchun kamida 8 ta belgidan iborat parol yarating.
                    </p>

                    {authError && (
                      <div className="flex items-start gap-2 border border-red-500/40 bg-red-950/35 p-3 text-xs text-red-200">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{authError}</span>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs text-[#F8F6F1]/75">Yangi parol</label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="mt-1.5 w-full border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-sm text-[#F8F6F1] focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#F8F6F1]/75">Parolni tasdiqlang</label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="mt-1.5 w-full border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-sm text-[#F8F6F1] focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full bg-[#D4AF37] py-3 text-xs font-semibold tracking-wider text-[#09090B] uppercase hover:bg-[#E2C25B] cursor-pointer"
                    >
                      {authLoading ? 'Saqlanmoqda...' : 'Admin parolini o‘rnatish'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleLogin} className="mt-4 space-y-4">
                    <h3 className="font-display text-2xl font-semibold text-[#F8F6F1]">
                      Administrator kirishi
                    </h3>
                    <p className="text-xs leading-relaxed text-[#F8F6F1]/65">
                      Bronlar, mijoz telefon raqamlari va narxlarni boshqarish uchun admin parolini kiriting.
                    </p>

                    {authError && (
                      <div className="flex items-start gap-2 border border-red-500/40 bg-red-950/35 p-3 text-xs text-red-200">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{authError}</span>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs text-[#F8F6F1]/75">Admin paroli</label>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="mt-1.5 w-full border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-sm text-[#F8F6F1] focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full bg-[#D4AF37] py-3 text-xs font-semibold tracking-wider text-[#09090B] uppercase hover:bg-[#E2C25B] cursor-pointer"
                    >
                      {authLoading ? 'Tekshirilmoqda...' : 'Kirish'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Admin Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('bookings')}
                    className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer ${
                      activeTab === 'bookings'
                        ? 'bg-[#D4AF37] text-[#09090B]'
                        : 'border border-white/15 text-[#F8F6F1]/75 hover:text-[#F8F6F1]'
                    }`}
                  >
                    Bronlar ({bookings.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('services')}
                    className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer ${
                      activeTab === 'services'
                        ? 'bg-[#D4AF37] text-[#09090B]'
                        : 'border border-white/15 text-[#F8F6F1]/75 hover:text-[#F8F6F1]'
                    }`}
                  >
                    Xizmatlar va narxlar ({services.length})
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => void loadAdminData(token)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#D4AF37] hover:underline cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
                  <span>Yangilash</span>
                </button>
              </div>

              {actionError && (
                <div className="flex items-start gap-2 border border-red-500/40 bg-red-950/35 p-3 text-xs text-red-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{actionError}</span>
                </div>
              )}

              {/* Bookings Management Tab */}
              {activeTab === 'bookings' && (
                <div>
                  {bookings.length === 0 ? (
                    <div className="border border-white/10 bg-[#121215] p-10 text-center text-sm text-[#F8F6F1]/65">
                      Serverda hali bronlar mavjud emas.
                    </div>
                  ) : (
                    <div className="overflow-x-auto border border-white/10">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-white/10 bg-[#121215] text-[#F8F6F1]/60 uppercase">
                          <tr>
                            <th className="px-4 py-3">Bron</th>
                            <th className="px-4 py-3">Sana va vaqt</th>
                            <th className="px-4 py-3">Mijoz & Telefon</th>
                            <th className="px-4 py-3">Xizmat & Usta</th>
                            <th className="px-4 py-3">Holat</th>
                            <th className="px-4 py-3 text-right">Amallar</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 bg-[#09090B]">
                          {bookings.map((b) => (
                            <tr key={b.id} className="hover:bg-[#121215]/60">
                              <td className="px-4 py-3.5 font-mono text-[#D4AF37] tabular-nums">
                                {b.bookingRef}
                              </td>
                              <td className="px-4 py-3.5 font-mono tabular-nums">
                                {b.date} · {b.time}
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="font-medium text-[#F8F6F1]">{b.clientName}</div>
                                <div className="font-mono text-[#F8F6F1]/70 tabular-nums">
                                  {b.clientPhone}
                                </div>
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="text-[#F8F6F1]">{b.serviceName}</div>
                                <div className="text-[#F8F6F1]/60">
                                  {b.barberName} · {formatUzs(b.servicePriceUzs)}
                                </div>
                              </td>
                              <td className="px-4 py-3.5">
                                <span
                                  className={
                                    b.status === 'confirmed'
                                      ? 'text-emerald-400'
                                      : b.status === 'completed'
                                        ? 'text-[#D4AF37]'
                                        : 'text-red-400'
                                  }
                                >
                                  {b.status === 'confirmed'
                                    ? 'Tasdiqlangan'
                                    : b.status === 'completed'
                                      ? 'Yakunlangan'
                                      : 'Bekor qilingan'}
                                </span>
                              </td>
                              <td className="px-4 py-3.5 text-right">
                                <div className="inline-flex items-center gap-2">
                                  {b.status === 'confirmed' && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => void handleUpdateBookingStatus(b.id, 'completed')}
                                        className="border border-[#D4AF37]/40 px-2.5 py-1 text-[11px] text-[#D4AF37] hover:bg-[#D4AF37]/15 cursor-pointer"
                                      >
                                        Yakunlash
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => void handleUpdateBookingStatus(b.id, 'cancelled')}
                                        className="border border-red-500/40 px-2.5 py-1 text-[11px] text-red-300 hover:bg-red-500/15 cursor-pointer"
                                      >
                                        Bekor qilish
                                      </button>
                                    </>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteBooking(b.id)}
                                    aria-label="Bronni o‘chirish"
                                    className="p-1 text-[#F8F6F1]/45 hover:text-red-400 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Services & Prices Management Tab */}
              {activeTab === 'services' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[#F8F6F1]/65">
                      Narx yoki davomiylikni o‘zgartirib, “Saqlash” tugmasini bosing — o‘zgarish saytda darhol aks etadi.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowNewService((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#09090B] uppercase hover:bg-[#E2C25B] cursor-pointer shrink-0"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Yangi xizmat</span>
                    </button>
                  </div>

                  {showNewService && (
                    <form
                      onSubmit={handleCreateService}
                      className="grid gap-4 border border-[#D4AF37]/40 bg-[#121215] p-5 sm:grid-cols-2"
                    >
                      <div>
                        <label className="block text-xs text-[#F8F6F1]/70">Xizmat nomi</label>
                        <input
                          type="text"
                          required
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          className="mt-1 w-full border border-white/15 bg-[#09090B] px-3 py-2 text-sm text-[#F8F6F1]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#F8F6F1]/70">Toifa</label>
                        <select
                          value={newCategory}
                          onChange={(e) => setNewCategory(e.target.value as ServiceCategory)}
                          className="mt-1 w-full border border-white/15 bg-[#09090B] px-3 py-2 text-sm text-[#F8F6F1]"
                        >
                          {SERVICE_CATEGORIES.filter((c) => c !== 'Barchasi').map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-[#F8F6F1]/70">Narxi (so‘m)</label>
                        <input
                          type="number"
                          min={10000}
                          step={5000}
                          required
                          value={newPrice}
                          onChange={(e) => setNewPrice(e.target.value)}
                          className="mt-1 w-full border border-white/15 bg-[#09090B] px-3 py-2 font-mono text-sm text-[#F8F6F1]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#F8F6F1]/70">Davomiyligi (daqiqa)</label>
                        <input
                          type="number"
                          min={10}
                          max={240}
                          required
                          value={newDuration}
                          onChange={(e) => setNewDuration(e.target.value)}
                          className="mt-1 w-full border border-white/15 bg-[#09090B] px-3 py-2 font-mono text-sm text-[#F8F6F1]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs text-[#F8F6F1]/70">Tavsif</label>
                        <input
                          type="text"
                          required
                          minLength={10}
                          value={newDesc}
                          onChange={(e) => setNewDesc(e.target.value)}
                          className="mt-1 w-full border border-white/15 bg-[#09090B] px-3 py-2 text-sm text-[#F8F6F1]"
                        />
                      </div>
                      <div className="flex justify-end gap-2 sm:col-span-2">
                        <button
                          type="button"
                          onClick={() => setShowNewService(false)}
                          className="border border-white/15 px-4 py-2 text-xs text-[#F8F6F1] cursor-pointer"
                        >
                          Bekor qilish
                        </button>
                        <button
                          type="submit"
                          className="bg-[#D4AF37] px-5 py-2 text-xs font-semibold text-[#09090B] uppercase cursor-pointer"
                        >
                          Qo‘shish
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="divide-y divide-white/10 border border-white/10 bg-[#121215]">
                    {services.map((srv) => {
                      const draft = draftEdits[srv.id] || {
                        name: srv.name,
                        priceUzs: String(srv.priceUzs),
                        durationMinutes: String(srv.durationMinutes),
                      };
                      return (
                        <div
                          key={srv.id}
                          className="grid items-center gap-4 p-4 sm:grid-cols-12"
                        >
                          <div className="sm:col-span-5">
                            <input
                              type="text"
                              value={draft.name}
                              onChange={(e) =>
                                setDraftEdits((prev) => ({
                                  ...prev,
                                  [srv.id]: { ...draft, name: e.target.value },
                                }))
                              }
                              className="w-full border border-white/10 bg-[#09090B] px-3 py-2 text-sm text-[#F8F6F1]"
                            />
                            <p className="mt-1 text-[11px] text-[#F8F6F1]/50">{srv.category}</p>
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[10px] text-[#F8F6F1]/50 uppercase">
                              Narx (so‘m)
                            </label>
                            <input
                              type="number"
                              min={10000}
                              step={5000}
                              value={draft.priceUzs}
                              onChange={(e) =>
                                setDraftEdits((prev) => ({
                                  ...prev,
                                  [srv.id]: { ...draft, priceUzs: e.target.value },
                                }))
                              }
                              className="mt-1 w-full border border-white/10 bg-[#09090B] px-2.5 py-1.5 font-mono text-xs text-[#D4AF37] tabular-nums"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[10px] text-[#F8F6F1]/50 uppercase">
                              Daqiqa
                            </label>
                            <input
                              type="number"
                              min={10}
                              max={240}
                              value={draft.durationMinutes}
                              onChange={(e) =>
                                setDraftEdits((prev) => ({
                                  ...prev,
                                  [srv.id]: { ...draft, durationMinutes: e.target.value },
                                }))
                              }
                              className="mt-1 w-full border border-white/10 bg-[#09090B] px-2.5 py-1.5 font-mono text-xs text-[#F8F6F1] tabular-nums"
                            />
                          </div>

                          <div className="flex items-center justify-end gap-2 sm:col-span-3">
                            <button
                              type="button"
                              onClick={() => void handleToggleServiceActive(srv)}
                              className={`border px-2.5 py-1.5 text-[11px] cursor-pointer ${
                                srv.active
                                  ? 'border-emerald-500/40 text-emerald-300'
                                  : 'border-white/15 text-[#F8F6F1]/45'
                              }`}
                            >
                              {srv.active ? 'Faol' : 'Nofaol'}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleSaveService(srv)}
                              className="inline-flex items-center gap-1 bg-[#D4AF37] px-3 py-1.5 text-[11px] font-semibold text-[#09090B] hover:bg-[#E2C25B] cursor-pointer"
                            >
                              <Check className="h-3 w-3" />
                              <span>Saqlash</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
