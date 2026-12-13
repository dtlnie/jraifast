# Remediation Plan: FILE_UPLOADS

**Category**: 14. FILE_UPLOADS  
**Current Status**: LOW  

## Automated / Completed Actions
- Verified client `<canvas>` re-encoding and server-side `isValidDataImageUrl` enforcement in `firestore.rules` for `users.avatarUrl` and `custom_badges.imageUrl`.

## Remaining Manual Verification & Hardening Steps
1. **Verify Oversized & SVG Upload Rejection**:
   - Attempt to upload an `.svg` file or write an oversized/non-raster `data:image/svg+xml` string to `users/{uid}.avatarUrl`; confirm client file check and Firestore rules reject it.
2. **Optional Storage Offloading**:
   - When scaling beyond small community avatars, migrate avatar/badge uploads to **Firebase Storage** with Storage Security Rules restricting `request.resource.size < 256 * 1024` and `request.resource.contentType.matches('image/(png|jpeg|webp)')` and storing files under UUID keys.
