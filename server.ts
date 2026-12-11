import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import type {
  AdminBookingRecord,
  BarberProfile,
  BarberService,
  BookingStatus,
  PublicBookingSummary,
  ServiceCategory,
} from './src/shared/types.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'barber_pro_store.json');
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

export const WORK_TIME_SLOTS = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
] as const;

const VALID_CATEGORIES = new Set<ServiceCategory>([
  'Soch oldirish',
  'Soqol parvarishi',
  'Soch va soqol kompleksi',
  'Bolalar soch oldirishi',
  'Maxsus premium xizmatlar',
]);

interface StoredBooking extends AdminBookingRecord {
  cancelTokenHash: string;
}

interface StoreData {
  adminPasswordHash: string | null;
  services: BarberService[];
  barbers: BarberProfile[];
  bookings: StoredBooking[];
}

const DEFAULT_BARBERS: BarberProfile[] = [
  {
    id: 'azizbek',
    name: 'Azizbek Karimov',
    role: 'Asoschi va Bosh Sartarosh',
    experienceYears: 10,
    specialty: 'Klassik qaychi va Executive uslubi',
    bio: 'Londondagi Vidal Sassoon va Istanbul akademiyalarida malaka oshirgan. Yuz tuzilishiga mos individual soch turmagi yaratish bo‘yicha 10 yillik tajribaga ega.',
    languages: ['O‘zbek', 'Rus', 'Ingliz'],
    signatureStyle: 'Precision Scissor & Executive Taper',
  },
  {
    id: 'sardor',
    name: 'Sardor Rahimov',
    role: 'Senior Soqol va Ritual Ustasi',
    experienceYears: 8,
    specialty: 'Qirollik soqol parvarishi va xavfli ustara',
    bio: 'Issiq sochiq terapiyasi, soqol geometriyasini tekislash va sezgir teri uchun italyan kosmetikasi bilan parvarishlash bo‘yicha yetakchi mutaxassis.',
    languages: ['O‘zbek', 'Rus'],
    signatureStyle: 'Royal Straight Razor & Beard Architecture',
  },
  {
    id: 'bekzod',
    name: 'Bekzod Alimov',
    role: 'Master Fade Stilisti',
    experienceYears: 6,
    specialty: 'Skin Fade, Crop va zamonaviy tekstura',
    bio: 'O‘tkir konturlar, silliq nolga o‘tish (skin fade) va zamonaviy teksturali erkaklar soch turmaklari ustasi. Har bir detalga millimetr aniqligida yondashadi.',
    languages: ['O‘zbek', 'Ingliz'],
    signatureStyle: 'Seamless Skin Fade & Textured Crop',
  },
];

const DEFAULT_SERVICES: BarberService[] = [
  {
    id: 'srv-haircut',
    name: 'Klassik & Fade Soch Oldirish',
    category: 'Soch oldirish',
    description:
      'Individual konsultatsiya, bosh yuvish, yapon po‘lat qaychi va trimmer bilan aniq shakl berish, premium vositalar bilan yakuniy turmaklash.',
    durationMinutes: 45,
    priceUzs: 140000,
    active: true,
    featured: true,
  },
  {
    id: 'srv-beard',
    name: 'Qirollik Soqol Parvarishi',
    category: 'Soqol parvarishi',
    description:
      'Efir moyli issiq sochiq kompressi, xavfli ustara bilan kontur ochish, soqol hajmini tekislash va tinchlantiruvchi balzam surish.',
    durationMinutes: 35,
    priceUzs: 100000,
    active: true,
  },
  {
    id: 'srv-complex',
    name: 'Barber Pro Kompleks',
    category: 'Soch va soqol kompleksi',
    description:
      'To‘liq soch turmagi va qirollik soqol parvarishining uyg‘unlashuvi: ikki karra bosh yuvish, issiq sochiq marosimi va parfyum yakuni.',
    durationMinutes: 75,
    priceUzs: 220000,
    active: true,
    featured: true,
  },
  {
    id: 'srv-kids',
    name: 'Junior Gent (Bolalar soch oldirishi)',
    category: 'Bolalar soch oldirishi',
    description:
      '4 yoshdan 12 yoshgacha bo‘lgan yosh janoblar uchun sabrli va ehtiyotkor yondashuvdagi zamonaviy hamda maktabga mos soch turmagi.',
    durationMinutes: 30,
    priceUzs: 90000,
    active: true,
  },
  {
    id: 'srv-black-mask',
    name: 'Black Mask & Bug‘li Ritual',
    category: 'Maxsus premium xizmatlar',
    description:
      'Yuz terisini chuqur tozalovchi ko‘mir niqobi, bug‘li issiq sochiq va yuz mushaklarini bo‘shashtiruvchi massaj muolajasi.',
    durationMinutes: 40,
    priceUzs: 130000,
    active: true,
  },
  {
    id: 'srv-vip',
    name: 'VIP Grooming Sessiya',
    category: 'Maxsus premium xizmatlar',
    description:
      'Bosh sartarosh bilan alohida VIP zonada soch, soqol, qora niqob, yuz massaji va maxsus ichimliklar bilan 90 daqiqalik to‘liq parvarish.',
    durationMinutes: 90,
    priceUzs: 350000,
    active: true,
    featured: true,
  },
];

