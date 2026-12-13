# Remediation Plan: XSS

**Category**: 12. XSS  
**Current Status**: PASS  

## Automated / Completed Actions
- Patched Stored XSS vulnerabilities in `app.js`: wrapped `thread.tag`, `term`, `meaning`, `item.tiengViet`, `item.tiengJrai`, `item.loaiTu`, `data-user-id`, and `data-word-id` in `escapeHTML(...)`.
- Restricted `audioUrl` in `pronounce()` (`app.js`) to `http://`, `https://`, or `/` relative paths.
- Confirmed `src/admin.ts` and `src/firebase-client.ts` escape all dynamic text and strictly validate Data URI image formats.

## Remaining Manual Verification & Hardening Steps
1. **Smoke-Test XSS Payloads in Preview / Staging**:
   - Attempt to contribute a test word or thread tag containing `<img src=x onerror=alert(1)>` and confirm it renders harmlessly as plain literal text in Search Suggestions, Browse List, and Community Feed.
2. **Long-Term Refactoring (Optional)**:
   - When refactoring `app.js` into modular components, prefer `element.textContent` / DOM node creation over HTML template strings for even stronger defense-in-depth.
