# Remediation Plan: SECRETS_EXPOSURE

**Category**: 1. SECRETS_EXPOSURE  
**Current Status**: LOW  

## Automated / Completed Actions
- Verified `.gitignore` excludes `.env*` (except `.env.example`) and build/log artifacts.
- Verified `.env.example` uses placeholder values only and no private keys exist in source files.

## Remaining Manual Verification & Hardening Steps
1. **Clean Unused Attachment Before Production Deploy**:
   - Remove `/public/assets/aistudio/Screenshot_20261128_111705_Chrome_7753b5df.png` before publishing to production if it is not referenced by the application, so Vite does not copy it into `dist/assets/aistudio/`.
2. **Restrict Firebase Web API Key in Google Cloud Console**:
   - In Google Cloud Console -> APIs & Services -> Credentials, restrict the Firebase browser key (`AIzaSy...`) by **HTTP referrers** to your production domain(s) (e.g., `https://*.vercel.app/*`, `https://animated-nuance-pg33w.firebaseapp.com/*`) and limit allowed APIs to Identity Toolkit, Token Service, and Firestore.
3. **Verify Production Static Serving on Vercel**:
   - After deploying `dist/` to Vercel, confirm `curl -sI https://<your-domain>/.env`, `/.git/config`, `/package.json`, and `/backup/` return `404` (or SPA fallback without exposing raw config files) and no directory listings appear.
