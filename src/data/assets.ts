import type { ServiceCategory } from '../shared/types';

export const IMAGES = {
  heroInterior: '/src/assets/images/hero_barber_interior_1796983960648.jpg',
  barbers: {
    azizbek: '/src/assets/images/barber_master_one_1796983960480.jpg',
    sardor: '/src/assets/images/barber_master_two_1796983970833.jpg',
    bekzod: '/src/assets/images/barber_master_three_1796983962650.jpg',
  } as Record<string, string>,
  gallerySkinFade: '/src/assets/images/gallery_skin_fade_1796983960742.jpg',
  galleryBeardShave: '/src/assets/images/gallery_beard_shave_1796983961295.jpg',
};

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  barber: string;
  image: string;
  description: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Executive Skin Fade & Pompadour',
    category: 'Soch turmagi',
    barber: 'Bekzod Alimov',
    image: IMAGES.gallerySkinFade,
    description: 'Chakkadan nolga silliq o‘tish va tabiiy hajm bilan klassik yuqori qism uyg‘unligi.',
  },
  {
    id: 'gal-2',
    title: 'Qirollik Soqol & Ustara Rituali',
    category: 'Soqol parvarishi',
    barber: 'Sardor Rahimov',
    image: IMAGES.galleryBeardShave,
    description: 'Issiq efir sochig‘i bilan tayyorlangan terida xavfli ustara yordamida aniq kontur.',
  },
  {
    id: 'gal-3',
    title: 'Barber Pro Asosiy Zali',
    category: 'Interyer',
    barber: 'Toshkent Flagman',
    image: IMAGES.heroInterior,
    description: 'Italiya charm kreslolari, qora marmar peshtaxtalar va oltin hoshiyali individual oynalar.',
  },
  {
    id: 'gal-4',
    title: 'Klassik Qaychi Texnikasi',
    category: 'Usta jarayoni',
    barber: 'Azizbek Karimov',
    image: IMAGES.barbers.azizbek,
    description: 'Har bir mijozning bosh shakli va soch o‘sish yo‘nalishiga mos individual yondashuv.',
  },
];

export interface TestimonialItem {
  id: string;
  author: string;
  role: string;
  service: string;
  quote: string;
  rating: number;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'rev-1',
    author: 'Rustam Qodirov',
    role: 'Arxitektor, Toshkent',
    service: 'Barber Pro Kompleks',
    quote: 'Uch yildan beri faqat Azizbekka kelaman. Qaychida ishlash aniqligi va sokin muhit boshqa joylarda uchramaydi — soch o‘sganda ham shaklini yo‘qotmaydi.',
    rating: 5,
  },
  {
    id: 'rev-2',
    author: 'Dilshod Mamatov',
    role: 'Moliya direktori',
    service: 'Qirollik Soqol Parvarishi',
    quote: 'Muhim uchrashuvlardan oldin Sardorning issiq sochiqli soqol ritualiga yozilaman. Terini bezovta qilmaydi va vaqt jadvaliga qat’iy rioya qilishadi.',
    rating: 5,
  },
  {
    id: 'rev-3',
    author: 'Timur Islomov',
    role: 'IT loyiha menejeri',
    service: 'Klassik & Fade Soch Oldirish',
    quote: 'Onlayn bron qilish juda qulay: bo‘sh vaqtni darhol ko‘rib, 30 soniyada joy band qildim. Bekzodning skin fade natijasi har safar mukammal.',
    rating: 5,
  },
];

export const SERVICE_CATEGORIES: Array<'Barchasi' | ServiceCategory> = [
  'Barchasi',
  'Soch oldirish',
  'Soqol parvarishi',
  'Soch va soqol kompleksi',
  'Bolalar soch oldirishi',
  'Maxsus premium xizmatlar',
];

export const STUDIO_CONTACT = {
  brand: 'Barber Pro',
  address: 'Amir Temur shoh ko‘chasi, 108-uy, Yunusobod tumani, Toshkent',
  landmark: 'Bodomzor metro bekati yaqinida',
  hours: 'Har kuni: 09:00 – 21:00',
  phoneDisplay: '+998 90 123 45 67',
  phoneHref: 'tel:+998901234567',
  telegramUrl: 'https://t.me/barberpro_uz',
  telegramHandle: '@barberpro_uz',
  googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Amir+Temur+108+Tashkent',
};

export function formatUzs(amount: number): string {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so‘m`;
}

export function getTodayTashkentDate(): string {
  const now = new Date();
  const tashkentMs = now.getTime() + 5 * 60 * 60 * 1000;
  return new Date(tashkentMs).toISOString().slice(0, 10);
}

export function getMaxBookingDate(): string {
  const now = new Date();
  const futureMs = now.getTime() + 5 * 60 * 60 * 1000 + 30 * 24 * 60 * 60 * 1000;
  return new Date(futureMs).toISOString().slice(0, 10);
}
