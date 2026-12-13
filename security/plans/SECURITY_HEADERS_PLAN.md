# Remediation Plan: SECURITY_HEADERS

**Category**: 8. SECURITY_HEADERS  
**Current Status**: LOW  

## Automated / Completed Actions
- Added global response headers to `vercel.json` covering `/(.*)` (HTML pages, `/admin`, `/dictionary.json`, and `/assets/*`): `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy`.

## Remaining Manual Verification & Hardening Steps
1. **Verify Live Vercel Headers on HTML and Static Assets**:
   - After deploying to Vercel, run `curl -sI https://<your-domain>/` and `curl -sI https://<your-domain>/assets/<main-bundle>.js` to confirm all 6 security headers are present on both HTML and static files.
2. **Test Google Sign-In & Profile Image Upload Under Enforced CSP**:
   - Open Chrome DevTools -> Console on your deployed Vercel site and test: Google Sign-In popup, Username+Password login, Avatar upload (`blob:` preview + `data:image/*`), and Firestore live sync. If Google Identity scripts require an additional host in `script-src` or `frame-src`, adjust `vercel.json` (consider temporarily testing with `Content-Security-Policy-Report-Only` if needed).
3. **Optional HSTS Preload**:
   - Only append `; preload` to `Strict-Transport-Security` after confirming every subdomain on your custom domain is permanently HTTPS-only.
