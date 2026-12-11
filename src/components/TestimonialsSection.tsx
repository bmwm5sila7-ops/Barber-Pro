import { Star } from 'lucide-react';
import { motion } from 'motion/react';
import { TESTIMONIALS } from '../data/assets';

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="border-b border-white/10 bg-[#09090B] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.22em] text-[#D4AF37] uppercase">
              Mijozlar fikrlari
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-[#F8F6F1] sm:text-4xl">
              Ishonch natija bilan o‘lchanadi
            </h2>
          </div>
          <p className="font-mono text-xs text-[#F8F6F1]/60 tabular-nums">
            4.9 / 5 o‘rtacha baho · 320+ fikr
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item, idx) => (
            <motion.blockquote
              key={item.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-between border border-white/10 bg-[#121215] p-7"
            >
              <div>
                <div className="flex items-center gap-1 text-[#D4AF37]" aria-label={`${item.rating} yulduz`}>
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-[#D4AF37]" />
                  ))}
                </div>
                <p className="mt-5 text-sm leading-relaxed text-[#F8F6F1]/85">
                  “{item.quote}”
                </p>
              </div>

              <footer className="mt-7 border-t border-white/10 pt-4">
                <p className="font-display text-lg font-semibold text-[#F8F6F1]">
                  {item.author}
                </p>
                <p className="mt-0.5 text-xs text-[#F8F6F1]/55">
                  {item.role} · {item.service}
                </p>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
