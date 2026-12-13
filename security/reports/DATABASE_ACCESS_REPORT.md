# Security Audit Report: DATABASE_ACCESS

**Date**: 2026-11-28  
**Category**: 2. DATABASE_ACCESS  
**Status**: MEDIUM  

## Scope Investigated
- `firestore.rules`, `firebase-blueprint.json`, `firebase-applet-config.json`, `security_spec.md`
- Firestore SDK calls in `src/firebase-client.ts`, `src/admin.ts`, `app.js`

## Findings
1. **Strong Baseline Controls Already Present**:
   - Default-deny catch-all rule (`match /{document=**} { allow read, write: if false; }`) at the top of `firestore.rules`.
   - PII (`email`, `phone`, `authType`) is isolated in `/users/{userId}/private/{docId}`, readable/writable only by `isOwner(userId) || isAdmin()`.
   - Root admin check (`isRootAdminEmail()`) enforces `request.auth.token.email_verified == true && request.auth.token.email == 'dtlamm630@gmail.com'`.
   - Strict field allowlists (`hasAll`/`hasOnly`), ID regex checks (`isValidId`), timestamp checks (`request.time`), and Data URI regex validation (`isValidDataImageUrl`) are enforced across collections.
   - `firestore.rules` passes `@firebase/eslint-plugin-security-rules` linting.
2. **Remaining Database Access Gaps**:
   - **Thread `repliesCount` Integrity (`firestore.rules:307`)**: Any signed-in user can update `repliesCount` by `+1` or `-1` on any thread without proving a reply document was created or deleted in the same batch (unlike `likesCount` on lines 304-305 which uses `existsAfter` / `!existsAfter`).
   - **Score Farming via Word Create + Delete (`app.js:3038`, `app.js:3053`, `firestore.rules:237-244`)**: Creating a word increments `pointsMonth`, `pointsAll`, and `wordsAdded` by `1` atomically, whereas `deleteUserWord` / `clearAllUserWords` passes `deductContributor = null` for non-admin users because `firestore.rules` does not decrement points on delete. A signed-in user can repeatedly add and delete words to inflate leaderboard points.
   - **Unauthenticated `username_directory/{username}` `get` (`firestore.rules:209`)**: Anyone can query `username_directory/{username}` without authentication (`allow get: if isValidId(username)`) to check whether a username exists and read its `uid` and synthetic `authEmail`.
   - **Public Read on Community/Leaderboard Collections**: `users`, `follows`, `custom_words`, `threads`, `custom_badges`, `likes`, and `replies` allow unauthenticated `get`/`list` so guests can browse the dictionary, leaderboard, and feed before signing in.

## Verification Checklist
- [x] Default-deny rule present and active in `firestore.rules`.
- [x] PII isolated in `/users/{userId}/private/{docId}` with owner/admin-only access.
- [x] `firestore.rules` linted with zero errors via `@firebase/eslint-plugin-security-rules`.
- [ ] Move point accounting and `repliesCount` updates to server-side Cloud Functions (or enforce `lastReplyId` / `deletedWordId` batch validation).
