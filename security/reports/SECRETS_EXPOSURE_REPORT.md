# Security Audit Report: SECRETS_EXPOSURE

**Date**: 2026-11-28  
**Category**: 1. SECRETS_EXPOSURE  
**Status**: LOW  

## Scope Investigated
- `.gitignore`, `.env.example`, `firebase-applet-config.json`, `vite.config.ts`, `vercel.json`, `package.json`
- Source files: `app.js`, `index.html`, `admin.html`, `src/firebase-client.ts`, `src/admin.ts`, `src/App.tsx`
- Build output (`dist/`) generated via `npm run build` and local HTTP endpoints (`http://localhost:3000/`)

## Findings
1. **No Private Secrets in Codebase or `.env`**:
   - No `.env` file exists in the workspace; `.env*` (with `!.env.example`) is listed in `.gitignore`.
   - `.env.example` contains placeholder strings only (`GEMINI_API_KEY="MY_GEMINI_API_KEY"`, `APP_URL="MY_APP_URL"`).
   - `grep` for `sk_live_`, `sk_test_`, `AKIA`, `ghp_`, `password =`, `secret =`, `token =`, `Bearer` returned zero hardcoded secrets.
   - `firebase-applet-config.json` contains standard Firebase Web SDK client identifiers (`apiKey: "AIzaSy..."`, `projectId`, `appId`, `oAuthClientId`). Firebase Web API keys are public client routing identifiers, not secret keys, and access control is enforced by Firestore Security Rules.
2. **Production Build Root (`dist/`) vs Development Server**:
   - `npm run build` outputs strictly to `dist/` (`vercel.json` sets `"outputDirectory": "dist"`). `dist/` does not include `.env`, `.git`, `package.json`, `firestore.rules`, or `firebase-applet-config.json` as standalone files.
   - In local Vite dev mode (`http://localhost:3000`), `/.env` and `/.git/config` return SPA HTML (`200`), and `/package.json` and `/firebase-applet-config.json` are readable in dev mode only.
   - **Minor Asset Exposure**: User-uploaded screenshot `/public/assets/aistudio/Screenshot_20261128_111705_Chrome_7753b5df.png` is copied into `dist/assets/aistudio/` during `vite build`.

## Verification Checklist
- [x] `.env` is ignored in `.gitignore` and not present on disk.
- [x] `.env.example` holds placeholder values only.
- [x] No private API keys or credentials exist in client source code.
- [ ] Verify on deployed Vercel URL that `/.env`, `/.git/config`, `/package.json`, and `/backup/` return `404` and directory listing is disabled.
