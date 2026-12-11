import { motion } from 'motion/react';

const PRINCIPLES = [
  {
    index: '01',
    title: 'Shaxsiy diagnostika',
    text: 'Har bir tashrif bosh tuzilishi, soch zichligi va kundalik turmaklash odatlaringizni qisqa tahlil qilishdan boshlanadi.',
  },
  {
    index: '02',
    title: 'Yapon po‘lati va italyan parvarishi',
    text: 'Faqat qo‘lda charxlangan yapon qaychilari, bir martalik xavfli ustara tig‘lari va Proraso hamda Depot kosmetikasidan foydalanamiz.',
  },
  {
    index: '03',
    title: 'Aniq vaqt intizomi',
    text: 'Kutish va kechikishlarsiz: onlayn bron tizimi har bir mijoz uchun alohida vaqt oralig‘ini kafolatlaydi.',
  },
];

export function AboutSection() {
  return (
    <section id="about" className="border-b border-white/10 bg-[#09090B] py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-12 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5"
        >
          <p className="text-xs font-medium tracking-[0.22em] text-[#D4AF37] uppercase">
            Biz haqimizda
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-[#F8F6F1] sm:text-4xl">
            Shovqinsiz hashamat va haqiqiy erkaklar madaniyati.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[#F8F6F1]/70">
            Barber Pro oddiy sartaroshxona emas. Bu yerda siz shahar shovqinidan chetga chiqib, yangi damlangan espresso ustida o‘z tashqi ko‘rinishingizni ishonchli qo‘llarga topshirasiz.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-6 border-t border-white/10 pt-8">
            <div>
              <p className="font-display text-3xl font-semibold text-[#D4AF37] tabular-nums">4 800+</p>
              <p className="mt-1 text-xs text-[#F8F6F1]/60">Doimiy mijozlar</p>
            </div>
            <div>
              <p className="font-display text-3xl font-semibold text-[#D4AF37] tabular-nums">10 yil</p>
              <p className="mt-1 text-xs text-[#F8F6F1]/60">Bosh usta tajribasi</p>
            </div>
            <div>
              <p className="font-display text-3xl font-semibold text-[#D4AF37] tabular-nums">4.9 / 5</p>
              <p className="mt-1 text-xs text-[#F8F6F1]/60">Mijoz bahosi</p>
            </div>
          </div>
        </motion.div>

        <div className="divide-y divide-white/10 border-t border-b border-white/10 lg:col-span-7">
          {PRINCIPLES.map((item, idx) => (
            <motion.div
              key={item.index}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="grid gap-3 py-8 sm:grid-cols-12 sm:items-baseline"
            >
              <span className="font-mono text-sm text-[#D4AF37] tabular-nums sm:col-span-2">
                {item.index}.
              </span>
              <div className="sm:col-span-10">
                <h3 className="font-display text-2xl font-medium text-[#F8F6F1]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#F8F6F1]/70">{item.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
