# Security Specification & Dirty Dozen TDD Plan

## 1. Data Invariants
1. A `UserProfile` at `/users/{userId}` can only be created with `role: 'user'`, `plan: 'free'`, `status: 'active'`, and `credits: 50` (unless created by a verified Admin). Non-admin users can never alter `role`, `plan`, `status`, or `credits`.
2. PII (`email`, `phone`, `address`, `gstin`) is strictly isolated in `/users/{userId}/private/info` and readable/writable only by `isOwner(userId)` or `isAdmin()`.
3. Admin privileges require `request.auth.token.email_verified == true` AND either the bootstrapped email `ashokdigitalservice@gmail.com` or an existing `/admins/{uid}` document.
4. Every document created in `/savedDocuments`, `/toolActivity`, `/planRequests`, and `/websiteInquiries` must set `ownerId == request.auth.uid`, enforce server timestamp `request.time`, and validate every string/map size.
5. Terminal statuses (`approved`/`rejected` on `planRequests`, `completed` on `websiteInquiries`) cannot be altered by non-admins.
6. All `allow list` rules explicitly gate on `resource.data.ownerId == request.auth.uid` or `isAdmin()` (never blanket `isSignedIn()`).
7. Every document ID path variable is guarded by `isValidId(id)` matching `^[a-zA-Z0-9_\-]+$` (length <= 128).

## 2. The "Dirty Dozen" Malicious Payloads (All Must Fail with `PERMISSION_DENIED`)
1. **Privilege Escalation on Signup**: User creates `/users/u1` with `{ role: "admin", plan: "pro", credits: 99999 }`.
2. **Role Self-Promotion on Update**: User updates `/users/u1` changing `role` from `"user"` to `"operator"`.
3. **Credit Inflation**: User updates `/users/u1` changing `credits` from `50` to `5000`.
4. **Shadow Field Injection**: User updates `/users/u1` adding `{ isVerified: true }` (ghost field).
5. **Cross-User PII Read**: User `u2` calls `get` on `/users/u1/private/info`.
6. **Blanket User List Scrape**: Non-admin user `u2` calls `list` on `/users`.
7. **Unverified Admin Spoof**: Attacker token has `email: "ashokdigitalservice@gmail.com"` with `email_verified: false` reading `/admins/x` or `/users`.
8. **Spoofed Document Ownership**: User `u2` creates `/savedDocuments/d1` with `ownerId: "u1"`.
9. **Client Timestamp Forgery**: User `u1` creates `/toolActivity/a1` with a past client timestamp instead of `serverTimestamp()`.
10. **ID Poisoning**: User `u1` creates `/savedDocuments/` with a 200-char ID containing invalid characters.
11. **Terminal State Bypass**: Non-admin user updates `/planRequests/r1` from `status: "pending"` to `status: "approved"`.
12. **Value Poisoning on Update**: User `u1` updates `/websiteInquiries/i1` setting `message` to a 5000-character string exceeding `maxLength: 800`.
