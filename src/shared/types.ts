export type ServiceCategory =
  | 'Soch oldirish'
  | 'Soqol parvarishi'
  | 'Soch va soqol kompleksi'
  | 'Bolalar soch oldirishi'
  | 'Maxsus premium xizmatlar';

export interface BarberService {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string;
  durationMinutes: number;
  priceUzs: number;
  active: boolean;
  featured?: boolean;
}

export interface BarberProfile {
  id: string;
  name: string;
  role: string;
  experienceYears: number;
  specialty: string;
  bio: string;
  languages: string[];
  signatureStyle: string;
}

export type BookingStatus = 'confirmed' | 'completed' | 'cancelled';

export interface PublicBookingSummary {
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
  status: BookingStatus;
  createdAt: string;
}

export interface AdminBookingRecord extends PublicBookingSummary {
  clientPhone: string;
}

export interface AdminStatusResponse {
  configured: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
}

export interface CreateBookingPayload {
  serviceId: string;
  barberId: string;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  notes?: string;
}
