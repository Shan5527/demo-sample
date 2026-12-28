import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import {
  ENHANCEMENTS,
  SUITES,
  type EnhancementId,
  type SuiteId,
} from '../data/hotelData';
import {
  createReservation,
  signInWithGoogle,
  type ReservationRecord,
} from '../lib/firebase';
import {
  addDaysISO,
  calculateStayQuote,
  EMAIL_REGEX,
  ESTATE_SERVICE_FEE,
  formatCurrency,
  formatDisplayDate,
  getTodayISO,
  PHONE_REGEX,
} from '../lib/pricing';
import { SafeImage } from './SafeImage';

interface BookingDrawerProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  checkIn: string;
  checkOut: string;
  guests: number;
  suiteId: SuiteId;
  selectedEnhancements: EnhancementId[];
  onChangeCheckIn: (val: string) => void;
  onChangeCheckOut: (val: string) => void;
  onChangeGuests: (val: number) => void;
  onChangeSuiteId: (val: SuiteId) => void;
  onToggleEnhancement: (id: EnhancementId) => void;
  onReservationCreated: (record: ReservationRecord) => void;
  onOpenMyStays: () => void;
}

type Step = 1 | 2 | 3 | 'confirmed';

export function BookingDrawer({
  open,
  onClose,
  user,
  checkIn,
  checkOut,
  guests,
  suiteId,
  selectedEnhancements,
  onChangeCheckIn,
  onChangeCheckOut,
  onChangeGuests,
  onChangeSuiteId,
  onToggleEnhancement,
  onReservationCreated,
  onOpenMyStays,
}: BookingDrawerProps) {
  const [step, setStep] = useState<Step>(1);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedRecord, setConfirmedRecord] = useState<ReservationRecord | null>(null);

  const activeSuite = SUITES.find((s) => s.id === suiteId) ?? SUITES[0];
  const quote = calculateStayQuote(activeSuite, checkIn, checkOut, selectedEnhancements);
  const minToday = getTodayISO();

  useEffect(() => {
    if (open && user) {
      if (!guestName && user.displayName) setGuestName(user.displayName);
      if (!guestEmail && user.email) setGuestEmail(user.email);
    }
  }, [open, user, guestName, guestEmail]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep(1);
      setConfirmedRecord(null);
    }
    setError(null);
    onClose();
  };

  const handleNextFromStep1 = () => {
    setError(null);
    if (quote.nights < 1) {
      setError('Please choose a check-out date after your check-in date.');
      return;
    }
    if (quote.nights > 30) {
      setError('Online reservations support stays up to 30 nights. Please contact our concierge for longer residencies.');
      return;
    }
    setStep(2);
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (guestName.trim().length < 2) {
      setError('Please enter the primary guest full name.');
      return;
    }
    if (!EMAIL_REGEX.test(guestEmail.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!PHONE_REGEX.test(guestPhone.trim())) {
      setError('Please enter a valid phone number (7–32 digits/symbols).');
      return;
    }

    setSubmitting(true);
    try {
      let activeUser = user;
      if (!activeUser) {
        activeUser = await signInWithGoogle();
      }
      const record = await createReservation(activeUser, {
        suiteId: activeSuite.id,
        suiteName: activeSuite.name,
        checkIn,
        checkOut,
        nights: quote.nights,
        guests: Math.min(guests, activeSuite.maxGuests),
        nightlyRate: activeSuite.nightlyRate,
        enhancements: selectedEnhancements,
        enhancementsTotal: quote.enhancementsTotal,
        taxesAndFees: quote.taxesAndFees,
        totalAmount: quote.totalAmount,
        guestName,
        guestEmail,
        guestPhone,
        specialRequests,
      });
      setConfirmedRecord(record);
      setStep('confirmed');
      onReservationCreated(record);
    } catch (err) {
      setError(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'Could not finalize reservation. Please ensure Google Sign-In completed and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Reserve a stay at Omni Residency Beverly Hills"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="relative w-full max-w-2xl bg-[#F8F7F4] text-[#181816] h-full flex flex-col shadow-2xl border-l border-[#DDD7CD]">
        {/* Header */}
        <div className="px-6 md:px-8 py-5 border-b border-[#DDD7CD] flex items-center justify-between gap-4 bg-[#F8F7F4]">
          <div>
            <p className="text-xs text-[#8C6F3D] tracking-[0.04em]">
              {step === 'confirmed' ? 'Reservation Confirmed' : `Step ${step} of 3`}
            </p>
            <h2 className="font-serif text-2xl md:text-3xl text-[#181816] font-normal leading-tight">
              {step === 1 && 'Select Dates & Residence'}
              {step === 2 && 'Tailor Your Stay'}
              {step === 3 && 'Guest Details & Review'}
              {step === 'confirmed' && 'We await your arrival'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close reservation drawer"
            className="w-10 h-10 flex items-center justify-center text-[#181816] hover:bg-[#EFECE6] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Step progress bar */}
        {step !== 'confirmed' && (
          <div className="px-6 md:px-8 py-3 bg-[#EFECE6] border-b border-[#DDD7CD] flex items-center gap-6 text-xs">
            {[
              { id: 1 as const, label: '01. Residence' },
              { id: 2 as const, label: '02. Enhancements' },
              { id: 3 as const, label: '03. Confirmation' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  if (s.id < step || (s.id === 2 && quote.nights > 0)) {
                    setStep(s.id);
                  }
                }}
                className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  step === s.id
                    ? 'text-[#181816] font-medium border-b border-[#8C6F3D] pb-0.5'
                    : s.id < step
                      ? 'text-[#8C6F3D]'
                      : 'text-[#5C5A55]/70'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 md:px-8 py-7">
          {step === 1 && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                    className="w-full h-11 px-3 bg-white border border-[#DDD7CD] text-sm tabular-nums focus:outline-none focus:border-[#8C6F3D]"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs text-[#5C5A55] mb-1.5">Check-out</span>
                  <input
                    type="date"
                    value={checkOut}
                    min={addDaysISO(checkIn, 1)}
                    onChange={(e) => onChangeCheckOut(e.target.value)}
                    className="w-full h-11 px-3 bg-white border border-[#DDD7CD] text-sm tabular-nums focus:outline-none focus:border-[#8C6F3D]"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs text-[#5C5A55] mb-1.5">Guests</span>
                  <select
                    value={guests}
                    onChange={(e) => onChangeGuests(Number(e.target.value))}
                    className="w-full h-11 px-3 bg-white border border-[#DDD7CD] text-sm tabular-nums focus:outline-none focus:border-[#8C6F3D]"
                  >
                    {Array.from({ length: activeSuite.maxGuests }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div>
                <p className="text-xs text-[#5C5A55] mb-3">Choose Residence</p>
                <div className="space-y-4">
                  {SUITES.map((s) => {
                    const selected = s.id === suiteId;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          onChangeSuiteId(s.id);
                          if (guests > s.maxGuests) onChangeGuests(s.maxGuests);
                        }}
                        className={`w-full text-left border transition-colors p-3 flex gap-4 cursor-pointer ${
                          selected
                            ? 'border-[#181816] bg-white'
                            : 'border-[#DDD7CD] bg-[#F8F7F4] hover:border-[#8C6F3D]'
                        }`}
                      >
                        <div className="w-28 sm:w-36 aspect-[16/10] overflow-hidden shrink-0 bg-[#EFECE6]">
                          <SafeImage
                            src={s.image}
                            alt={s.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-serif text-xl text-[#181816] font-normal truncate">
                                {s.name}
                              </h3>
                              <span className="text-sm font-medium text-[#181816] tabular-nums shrink-0">
                                {formatCurrency(s.nightlyRate)}
                                <span className="text-xs text-[#5C5A55] font-normal">/nt</span>
                              </span>
                            </div>
                            <p className="text-xs text-[#5C5A55] mt-1 tabular-nums">
                              {s.areaSqFt.toLocaleString()} sq ft · Up to {s.maxGuests} guests ·{' '}
                              {s.beds}
                            </p>
                          </div>
                          <p className="text-xs text-[#8C6F3D] mt-2">
                            {selected ? 'Selected for your stay' : 'Select residence'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="text-sm text-[#5C5A55] mb-6">
                Optional curated additions arranged prior to check-in for your stay in{' '}
                <span className="text-[#181816] font-medium">{activeSuite.name}</span>.
              </p>

              {ENHANCEMENTS.map((opt) => {
                const checked = selectedEnhancements.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onToggleEnhancement(opt.id)}
                    className={`w-full text-left border p-5 flex items-start gap-4 transition-colors cursor-pointer ${
                      checked
                        ? 'border-[#181816] bg-white'
                        : 'border-[#DDD7CD] bg-[#F8F7F4] hover:border-[#8C6F3D]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 border flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-[#181816] border-[#181816] text-[#F8F7F4]'
                          : 'border-[#5C5A55]/50 bg-white'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" strokeWidth={2} />}
                    </span>

                    <div className="flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                        <h3 className="font-serif text-xl text-[#181816] font-normal">
                          {opt.title}
                        </h3>
                        <span className="text-sm text-[#181816] font-medium tabular-nums">
                          {formatCurrency(opt.price)}{' '}
                          <span className="text-xs text-[#5C5A55] font-normal">{opt.cadence}</span>
                        </span>
                      </div>
                      <p className="text-xs text-[#5C5A55] leading-relaxed">{opt.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {step === 3 && (
            <form id="reservation-confirm-form" onSubmit={(e) => void handleConfirm(e)} className="space-y-6" noValidate>
              {/* Summary card */}
              <div className="border border-[#DDD7CD] bg-white p-5 flex gap-4">
                <div className="w-24 aspect-[16/10] shrink-0 overflow-hidden bg-[#EFECE6]">
                  <SafeImage
                    src={activeSuite.image}
                    alt={activeSuite.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-serif text-xl text-[#181816] leading-tight">
                    {activeSuite.name}
                  </p>
                  <p className="text-xs text-[#5C5A55] mt-1 tabular-nums">
                    {formatDisplayDate(checkIn)} – {formatDisplayDate(checkOut)} · {quote.nights}{' '}
                    {quote.nights === 1 ? 'night' : 'nights'} · {guests}{' '}
                    {guests === 1 ? 'guest' : 'guests'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-xs text-[#5C5A55] mb-1.5">Primary Guest Name</span>
                  <input
                    type="text"
                    value={guestName}
                    maxLength={120}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Full name"
                    className="w-full h-11 px-3 bg-white border border-[#DDD7CD] text-sm focus:outline-none focus:border-[#8C6F3D]"
                    required
                  />
                </label>

                <label className="block">
                  <span className="block text-xs text-[#5C5A55] mb-1.5">Phone Number</span>
                  <input
                    type="tel"
                    value={guestPhone}
                    maxLength={32}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+1 (310) 555-0148"
                    className="w-full h-11 px-3 bg-white border border-[#DDD7CD] text-sm tabular-nums focus:outline-none focus:border-[#8C6F3D]"
                    required
                  />
                </label>
              </div>

              <label className="block">
                <span className="block text-xs text-[#5C5A55] mb-1.5">Email Address</span>
                <input
                  type="email"
                  value={guestEmail}
                  maxLength={160}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="guest@domain.com"
                  className="w-full h-11 px-3 bg-white border border-[#DDD7CD] text-sm focus:outline-none focus:border-[#8C6F3D]"
                  required
                />
              </label>

              <label className="block">
                <span className="block text-xs text-[#5C5A55] mb-1.5">
                  Arrival &amp; Room Preferences (optional)
                </span>
                <textarea
                  rows={3}
                  value={specialRequests}
                  maxLength={500}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="Feather-free pillows, quiet upper floor, flight arrival time..."
                  className="w-full p-3 bg-white border border-[#DDD7CD] text-sm focus:outline-none focus:border-[#8C6F3D] resize-y"
                />
              </label>

              {/* Transparent Itemized Breakdown */}
              <div className="border-t border-b border-[#DDD7CD] py-5 space-y-2.5 text-sm">
                <div className="flex justify-between tabular-nums">
                  <span className="text-[#5C5A55]">
                    {activeSuite.name} ({formatCurrency(activeSuite.nightlyRate)} × {quote.nights}{' '}
                    {quote.nights === 1 ? 'night' : 'nights'})
                  </span>
                  <span className="text-[#181816]">{formatCurrency(quote.roomSubtotal)}</span>
                </div>

                {selectedEnhancements.map((id) => {
                  const opt = ENHANCEMENTS.find((item) => item.id === id);
                  if (!opt) return null;
                  const amount =
                    opt.cadence === 'per evening' ? opt.price * quote.nights : opt.price;
                  return (
                    <div key={id} className="flex justify-between tabular-nums">
                      <span className="text-[#5C5A55]">
                        {opt.title}
                        {opt.cadence === 'per evening' ? ` (× ${quote.nights})` : ''}
                      </span>
                      <span className="text-[#181816]">{formatCurrency(amount)}</span>
                    </div>
                  );
                })}

                <div className="flex justify-between tabular-nums">
                  <span className="text-[#5C5A55]">
                    Beverly Hills Occupancy Tax (14%) &amp; Estate Fee ({formatCurrency(ESTATE_SERVICE_FEE)})
                  </span>
                  <span className="text-[#181816]">{formatCurrency(quote.taxesAndFees)}</span>
                </div>

                <div className="flex justify-between pt-3 border-t border-[#DDD7CD] text-base font-medium tabular-nums">
                  <span>Estimated Total</span>
                  <span>{formatCurrency(quote.totalAmount)}</span>
                </div>
              </div>

              <p className="text-xs text-[#5C5A55] leading-relaxed">
                {user
                  ? `Confirming saves this reservation directly to your private ledger (${user.email}). No card is charged in this reservation preview.`
                  : 'You will be prompted to sign in with Google when confirming so your reservation is saved securely to your personal guest ledger.'}
              </p>
            </form>
          )}

          {step === 'confirmed' && confirmedRecord && (
            <div className="space-y-8 py-4">
              <div className="border border-[#8C6F3D]/60 bg-white p-8">
                <div className="inline-flex items-center justify-center w-11 h-11 border border-[#8C6F3D] text-[#8C6F3D] mb-6">
                  <Check className="w-5 h-5" strokeWidth={1.5} />
                </div>

                <p className="text-xs text-[#5C5A55] mb-1">Confirmation Reference</p>
                <p className="font-mono text-xl text-[#181816] tracking-wider tabular-nums mb-6">
                  {confirmedRecord.confirmationCode}
                </p>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-6 py-5 border-t border-b border-[#DDD7CD] text-sm">
                  <div>
                    <dt className="text-xs text-[#5C5A55]">Residence</dt>
                    <dd className="text-[#181816] font-medium mt-0.5">
                      {confirmedRecord.suiteName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5C5A55]">Guest</dt>
                    <dd className="text-[#181816] font-medium mt-0.5">
                      {confirmedRecord.guestName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5C5A55]">Dates</dt>
                    <dd className="text-[#181816] mt-0.5 tabular-nums">
                      {formatDisplayDate(confirmedRecord.checkIn)} –{' '}
                      {formatDisplayDate(confirmedRecord.checkOut)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5C5A55]">Total Estimate</dt>
                    <dd className="text-[#181816] font-medium mt-0.5 tabular-nums">
                      {formatCurrency(confirmedRecord.totalAmount)}
                    </dd>
                  </div>
                </dl>

                <p className="text-xs text-[#5C5A55] leading-relaxed mt-5">
                  A copy of this folio is stored in your private My Stays ledger at 9420 Wilshire
                  Boulevard, Beverly Hills. Check-in begins at 3:00 PM.
                </p>
              </div>

              <div className="flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onOpenMyStays();
                  }}
                  className="px-6 py-3 bg-[#181816] text-[#F8F7F4] text-sm font-medium hover:bg-[#8C6F3D] transition-colors cursor-pointer"
                >
                  View in My Stays
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-6 py-3 border border-[#DDD7CD] text-sm text-[#181816] hover:border-[#181816] transition-colors cursor-pointer"
                >
                  Return to Residence
                </button>
              </div>
            </div>
          )}

          {error && (
            <p className="mt-6 text-xs text-[#8E2A23] bg-[#FBF2F1] border border-[#E7C8C5] px-4 py-3">
              {error}
            </p>
          )}
        </div>

        {/* Sticky Footer Bar with Real-Time Quote & Step Controls */}
        {step !== 'confirmed' && (
          <div className="px-6 md:px-8 py-5 border-t border-[#DDD7CD] bg-white flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#5C5A55] tabular-nums">
                {quote.nights > 0
                  ? `${quote.nights} ${quote.nights === 1 ? 'night' : 'nights'} · Incl. taxes & fee`
                  : 'Select valid dates'}
              </p>
              <p className="font-serif text-2xl text-[#181816] tabular-nums leading-tight">
                {quote.nights > 0 ? formatCurrency(quote.totalAmount) : '—'}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStep((s) => (s === 3 ? 2 : 1));
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-3 border border-[#DDD7CD] text-sm text-[#181816] hover:border-[#181816] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
              )}

              {step === 1 && (
                <button
                  type="button"
                  onClick={handleNextFromStep1}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#181816] text-[#F8F7F4] text-sm font-medium hover:bg-[#8C6F3D] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {step === 2 && (
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStep(3);
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#181816] text-[#F8F7F4] text-sm font-medium hover:bg-[#8C6F3D] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Review &amp; Details</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {step === 3 && (
                <button
                  type="submit"
                  form="reservation-confirm-form"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-7 py-3 bg-[#8C6F3D] text-[#F8F7F4] text-sm font-medium hover:bg-[#735A30] transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  <span>
                    {submitting
                      ? 'Confirming...'
                      : user
                        ? 'Confirm Reservation'
                        : 'Sign In & Confirm'}
                  </span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
