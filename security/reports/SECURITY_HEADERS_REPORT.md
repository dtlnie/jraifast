# Security Audit Report: SECURITY_HEADERS

**Date**: 2026-11-28  
**Category**: 8. SECURITY_HEADERS  
**Status**: LOW  

## Scope Investigated
- `vercel.json`, `index.html`, `admin.html`
- Live local server (`http://localhost:3000/`) and preview proxy (`https://ais-dev-hnvji5qbdt7psgwfdtbds2-739837932651.asia-southeast1.run.app/`) response headers

## Findings
1. **Missing Security Headers in `vercel.json` (Fixed)**:
   - Initially, `vercel.json` contained no `"headers"` section, leaving production Vercel deployments without `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, or `Permissions-Policy`.
   - **Fixed in this turn**: Added global `"headers"` rules matching `"/(.*)"` (HTML and static assets) in `vercel.json`:
     - `Strict-Transport-Security: max-age=31536000; includeSubDomains` (preload omitted until subdomain HTTPS-only status is confirmed)
     - `X-Content-Type-Options: nosniff`
     - `X-Frame-Options: DENY`
     - `Referrer-Policy: strict-origin-when-cross-origin`
     - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
     - `Content-Security-Policy`: declares `default-src 'self'`, `script-src 'self' https://apis.google.com https://www.gstatic.com` (no `'unsafe-inline'`, no `'unsafe-eval'`, no `*`, no `data:`/`blob:`), `style-src 'self' 'unsafe-inline'`, `img-src 'self' data: blob: https://*.googleusercontent.com`, `connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://*.firebaseapp.com wss://*.firebaseio.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com`, `frame-src 'self' https://*.firebaseapp.com https://accounts.google.com`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`.
2. **Remaining Manual Verification**:
   - Google Sign-In popup (`signInWithPopup`) and Firestore real-time connections should be smoke-tested on the live Vercel deployment to verify zero browser console CSP violations.
   - Note: AI Studio preview URL (`ais-dev-...run.app`) is managed by Google's Cloud Run proxy (`frame-ancestors 'self' https://*.google.com ...`), not `vercel.json`.

## Verification Checklist
- [x] All five core security headers configured globally for `/(.*)` in `vercel.json`.
- [x] CSP declares `default-src`, `script-src` (no `'unsafe-inline'`/`'unsafe-eval'`/`*`), `object-src 'none'`, `base-uri`, `form-action`, and `frame-ancestors`.
- [x] HSTS `max-age=31536000; includeSubDomains` configured.
- [ ] Verify headers and zero CSP console errors on live Vercel deployment (`curl -sI` on HTML + `/assets/*.js`).
