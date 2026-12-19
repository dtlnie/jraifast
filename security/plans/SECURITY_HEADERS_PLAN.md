# SECURITY_HEADERS Fix Plan

## Changes
- `server.ts` — Add global security header middleware with exact-origin CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (`microphone=(self)`), and production `X-Frame-Options: DENY` + HSTS.
- `vercel.json` — Mirror exact-origin CSP and allow same-origin microphone in `Permissions-Policy`.

## New files
- None.

## Verification goals
- [x] `check.py` reports `0 FAIL` on CSP directives (`default-src`, `script-src`, `object-src 'none'`, `base-uri`, `form-action`, `frame-ancestors`, restricted fetch directives).
- [x] Static assets inherit `X-Content-Type-Options: nosniff` and CSP headers.
- [x] Zero `'unsafe-inline'`, `'unsafe-eval'`, `*`, or bare `https:` in `script-src` / `media-src` / `connect-src`.

## Manual verification (for the human)
- Verify live production headers via `check.py https://<your-domain>` after deploy.
- Test Google Sign-In popup, avatar/image upload, Firestore sync, and voice recording with DevTools Console open to confirm zero CSP violations.
