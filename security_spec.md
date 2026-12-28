# Omni Residency Beverly Hills — Security Specification

## 1. Data Invariants

1. **Strict Owner Isolation (PII Protection)**: Guest profiles (`/users/{userId}`), reservations (`/users/{userId}/reservations/{reservationId}`), and concierge inquiries (`/users/{userId}/conciergeRequests/{requestId}`) contain personally identifiable information (`email`, `guestPhone`, `guestName`). Only the authenticated, email-verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) may read, create, update, or list their own documents.
2. **Master Gate Relational Sync**: Reservations and concierge inquiries may only be created or read as single documents when the parent `/users/{userId}` profile document exists and belongs to `request.auth.uid`.
3. **Immutable Identity & Temporal Integrity**: `uid`, `ownerId`, `id`, `confirmationCode`, and `createdAt` cannot change after creation. `createdAt` must equal `request.time` on creation, and `updatedAt` must equal `request.time` on creation and update.
4. **Terminal State Locking**: Once a reservation status transitions to `'cancelled'`, or a concierge request status transitions to `'closed'`, no subsequent updates are allowed.
5. **Action-Based Strict Keys & Value Bounding**: Shadow fields are rejected via `hasAll`/`hasOnly` on create and `affectedKeys().hasOnly(...)` on update. Every string enforces `.size()` limits, every numeric field enforces range bounds, and `enhancements` is capped at 6 allowlisted identifiers.
6. **Hardened IDs**: Every single-document path variable (`userId`, `reservationId`, `requestId`) must pass `isValidId()` (`^[a-zA-Z0-9_\-]+$`, length 1..128).
7. **Secure List Queries**: `allow list` rules explicitly evaluate `request.auth.uid == userId && resource.data.ownerId == request.auth.uid` without delegating filtering to the client.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Cross-User Read/Write Spoof**: User A sets `ownerId: "userB"` while writing under `/users/userA/reservations/res_1` -> **DENIED** (identity mismatch).
2. **Unverified Email Bypass**: User with `email_verified: false` attempts to create a reservation -> **DENIED** (email verification gate).
3. **Shadow Field Injection**: Guest includes extra key `isVIPComp: true` on reservation creation -> **DENIED** (`hasOnly` rejection).
4. **Ghost Field Update**: Guest updates `specialRequests` alongside `nightlyRate: 1` -> **DENIED** (action-based `affectedKeys().hasOnly` rejection).
5. **Terminal State Reversal**: Guest attempts to change `status` from `'cancelled'` back to `'confirmed'` -> **DENIED** (terminal state lock).
6. **Client Timestamp Forgery**: Guest passes a client Date string instead of `request.time` for `createdAt` or `updatedAt` -> **DENIED** (temporal integrity check).
7. **Unbounded Enhancements Array**: Guest sends 7 items or an arbitrary string `'free-upgrade'` in `enhancements` -> **DENIED** (list size + allowlist check).
8. **Malformed Confirmation Code**: Guest supplies `confirmationCode: "FAKE-123"` -> **DENIED** (regex guard `^OMNI-BH-[A-Z0-9]{4,8}$`).
9. **Path ID Poisoning**: Guest writes to `/users/userA/reservations/` with a 300-character or `$bad!` ID -> **DENIED** (`isValidId` guard).
10. **Negative Total Manipulation**: Guest submits `totalAmount: -500` or `nights: 0` -> **DENIED** (range guard).
11. **Orphaned Subcollection Write**: Guest creates a reservation before `/users/{userId}` exists -> **DENIED** (Master Gate `exists()` check).
12. **Blanket Collection Scraping**: Signed-in user attempts to list `/users` or `/users/otherUser/reservations` -> **DENIED** (default-deny + `resource.data.ownerId == request.auth.uid`).

## 3. Verification Strategy

All 12 adversarial payloads are codified in `firestore.rules.test.ts` and validated alongside ESLint (`@firebase/eslint-plugin-security-rules`) against `DRAFT_firestore.rules` prior to finalizing and deploying `firestore.rules`.
