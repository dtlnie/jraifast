# AUTH_MIDDLEWARE Security Report

## Status: PASS (fixed 2026-12-18)

## Findings
- Previously, `POST /api/moderate` in `server.ts` had no authentication middleware, allowing any anonymous caller to send requests to the Gemini moderation proxy.
- Client helper `moderatePostContent()` in `src/firebase-client.ts` did not attach a Firebase ID token.

## What's at risk
An attacker could spam `/api/moderate` with large payloads to exhaust the server's `GEMINI_API_KEY` quota or cause unexpected billing charges.

## What's already secure
- All Firestore database reads/writes are enforced via `firestore.rules` with `request.auth != null`, owner checks, and admin role verification.
- Frontend admin dashboard (`admin.html` / `src/admin.ts`) verifies admin status via Firebase Auth.

## Recommendations (Completed)
- Added `requireAuth` middleware running **before** the `/api/moderate` route handler in `server.ts`, verifying `Authorization: Bearer <idToken>` against Firebase Identity Toolkit `accounts:lookup` with a 60-second SHA-256-keyed cache.
- Updated `moderatePostContent()` in `src/firebase-client.ts` to skip calling the server when signed out and attach `Authorization: Bearer ${idToken}` when signed in.
- Unauthenticated and invalid-token requests now return `401 {"error":"Authentication required"}` / `{"error":"Invalid or expired session"}`.
