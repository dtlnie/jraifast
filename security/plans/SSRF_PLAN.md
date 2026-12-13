# Remediation Plan: SSRF

**Category**: 6. SSRF  
**Current Status**: PASS  

## Automated / Completed Actions
- Confirmed no server-side URL fetching exists in the codebase.
- Added URL scheme validation (`http://`, `https://`, or `/`) to `pronounce()` in `app.js`.

## Remaining Manual Verification & Hardening Steps
1. **Future Backend Warning**:
   - If you ever add a backend route (`server.ts` or Cloud Function) that fetches external audio/preview URLs, enforce strict URL parsing, `http:`/`https:`-only scheme validation, and block loopback/private/link-local IP ranges (`127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `::1`).
