# Security Audit Report: FILE_UPLOADS

**Date**: 2026-11-28  
**Category**: 14. FILE_UPLOADS  
**Status**: LOW  

## Scope Investigated
- Image upload flows (`compressImageFileToDataUrl`, `sanitizeDataImageUrl`) in `src/firebase-client.ts:260-323`, `app.js`, `src/admin.ts`
- JSON import handlers in `app.js:2299-2321` and `src/admin.ts:198-226`
- Firestore storage rules (`isValidDataImageUrl`) in `firestore.rules:58-69, 109`

## Findings
1. **Client-Side Image Re-encoding + Server-Side Regex & Size Enforcement**:
   - Uploaded avatar and badge images are loaded in-browser (`URL.createObjectURL`), center-cropped and re-encoded via `<canvas>` to WebP/PNG/JPEG (`160x160` for avatars, `64x64` for badge emblems), stripping metadata and preventing SVG/HTML polyglots.
   - `sanitizeDataImageUrl` (client) and `isValidDataImageUrl` (`firestore.rules:59`) strictly allow only `^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$` with hard size limits (`<= 200,000` chars for `avatarUrl`, `<= 120,000` chars for `custom_badges.imageUrl`).
2. **Client-Only JSON Backup Import**:
   - JSON import uses `FileReader.readAsText` + `JSON.parse` locally in the Admin's browser and writes sanitized fields via authenticated Firestore calls; no server multipart upload endpoint exists.
3. **Minor Gaps**:
   - Magic bytes are not explicitly inspected before decoding (mitigated by browser decoder + `<canvas>` re-encoding + server-side regex rejecting `image/svg+xml`).
   - Images are persisted as base64 Data URIs inside Firestore documents rather than isolated on a separate object storage bucket/domain (e.g., Firebase Storage or Cloudflare R2).
   - Inside `users/{userId}.badges[]` (`firestore.rules:78`), elements beyond index `0` do not validate individual `imageUrl` keys in rules (acceptable currently because only `isAdmin()` can write `badges`).

## Verification Checklist
- [x] Server-side size limits (`200KB` / `120KB`) and base64 raster format regex enforced in `firestore.rules`.
- [x] `<canvas>` re-encoding strips SVG/script payloads and EXIF metadata.
- [ ] Consider migrating user avatar/badge images to Firebase Storage (separate domain + `contentType` + `request.resource.size` rules) as user volume scales.
