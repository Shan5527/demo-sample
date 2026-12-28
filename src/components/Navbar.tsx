import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onOpenBooking: () => void;
  onOpenMyStays: () => void;
  reservationsCount: number;
}

export function Navbar({ onOpenBooking, onOpenMyStays, reservationsCount }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 48);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const linkClass = scrolled
    ? 'text-[#181816] hover:text-[#8C6F3D] transition-colors whitespace-nowrap shrink-0 relative after:absolute after:bottom-[-3px] after:left-0 after:h-[1px] after:w-0 hover:after:w-full after:bg-[#8C6F3D] after:transition-all'
    : 'text-[#F8F7F4]/95 hover:text-white transition-colors whitespace-nowrap shrink-0 relative after:absolute after:bottom-[-3px] after:left-0 after:h-[1px] after:w-0 hover:after:w-full after:bg-[#C9A96E] after:transition-all';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-200 ${
        scrolled
          ? 'bg-[#F8F7F4]/95 backdrop-blur-md border-b border-[#DDD7CD]'
          : 'bg-gradient-to-b from-black/60 via-black/25 to-transparent'
      }`}
    >
      <div className="max-w-[1380px] mx-auto px-6 md:px-10 h-18 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className={`font-serif text-2xl tracking-[0.04em] whitespace-nowrap shrink-0 transition-colors ${
            scrolled ? 'text-[#181816]' : 'text-[#F8F7F4]'
          }`}
        >
          Omni Residency
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-8 text-sm font-normal" aria-label="Primary">
          <a href="#suites" className={linkClass}>
            Suites
          </a>
          <a href="#virtual-tours" className={linkClass}>
            Virtual Tours
          </a>
          <a href="#dining" className={linkClass}>
            Dining
          </a>
          <a href="#wellness" className={linkClass}>
            Wellness
          </a>
          <button
            type="button"
            onClick={onOpenMyStays}
            className={`${linkClass} cursor-pointer tabular-nums`}
          >
            {reservationsCount > 0 ? `My Stays (${reservationsCount})` : 'My Stays'}
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBooking}
            className={`hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A96E] ${
              scrolled
                ? 'bg-[#181816] text-[#F8F7F4] hover:bg-[#8C6F3D]'
                : 'bg-[#F8F7F4] text-[#181816] hover:bg-[#C9A96E] hover:text-[#141413]'
            }`}
          >
            Reserve Stay
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`lg:hidden inline-flex items-center justify-center w-11 h-11 cursor-pointer transition-colors ${
              scrolled ? 'text-[#181816]' : 'text-[#F8F7F4]'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation sheet */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#F8F7F4] border-b border-[#DDD7CD] px-6 py-6">
          <nav className="flex flex-col gap-4 text-base text-[#181816]">
            <a
              href="#suites"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 border-b border-[#EFECE6]"
            >
              Suites
            </a>
            <a
              href="#virtual-tours"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 border-b border-[#EFECE6]"
            >
              Virtual Tours
            </a>
            <a
              href="#dining"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 border-b border-[#EFECE6]"
            >
              Dining
            </a>
            <a
              href="#wellness"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 border-b border-[#EFECE6]"
            >
              Wellness
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenMyStays();
              }}
              className="py-1.5 text-left border-b border-[#EFECE6] cursor-pointer"
            >
              {reservationsCount > 0 ? `My Stays (${reservationsCount})` : 'My Stays'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenBooking();
              }}
              className="mt-2 w-full py-3 bg-[#181816] text-[#F8F7F4] text-sm font-medium cursor-pointer"
            >
              Reserve Stay
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
