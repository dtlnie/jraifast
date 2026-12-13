# Remediation Plan: CORS

**Category**: 9. CORS  
**Current Status**: LOW  

## Automated / Completed Actions
- Verified no wildcard CORS (`*`) or unvalidated origin reflection exists in application config or local server responses.

## Remaining Manual Verification & Hardening Steps
1. **Verify Production Headers on Vercel**:
   - Run `curl -sI -H "Origin: https://evil.example" https://<your-domain>/` and `curl -sI -H "Origin: https://evil.example" https://<your-domain>/dictionary.json` to confirm no `Access-Control-Allow-Origin: *` or echoed untrusted `Origin` header is returned.
2. **If Future Backend APIs Are Added**:
   - Restrict `Access-Control-Allow-Origin` strictly to an explicit domain allowlist (`https://<your-domain>`), never pair `credentials: true` with `*`, and declare explicit allowed HTTP methods.
