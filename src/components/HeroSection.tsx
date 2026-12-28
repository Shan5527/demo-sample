import { ArrowDownRight } from 'lucide-react';
import { IMAGES, SUITES, type SuiteId } from '../data/hotelData';
import { addDaysISO, diffNights, getTodayISO } from '../lib/pricing';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  checkIn: string;
  checkOut: string;
  guests: number;
  suiteId: SuiteId;
  onChangeCheckIn: (val: string) => void;
  onChangeCheckOut: (val: string) => void;
  onChangeGuests: (val: number) => void;
  onChangeSuiteId: (val: SuiteId) => void;
  onCheckAvailability: () => void;
  onJumpToTour: () => void;
}

export function HeroSection({
  checkIn,
  checkOut,
  guests,
  suiteId,
  onChangeCheckIn,
  onChangeCheckOut,
  onChangeGuests,
  onChangeSuiteId,
  onCheckAvailability,
  onJumpToTour,
}: HeroSectionProps) {
  const minToday = getTodayISO();
  const minCheckOut = addDaysISO(checkIn, 1);
  const nights = diffNights(checkIn, checkOut);
  const selectedSuite = SUITES.find((s) => s.id === suiteId) ?? SUITES[0];

  return (
    <section id="top" className="relative bg-[#141413]">
      {/* Full-bleed twilight architectural frame */}
      <div className="relative min-h-[78vh] lg:min-h-[84vh] w-full overflow-hidden flex items-end">
        <SafeImage
          src={IMAGES.exterior}
          alt="Omni Residency Beverly Hills twilight arrival courtyard and travertine facade"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Measured contrast scrim for crisp WCAG AA legibility */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/38 to-black/15"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-[1380px] mx-auto px-6 md:px-10 pt-32 pb-16 md:pb-20">
          <div className="max-w-2xl">
            <p className="text-xs md:text-sm text-[#E7D8BC] tracking-[0.06em] mb-4">
              9420 Wilshire Boulevard · Beverly Hills, California
            </p>
            <h1 className="font-serif text-[clamp(2.6rem,5.2vw,4.5rem)] leading-[1.05] text-[#F8F7F4] font-normal tracking-[-0.01em] mb-6">
              Quiet permanence in the heart of Beverly Hills
            </h1>
            <p className="text-base md:text-lg text-[#F8F7F4]/85 leading-relaxed max-w-xl mb-9">
              Thirty-six honed travertine residences, private garden plunge pools, and a sunlit
              conservatory kitchen tucked quietly behind mature California olive trees.
            </p>

            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={onCheckAvailability}
                className="px-7 py-3.5 bg-[#C9A96E] text-[#141413] text-sm font-medium hover:bg-[#DFC48E] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Reserve a Residence
              </button>

              <button
                type="button"
                onClick={onJumpToTour}
                className="inline-flex items-center gap-2 text-sm text-[#F8F7F4] border-b border-[#F8F7F4]/60 pb-1 hover:border-[#C9A96E] hover:text-[#C9A96E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explore Virtual Tours</span>
                <ArrowDownRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width horizontal architectural booking strip directly below hero */}
      <div className="bg-[#F8F7F4] border-b border-[#DDD7CD]">
        <div className="max-w-[1380px] mx-auto px-6 md:px-10 py-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onCheckAvailability();
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.75fr_1.4fr_auto] gap-5 items-end"
          >
            <label className="block">
              <span className="block text-xs text-[#5C5A55] mb-1.5">Check-in</span>
              <input
                type="date"
                value={checkIn}
                min={minToday}
                onChange={(e) => {
                  const nextIn = e.target.value;
                  onChangeCheckIn(nextIn);
                  if (nextIn && checkOut <= nextIn) {
                    onChangeCheckOut(addDaysISO(nextIn, 2));
                  }
                }}
                className="w-full h-11 px-3 bg-white border border-[#DDD7CD] text-sm text-[#181816] tabular-nums focus:outline-none focus:border-[#8C6F3D]"
                required
              />
            </label>

            <label className="block">
              <span className="block text-xs text-[#5C5A55] mb-1.5">
                Check-out{nights > 0 ? ` · ${nights} night${nights === 1 ? '' : 's'}` : ''}
              </span>
              <input
                type="date"
                value={checkOut}
                min={minCheckOut}
                onChange={(e) => onChangeCheckOut(e.target.value)}
                className="w-full h-11 px-3 bg-white border border-[#DDD7CD] text-sm text-[#181816] tabular-nums focus:outline-none focus:border-[#8C6F3D]"
                required
              />
            </label>

            <label className="block">
              <span className="block text-xs text-[#5C5A55] mb-1.5">Guests</span>
              <select
                value={guests}
                onChange={(e) => onChangeGuests(Number(e.target.value))}
                className="w-full h-11 px-3 bg-white border border-[#DDD7CD] text-sm text-[#181816] tabular-nums focus:outline-none focus:border-[#8C6F3D]"
              >
                {Array.from({ length: selectedSuite.maxGuests }, (_, idx) => idx + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'Guest' : 'Guests'}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-xs text-[#5C5A55] mb-1.5">Residence</span>
              <select
                value={suiteId}
                onChange={(e) => {
                  const nextId = e.target.value as SuiteId;
                  onChangeSuiteId(nextId);
                  const nextSuite = SUITES.find((s) => s.id === nextId);
                  if (nextSuite && guests > nextSuite.maxGuests) {
                    onChangeGuests(nextSuite.maxGuests);
                  }
                }}
                className="w-full h-11 px-3 bg-white border border-[#DDD7CD] text-sm text-[#181816] focus:outline-none focus:border-[#8C6F3D]"
              >
                {SUITES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — ${s.nightlyRate.toLocaleString()}/night
                  </option>
                ))}
              </select>
            </label>

            <button
              type="submit"
              className="h-11 px-7 bg-[#181816] text-[#F8F7F4] text-sm font-medium hover:bg-[#8C6F3D] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6F3D]"
            >
              Check Availability
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