// Exclusive async mutex lock to prevent concurrent double-bookings and file races
let mutexChain: Promise<void> = Promise.resolve();

function withLock<T>(fn: () => Promise<T> | T): Promise<T> {
  const run = mutexChain.then(() => fn());
  mutexChain = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

function ensureStore(): StoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreData = {
      adminPasswordHash: null,
      services: DEFAULT_SERVICES,
      barbers: DEFAULT_BARBERS,
      bookings: [],
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  const raw = fs.readFileSync(STORE_PATH, 'utf-8');
  const parsed = JSON.parse(raw) as Partial<StoreData>;
  return {
    adminPasswordHash: typeof parsed.adminPasswordHash === 'string' ? parsed.adminPasswordHash : null,
    services: Array.isArray(parsed.services) && parsed.services.length > 0 ? parsed.services : DEFAULT_SERVICES,
    barbers: Array.isArray(parsed.barbers) && parsed.barbers.length > 0 ? parsed.barbers : DEFAULT_BARBERS,
    bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
  };
}

function saveStore(data: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

// Security helpers
function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordScrypt(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hexHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyEnvPassword(candidate: string, envPass: string): boolean {
  const candidateDigest = crypto.createHash('sha256').update(candidate).digest();
  const envDigest = crypto.createHash('sha256').update(envPass).digest();
  return crypto.timingSafeEqual(candidateDigest, envDigest);
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function signAdminToken(): string {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 12 * 60 * 60 * 1000,
    jti: crypto.randomUUID(),
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return false;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

// Simple per-IP sliding-window rate limiter
const rateBuckets = new Map<string, number[]>();
function isRateLimited(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const existing = rateBuckets.get(key) ?? [];
  const fresh = existing.filter((ts) => now - ts < windowMs);
  if (fresh.length >= maxRequests) {
    rateBuckets.set(key, fresh);
    return true;
  }
  fresh.push(now);
  rateBuckets.set(key, fresh);
  return false;
}

function getTashkentTodayIso(): string {
  const now = new Date();
  const tashkentMs = now.getTime() + 5 * 60 * 60 * 1000;
  return new Date(tashkentMs).toISOString().slice(0, 10);
}

function normalizePhone(raw: string): string {
  return raw.replace(/[\s\-()]/g, '');
}

function isValidPhone(raw: string): boolean {
  const cleaned = normalizePhone(raw);
  return /^\+?[0-9]{9,15}$/.test(cleaned);
}

function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/\s+/g, ' ').slice(0, maxLen);
}

function toPublicBookingSummary(record: StoredBooking): PublicBookingSummary {
  return {
    id: record.id,
    bookingRef: record.bookingRef,
    serviceId: record.serviceId,
    serviceName: record.serviceName,
    servicePriceUzs: record.servicePriceUzs,
    durationMinutes: record.durationMinutes,
    barberId: record.barberId,
    barberName: record.barberName,
    date: record.date,
    time: record.time,
    clientName: record.clientName,
    notes: record.notes,
    status: record.status,
    createdAt: record.createdAt,
  };
}

function toAdminBookingRecord(record: StoredBooking): AdminBookingRecord {
  return {
    ...toPublicBookingSummary(record),
    clientPhone: record.clientPhone,
  };
}

async function startServer() {
  ensureStore();
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '100kb' }));

  const requireAdmin: express.RequestHandler = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Admin avtorizatsiyasi talab qilinadi.' });
      return;
    }
    const token = authHeader.slice('Bearer '.length).trim();
    if (!verifyAdminToken(token)) {
      res.status(401).json({ error: 'Sessiya muddati tugagan yoki token yaroqsiz.' });
      return;
    }
    next();
  };

  // Public catalog: services & barbers
  app.get('/api/catalog', (_req, res) => {
    const store = ensureStore();
    res.json({
      services: store.services.filter((s) => s.active),
      barbers: store.barbers,
      timeSlots: WORK_TIME_SLOTS,
    });
  });

  // Public availability check (strictly no PII: only booked time strings)
  app.get('/api/availability', (req, res) => {
    const barberId = sanitizeText(req.query.barberId, 64);
    const date = sanitizeText(req.query.date, 16);
    if (!barberId || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: 'Sartarosh va sana noto‘g‘ri ko‘rsatilgan.' });
      return;
    }
    const store = ensureStore();
    const bookedTimes = store.bookings
      .filter((b) => b.barberId === barberId && b.date === date && b.status === 'confirmed')
      .map((b) => b.time);

    res.json({
      barberId,
      date,
      bookedTimes: Array.from(new Set(bookedTimes)),
    });
  });

  // Atomic booking creation preventing concurrent double-bookings
  app.post('/api/bookings', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(`book:${clientIp}`, 25, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Juda ko‘p so‘rov yuborildi. Birozdan so‘ng qayta urinib ko‘ring.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const serviceId = sanitizeText(body?.serviceId, 64);
    const barberId = sanitizeText(body?.barberId, 64);
    const date = sanitizeText(body?.date, 16);
    const time = sanitizeText(body?.time, 8);
    const clientName = sanitizeText(body?.clientName, 80);
    const clientPhoneRaw = sanitizeText(body?.clientPhone, 30);
    const notes = sanitizeText(body?.notes, 240);

    if (!serviceId || !barberId) {
      res.status(400).json({ error: 'Xizmat va sartaroshni tanlang.' });
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: 'Sana formati noto‘g‘ri.' });
      return;
    }
    if (date < getTashkentTodayIso()) {
      res.status(400).json({ error: 'O‘tib ketgan sanaga uchrashuv belgilab bo‘lmaydi.' });
      return;
    }
    if (!WORK_TIME_SLOTS.includes(time as (typeof WORK_TIME_SLOTS)[number])) {
      res.status(400).json({ error: 'Tanlangan vaqt ish jadvaliga kirmaydi.' });
      return;
    }
    if (clientName.length < 2) {
      res.status(400).json({ error: 'Iltimos, to‘liq ismingizni kiriting (kamida 2 ta harf).' });
      return;
    }
    if (!isValidPhone(clientPhoneRaw)) {
      res.status(400).json({ error: 'Telefon raqami noto‘g‘ri (masalan: +998 90 123 45 67).' });
      return;
    }

    const result = await withLock(() => {
      const store = ensureStore();
      const service = store.services.find((s) => s.id === serviceId && s.active);
      if (!service) {
        return { status: 404 as const, payload: { error: 'Tanlangan xizmat topilmadi yoki faol emas.' } };
      }
      const barber = store.barbers.find((b) => b.id === barberId);
      if (!barber) {
        return { status: 404 as const, payload: { error: 'Tanlangan sartarosh topilmadi.' } };
      }

      const conflict = store.bookings.find(
        (b) => b.barberId === barberId && b.date === date && b.time === time && b.status === 'confirmed'
      );
      if (conflict) {
        return {
          status: 409 as const,
          payload: {
            error: 'Ushbu sartarosh va vaqt allaqachon band qilingan. Iltimos, boshqa bo‘sh vaqtni tanlang.',
          },
        };
      }

      const cancelToken = crypto.randomBytes(24).toString('hex');
      const bookingRef = `BP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const newRecord: StoredBooking = {
        id: crypto.randomUUID(),
        bookingRef,
        serviceId: service.id,
        serviceName: service.name,
        servicePriceUzs: service.priceUzs,
        durationMinutes: service.durationMinutes,
        barberId: barber.id,
        barberName: barber.name,
        date,
        time,
        clientName,
        clientPhone: normalizePhone(clientPhoneRaw),
        notes: notes || undefined,
        status: 'confirmed',
        cancelTokenHash: sha256Hex(cancelToken),
        createdAt: new Date().toISOString(),
      };

      store.bookings.push(newRecord);
      saveStore(store);

      return {
        status: 201 as const,
        payload: {
          booking: toPublicBookingSummary(newRecord),
          cancelToken,
        },
      };
    });

    res.status(result.status).json(result.payload);
  });

  // Self-service booking cancellation using private cancelToken issued at booking creation
  app.post('/api/bookings/cancel', async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const bookingRef = sanitizeText(body?.bookingRef, 32);
    const cancelToken = sanitizeText(body?.cancelToken, 128);

    if (!bookingRef || !cancelToken) {
      res.status(400).json({ error: 'Bron raqami va bekor qilish kaliti talab qilinadi.' });
      return;
    }

    const result = await withLock(() => {
      const store = ensureStore();
      const target = store.bookings.find((b) => b.bookingRef === bookingRef);
      if (!target) {
        return { status: 404 as const, payload: { error: 'Bron topilmadi.' } };
      }

      const candidateHash = Buffer.from(sha256Hex(cancelToken), 'hex');
      const storedHash = Buffer.from(target.cancelTokenHash, 'hex');
      if (candidateHash.length !== storedHash.length || !crypto.timingSafeEqual(candidateHash, storedHash)) {
        return { status: 403 as const, payload: { error: 'Bekor qilish kaliti noto‘g‘ri.' } };
      }

      if (target.status === 'cancelled') {
        return { status: 200 as const, payload: { booking: toPublicBookingSummary(target) } };
      }

      target.status = 'cancelled';
      saveStore(store);
      return { status: 200 as const, payload: { booking: toPublicBookingSummary(target) } };
    });

    res.status(result.status).json(result.payload);
  });

  // Admin auth status (never reveals password or hash)
  app.get('/api/admin/status', (_req, res) => {
    const envPass = process.env.ADMIN_PASSWORD?.trim();
    if (envPass) {
      res.json({ configured: true, mode: 'env' });
      return;
    }
    const store = ensureStore();
    if (store.adminPasswordHash) {
      res.json({ configured: true, mode: 'claimed' });
      return;
    }
    res.json({ configured: false, mode: 'unclaimed' });
  });

  // One-time first-run admin setup when ADMIN_PASSWORD env var is unset
  app.post('/api/admin/setup', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(`admin-setup:${clientIp}`, 10, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Juda ko‘p urinish. Biroz kuting.' });
      return;
    }
    const envPass = process.env.ADMIN_PASSWORD?.trim();
    if (envPass) {
      res.status(403).json({ error: 'Admin paroli server muhitida allaqachon sozlangan.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const password = typeof body?.password === 'string' ? body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Parol kamida 8 ta belgidan iborat bo‘lishi kerak.' });
      return;
    }

    const result = await withLock(() => {
      const store = ensureStore();
      if (store.adminPasswordHash) {
        return { status: 403 as const, payload: { error: 'Admin paroli allaqachon o‘rnatilgan.' } };
      }
      store.adminPasswordHash = hashPasswordScrypt(password);
      saveStore(store);
      return {
        status: 201 as const,
        payload: { token: signAdminToken() },
      };
    });

    res.status(result.status).json(result.payload);
  });

  // Admin login
  app.post('/api/admin/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(`admin-login:${clientIp}`, 10, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Juda ko‘p noto‘g‘ri urinish. 10 daqiqadan so‘ng qayta urinib ko‘ring.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Parolni kiriting.' });
      return;
    }

    const envPass = process.env.ADMIN_PASSWORD?.trim();
    if (envPass) {
      if (!verifyEnvPassword(password, envPass)) {
        res.status(401).json({ error: 'Admin paroli noto‘g‘ri.' });
        return;
      }
      res.json({ token: signAdminToken() });
      return;
    }

    const store = ensureStore();
    if (!store.adminPasswordHash) {
      res.status(409).json({ error: 'Admin paroli hali o‘rnatilmagan. Avval parol yarating.' });
      return;
    }
    if (!verifyPasswordScrypt(password, store.adminPasswordHash)) {
      res.status(401).json({ error: 'Admin paroli noto‘g‘ri.' });
      return;
    }

    res.json({ token: signAdminToken() });
  });

  // Admin-protected routes
  app.get('/api/admin/bookings', requireAdmin, (_req, res) => {
    const store = ensureStore();
    const sorted = [...store.bookings]
      .sort((a, b) => (a.date === b.date ? b.time.localeCompare(a.time) : b.date.localeCompare(a.date)))
      .map(toAdminBookingRecord);
    res.json({ bookings: sorted });
  });

  app.patch('/api/admin/bookings/:id', requireAdmin, async (req, res) => {
    const id = sanitizeText(req.params.id, 64);
    const body = req.body as Record<string, unknown>;
    const nextStatus = sanitizeText(body?.status, 20) as BookingStatus;

    if (!['confirmed', 'completed', 'cancelled'].includes(nextStatus)) {
      res.status(400).json({ error: 'Holat noto‘g‘ri ko‘rsatilgan.' });
      return;
    }

    const result = await withLock(() => {
      const store = ensureStore();
      const target = store.bookings.find((b) => b.id === id);
      if (!target) {
        return { status: 404 as const, payload: { error: 'Bron topilmadi.' } };
      }
      if (nextStatus === 'confirmed' && target.status !== 'confirmed') {
        const conflict = store.bookings.find(
          (b) =>
            b.id !== target.id &&
            b.barberId === target.barberId &&
            b.date === target.date &&
            b.time === target.time &&
            b.status === 'confirmed'
        );
        if (conflict) {
          return {
            status: 409 as const,
            payload: { error: 'Ushbu vaqt allaqachon boshqa tasdiqlangan bron bilan band.' },
          };
        }
      }
      target.status = nextStatus;
      saveStore(store);
      return { status: 200 as const, payload: { booking: toAdminBookingRecord(target) } };
    });

    res.status(result.status).json(result.payload);
  });

  app.delete('/api/admin/bookings/:id', requireAdmin, async (req, res) => {
    const id = sanitizeText(req.params.id, 64);
    const result = await withLock(() => {
      const store = ensureStore();
      const idx = store.bookings.findIndex((b) => b.id === id);
      if (idx === -1) {
        return { status: 404 as const, payload: { error: 'Bron topilmadi.' } };
      }
      store.bookings.splice(idx, 1);
      saveStore(store);
      return { status: 200 as const, payload: { ok: true } };
    });

    res.status(result.status).json(result.payload);
  });

  app.get('/api/admin/services', requireAdmin, (_req, res) => {
    const store = ensureStore();
    res.json({ services: store.services });
  });

  app.post('/api/admin/services', requireAdmin, async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = sanitizeText(body?.name, 80);
    const category = sanitizeText(body?.category, 60) as ServiceCategory;
    const description = sanitizeText(body?.description, 320);
    const durationMinutes = Number(body?.durationMinutes);
    const priceUzs = Number(body?.priceUzs);

    if (name.length < 3 || description.length < 10) {
      res.status(400).json({ error: 'Xizmat nomi va tavsifini to‘liq kiriting.' });
      return;
    }
    if (!VALID_CATEGORIES.has(category)) {
      res.status(400).json({ error: 'Xizmat toifasi noto‘g‘ri.' });
      return;
    }
    if (!Number.isFinite(durationMinutes) || durationMinutes < 10 || durationMinutes > 240) {
      res.status(400).json({ error: 'Davomiylik 10 dan 240 daqiqagacha bo‘lishi kerak.' });
      return;
    }
    if (!Number.isFinite(priceUzs) || priceUzs < 10000 || priceUzs > 5000000) {
      res.status(400).json({ error: 'Narx 10 000 dan 5 000 000 so‘mgacha bo‘lishi kerak.' });
      return;
    }

    const created = await withLock(() => {
      const store = ensureStore();
      const newService: BarberService = {
        id: `srv-${crypto.randomBytes(4).toString('hex')}`,
        name,
        category,
        description,
        durationMinutes: Math.round(durationMinutes),
        priceUzs: Math.round(priceUzs),
        active: true,
        featured: Boolean(body?.featured),
      };
      store.services.push(newService);
      saveStore(store);
      return newService;
    });

    res.status(201).json({ service: created });
  });

  app.patch('/api/admin/services/:id', requireAdmin, async (req, res) => {
    const id = sanitizeText(req.params.id, 64);
    const body = req.body as Record<string, unknown>;

    const result = await withLock(() => {
      const store = ensureStore();
      const target = store.services.find((s) => s.id === id);
      if (!target) {
        return { status: 404 as const, payload: { error: 'Xizmat topilmadi.' } };
      }

      if (body?.name !== undefined) {
        const name = sanitizeText(body.name, 80);
        if (name.length < 3) {
          return { status: 400 as const, payload: { error: 'Xizmat nomi juda qisqa.' } };
        }
        target.name = name;
      }
      if (body?.description !== undefined) {
        const description = sanitizeText(body.description, 320);
        if (description.length < 10) {
          return { status: 400 as const, payload: { error: 'Xizmat tavsifi kamida 10 ta belgidan iborat bo‘lsin.' } };
        }
        target.description = description;
      }
      if (body?.category !== undefined) {
        const category = sanitizeText(body.category, 60) as ServiceCategory;
        if (!VALID_CATEGORIES.has(category)) {
          return { status: 400 as const, payload: { error: 'Xizmat toifasi noto‘g‘ri.' } };
        }
        target.category = category;
      }
      if (body?.durationMinutes !== undefined) {
        const duration = Number(body.durationMinutes);
        if (!Number.isFinite(duration) || duration < 10 || duration > 240) {
          return { status: 400 as const, payload: { error: 'Davomiylik 10–240 daqiqa oralig‘ida bo‘lsin.' } };
        }
        target.durationMinutes = Math.round(duration);
      }
      if (body?.priceUzs !== undefined) {
        const price = Number(body.priceUzs);
        if (!Number.isFinite(price) || price < 10000 || price > 5000000) {
          return { status: 400 as const, payload: { error: 'Narx 10 000 – 5 000 000 so‘m oralig‘ida bo‘lsin.' } };
        }
        target.priceUzs = Math.round(price);
      }
      if (body?.active !== undefined) {
        target.active = Boolean(body.active);
      }

      saveStore(store);
      return { status: 200 as const, payload: { service: target } };
    });

    res.status(result.status).json(result.payload);
  });

  app.delete('/api/admin/services/:id', requireAdmin, async (req, res) => {
    const id = sanitizeText(req.params.id, 64);
    const result = await withLock(() => {
      const store = ensureStore();
      const idx = store.services.findIndex((s) => s.id === id);
      if (idx === -1) {
        return { status: 404 as const, payload: { error: 'Xizmat topilmadi.' } };
      }
      store.services.splice(idx, 1);
      saveStore(store);
      return { status: 200 as const, payload: { ok: true } };
    });

    res.status(result.status).json(result.payload);
  });

  // Vite dev middleware vs static production serve
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Barber Pro server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Barber Pro server:', err);
  process.exit(1);
});
