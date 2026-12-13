# Remediation Plan: CSRF

**Category**: 7. CSRF  
**Current Status**: PASS  

## Automated / Completed Actions
- Verified the application uses Firebase SDK bearer tokens rather than cookie-based sessions and has no state-changing GET routes.

## Remaining Manual Verification & Hardening Steps
1. **Future Backend Caution**:
   - If you ever introduce an Express/Next.js backend using session cookies (`Set-Cookie`), set `HttpOnly; Secure; SameSite=Lax` (or `SameSite=None; Secure; Partitioned` if embedded in an iframe) and verify `Origin`/`Host` headers or CSRF tokens on all `POST`/`PUT`/`PATCH`/`DELETE` routes.
