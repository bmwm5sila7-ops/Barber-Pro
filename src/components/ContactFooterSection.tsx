import { Clock, ExternalLink, Lock, MapPin, Phone, Send } from 'lucide-react';
import { STUDIO_CONTACT } from '../data/assets';

interface ContactFooterSectionProps {
  onOpenAdmin: () => void;
}

export function ContactFooterSection({ onOpenAdmin }: ContactFooterSectionProps) {
  return (
    <footer id="contact" className="bg-[#09090B] pt-20 pb-12 text-[#F8F6F1]">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid gap-12 border-b border-white/10 pb-16 lg:grid-cols-12">
          {/* Contact Details */}
          <div className="lg:col-span-6">
            <p className="text-xs font-medium tracking-[0.22em] text-[#D4AF37] uppercase">
              Manzil va aloqa
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-[#F8F6F1] sm:text-4xl">
              Toshkent markazida sizni kutamiz
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#F8F6F1]/70">
              Savollaringiz bo‘lsa yoki tezkor konsultatsiya olmoqchi bo‘lsangiz, telefon orqali qo‘ng‘iroq qiling yoki Telegram kanalimizga yozing.
            </p>

            <div className="mt-8 space-y-5 text-sm">
              <div className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF37]" />
                <div>
                  <p className="font-medium text-[#F8F6F1]">{STUDIO_CONTACT.address}</p>
                  <p className="mt-0.5 text-xs text-[#F8F6F1]/55">{STUDIO_CONTACT.landmark}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF37]" />
                <div>
                  <p className="font-mono text-[#F8F6F1] tabular-nums">{STUDIO_CONTACT.hours}</p>
                  <p className="mt-0.5 text-xs text-[#F8F6F1]/55">Dam olish kunlarisiz xizmat ko‘rsatiladi</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF37]" />
                <div>
                  <a
                    href={STUDIO_CONTACT.phoneHref}
                    className="font-mono text-base font-medium text-[#F8F6F1] tabular-nums transition-colors hover:text-[#D4AF37]"
                  >
                    {STUDIO_CONTACT.phoneDisplay}
                  </a>
                  <p className="mt-0.5 text-xs text-[#F8F6F1]/55">To‘g‘ridan-to‘g‘ri qo‘ng‘iroq uchun bosing</p>
                </div>
              </div>
            </div>

            {/* Action Buttons: Phone Call, Telegram, Google Maps */}
            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href={STUDIO_CONTACT.phoneHref}
                className="inline-flex items-center gap-2 bg-[#D4AF37] px-5 py-3 text-xs font-semibold tracking-wider text-[#09090B] uppercase transition-colors hover:bg-[#E2C25B] whitespace-nowrap shrink-0"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>Qo‘ng‘iroq qilish</span>
              </a>

              <a
                href={STUDIO_CONTACT.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-white/20 bg-[#121215] px-5 py-3 text-xs font-semibold tracking-wider text-[#F8F6F1] uppercase transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] whitespace-nowrap shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Telegram orqali bog‘lanish</span>
              </a>

              <a
                href={STUDIO_CONTACT.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-white/20 bg-[#121215] px-5 py-3 text-xs font-semibold tracking-wider text-[#F8F6F1] uppercase transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] whitespace-nowrap shrink-0"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Google Maps’da ochish</span>
              </a>
            </div>
          </div>

          {/* Architectural Location Card */}
          <div className="flex flex-col justify-between border border-white/10 bg-[#121215] p-7 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="text-xs font-medium tracking-widest text-[#D4AF37] uppercase">
                  Joylashuv xaritasi
                </span>
                <span className="font-mono text-xs text-[#F8F6F1]/55 tabular-nums">
                  41.3385° N, 69.2845° E
                </span>
              </div>

              {/* Clean architectural SVG map grid for Tashkent Amir Temur avenue */}
              <div className="relative mt-5 overflow-hidden border border-white/10 bg-[#09090B] p-6">
                <svg
                  viewBox="0 0 480 220"
                  className="h-48 w-full text-white/10"
                  aria-label="Barber Pro Toshkent lokatsiya sxemasi"
                >
                  <line x1="0" y1="60" x2="480" y2="60" stroke="currentColor" strokeWidth="1" />
                  <line x1="0" y1="120" x2="480" y2="120" stroke="currentColor" strokeWidth="1.5" />
                  <line x1="0" y1="175" x2="480" y2="175" stroke="currentColor" strokeWidth="1" />
                  <line x1="110" y1="0" x2="110" y2="220" stroke="currentColor" strokeWidth="1" />
                  <line x1="250" y1="0" x2="250" y2="220" stroke="#D4AF37" strokeOpacity="0.45" strokeWidth="2.5" />
                  <line x1="380" y1="0" x2="380" y2="220" stroke="currentColor" strokeWidth="1" />
                  <circle cx="250" cy="120" r="24" fill="#D4AF37" fillOpacity="0.14" />
                  <circle cx="250" cy="120" r="8" fill="#D4AF37" />
                </svg>
                <div className="mt-3 flex items-center justify-between text-xs text-[#F8F6F1]/70">
                  <span>Amir Temur shoh ko‘chasi, 108</span>
                  <span>Bodomzor metro · 3 daqiqa piyoda</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 text-xs text-[#F8F6F1]/65">
              <span>Avtoturargoh: Mijozlar uchun bepul VIP joy</span>
              <a
                href={STUDIO_CONTACT.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#D4AF37] underline underline-offset-4 hover:text-[#E2C25B]"
              >
                Marshrutni ochish
              </a>
            </div>
          </div>
        </div>

        {/* Quiet Bottom Bar with Server-Protected Admin Link */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 text-xs text-[#F8F6F1]/50 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-display text-base tracking-[0.14em] text-[#F8F6F1]">
              BARBER PRO
            </span>
            <span>© {new Date().getFullYear()} Barcha huquqlar himoyalangan.</span>
          </div>

          <div className="flex items-center gap-6">
            <a href="#services" className="hover:text-[#F8F6F1]">
              Xizmatlar
            </a>
            <a href="#booking" className="hover:text-[#F8F6F1]">
              Bron qilish
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 text-[#F8F6F1]/65 transition-colors hover:text-[#D4AF37] cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Admin boshqaruvi</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
