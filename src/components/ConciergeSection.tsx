import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { Check } from 'lucide-react';
import { CONCIERGE_TOPICS, type ConciergeTopic } from '../data/hotelData';
import { createConciergeRequest, signInWithGoogle } from '../lib/firebase';
import { EMAIL_REGEX, getTodayISO } from '../lib/pricing';

interface ConciergeSectionProps {
  user: User | null;
  onRequestSubmitted: () => void;
}

export function ConciergeSection({ user, onRequestSubmitted }: ConciergeSectionProps) {
  const [topic, setTopic] = useState<ConciergeTopic>('residence-tour');
  const [preferredDate, setPreferredDate] = useState('');
  const [guestName, setGuestName] = useState(user?.displayName || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (user) {
      if (!guestName) setGuestName(user.displayName || '');
      if (!guestEmail) setGuestEmail(user.email || '');
    }
  }, [user, guestName, guestEmail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (guestName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!EMAIL_REGEX.test(guestEmail.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 5) {
      setError('Please include a brief note for the concierge team.');
      return;
    }

    setSubmitting(true);
    try {
      let activeUser = user;
      if (!activeUser) {
        activeUser = await signInWithGoogle();
      }
      await createConciergeRequest(activeUser, {
        topic,
        preferredDate,
        guestName,
        guestEmail,
        message,
      });
      setSubmitted(true);
      setMessage('');
      setPreferredDate('');
      onRequestSubmitted();
    } catch (err) {
      setError(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'Unable to record your inquiry right now. Please sign in with Google and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="concierge" className="py-24 md:py-28 bg-[#F8F7F4] border-t border-[#DDD7CD]">
      <div className="max-w-[1380px] mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <p className="text-xs text-[#8C6F3D] tracking-[0.06em] mb-3">05. Private Concierge</p>
          <h2 className="font-serif text-[clamp(2rem,3.4vw,2.9rem)] leading-[1.1] text-[#181816] font-normal mb-5">
            Direct assistance before you unpack
          </h2>
          <p className="text-sm md:text-base text-[#5C5A55] leading-relaxed mb-10 max-w-md">
            Arrange a private in-person walkthrough of the residences, discreet aviation transfers,
            after-hours bathhouse access, or cellar pairings directly with our Wilshire desk.
          </p>

          <dl className="space-y-5 text-sm border-t border-[#DDD7CD] pt-6">
            <div>
              <dt className="text-xs text-[#5C5A55]">Address</dt>
              <dd className="text-[#181816] mt-0.5">
                9420 Wilshire Boulevard, Beverly Hills, CA 90212
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5C5A55]">Reservation &amp; Concierge Desk</dt>
              <dd className="text-[#181816] mt-0.5 tabular-nums">+1 (310) 555-0194</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5C5A55]">Private Correspondence</dt>
              <dd className="text-[#181816] mt-0.5">concierge@omniresidency.com</dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          {submitted ? (
            <div className="border border-[#DDD7CD] bg-white p-10 md:p-12">
              <div className="inline-flex items-center justify-center w-10 h-10 border border-[#8C6F3D] text-[#8C6F3D] mb-5">
                <Check className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <h3 className="font-serif text-3xl text-[#181816] font-normal mb-3">
                Note received by the concierge
              </h3>
              <p className="text-sm text-[#5C5A55] leading-relaxed mb-8 max-w-md">
                Your private inquiry is saved under My Stays. Our Beverly Hills desk responds to
                every note within two hours.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-6 py-3 border border-[#181816] text-sm text-[#181816] hover:bg-[#181816] hover:text-[#F8F7F4] transition-colors cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="border border-[#DDD7CD] bg-white p-8 md:p-10 space-y-6"
              noValidate
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <label className="block">
                  <span className="block text-xs text-[#5C5A55] mb-1.5">Subject</span>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value as ConciergeTopic)}
                    className="w-full h-11 px-3 bg-[#F8F7F4] border border-[#DDD7CD] text-sm text-[#181816] focus:outline-none focus:border-[#8C6F3D]"
                  >
                    {CONCIERGE_TOPICS.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs text-[#5C5A55] mb-1.5">
                    Preferred Date (optional)
                  </span>
                  <input
                    type="date"
                    min={getTodayISO()}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full h-11 px-3 bg-[#F8F7F4] border border-[#DDD7CD] text-sm text-[#181816] tabular-nums focus:outline-none focus:border-[#8C6F3D]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <label className="block">
                  <span className="block text-xs text-[#5C5A55] mb-1.5">Full Name</span>
                  <input
                    type="text"
                    value={guestName}
                    maxLength={120}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Clara Bennett"
                    className="w-full h-11 px-3 bg-[#F8F7F4] border border-[#DDD7CD] text-sm text-[#181816] focus:outline-none focus:border-[#8C6F3D]"
                    required
                  />
                </label>

                <label className="block">
                  <span className="block text-xs text-[#5C5A55] mb-1.5">Email Address</span>
                  <input
                    type="email"
                    value={guestEmail}
                    maxLength={160}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="clara@domain.com"
                    className="w-full h-11 px-3 bg-[#F8F7F4] border border-[#DDD7CD] text-sm text-[#181816] focus:outline-none focus:border-[#8C6F3D]"
                    required
                  />
                </label>
              </div>

              <label className="block">
                <span className="block text-xs text-[#5C5A55] mb-1.5">How may we assist you</span>
                <textarea
                  rows={4}
                  value={message}
                  maxLength={1000}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share arrival timings, dietary preferences, or tour requests..."
                  className="w-full p-3 bg-[#F8F7F4] border border-[#DDD7CD] text-sm text-[#181816] focus:outline-none focus:border-[#8C6F3D] resize-y"
                  required
                />
              </label>

              {error && (
                <p className="text-xs text-[#8E2A23] bg-[#FBF2F1] border border-[#E7C8C5] px-3.5 py-2.5">
                  {error}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <p className="text-xs text-[#5C5A55]">
                  {user
                    ? `Signed in as ${user.email}`
                    : 'Sign in with Google upon sending to track replies in My Stays.'}
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-7 py-3 bg-[#181816] text-[#F8F7F4] text-sm font-medium hover:bg-[#8C6F3D] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {submitting ? 'Sending...' : 'Send Concierge Note'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
