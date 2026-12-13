# Remediation Plan: ACCESS_CONTROL

**Category**: 4. ACCESS_CONTROL  
**Current Status**: LOW  

## Automated / Completed Actions
- Verified ownership checks across all resource-ID paths in `firestore.rules`.
- Tightened `app.js` (`openUserProfileModal` and `renderAdminUserContributedWords`) so display-name fallback only runs when `authorId` / `contributedByUserId` is empty.

## Remaining Manual Verification & Hardening Steps
1. **Verify Cross-User Access Denial**:
   - Sign in as two separate non-admin accounts and confirm Account B cannot edit/delete Account A's threads, words, private contact doc, favorites, or profile customization via Firestore SDK or Rules Playground.
2. **Remove Legacy Name Fallback After Migration**:
   - Once all migrated legacy threads/words in Firestore contain valid `authorUid` / `contributedByUserId` fields, remove the `|| (!t.authorId && t.authorName === ...)` fallback in `app.js`.
