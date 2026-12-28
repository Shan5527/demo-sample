import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { BookingDrawer } from './components/BookingDrawer';
import { ConciergeSection } from './components/ConciergeSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExperiencesSection } from './components/ExperiencesSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { MyStaysDrawer } from './components/MyStaysDrawer';
import { Navbar } from './components/Navbar';
import { SuitesSection } from './components/SuitesSection';
import { VirtualTourStudio } from './components/VirtualTourStudio';
import { type EnhancementId, type SuiteId, type SuiteSpec } from './data/hotelData';
import {
  auth,
  fetchConciergeRequests,
  fetchUserReservations,
  type ConciergeRequestRecord,
  type ReservationRecord,
} from './lib/firebase';
import { addDaysISO, getTodayISO } from './lib/pricing';

function HotelExperience() {
  const defaultCheckIn = addDaysISO(getTodayISO(), 7);
  const defaultCheckOut = addDaysISO(defaultCheckIn, 3);

  // Auth & Guest Ledger state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [conciergeRequests, setConciergeRequests] = useState<ConciergeRequestRecord[]>([]);
  const [ledgerLoading, setLedgerLoading] = useState(false);

  // Booking & Tour interaction state
  const [checkIn, setCheckIn] = useState(defaultCheckIn);
  const [checkOut, setCheckOut] = useState(defaultCheckOut);
  const [guests, setGuests] = useState(2);
  const [suiteId, setSuiteId] = useState<SuiteId>('wilshire-penthouse');
  const [selectedEnhancements, setSelectedEnhancements] = useState<EnhancementId[]>([]);
  const [activeTourSceneId, setActiveTourSceneId] = useState('wilshire-penthouse');

  // Drawers
  const [bookingOpen, setBookingOpen] = useState(false);
  const [myStaysOpen, setMyStaysOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadLedger = useCallback(async (uid: string) => {
    setLedgerLoading(true);
    try {
      const [resList, conList] = await Promise.all([
        fetchUserReservations(uid),
        fetchConciergeRequests(uid),
      ]);
      setReservations(resList);
      setConciergeRequests(conList);
    } catch (error) {
      console.error('Failed to load guest ledger:', error);
    } finally {
      setLedgerLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setReservations([]);
      setConciergeRequests([]);
      return;
    }
    void loadLedger(user.uid);
  }, [authReady, user, loadLedger]);

  const handleToggleEnhancement = (id: EnhancementId) => {
    setSelectedEnhancements((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddEnhancementToBooking = (id: EnhancementId) => {
    setSelectedEnhancements((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setBookingOpen(true);
  };

  const handleSelectSuiteForBooking = (suite: SuiteSpec) => {
    setSuiteId(suite.id);
    if (guests > suite.maxGuests) setGuests(suite.maxGuests);
    setBookingOpen(true);
  };

  const handleReserveFromTour = (id: SuiteId) => {
    setSuiteId(id);
    setBookingOpen(true);
  };

  const handleLaunchTour = (sceneId: string) => {
    setActiveTourSceneId(sceneId);
    const el = document.getElementById('virtual-tours');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const activeCount = reservations.filter((r) => r.status === 'confirmed').length;

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#181816]">
      <Navbar
        onOpenBooking={() => setBookingOpen(true)}
        onOpenMyStays={() => setMyStaysOpen(true)}
        reservationsCount={activeCount}
      />

      <main>
        <HeroSection
          checkIn={checkIn}
          checkOut={checkOut}
          guests={guests}
          suiteId={suiteId}
          onChangeCheckIn={setCheckIn}
          onChangeCheckOut={setCheckOut}
          onChangeGuests={setGuests}
          onChangeSuiteId={setSuiteId}
          onCheckAvailability={() => setBookingOpen(true)}
          onJumpToTour={() => handleLaunchTour('wilshire-penthouse')}
        />

        <SuitesSection
          onSelectSuite={handleSelectSuiteForBooking}
          onLaunchTour={handleLaunchTour}
        />

        <VirtualTourStudio
          activeSceneId={activeTourSceneId}
          onSelectScene={setActiveTourSceneId}
          onReserveSuite={handleReserveFromTour}
        />

        <ExperiencesSection
          onAddEnhancementToBooking={handleAddEnhancementToBooking}
          onLaunchTour={handleLaunchTour}
        />

        <ConciergeSection
          user={user}
          onRequestSubmitted={() => {
            if (auth.currentUser) void loadLedger(auth.currentUser.uid);
          }}
        />
      </main>

      <Footer
        onOpenBooking={() => setBookingOpen(true)}
        onOpenMyStays={() => setMyStaysOpen(true)}
      />

      <BookingDrawer
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        user={user}
        checkIn={checkIn}
        checkOut={checkOut}
        guests={guests}
        suiteId={suiteId}
        selectedEnhancements={selectedEnhancements}
        onChangeCheckIn={setCheckIn}
        onChangeCheckOut={setCheckOut}
        onChangeGuests={setGuests}
        onChangeSuiteId={setSuiteId}
        onToggleEnhancement={handleToggleEnhancement}
        onReservationCreated={(record) => {
          setReservations((prev) => [record, ...prev.filter((r) => r.id !== record.id)]);
          setSelectedEnhancements([]);
          if (auth.currentUser) void loadLedger(auth.currentUser.uid);
        }}
        onOpenMyStays={() => setMyStaysOpen(true)}
      />

      <MyStaysDrawer
        open={myStaysOpen}
        onClose={() => setMyStaysOpen(false)}
        user={user}
        authReady={authReady}
        reservations={reservations}
        conciergeRequests={conciergeRequests}
        loading={ledgerLoading}
        onRefresh={() => {
          if (user) void loadLedger(user.uid);
        }}
        onOpenBooking={() => setBookingOpen(true)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <HotelExperience />
    </ErrorBoundary>
  );
}
