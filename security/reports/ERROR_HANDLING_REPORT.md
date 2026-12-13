# Security Audit Report: ERROR_HANDLING

**Date**: 2026-11-28  
**Category**: 15. ERROR_HANDLING  
**Status**: LOW  

## Scope Investigated
- Error handling in `src/firebase-client.ts`, `src/admin.ts`, `app.js`
- Build & server configuration in `vite.config.ts`, `package.json`, `vercel.json`

## Findings
1. **Generic User-Facing Error Messages**:
   - All async operations in `app.js` and `src/admin.ts` wrap Firebase calls in `try/catch` blocks and display concise, generic Vietnamese error messages via `showToast(..., true)` or inline notices without exposing stack traces, internal file paths, or database queries in the UI.
2. **No Framework Debug or API Documentation Endpoints**:
   - No backend server exists, so `/docs`, `/redoc`, `/openapi.json`, `/graphql`, `/actuator/*`, or debug consoles do not exist (`404` on production `dist/`).
   - Vite production build strips dev tooling and emits no source maps.
3. **Minor Console Diagnostics Note (`src/firebase-client.ts:67-91`)**:
   - `handleFirestoreError` constructs a structured `FirestoreErrorInfo` JSON payload containing `authInfo` (including `auth.currentUser.email` and `userId`) and logs it via `console.error(...)` before throwing. While helpful during development diagnostics, consider redacting `email` from `console.error` output in production builds.

## Verification Checklist
- [x] User-facing toast/banner errors show generic messages only (no stack traces or paths).
- [x] Zero framework debug consoles or API doc endpoints exist in production.
- [ ] Optional: omit `email` from browser `console.error` diagnostics in `handleFirestoreError` for production builds.
