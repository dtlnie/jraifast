# Security Audit Report: SSRF

**Date**: 2026-11-28  
**Category**: 6. SSRF  
**Status**: PASS  

## Scope Investigated
- All `fetch(...)`, `XMLHttpRequest`, `new Audio(...)`, and URL-handling code across `app.js`, `src/firebase-client.ts`, `src/admin.ts`

## Findings
1. **No Server-Side URL Fetching**:
   - JraiFast has no backend server or API routes that fetch external URLs based on user input.
   - The only `fetch()` calls in the codebase (`app.js:2345-2347`) load the static local dictionary (`./dictionary.json` / `/dictionary.json`).
2. **Client-Side Audio URL Hardening (`app.js:2379-2392`)**:
   - `pronounce()` previously passed user-contributed `amThanhJrai` strings directly to `new Audio(audioUrl.trim())` without validating the URL scheme.
   - **Fixed in this turn**: Restricted `audioUrl` in `pronounce()` to `https://`, `http://`, or root-relative `/` paths (`/^https?:\/\//i.test(cleanAudioUrl) || cleanAudioUrl.startsWith('/')`), blocking `javascript:`, `data:`, or `blob:` URLs.

## Verification Checklist
- [x] No server-side SSRF vectors exist (pure client-side SPA).
- [x] Client `fetch()` is restricted to local `/dictionary.json`.
- [x] `pronounce()` validates `audioUrl` scheme before creating `Audio`.
