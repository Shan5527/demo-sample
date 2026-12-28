import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { ConciergeTopic, EnhancementId, SuiteId } from '../data/hotelData';
import {
  DATE_REGEX,
  EMAIL_REGEX,
  generateConfirmationCode,
  generateDocId,
  PHONE_REGEX,
} from './pricing';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export interface ReservationRecord {
  id: string;
  ownerId: string;
  confirmationCode: string;
  suiteId: SuiteId;
  suiteName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  nightlyRate: number;
  enhancements: EnhancementId[];
  enhancementsTotal: number;
  taxesAndFees: number;
  totalAmount: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests: string;
  status: 'confirmed' | 'cancelled';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ConciergeRequestRecord {
  id: string;
  ownerId: string;
  topic: ConciergeTopic;
  preferredDate: string;
  guestName: string;
  guestEmail: string;
  message: string;
  status: 'received' | 'closed';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export async function signInWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  await ensureUserProfile(credential.user);
  return credential.user;
}

export async function signOutGuest(): Promise<void> {
  await signOut(auth);
}

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const displayName = (user.displayName || user.email?.split('@')[0] || 'Guest')
    .trim()
    .slice(0, 120);
  const email = (user.email || '').trim().slice(0, 160);

  if (!EMAIL_REGEX.test(email)) {
    throw new Error('A verified email address is required to access reservations.');
  }

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = snap.data();
      if (existing.displayName !== displayName || existing.email !== email) {
        await updateDoc(ref, {
          displayName,
          email,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface CreateReservationInput {
  suiteId: SuiteId;
  suiteName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  nightlyRate: number;
  enhancements: EnhancementId[];
  enhancementsTotal: number;
  taxesAndFees: number;
  totalAmount: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests: string;
}

export async function createReservation(
  user: User,
  input: CreateReservationInput
): Promise<ReservationRecord> {
  await ensureUserProfile(user);

  const guestName = input.guestName.trim().slice(0, 120);
  const guestEmail = input.guestEmail.trim().slice(0, 160);
  const guestPhone = input.guestPhone.trim().slice(0, 32);
  const specialRequests = input.specialRequests.trim().slice(0, 500);
  const suiteName = input.suiteName.trim().slice(0, 100);
  const enhancements = Array.from(new Set(input.enhancements)).slice(0, 6);

  if (guestName.length < 2) throw new Error('Please enter the primary guest full name.');
  if (!EMAIL_REGEX.test(guestEmail)) throw new Error('Please enter a valid email address.');
  if (!PHONE_REGEX.test(guestPhone)) throw new Error('Please enter a valid contact phone number.');
  if (!DATE_REGEX.test(input.checkIn) || !DATE_REGEX.test(input.checkOut)) {
    throw new Error('Please select valid check-in and check-out dates.');
  }
  if (input.checkOut <= input.checkIn) {
    throw new Error('Check-out date must be after check-in date.');
  }

  const reservationId = generateDocId('res');
  const confirmationCode = generateConfirmationCode();
  const path = `users/${user.uid}/reservations/${reservationId}`;

  const payload = {
    id: reservationId,
    ownerId: user.uid,
    confirmationCode,
    suiteId: input.suiteId,
    suiteName,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    nights: Math.max(1, Math.min(30, Math.round(input.nights))),
    guests: Math.max(1, Math.min(6, Math.round(input.guests))),
    nightlyRate: Math.max(100, Math.min(50000, Math.round(input.nightlyRate))),
    enhancements,
    enhancementsTotal: Math.max(0, Math.min(25000, Math.round(input.enhancementsTotal))),
    taxesAndFees: Math.max(0, Math.min(100000, Math.round(input.taxesAndFees))),
    totalAmount: Math.max(100, Math.min(500000, Math.round(input.totalAmount))),
    guestName,
    guestEmail,
    guestPhone,
    specialRequests,
    status: 'confirmed' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', user.uid, 'reservations', reservationId), payload);
    return {
      ...payload,
      createdAt: null,
      updatedAt: null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserReservations(uid: string): Promise<ReservationRecord[]> {
  const path = `users/${uid}/reservations`;
  try {
    const q = query(
      collection(db, 'users', uid, 'reservations'),
      where('ownerId', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as ReservationRecord)
      .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateReservationDetails(
  uid: string,
  reservationId: string,
  guestPhone: string,
  specialRequests: string
): Promise<void> {
  const cleanPhone = guestPhone.trim().slice(0, 32);
  const cleanRequests = specialRequests.trim().slice(0, 500);
  if (!PHONE_REGEX.test(cleanPhone)) {
    throw new Error('Please enter a valid contact phone number.');
  }
  const path = `users/${uid}/reservations/${reservationId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'reservations', reservationId), {
      guestPhone: cleanPhone,
      specialRequests: cleanRequests,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function cancelReservation(uid: string, reservationId: string): Promise<void> {
  const path = `users/${uid}/reservations/${reservationId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'reservations', reservationId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export interface CreateConciergeInput {
  topic: ConciergeTopic;
  preferredDate: string;
  guestName: string;
  guestEmail: string;
  message: string;
}

export async function createConciergeRequest(
  user: User,
  input: CreateConciergeInput
): Promise<ConciergeRequestRecord> {
  await ensureUserProfile(user);

  const guestName = input.guestName.trim().slice(0, 120);
  const guestEmail = input.guestEmail.trim().slice(0, 160);
  const message = input.message.trim().slice(0, 1000);
  const preferredDate = DATE_REGEX.test(input.preferredDate) ? input.preferredDate : '';

  if (guestName.length < 2) throw new Error('Please provide your full name.');
  if (!EMAIL_REGEX.test(guestEmail)) throw new Error('Please enter a valid email address.');
  if (message.length < 5) throw new Error('Please share a brief note for our concierge desk.');

  const requestId = generateDocId('con');
  const path = `users/${user.uid}/conciergeRequests/${requestId}`;

  const payload = {
    id: requestId,
    ownerId: user.uid,
    topic: input.topic,
    preferredDate,
    guestName,
    guestEmail,
    message,
    status: 'received' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', user.uid, 'conciergeRequests', requestId), payload);
    return {
      ...payload,
      createdAt: null,
      updatedAt: null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchConciergeRequests(uid: string): Promise<ConciergeRequestRecord[]> {
  const path = `users/${uid}/conciergeRequests`;
  try {
    const q = query(
      collection(db, 'users', uid, 'conciergeRequests'),
      where('ownerId', '==', uid),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as ConciergeRequestRecord)
      .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
