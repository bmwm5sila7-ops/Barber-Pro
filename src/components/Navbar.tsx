import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  onBookClick: () => void;
}

const NAV_LINKS = [
  { href: '#about', label: 'Biz haqimizda' },
  { href: '#services', label: 'Xizmatlar' },
  { href: '#masters', label: 'Ustalar' },
  { href: '#gallery', label: 'Galereya' },
  { href: '#contact', label: 'Aloqa' },
];

export function Navbar({ onBookClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#09090B]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-5 py-4 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-2xl font-semibold tracking-[0.14em] text-[#F8F6F1] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
        >
          BARBER PRO
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Asosiy menyu" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#F8F6F1]/75 transition-colors duration-150 hover:text-[#D4AF37] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBookClick}
            className="hidden sm:inline-flex items-center justify-center bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#09090B] uppercase transition-colors duration-150 hover:bg-[#E2C25B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8F6F1]"
          >
            Uchrashuv belgilash
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden h-11 w-11 items-center justify-center border border-white/15 text-[#F8F6F1] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#09090B] px-5 py-5 md:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleLinkClick}
                className="py-2 text-base font-medium text-[#F8F6F1]/85 transition-colors hover:text-[#D4AF37]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookClick();
              }}
              className="mt-2 w-full bg-[#D4AF37] px-5 py-3 text-sm font-semibold tracking-wider text-[#09090B] uppercase transition-colors hover:bg-[#E2C25B] cursor-pointer"
            >
              Uchrashuv belgilash
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
