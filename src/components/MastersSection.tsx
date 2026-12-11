import { ArrowUpRight, Award, Languages, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { IMAGES } from '../data/assets';
import type { BarberProfile } from '../shared/types';
import { SafeImage } from './SafeImage';

interface MastersSectionProps {
  barbers: BarberProfile[];
  onSelectBarber: (barberId: string) => void;
}

export function MastersSection({ barbers, onSelectBarber }: MastersSectionProps) {
  const [selectedProfile, setSelectedProfile] = useState<BarberProfile | null>(null);

  useEffect(() => {
    if (!selectedProfile) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProfile(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProfile]);

  return (
    <section id="masters" className="border-b border-white/10 bg-[#09090B] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-[0.22em] text-[#D4AF37] uppercase">
            Ustalar jamoasi
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold text-[#F8F6F1] sm:text-4xl">
            O‘z ishining tan olingan ustalari
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#F8F6F1]/70 sm:text-base">
            Har bir sartarosh xalqaro akademiyalar amaliyotidan o‘tgan bo‘lib, mijozning individual xususiyatlariga mos uslubni tanlashda yordam beradi.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {barbers.map((barber, idx) => (
            <motion.article
              key={barber.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="group flex flex-col border border-white/10 bg-[#121215]"
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-[#141418]">
                <SafeImage
                  src={IMAGES.barbers[barber.id] || IMAGES.heroInterior}
                  alt={`${barber.name} — ${barber.role}`}
                  fallbackTitle={barber.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/80 via-transparent to-transparent" />
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <p className="text-xs text-[#D4AF37]">
                    {barber.role} · <span className="tabular-nums">{barber.experienceYears} yil tajriba</span>
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-[#F8F6F1]">
                    {barber.name}
                  </h3>
                  <p className="mt-2 text-sm text-[#F8F6F1]/70">{barber.specialty}</p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
                  <button
                    type="button"
                    onClick={() => setSelectedProfile(barber)}
                    className="text-xs font-medium text-[#F8F6F1]/75 underline decoration-white/25 underline-offset-4 transition-colors hover:text-[#D4AF37] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Profilni ko‘rish
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectBarber(barber.id)}
                    className="inline-flex items-center gap-1.5 bg-[#D4AF37] px-4 py-2 text-xs font-semibold tracking-wider text-[#09090B] uppercase transition-colors hover:bg-[#E2C25B] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Yozilish</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Master Profile Modal */}
      {selectedProfile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="master-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProfile(null)}
        >
          <div
            className="relative grid w-full max-w-2xl overflow-hidden border border-white/15 bg-[#121215] md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedProfile(null)}
              aria-label="Profilni yopish"
              className="absolute top-3 right-3 z-10 inline-flex h-10 w-10 items-center justify-center border border-white/15 bg-[#09090B]/90 text-[#F8F6F1] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="aspect-[3/4] bg-[#09090B] md:col-span-5 md:aspect-auto">
              <SafeImage
                src={IMAGES.barbers[selectedProfile.id] || IMAGES.heroInterior}
                alt={selectedProfile.name}
                fallbackTitle={selectedProfile.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-between p-7 md:col-span-7">
              <div>
                <p className="text-xs tracking-wider text-[#D4AF37] uppercase">
                  {selectedProfile.role}
                </p>
                <h3 id="master-modal-title" className="mt-2 font-display text-3xl font-semibold text-[#F8F6F1]">
                  {selectedProfile.name}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-[#F8F6F1]/75">
                  {selectedProfile.bio}
                </p>

                <div className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm">
                  <div className="flex items-start gap-2.5 text-[#F8F6F1]/80">
                    <Award className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                    <span>
                      <strong className="font-medium text-[#F8F6F1]">Asosiy yo‘nalish:</strong>{' '}
                      {selectedProfile.signatureStyle}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5 text-[#F8F6F1]/80">
                    <Languages className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                    <span>
                      <strong className="font-medium text-[#F8F6F1]">Muloqot tillari:</strong>{' '}
                      {selectedProfile.languages.join(', ')}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const id = selectedProfile.id;
                  setSelectedProfile(null);
                  onSelectBarber(id);
                }}
                className="mt-8 w-full bg-[#D4AF37] px-5 py-3 text-xs font-semibold tracking-wider text-[#09090B] uppercase transition-colors hover:bg-[#E2C25B] cursor-pointer"
              >
                {selectedProfile.name} qabuliga yozilish
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
