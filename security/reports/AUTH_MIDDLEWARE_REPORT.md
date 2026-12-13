# Security Audit Report: AUTH_MIDDLEWARE

**Date**: 2026-11-28  
**Category**: 3. AUTH_MIDDLEWARE  
**Status**: PASS  

## Scope Investigated
- Project entry points: `index.html`, `admin.html`, `vite.config.ts`, `package.json`
- Auth & admin verification logic: `src/firebase-client.ts`, `src/admin.ts`, `app.js`, `firestore.rules`

## Findings
1. **No Custom Backend HTTP API Routes**:
   - JraiFast is a pure client-side Vite SPA (`vite build`) without an Express server or `/api/*` endpoints.
   - All data mutations and private reads communicate directly with Firebase Authentication and Cloud Firestore over HTTPS, where `firestore.rules` serves as the authoritative server-side enforcement layer before any read or write completes.
2. **Exhaustive Endpoint / Collection Protection Inventory**:
   - `/users/{userId}/private/{docId}` (Private Email/Phone): Protected (`isOwner(userId) || isAdmin()`).
   - `/users/{userId}/favorites/{wordId}`: Protected (`isOwner(userId)` for create; `isOwner || isAdmin` for read/delete).
   - `/users/{userId}/quiz_attempts/{attemptId}`: Protected (`isOwner(userId)` for create; `isOwner || isAdmin` for read/delete).
   - `/admins/{adminId}`: Protected (`isOwner(adminId) || isAdmin()` for `get`; `isRootAdminEmail()` for `list`; `isAdmin()` for write).
   - `/custom_badges/{badgeId}`: Admin-only for `create`/`update`/`delete` (`isAdmin()`).
   - `/users/{userId}`: Self-create (`role == 'user'`, 0 points) or `isAdmin()`; admin fields (`role`, `badges`, `suppressedAutoBadges`, arbitrary points) require `isAdmin()`.
   - `/custom_words/{wordId}`, `/threads/{threadId}`, `/follows/{followId}`: All mutations require `isSignedIn()` (or `isAdmin()`).
   - `/admin.html` Admin Portal UI Gate (`src/admin.ts:1242-1258`): Verifies `checkIsFirebaseAdmin(fbUser)` (requires `fbUser.emailVerified === true` and root admin email or `/admins/{uid}` membership) before mounting subscriptions or showing dashboard controls.

## Verification Checklist
- [x] Every protected mutation and private read enforces server-side auth in `firestore.rules` before execution.
- [x] Admin operations check verified admin status server-side (`isAdmin()` / `isRootAdminEmail()`) as well as in the Admin UI gate.
- [x] No backend API route exists that bypasses authentication.
