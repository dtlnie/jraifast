# AUTH_MIDDLEWARE Fix Plan

## Changes
- `server.ts` — Add `verifyFirebaseIdToken()` and `requireAuth` middleware running before `POST /api/moderate`.
- `src/firebase-client.ts` — Attach `Authorization: Bearer <Firebase ID Token>` in `moderatePostContent()`.

## New files
- None.

## Verification goals
- [x] `POST /api/moderate` without `Authorization` header returns `401`.
- [x] Auth middleware executes before body parsing/handler logic.
- [x] Invalid/expired tokens return `401`.
- [x] Client sends Firebase ID token for signed-in users.

## Manual verification (for the human)
- Sign in on the live app, submit a community post with text/image, and confirm `/api/moderate` returns `200`.
