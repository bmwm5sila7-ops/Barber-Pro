import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { IMAGES, STUDIO_CONTACT } from '../data/assets';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  onBookClick: () => void;
}

export function HeroSection({ onBookClick }: HeroSectionProps) {
  return (
    <section id="top" className="relative overflow-hidden border-b border-white/10 bg-[#09090B]">
      <div className="mx-auto grid max-w-7xl items-stretch lg:grid-cols-12">
        {/* Left Editorial Column */}
        <div className="flex flex-col justify-center px-5 py-16 lg:col-span-6 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="mb-5 text-xs font-medium tracking-[0.22em] text-[#D4AF37] uppercase">
              Toshkent · Erkaklar Grooming Studiyasi
            </p>
            <h1
              className="font-display font-semibold leading-[1.04] tracking-tight text-[#F8F6F1]"
              style={{ fontSize: 'clamp(2.5rem, 4.6vw, 4.25rem)' }}
            >
              Aniqlik, uslub va xotirjamlik makoni.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#F8F6F1]/75 sm:text-lg">
              Barber Pro — klassik qaychi mahorati, zamonaviy fade texnikasi va qirollik soqol parvarishi uyg‘unlashgan premium sartaroshxona. Har bir tashrif shaxsiy yondashuv va mukammal natija bilan yakunlanadi.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onBookClick}
                className="inline-flex items-center gap-3 bg-[#D4AF37] px-7 py-3.5 text-sm font-semibold tracking-wider text-[#09090B] uppercase transition-colors duration-150 hover:bg-[#E2C25B] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8F6F1]"
              >
                <span>Uchrashuv belgilash</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <a
                href="#services"
                className="inline-flex items-center py-3 text-sm font-medium text-[#F8F6F1]/80 underline decoration-[#D4AF37]/50 underline-offset-8 transition-colors hover:text-[#D4AF37] whitespace-nowrap shrink-0"
              >
                Xizmatlar va narxlar
              </a>
            </div>
          </motion.div>
        </div>

        {/* Right Architectural Interior Visual */}
        <div className="relative min-h-[340px] lg:col-span-6 lg:min-h-[560px]">
          <SafeImage
            src={IMAGES.heroInterior}
            alt="Barber Pro hashamatli qora va oltin rangli sartaroshxona interyeri"
            fallbackTitle="Barber Pro Interyer"
            className="h-full w-full object-cover lg:h-full"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/75 via-[#09090B]/20 to-transparent lg:bg-gradient-to-r lg:from-[#09090B] lg:via-[#09090B]/25 lg:to-transparent" />
        </div>
      </div>

      {/* Full-width 4-column Architectural Facts Strip */}
      <div className="border-t border-white/10 bg-[#0D0D10]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-white/10 lg:grid-cols-4 lg:divide-y-0">
          <div className="px-5 py-5 lg:px-8">
            <p className="text-xs tracking-wider text-[#F8F6F1]/50 uppercase">Ish tartibi</p>
            <p className="mt-1 font-mono text-sm text-[#F8F6F1] tabular-nums">{STUDIO_CONTACT.hours}</p>
          </div>
          <div className="px-5 py-5 lg:px-8">
            <p className="text-xs tracking-wider text-[#F8F6F1]/50 uppercase">Manzil</p>
            <p className="mt-1 text-sm text-[#F8F6F1]">Amir Temur shoh ko‘chasi, 108</p>
          </div>
          <div className="px-5 py-5 lg:px-8">
            <p className="text-xs tracking-wider text-[#F8F6F1]/50 uppercase">Tajriba va standart</p>
            <p className="mt-1 text-sm text-[#F8F6F1] tabular-nums">6–10 yillik usta sartaroshlar</p>
          </div>
          <div className="px-5 py-5 lg:px-8">
            <p className="text-xs tracking-wider text-[#F8F6F1]/50 uppercase">Gigiyena nazorati</p>
            <p className="mt-1 text-sm text-[#F8F6F1]">Har mijozdan so‘ng 100% sterilizatsiya</p>
          </div>
        </div>
      </div>
    </section>
  );
}
