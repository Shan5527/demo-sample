import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { LogOut, X } from 'lucide-react';
import { CONCIERGE_TOPICS, ENHANCEMENTS } from '../data/hotelData';
import {
  cancelReservation,
  signInWithGoogle,
  signOutGuest,
  updateReservationDetails,
  type ConciergeRequestRecord,
  type ReservationRecord,
} from '../lib/firebase';
import { formatCurrency, formatDisplayDate, PHONE_REGEX } from '../lib/pricing';

interface MyStaysDrawerProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  authReady: boolean;
  reservations: ReservationRecord[];
  conciergeRequests: ConciergeRequestRecord[];
  loading: boolean;
  onRefresh: () => void;
  onOpenBooking: () => void;
}

export function MyStaysDrawer({
  open,
  onClose,
  user,
  authReady,
  reservations,
  conciergeRequests,
  loading,
  onRefresh,
  onOpenBooking,
}: MyStaysDrawerProps) {
  const [activeTab, setActiveTab] = useState<'reservations' | 'concierge'>('reservations');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPhone, setEditPhone] = useState('');
  const [editRequests, setEditRequests] = useState('');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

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

  const handleSaveNotes = async (res: ReservationRecord) => {
    if (!user) return;
    setFeedback(null);
    if (!PHONE_REGEX.test(editPhone.trim())) {
      setFeedback('Please enter a valid contact phone number.');
      return;
    }
    setBusyId(res.id);
    try {
      await updateReservationDetails(user.uid, res.id, editPhone, editRequests);
      setEditingId(null);
      onRefresh();
    } catch (err) {
      setFeedback(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'Unable to update reservation preferences.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (res: ReservationRecord) => {
    if (!user) return;
    setFeedback(null);
    setBusyId(res.id);
    try {
      await cancelReservation(user.uid, res.id);
      setConfirmCancelId(null);
      onRefresh();
    } catch {
      setFeedback('Unable to cancel reservation right now. Please contact our desk.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="My Stays guest ledger"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl bg-[#F8F7F4] text-[#181816] h-full flex flex-col border-l border-[#DDD7CD] shadow-2xl">
        <div className="px-6 md:px-8 py-5 border-b border-[#DDD7CD] flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#8C6F3D]">Private Guest Ledger</p>
            <h2 className="font-serif text-3xl text-[#181816] font-normal">My Stays</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close My Stays"
            className="w-10 h-10 flex items-center justify-center hover:bg-[#EFECE6] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 md:px-8 py-6">
          {!authReady ? (
            <p className="text-sm text-[#5C5A55]">Preparing guest ledger...</p>
          ) : !user ? (
            <div className="border border-[#DDD7CD] bg-white p-8 text-center">
              <h3 className="font-serif text-2xl text-[#181816] font-normal mb-3">
                Access your reservations
              </h3>
              <p className="text-sm text-[#5C5A55] leading-relaxed mb-7 max-w-sm mx-auto">
                Sign in with your Google account to view upcoming stays, adjust arrival notes, or
                review concierge correspondence.
              </p>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="px-7 py-3 bg-[#181816] text-[#F8F7F4] text-sm font-medium hover:bg-[#8C6F3D] transition-colors cursor-pointer"
              >
                Sign In with Google
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Account bar */}
              <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#DDD7CD]">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#181816] truncate">
                    {user.displayName || 'Registered Guest'}
                  </p>
                  <p className="text-xs text-[#5C5A55] truncate">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void signOutGuest()}
                  className="inline-flex items-center gap-1.5 text-xs text-[#5C5A55] hover:text-[#181816] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>

              {/* Segmented tab switcher */}
              <div className="inline-flex p-1 bg-[#EFECE6]">
                <button
                  type="button"
                  onClick={() => setActiveTab('reservations')}
                  className={`px-4 py-2 text-xs font-medium cursor-pointer tabular-nums ${
                    activeTab === 'reservations'
                      ? 'bg-[#181816] text-[#F8F7F4]'
                      : 'text-[#5C5A55] hover:text-[#181816]'
                  }`}
                >
                  Reservations ({reservations.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('concierge')}
                  className={`px-4 py-2 text-xs font-medium cursor-pointer tabular-nums ${
                    activeTab === 'concierge'
                      ? 'bg-[#181816] text-[#F8F7F4]'
                      : 'text-[#5C5A55] hover:text-[#181816]'
                  }`}
                >
                  Concierge Notes ({conciergeRequests.length})
                </button>
              </div>

              {feedback && (
                <p className="text-xs text-[#8E2A23] bg-[#FBF2F1] border border-[#E7C8C5] px-3.5 py-2.5">
                  {feedback}
                </p>
              )}

              {loading ? (
                <p className="text-sm text-[#5C5A55]">Loading your ledger...</p>
              ) : activeTab === 'reservations' ? (
                reservations.length === 0 ? (
                  <div className="border border-[#DDD7CD] bg-white p-8 text-center">
                    <p className="font-serif text-2xl text-[#181816] mb-2">No stays recorded yet</p>
                    <p className="text-sm text-[#5C5A55] mb-6">
                      Reserve a residence to keep dates, enhancements, and arrival notes together.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenBooking();
                      }}
                      className="px-6 py-2.5 bg-[#181816] text-[#F8F7F4] text-sm hover:bg-[#8C6F3D] transition-colors cursor-pointer"
                    >
                      Reserve a Residence
                    </button>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {reservations.map((res) => {
                      const isEditing = editingId === res.id;
                      const isCancelled = res.status === 'cancelled';
                      return (
                        <article
                          key={res.id}
                          className="border border-[#DDD7CD] bg-white p-6 space-y-4"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="text-xs text-[#5C5A55] font-mono tabular-nums">
                                {res.confirmationCode} ·{' '}
                                <span
                                  className={
                                    isCancelled ? 'text-[#8E2A23]' : 'text-[#8C6F3D] font-medium'
                                  }
                                >
                                  {isCancelled ? 'Cancelled' : 'Confirmed'}
                                </span>
                              </p>
                              <h3 className="font-serif text-2xl text-[#181816] font-normal mt-1">
                                {res.suiteName}
                              </h3>
                            </div>
                            <p className="font-serif text-2xl text-[#181816] tabular-nums shrink-0">
                              {formatCurrency(res.totalAmount)}
                            </p>
                          </div>

                          <p className="text-xs text-[#5C5A55] tabular-nums">
                            {formatDisplayDate(res.checkIn)} – {formatDisplayDate(res.checkOut)} ·{' '}
                            {res.nights} {res.nights === 1 ? 'night' : 'nights'} · {res.guests}{' '}
                            {res.guests === 1 ? 'guest' : 'guests'}
                          </p>

                          {res.enhancements.length > 0 && (
                            <p className="text-xs text-[#181816]/80">
                              Enhancements:{' '}
                              {res.enhancements
                                .map((id) => ENHANCEMENTS.find((e) => e.id === id)?.title || id)
                                .join(' · ')}
                            </p>
                          )}

                          {isEditing ? (
                            <div className="space-y-3 pt-3 border-t border-[#DDD7CD]">
                              <label className="block">
                                <span className="block text-xs text-[#5C5A55] mb-1">
                                  Contact Phone
                                </span>
                                <input
                                  type="tel"
                                  value={editPhone}
                                  maxLength={32}
                                  onChange={(e) => setEditPhone(e.target.value)}
                                  className="w-full h-10 px-3 bg-[#F8F7F4] border border-[#DDD7CD] text-sm tabular-nums"
                                />
                              </label>
                              <label className="block">
                                <span className="block text-xs text-[#5C5A55] mb-1">
                                  Arrival &amp; Room Preferences
                                </span>
                                <textarea
                                  rows={2}
                                  value={editRequests}
                                  maxLength={500}
                                  onChange={(e) => setEditRequests(e.target.value)}
                                  className="w-full p-2.5 bg-[#F8F7F4] border border-[#DDD7CD] text-sm"
                                />
                              </label>
                              <div className="flex items-center gap-3">
                                <button
                                  type="button"
                                  disabled={busyId === res.id}
                                  onClick={() => void handleSaveNotes(res)}
                                  className="px-4 py-2 bg-[#181816] text-[#F8F7F4] text-xs font-medium cursor-pointer disabled:opacity-50"
                                >
                                  {busyId === res.id ? 'Saving...' : 'Save Preferences'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingId(null)}
                                  className="px-4 py-2 border border-[#DDD7CD] text-xs text-[#181816] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              {res.specialRequests && (
                                <p className="text-xs text-[#5C5A55] pt-3 border-t border-[#EFECE6]">
                                  Preferences: {res.specialRequests}
                                </p>
                              )}

                              {!isCancelled && (
                                <div className="flex flex-wrap items-center gap-5 pt-3 border-t border-[#EFECE6] text-xs">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingId(res.id);
                                      setEditPhone(res.guestPhone);
                                      setEditRequests(res.specialRequests);
                                      setConfirmCancelId(null);
                                    }}
                                    className="text-[#181816] hover:text-[#8C6F3D] border-b border-transparent hover:border-[#8C6F3D] pb-0.5 cursor-pointer"
                                  >
                                    Edit Preferences
                                  </button>

                                  {confirmCancelId === res.id ? (
                                    <div className="flex items-center gap-3 ml-auto">
                                      <span className="text-[#8E2A23]">Cancel stay?</span>
                                      <button
                                        type="button"
                                        disabled={busyId === res.id}
                                        onClick={() => void handleCancel(res)}
                                        className="px-3 py-1 bg-[#8E2A23] text-white cursor-pointer disabled:opacity-50"
                                      >
                                        Confirm
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmCancelId(null)}
                                        className="text-[#5C5A55] hover:text-[#181816] cursor-pointer"
                                      >
                                        Keep Stay
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmCancelId(res.id)}
                                      className="text-[#5C5A55] hover:text-[#8E2A23] ml-auto cursor-pointer"
                                    >
                                      Cancel Reservation
                                    </button>
                                  )}
                                </div>
                              )}
                            </>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )
              ) : conciergeRequests.length === 0 ? (
                <div className="border border-[#DDD7CD] bg-white p-8 text-center">
                  <p className="font-serif text-2xl text-[#181816] mb-2">No concierge notes</p>
                  <p className="text-sm text-[#5C5A55]">
                    Notes submitted through the Private Concierge desk appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {conciergeRequests.map((item) => {
                    const topicLabel =
                      CONCIERGE_TOPICS.find((t) => t.value === item.topic)?.label || item.topic;
                    return (
                      <article key={item.id} className="border border-[#DDD7CD] bg-white p-5">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#5C5A55] mb-2">
                          <span>{topicLabel}</span>
                          <span className="text-[#8C6F3D]">
                            {item.status === 'closed' ? 'Closed' : 'Received'}
                          </span>
                        </div>
                        <p className="text-sm text-[#181816] leading-relaxed">{item.message}</p>
                        {item.preferredDate && (
                          <p className="text-xs text-[#5C5A55] mt-2 tabular-nums">
                            Preferred date: {formatDisplayDate(item.preferredDate)}
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
