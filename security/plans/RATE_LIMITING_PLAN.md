# Remediation Plan: RATE_LIMITING

**Category**: 10. RATE_LIMITING  
**Current Status**: MEDIUM  

## Automated / Completed Actions
- Verified login and registration rely on Firebase Authentication's server-side rate limiting (`auth/too-many-requests`).

## Remaining Manual Verification & Hardening Steps
1. **Enable Firebase App Check**:
   - Notice `firebase-applet-config.json` already reserves `"recaptchaSiteKey": ""`. Register your production domain with reCAPTCHA Enterprise (or reCAPTCHA v3), configure Firebase Console -> App Check for **Cloud Firestore** and **Authentication**, and initialize `initializeAppCheck` in `src/firebase-client.ts` before enforcing App Check.
2. **Add Per-User Write Cooldowns (Optional Server-Side)**:
   - Consider enforcing a `lastPostAt` / `lastWordAt` timestamp check in `firestore.rules` (e.g., `request.time > existing().updatedAt + duration.value(5, 's')`) or Cloud Functions rate limits to throttle rapid spam from a single authenticated account.
