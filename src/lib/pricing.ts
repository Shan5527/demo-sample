import { ENHANCEMENTS, type EnhancementId, type SuiteSpec } from '../data/hotelData';

export const TAX_RATE = 0.14; // Beverly Hills Transient Occupancy Tax (14%)
export const ESTATE_SERVICE_FEE = 95; // Flat estate fee per stay in USD

export const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const PHONE_REGEX = /^[0-9+\-\s()]{7,32}$/;
export const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
export const ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getTodayISO(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 10);
}

export function addDaysISO(dateISO: string, days: number): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function diffNights(checkIn: string, checkOut: string): number {
  if (!DATE_REGEX.test(checkIn) || !DATE_REGEX.test(checkOut)) return 0;
  const [y1, m1, d1] = checkIn.split('-').map(Number);
  const [y2, m2, d2] = checkOut.split('-').map(Number);
  const start = Date.UTC(y1, m1 - 1, d1);
  const end = Date.UTC(y2, m2 - 1, d2);
  const nights = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return nights > 0 ? nights : 0;
}

export function formatDisplayDate(dateISO: string): string {
  if (!DATE_REGEX.test(dateISO)) return dateISO;
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export interface StayQuote {
  nights: number;
  roomSubtotal: number;
  enhancementsTotal: number;
  taxesAndFees: number;
  totalAmount: number;
}

export function calculateStayQuote(
  suite: SuiteSpec,
  checkIn: string,
  checkOut: string,
  selectedEnhancements: EnhancementId[]
): StayQuote {
  const nights = Math.min(30, Math.max(0, diffNights(checkIn, checkOut)));
  const roomSubtotal = Math.round(suite.nightlyRate * nights);
  const enhancementsTotal = Math.round(
    selectedEnhancements.reduce((sum, id) => {
      const opt = ENHANCEMENTS.find((item) => item.id === id);
      if (!opt) return sum;
      return sum + (opt.cadence === 'per evening' ? opt.price * Math.max(1, nights) : opt.price);
    }, 0)
  );
  const taxesAndFees =
    nights > 0 ? Math.round((roomSubtotal + enhancementsTotal) * TAX_RATE) + ESTATE_SERVICE_FEE : 0;
  const totalAmount = roomSubtotal + enhancementsTotal + taxesAndFees;
  return { nights, roomSubtotal, enhancementsTotal, taxesAndFees, totalAmount };
}

export function generateConfirmationCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `OMNI-BH-${suffix}`;
}

export function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}
