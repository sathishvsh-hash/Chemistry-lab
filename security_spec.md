# Security Specification & Payload-First TDD (`users` & `userEmails`)

## Context & Transparency
The Virtual Laboratory uses a **simple, password-free registration flow** (Full Name, Email ID, Occupation) without requiring a password or OAuth login screen. Because client requests occur without a verified `request.auth` identity:
- **Known limitation:** Submitting an email address on the Returning User tab does **not** cryptographically prove ownership of that inbox. For production deployments storing sensitive grades or private lab records, enable **Firebase Authentication** (e.g., Google Sign-In or Email Link) and restrict Firestore reads/writes to `request.auth != null && request.auth.uid == userId`.
- **Implemented safeguards:**
  1. **Zero public PII scraping:** `/users/{userId}` forbids `get`, `list`, `update`, and `delete` from client SDKs. Only schema-validated `create` is permitted.
  2. **Atomic duplicate-email prevention:** `/userEmails/{emailHash}` is keyed by the 64-character lowercase SHA-256 hex digest of the normalized email (`trim().toLowerCase()`). It stores **no plaintext email**. Both documents are created inside a single `writeBatch`. Duplicate registrations fail because `update` is denied.
  3. **No collection enumeration:** Both `/users` and `/userEmails` explicitly set `allow list: if false;`.
  4. **Strict validation & temporal integrity:** Exact key allowlists (`hasAll` + `hasOnly`), string length caps, regex checks on IDs and email format, and `incoming().createdAt == request.time`.
  5. **Immutability:** Neither collection permits `update` or `delete`, so existing user records can never be overwritten or deleted by clients.

## 1. Data Invariants
1. Every document in `/users/{userId}` must have `userId == path userId`, exact keys `['userId', 'fullName', 'email', 'occupation', 'createdAt']`, valid email syntax, bounded strings, and `createdAt == request.time`.
2. Every document in `/userEmails/{emailHash}` must have a 64-char hex SHA-256 document ID, exact keys `['userId', 'fullName', 'occupation', 'createdAt']`, no `email` field, a valid `userId`, and `createdAt == request.time`.
3. Every `userEmails` creation must reference a `users/{userId}` document existing after the batch (`existsAfter`).
4. No client may list either collection, update any record, delete any record, or read raw records from `/users/{userId}`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return `PERMISSION_DENIED`)
1. **Shadow field injection on `/users`:** `{ userId, fullName, email, occupation, createdAt, isAdmin: true }`
2. **Mismatched `userId` path vs payload:** Path `/users/abc`, body `{ userId: "xyz", ... }`
3. **Spoofed client timestamp:** `{ ..., createdAt: "2020-01-01T00:00:00Z" }` (not `request.time`)
4. **Invalid email format:** `{ ..., email: "not-an-email" }`
5. **Oversized `fullName` (DoS / Resource Poisoning):** `{ ..., fullName: "A".repeat(101) }`
6. **Oversized `occupation`:** `{ ..., occupation: "X".repeat(81) }`
7. **ID poisoning on `/users/{userId}`:** Path `/users/bad$id!space`
8. **Invalid emailHash on `/userEmails/{emailHash}`:** Path `/userEmails/plaintext@email.com`
9. **PII leak attempt via `/userEmails` shadow `email` field:** `{ userId, fullName, occupation, createdAt, email: "leak@example.com" }`
10. **Duplicate email overwrite (`update` / second `create`):** Writing to existing `/userEmails/{hash}`
11. **Collection scraping (`list`):** `getDocs(collection(db, 'users'))` or `getDocs(collection(db, 'userEmails'))`
12. **PII read / deletion:** `getDoc(doc(db, 'users', knownId))` or `deleteDoc(doc(db, 'users', knownId))`
