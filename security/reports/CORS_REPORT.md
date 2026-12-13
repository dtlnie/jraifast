# Security Audit Report: CORS

**Date**: 2026-11-28  
**Category**: 9. CORS  
**Status**: LOW  

## Scope Investigated
- `vercel.json`, `vite.config.ts`, `app.js`, `src/`
- Local dev server response headers checked with `curl -sI -H "Origin: https://evil.example"` on `http://localhost:3000/` and `http://localhost:3000/dictionary.json`

## Findings
1. **No Wildcard CORS Configured in Application Code**:
   - JraiFast contains no custom API server or CORS middleware (`Access-Control-Allow-Origin: *` is nowhere in app code or `vercel.json`).
   - Testing `curl -sI -H "Origin: https://evil.example" http://localhost:3000/` and `/dictionary.json` returned `Vary: Origin` with NO `Access-Control-Allow-Origin` header echoed.
2. **CDN / Hosting Static Asset Headers**:
   - Static hosts (Vercel, Cloud Run) sometimes apply default CORS headers on specific static file routes or Firebase Storage buckets; this must be verified against the deployed production Vercel URL.

## Verification Checklist
- [x] No `Access-Control-Allow-Origin: *` or dynamic origin reflection in application code or `vercel.json`.
- [x] Local `curl` with `Origin: https://evil.example` did not return `Access-Control-Allow-Origin`.
- [ ] Verify deployed Vercel URL (`/` and `/dictionary.json`) does not emit `Access-Control-Allow-Origin: *` unintentionally.
