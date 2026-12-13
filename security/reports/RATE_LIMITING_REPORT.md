# Security Audit Report: RATE_LIMITING

**Date**: 2026-11-28  
**Category**: 10. RATE_LIMITING  
**Status**: MEDIUM  

## Scope Investigated
- Authentication flows (`signInWithUsername`, `registerWithUsername`, `signInWithGoogle`) in `src/firebase-client.ts`
- Client throttling in `app.js` and Firestore mutation endpoints in `firestore.rules`

## Findings
1. **Authentication Rate Limiting (Delegated to Firebase Auth)**:
   - Login and registration (`signInWithEmailAndPassword`, `createUserWithEmailAndPassword`) run on Google Firebase Authentication, which enforces built-in IP and per-account throttling (`auth/too-many-requests`) and ignores client-spoofed `X-Forwarded-For` headers.
   - Password reset is not exposed directly in the UI.
2. **Gaps on Firestore Pre-Auth Reads & Content Writes**:
   - `registerWithUsername` and `signInWithUsername` (`src/firebase-client.ts:656, 728`) query `/username_directory/{username}` directly via Firestore prior to Firebase Auth, which is not rate-limited per IP without **Firebase App Check**.
   - Community writes (`threads`, `replies`, `custom_words`) only use client-side UI `throttle(..., 350/400)` in `app.js`, which does not restrict direct Firestore SDK/REST calls from a signed-in account.

## Verification Checklist
- [x] Auth sign-in/sign-up endpoints use Firebase Auth built-in brute-force throttling.
- [ ] Enable Firebase App Check (reCAPTCHA Enterprise / v3) to protect Firestore reads/writes from automated bot scraping and spam.
