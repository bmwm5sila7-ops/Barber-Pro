import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { GALLERY_ITEMS } from '../data/assets';
import { SafeImage } from './SafeImage';

export function GallerySection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % GALLERY_ITEMS.length));
  }, []);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
    );
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, handleNext, handlePrev]);

  const activeItem = activeIndex !== null ? GALLERY_ITEMS[activeIndex] : null;

  return (
    <section id="gallery" className="border-b border-white/10 bg-[#0D0D10] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.22em] text-[#D4AF37] uppercase">
              Ishlar galereyasi
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-[#F8F6F1] sm:text-4xl">
              Soch turmaklari va interyer muhiti
            </h2>
          </div>
          <p className="text-xs text-[#F8F6F1]/55">
            Kattalashtirib ko‘rish uchun rasm ustiga bosing
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {GALLERY_ITEMS.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => setActiveIndex(idx)}
              className="group relative overflow-hidden border border-white/10 bg-[#121215] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <SafeImage
                  src={item.image}
                  alt={item.title}
                  fallbackTitle={item.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/90 via-[#09090B]/25 to-transparent" />

                <span className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center border border-white/20 bg-[#09090B]/70 text-[#F8F6F1] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <Maximize2 className="h-4 w-4" />
                </span>

                <div className="absolute right-0 bottom-0 left-0 p-6">
                  <p className="text-xs text-[#D4AF37]">
                    {item.category} · {item.barber}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-semibold text-[#F8F6F1]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#F8F6F1]/75">{item.description}</p>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-sm"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative w-full max-w-4xl border border-white/15 bg-[#09090B]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <div className="text-xs text-[#F8F6F1]/70">
                <span className="font-mono text-[#D4AF37] tabular-nums">
                  {activeIndex + 1} / {GALLERY_ITEMS.length}
                </span>{' '}
                · {activeItem.category} · {activeItem.barber}
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Galereyani yopish"
                className="inline-flex h-9 w-9 items-center justify-center border border-white/15 text-[#F8F6F1] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative aspect-[4/3] max-h-[70vh] w-full bg-black">
              <SafeImage
                src={activeItem.image}
                alt={activeItem.title}
                fallbackTitle={activeItem.title}
                className="h-full w-full object-contain"
              />

              <button
                type="button"
                onClick={handlePrev}
                aria-label="Oldingi rasm"
                className="absolute top-1/2 left-3 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center border border-white/20 bg-[#09090B]/80 text-[#F8F6F1] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Keyingi rasm"
                className="absolute top-1/2 right-3 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center border border-white/20 bg-[#09090B]/80 text-[#F8F6F1] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="border-t border-white/10 px-6 py-4">
              <h3 className="font-display text-2xl font-semibold text-[#F8F6F1]">
                {activeItem.title}
              </h3>
              <p className="mt-1 text-sm text-[#F8F6F1]/70">{activeItem.description}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
