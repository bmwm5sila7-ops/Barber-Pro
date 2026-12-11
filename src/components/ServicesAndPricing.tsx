import { ArrowUpRight, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { SERVICE_CATEGORIES, formatUzs } from '../data/assets';
import type { BarberService, ServiceCategory } from '../shared/types';

interface ServicesAndPricingProps {
  services: BarberService[];
  loading: boolean;
  onSelectService: (serviceId: string) => void;
}

export function ServicesAndPricing({ services, loading, onSelectService }: ServicesAndPricingProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'Barchasi' | ServiceCategory>('Barchasi');

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((service) => {
      const matchesCategory = activeCategory === 'Barchasi' || service.category === activeCategory;
      const matchesSearch =
        !q ||
        service.name.toLowerCase().includes(q) ||
        service.description.toLowerCase().includes(q) ||
        service.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [services, searchQuery, activeCategory]);

  return (
    <>
      {/* Xizmatlar (Dark Obsidian Canvas) */}
      <section id="services" className="border-b border-white/10 bg-[#09090B] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-medium tracking-[0.22em] text-[#D4AF37] uppercase">
                Xizmatlar
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold text-[#F8F6F1] sm:text-4xl">
                Har bir detalda mukammal parvarish
              </h2>
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F8F6F1]/45" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Xizmatlarni qidirish..."
                aria-label="Xizmatlarni qidirish"
                className="w-full border border-white/15 bg-[#121215] py-2.5 pr-9 pl-10 text-sm text-[#F8F6F1] placeholder:text-[#F8F6F1]/40 transition-colors focus:border-[#D4AF37] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Qidiruvni tozalash"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 text-[#F8F6F1]/50 hover:text-[#F8F6F1] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Interactive Category Filter Bar */}
          <div
            role="tablist"
            aria-label="Xizmat toifalari"
            className="mt-8 flex flex-wrap items-center gap-2 border-b border-white/10 pb-6"
          >
            {SERVICE_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#D4AF37] text-[#09090B]'
                      : 'border border-white/12 bg-[#121215] text-[#F8F6F1]/75 hover:border-[#D4AF37]/50 hover:text-[#F8F6F1]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Services Grid */}
          {loading ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-64 animate-pulse border border-white/10 bg-[#121215] p-6"
                />
              ))}
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="mt-10 border border-white/10 bg-[#121215] p-10 text-center">
              <p className="font-display text-2xl text-[#F8F6F1]">
                So‘rovingiz bo‘yicha xizmat topilmadi
              </p>
              <p className="mt-2 text-sm text-[#F8F6F1]/65">
                Boshqa kalit so‘z kiriting yoki barcha toifalarni tanlang.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('Barchasi');
                }}
                className="mt-5 border border-[#D4AF37] px-5 py-2 text-xs font-semibold tracking-wider text-[#D4AF37] uppercase transition-colors hover:bg-[#D4AF37] hover:text-[#09090B] cursor-pointer"
              >
                Filtrni tozalash
              </button>
            </div>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredServices.map((service, idx) => (
                <motion.article
                  key={service.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                  className="group flex flex-col justify-between border border-white/10 bg-[#121215] p-7 transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#D4AF37]/50"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#F8F6F1]/55">
                      <span>{service.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{service.durationMinutes} daqiqa</span>
                    </div>

                    <h3 className="mt-3 font-display text-2xl font-semibold text-[#F8F6F1] transition-colors group-hover:text-[#D4AF37]">
                      {service.name}
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-[#F8F6F1]/70">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
                    <div>
                      <span className="block text-[11px] tracking-wider text-[#F8F6F1]/45 uppercase">
                        Namunaviy narx
                      </span>
                      <span className="font-mono text-lg font-medium text-[#D4AF37] tabular-nums">
                        {formatUzs(service.priceUzs)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectService(service.id)}
                      className="inline-flex items-center gap-1.5 border border-white/15 px-4 py-2 text-xs font-semibold tracking-wider text-[#F8F6F1] uppercase transition-colors hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#09090B] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>Tanlash</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Narxlar Jadvali (Crisp Alabaster White Contrast Band) */}
      <section id="pricing" className="border-b border-black/10 bg-[#FAF8F4] py-20 text-[#09090B] lg:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold tracking-[0.22em] text-[#9A7B1C] uppercase">
                Narxlar
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold text-[#09090B] sm:text-4xl">
                Shaffof xizmatlar ro‘yxati
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#09090B]/70">
                Barcha xizmatlarga konsultatsiya, bosh yuvish va yakuniy styling kiradi. Admin panel orqali yangilangan narxlar darhol shu jadvalda aks etadi.
              </p>
            </div>

            <div className="divide-y divide-black/12 border-t border-b border-black/12 lg:col-span-8">
              {services.map((service) => (
                <div
                  key={`price-${service.id}`}
                  className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <h3 className="font-display text-xl font-semibold text-[#09090B]">
                        {service.name}
                      </h3>
                      <span className="text-xs text-[#09090B]/55">
                        {service.category} · {service.durationMinutes} daq
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-6 sm:justify-end">
                    <span className="font-mono text-base font-medium text-[#09090B] tabular-nums">
                      {formatUzs(service.priceUzs)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectService(service.id)}
                      className="text-xs font-semibold tracking-wider text-[#9A7B1C] uppercase underline decoration-[#9A7B1C]/40 underline-offset-4 transition-colors hover:text-[#09090B] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Bron qilish
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
