# SECURITY_HEADERS Security Report

## Status: PASS (fixed 2026-12-18)

## Findings
- Initial `check.py` scan against `http://127.0.0.1:3000` reported `3 FAIL, 3 WARN`: missing `Content-Security-Policy`, missing `X-Frame-Options` / `frame-ancestors`, missing `X-Content-Type-Options: nosniff` (including static assets), missing `Referrer-Policy`, and `X-Powered-By: Express`.
- `vercel.json` had wildcard subdomains (`*.googleapis.com`, `*.firebaseapp.com`, `*.googleusercontent.com`) and bare `https:` in `media-src`, plus `microphone=()` which blocked JraiFast's own voice recorder.

## What's at risk
Missing CSP/nosniff/clickjacking headers leave the app vulnerable to script injection, MIME sniffing, and clickjacking attacks; overly permissive wildcard directives weaken CSP enforcement.

## What's already secure
- `index.html` and `admin.html` contain zero inline `<script>` tags and zero inline `on*=` event handlers.

## Recommendations (Completed)
- Added a global security headers middleware in `server.ts` before all routes and static handlers.
- Removed wildcard subdomains and bare `https:` from CSP in both `server.ts` and `vercel.json`, replacing them with exact Google/Firebase origins.
- Set `Permissions-Policy: camera=(), microphone=(self), geolocation=()` in both layers so voice messaging remains functional.
- Set `X-Frame-Options: DENY` and `Strict-Transport-Security: max-age=31536000; includeSubDomains` in production (`isProd`) and `vercel.json`. Dev preview keeps `frame-ancestors 'self' https://aistudio.google.com` so the embedded preview stays usable.
- Re-scan with `check.py` improved from `fail: 3, warn: 3, pass: 7` to `fail: 0, warn: 1, pass: 17`.
