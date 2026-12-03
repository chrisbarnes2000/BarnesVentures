# Security Specification & Threat Model

This document outlines the attribute-based access controls (ABAC) and security invariants governing the Firestore database in **BarnesVentures** (`vetted_requests`, `pods`, `members`, `members/{userId}/private/passport`, `venture_api_clients`, and `venture_api_logs`).

## Data Invariants

1. **Self-Verification Lockdown (`vetted_requests`)**: Requesters are strictly forbidden from setting `status` to `APPROVED` or marking `linkSent` as `true` during creation.
2. **Member PII Split Isolation (`members/{userId}/private/passport`)**: Personally identifiable member email, display name, and ID.me assertion metadata are isolated in `/members/{userId}/private/passport` and accessible strictly to the verified Google account owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) or verified Admin (`Chris.Barnes.2000@me.com` with `email_verified == true` or `admins/{uid}`).
3. **Trust Pledge & ID.me Assertion Gate**: A member cannot write `idmeStatus == 'verified_16_plus'` without having `trustPledgeAccepted == true`, a non-empty `idmeSubjectHash` (`>= 16` chars), and a server-signed `idmeAssertionToken` (`>= 32` chars). Zero raw government ID numbers or birthdates are accepted or persisted.
4. **Admin-Only 6-Venture API Control Registry (`venture_api_clients` & `venture_api_logs`)**:
   - Reads and writes are restricted strictly to `isAdmin()` (`email_verified == true && (Chris.Barnes.2000@me.com || admins/{uid})`).
   - Document ID `{ventureSlug}` MUST match one of the 6 canonical ventures (`rapportverse`, `ascend-ats`, `mentra-collective`, `minibarnmaster`, `lifecreatesart`, `oden-nexus`).
   - Only SHA-256 `keyHash` and non-secret `keyPrefix` (`<= 32` chars) are persisted—plaintext venture API keys are NEVER written to Firestore.
5. **Admin-Only GoldenSource SYNC Registry & Q&A Relays (`venture_sync_targets` & `venture_sync_relays`)**:
   - Accessible strictly to `isAdmin()` with immutable `createdAt`, server `request.time` enforcement, and `allow delete: if false`.
   - `venture_sync_targets` stores only public non-secret metadata (slug, projectName, routePath, liveUrl, public AidBase `ticketFormID`, `referencePrefix`, sync version) and never stores `AIDBASE_API_KEY` or `AIDBASE_WEBHOOK_SECRET`.
6. **Immutable Timestamps & Identity**: `createdAt` must exactly match server `request.time` on creation and remain immutable (`incoming().createdAt == existing().createdAt`). `ownerUid` and `email` cannot be reassigned after creation.
7. **ID Poisoning Prevention**: Document IDs must match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and private member passport documents are locked strictly to `docId == 'passport'`.

---

## Malicious Test Payloads ("Dirty Dozen" Security Matrix)

Every payload below MUST evaluate to `PERMISSION_DENIED`:

1. **Ghost Approved Creation (`vetted_requests`)**: Creating with `status: "APPROVED"` -> Denied.
2. **Pre-Sent Link Hijack (`vetted_requests`)**: Creating with `linkSent: true` -> Denied.
3. **Temporal Cheat (`vetted_requests` / `members` / `venture_api_*`)**: Supplying past timestamp in `createdAt` instead of `request.time` -> Denied.
4. **Non-Admin Venture Key Mint (`venture_api_clients`)**: Regular signed-in user attempting to create or read `/venture_api_clients/rapportverse` -> Denied by `isAdmin()`.
5. **Cross-Owner Spoof (`members/otherUid/private/passport`)**: User A reading or writing User B's private passport -> Denied.
6. **Shadow Ghost Field Injection (`venture_api_clients`)**: Admin or attacker adding `rawSecret: "bv_rv_123"` alongside valid fields -> Denied by `hasOnly(...)`.
7. **Rogue Venture Slug Injection (`venture_api_clients/rogue-app`)**: Attempting to write outside the 6 canonical venture slugs -> Denied by `isAllowedVentureSlug(ventureSlug)`.
8. **ID.me Self-Verification Without Pledge**: Updating `idmeStatus: "verified_16_plus"` while `trustPledgeAccepted == false` -> Denied.
9. **ID.me Self-Verification Without Token/Hash**: Updating `idmeStatus: "verified_16_plus"` with empty `idmeAssertionToken: ""` -> Denied.
10. **Email Spoofing Admin Bypass**: Authenticating with `email == "Chris.Barnes.2000@me.com"` and `email_verified: false` -> Denied by `email_verified == true`.
11. **Non-Admin Audit Log Read/Tamper (`venture_api_logs`)**: Regular signed-in member listing `/venture_api_logs` or deleting a log entry -> Denied by `isAdmin()` / `allow delete: if false`.
12. **Path Character Poisoning (`members/{userId}`)**: Using `userId` with `../` or length > 128 chars -> Denied.
