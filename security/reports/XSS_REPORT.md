# Security Audit Report: XSS

**Date**: 2026-11-28  
**Category**: 12. XSS  
**Status**: PASS  

## Scope Investigated
- Every `innerHTML`, `outerHTML`, `dangerouslySetInnerHTML`, `document.write`, `eval`, `new Function`, and dynamic `src`/`href` binding across `app.js`, `src/admin.ts`, `src/firebase-client.ts`, `index.html`, `admin.html`.

## Findings
1. **Three Stored XSS Sinks Identified and Fixed in `app.js`**:
   - **Finding 1 (`app.js:1129`, `renderThreadsFeed`)**: `thread.tag` (up to 40 chars, user-editable via Firestore) was interpolated directly into `card.innerHTML` (`#${thread.tag}`) without `escapeHTML()`.
   - **Finding 2 (`app.js:2563-2564`, `displaySuggestions`)**: `term` and `meaning` (which include user-contributed words from `custom_words`) were interpolated directly into `itemEl.innerHTML` without `escapeHTML()`.
   - **Finding 3 (`app.js:2663-2667`, `renderBrowseList`)**: `item.tiengViet`, `item.tiengJrai`, and `item.loaiTu` (including user-contributed words from `custom_words`) were interpolated directly into `row.innerHTML` without `escapeHTML()`.
   - **Additional Hardening Applied**: Escaped `data-user-id` and `data-word-id` attributes (`escapeHTML(...)`) across `app.js` templates, and restricted `pronounce()` `audioUrl` to `https://`, `http://`, or `/`-prefixed paths.
2. **Remaining `innerHTML` Sinks Verified Safe**:
   - `src/admin.ts` & `src/firebase-client.ts`: All dynamic user/badge strings (`name`, `label`, `tiengViet`, `tiengJrai`, `loaiTu`, `viDuViet`, `content`, `text`, `tag`) are escaped via `escapeHtml(...)` / `escapeHTML(...)`.
   - User-uploaded avatar and badge images are validated by `sanitizeDataImageUrl()` (`^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$`) on both client and Firestore rules (`isValidDataImageUrl`).

## Verification Checklist
- [x] Every user-controlled string in `innerHTML` across `app.js`, `src/admin.ts`, and `src/firebase-client.ts` is wrapped in `escapeHTML`/`escapeHtml`.
- [x] Uploaded `imageUrl`/`avatarUrl` values are strictly constrained to base64 PNG/JPEG/WEBP Data URIs (blocking SVG/script payloads).
- [x] Zero `dangerouslySetInnerHTML`, `outerHTML`, `document.write`, or `eval` usage exists.
