/**
 * Omni Residency Beverly Hills — Security Rule Invariant Test Matrix
 * Verifies the "Dirty Dozen" adversarial payloads defined in security_spec.md.
 */

export interface AdversarialCase {
  id: number;
  name: string;
  targetPath: string;
  operation: 'create' | 'update' | 'get' | 'list';
  expectedOutcome: 'PERMISSION_DENIED';
  guard: string;
  payload: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: AdversarialCase[] = [
  {
    id: 1,
    name: 'Cross-User Read/Write Spoof',
    targetPath: '/users/userA/reservations/res_1',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    guard: 'data.ownerId == request.auth.uid && data.ownerId == userId',
    payload: { ownerId: 'userB', id: 'res_1' },
  },
  {
    id: 2,
    name: 'Unverified Email Bypass',
    targetPath: '/users/userA/reservations/res_2',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    guard: 'request.auth.token.email_verified == true',
    payload: { email_verified: false },
  },
  {
    id: 3,
    name: 'Shadow Field Injection',
    targetPath: '/users/userA/reservations/res_3',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    guard: 'data.keys().hasOnly([...exact reservation keys...])',
    payload: { isVIPComp: true },
  },
  {
    id: 4,
    name: 'Ghost Field Update',
    targetPath: '/users/userA/reservations/res_4',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    guard: "affectedKeys().hasOnly(['specialRequests', 'guestPhone', 'updatedAt'])",
    payload: { specialRequests: 'Feather pillows', nightlyRate: 1 },
  },
  {
    id: 5,
    name: 'Terminal State Reversal',
    targetPath: '/users/userA/reservations/res_5',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    guard: "existing().status == 'confirmed'",
    payload: { status: 'confirmed' },
  },
  {
    id: 6,
    name: 'Client Timestamp Forgery',
    targetPath: '/users/userA/reservations/res_6',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    guard: 'incoming().createdAt == request.time && incoming().updatedAt == request.time',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 7,
    name: 'Unbounded Enhancements Array',
    targetPath: '/users/userA/reservations/res_7',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    guard: 'data.enhancements.size() <= 6 && data.enhancements.hasOnly([...allowlist...])',
    payload: { enhancements: ['free-upgrade', 'chauffeur-transfer'] },
  },
  {
    id: 8,
    name: 'Malformed Confirmation Code',
    targetPath: '/users/userA/reservations/res_8',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    guard: "data.confirmationCode.matches('^OMNI-BH-[A-Z0-9]{4,8}$')",
    payload: { confirmationCode: 'FAKE-123' },
  },
  {
    id: 9,
    name: 'Path ID Poisoning',
    targetPath: '/users/userA/reservations/bad$id!with%symbols',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    guard: "isValidId(reservationId) matches '^[a-zA-Z0-9_\\\\-]+$' && size <= 128",
    payload: { id: 'bad$id!with%symbols' },
  },
  {
    id: 10,
    name: 'Negative Total Manipulation',
    targetPath: '/users/userA/reservations/res_10',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    guard: 'data.totalAmount >= 100 && data.nights >= 1',
    payload: { totalAmount: -500, nights: 0 },
  },
  {
    id: 11,
    name: 'Orphaned Subcollection Write',
    targetPath: '/users/userA/reservations/res_11',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    guard: 'parentUserExists(userId)',
    payload: { id: 'res_11', ownerId: 'userA' },
  },
  {
    id: 12,
    name: 'Blanket Collection Scraping',
    targetPath: '/users/userB/reservations',
    operation: 'list',
    expectedOutcome: 'PERMISSION_DENIED',
    guard: 'isOwner(userId) && resource.data.ownerId == request.auth.uid',
    payload: {},
  },
];
