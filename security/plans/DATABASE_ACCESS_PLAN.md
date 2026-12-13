# Remediation Plan: DATABASE_ACCESS

**Category**: 2. DATABASE_ACCESS  
**Current Status**: MEDIUM  

## Automated / Completed Actions
- Verified `firestore.rules` default-deny catch-all, PII isolation (`users/{userId}/private/{docId}`), verified root admin check (`email_verified == true`), and strict schema allowlists (`hasOnly` + length bounds).
- Hardened `app.js` profile/word attribution to prefer `authorId`/`contributedByUserId` over display name matching.

## Remaining Manual Verification & Hardening Steps
1. **Prevent Score Farming & `repliesCount` Spoofing via Cloud Functions**:
   - Move `pointsMonth`, `pointsAll`, `wordsAdded`, and `threads.repliesCount` updates out of client write batches into Firebase Cloud Functions triggers (`onDocumentCreated` / `onDocumentDeleted` on `custom_words/{wordId}` and `threads/{threadId}/replies/{replyId}`), and remove client-side update permissions for those counter fields in `firestore.rules`.
2. **Harden `username_directory` Lookup**:
   - Because synthetic `${username}@jraifast.local` is deterministic, consider looking up synthetic email client-side during sign-in without exposing `uid` publicly via `username_directory` `get`, or restrict `username_directory` reads behind a minimal Cloud Function / Firebase App Check.
3. **Verify Live Firestore Rules Rejection**:
   - In Firebase Console -> Firestore -> Rules Playground, test unauthenticated `get` on `/users/<uid>/private/info`, cross-user `write` on `/users/<otherUid>`, and self-promotion to `role: 'admin'` to confirm all return `Simulated read/write denied`.
