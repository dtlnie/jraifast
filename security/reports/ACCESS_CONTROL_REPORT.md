# Security Audit Report: ACCESS_CONTROL

**Date**: 2026-11-28  
**Category**: 4. ACCESS_CONTROL  
**Status**: LOW  

## Scope Investigated
- Resource-ID-scoped rules in `firestore.rules` (`{userId}`, `{wordId}`, `{threadId}`, `{replyId}`, `{followId}`, `{badgeId}`, `{attemptId}`, `{username}`)
- Client filtering and ownership checks in `app.js`, `src/admin.ts`, `src/firebase-client.ts`

## Findings
1. **Server-Side Ownership Enforcement (`firestore.rules`)**:
   - `users/{userId}` update: Non-admins can only update their own document (`isOwner(userId)`) and only profile customization fields (`name`, `avatarUrl`, `nameFont`, `nameColor`, `updatedAt`) or a verified `+1` word contribution batch.
   - `users/{userId}/private/{docId}`, `favorites/{wordId}`, `quiz_attempts/{attemptId}`: Strictly enforce `isOwner(userId) || isAdmin()` on reads, writes, and deletes.
   - `follows/{followId}`: Create requires `incoming().followerUid == request.auth.uid` and `followId == followerUid + '_' + targetUid`; delete requires `existing().followerUid == request.auth.uid || isAdmin()`.
   - `custom_words/{wordId}`: Delete requires `existing().contributedByUserId == request.auth.uid || isAdmin()`.
   - `threads/{threadId}` & `replies/{replyId}`: Author edit/delete enforces `existing().authorUid == request.auth.uid || isAdmin()`.
   - `admins/{adminId}`: Prevents admins from deleting their own admin record (`adminId != request.auth.uid`).
2. **Fixed Client Attribution Fallbacks (`app.js`)**:
   - `app.js:1526` (`openUserProfileModal`) and `app.js:1860` (`renderAdminUserContributedWords`) previously matched `t.authorName === user.name` / `w.contributedBy === targetUser.name` even when `authorId`/`contributedByUserId` existed, allowing display-name collisions to misattribute posts/words in the UI.
   - **Fixed in this turn**: Updated both checks to only fall back to display name when `authorId`/`contributedByUserId` is absent (`!t.authorId && ...`).
3. **Minor Remaining Item**:
   - `app.js:1110`, `953`, `1007` still resolve display badges/avatars by `u.name === thread.authorName` if `thread.authorId` is missing (legacy records); once all legacy records have `authorUid`, display-name fallback can be removed completely.

## Verification Checklist
- [x] Every resource-scoped collection enforces ownership (`request.auth.uid == owner`) or `isAdmin()` in `firestore.rules`.
- [x] Authentication (`isSignedIn()`) and ownership (`isOwner(...)` / `existing().authorUid == request.auth.uid`) are checked separately.
- [x] Fixed `app.js` UID-first filtering for user profile posts and admin contributed-words list.
