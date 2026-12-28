interface FooterProps {
  onOpenBooking: () => void;
  onOpenMyStays: () => void;
}

export function Footer({ onOpenBooking, onOpenMyStays }: FooterProps) {
  return (
    <footer className="bg-[#141413] text-[#F8F7F4] border-t border-[#2F2D29]">
      <div className="max-w-[1380px] mx-auto px-6 md:px-10 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-[#2F2D29]">
          <div className="md:col-span-5">
            <a href="#top" className="font-serif text-3xl tracking-[0.04em] text-[#F8F7F4]">
              Omni Residency
            </a>
            <p className="text-sm text-[#F8F7F4]/65 leading-relaxed mt-4 max-w-sm">
              9420 Wilshire Boulevard
              <br />
              Beverly Hills, California 90212
            </p>
            <p className="text-sm text-[#C9A96E] mt-3 tabular-nums">+1 (310) 555-0194</p>
          </div>

          <div className="md:col-span-3 space-y-3 text-sm">
            <p className="text-xs text-[#F8F7F4]/45 mb-3">The Residence</p>
            <div>
              <a href="#suites" className="text-[#F8F7F4]/80 hover:text-[#C9A96E] transition-colors">
                Suites &amp; Villas
              </a>
            </div>
            <div>
              <a
                href="#virtual-tours"
                className="text-[#F8F7F4]/80 hover:text-[#C9A96E] transition-colors"
              >
                Virtual Tours
              </a>
            </div>
            <div>
              <a href="#dining" className="text-[#F8F7F4]/80 hover:text-[#C9A96E] transition-colors">
                The Conservatory
              </a>
            </div>
            <div>
              <a
                href="#wellness"
                className="text-[#F8F7F4]/80 hover:text-[#C9A96E] transition-colors"
              >
                The Bathhouse &amp; Spa
              </a>
            </div>
          </div>

          <div className="md:col-span-4 space-y-3 text-sm">
            <p className="text-xs text-[#F8F7F4]/45 mb-3">Reservations</p>
            <div>
              <button
                type="button"
                onClick={onOpenBooking}
                className="text-[#F8F7F4]/80 hover:text-[#C9A96E] transition-colors cursor-pointer"
              >
                Reserve a Residence
              </button>
            </div>
            <div>
              <button
                type="button"
                onClick={onOpenMyStays}
                className="text-[#F8F7F4]/80 hover:text-[#C9A96E] transition-colors cursor-pointer"
              >
                Manage Existing Stay
              </button>
            </div>
            <div>
              <a
                href="#concierge"
                className="text-[#F8F7F4]/80 hover:text-[#C9A96E] transition-colors"
              >
                Private Concierge Desk
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#F8F7F4]/50">
          <p>© {new Date().getFullYear()} Omni Residency Beverly Hills. All rights reserved.</p>
          <p>Check-in 3:00 PM · Check-out 12:00 PM</p>
        </div>
      </div>
    </footer>
  );
}
