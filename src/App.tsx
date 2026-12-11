import { useCallback, useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AdminModal } from './components/AdminModal';
import { BookingSection } from './components/BookingSection';
import { ContactFooterSection } from './components/ContactFooterSection';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { MastersSection } from './components/MastersSection';
import { Navbar } from './components/Navbar';
import { ServicesAndPricing } from './components/ServicesAndPricing';
import { TestimonialsSection } from './components/TestimonialsSection';
import type { BarberProfile, BarberService } from './shared/types';

export default function App() {
  const [services, setServices] = useState<BarberService[]>([]);
  const [barbers, setBarbers] = useState<BarberProfile[]>([]);
  const [timeSlots, setTimeSlots] = useState<string[]>([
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
  ]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [selectedBarberId, setSelectedBarberId] = useState('');
  const [adminOpen, setAdminOpen] = useState(false);

  const loadCatalog = useCallback(async () => {
    try {
      const res = await fetch('/api/catalog');
      if (!res.ok) return;
      const data = (await res.json()) as {
        services?: BarberService[];
        barbers?: BarberProfile[];
        timeSlots?: string[];
      };
      if (Array.isArray(data.services)) {
        setServices(data.services);
        setSelectedServiceId((prev) =>
          prev && data.services?.some((s) => s.id === prev)
            ? prev
            : data.services?.[0]?.id || ''
        );
      }
      if (Array.isArray(data.barbers)) {
        setBarbers(data.barbers);
        setSelectedBarberId((prev) =>
          prev && data.barbers?.some((b) => b.id === prev)
            ? prev
            : data.barbers?.[0]?.id || ''
        );
      }
      if (Array.isArray(data.timeSlots) && data.timeSlots.length > 0) {
        setTimeSlots(data.timeSlots);
      }
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const scrollToBooking = () => {
    const el = document.getElementById('booking');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectServiceAndBook = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    scrollToBooking();
  };

  const handleSelectBarberAndBook = (barberId: string) => {
    setSelectedBarberId(barberId);
    scrollToBooking();
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F8F6F1]">
      <Navbar onBookClick={scrollToBooking} />

      <main>
        <HeroSection onBookClick={scrollToBooking} />
        <AboutSection />
        <ServicesAndPricing
          services={services}
          loading={loadingCatalog}
          onSelectService={handleSelectServiceAndBook}
        />
        <MastersSection barbers={barbers} onSelectBarber={handleSelectBarberAndBook} />
        <GallerySection />
        <TestimonialsSection />
        <BookingSection
          services={services}
          barbers={barbers}
          timeSlots={timeSlots}
          selectedServiceId={selectedServiceId}
          selectedBarberId={selectedBarberId}
          onChangeServiceId={setSelectedServiceId}
          onChangeBarberId={setSelectedBarberId}
        />
      </main>

      <ContactFooterSection onOpenAdmin={() => setAdminOpen(true)} />

      <AdminModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        onCatalogUpdated={loadCatalog}
      />
    </div>
  );
}
