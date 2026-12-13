# JraiFast Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. Public user profiles (`/users/{userId}`) contain zero PII (`email`, `phone`, `password`). Private contact details are isolated under `/users/{userId}/private/info` readable/writable only by the owner or verified Admin.
2. Users cannot self-escalate to `role: 'admin'`, inflate `pointsMonth`/`pointsAll`/`wordsAdded` arbitrarily, or inject `badges` on their own or other users' profiles; only verified Admins can modify roles, arbitrary scores, badges, or `/admins/{adminId}`.
3. Unverified emails (`email_verified != true`) are rejected for all mutations and private reads.
4. Every string and bounded array enforces strict length limits matching `firebase-blueprint.json`, and every document ID matches `^[a-zA-Z0-9_-]+$`.
5. Timestamps (`createdAt`, `updatedAt`) are validated against `request.time`.
6. Every thread reply or like requires `exists(/databases/$(database)/documents/threads/$(threadId))` (Master Gate).
7. Direct message conversations (`/conversations/{convId}`) require `participantIds` membership for all reads and writes. Conversations with `status: 'accepted'` require mutual `/follows/A_B` and `/follows/B_A` on creation (or recipient acceptance from `'pending'`), while non-friends may only create `'pending'` message requests (`requestedBy == request.auth.uid`). Chat media supports photo, video, and voice audio strictly bounded in size.
8. Activity notifications (`/notifications/{notifId}`) are readable only by `recipientUid` (or Admin) and creatable only by `senderUid == request.auth.uid` with server-side relational proof (`/follows`, `/threads/.../likes`, `/threads/.../replies`, or `/threads`).
9. Global application appearance settings (`/app_config/appearance`) allow public single-doc `get` so every user receives live font updates, while `create`/`update`/`delete` are strictly limited to verified Admins with strict schema keys and font enum validation.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Self-Admin Escalation on Create**: `{ uid: "u1", name: "Attacker", role: "admin", pointsMonth: 0, pointsAll: 0, wordsAdded: 0, joinedAt: 1700000000000, updatedAt: serverTimestamp }`
2. **Score Inflation on Update**: User `u1` updates `/users/u1` with `{ pointsMonth: 9999, pointsAll: 9999 }`.
3. **Shadow Ghost Field**: User `u1` creates `/threads/t1` with extra key `isVerified: true`.
4. **Badge Injection**: User `u1` updates `/users/u1` with `{ badges: [{ icon: "crown", label: "Admin", color: "gold" }] }`.
5. **Email Spoofing (`email_verified: false`)**: Request with `token.email == "dtlamm630@gmail.com"` and `email_verified == false` attempting admin update.
6. **PII Blanket Read**: User `u2` calls `get(/users/u1/private/info)`.
7. **Author Impersonation**: User `u1` creates `/threads/t2` with `authorUid: "u2"`.
8. **Pin Hijack**: Non-admin user `u1` creates or updates `/threads/t1` setting `isPinned: true`.
9. **ID Poisoning**: Creating `/custom_words/<1500_char_id>` or `/custom_words/bad$id`.
10. **Oversized Content DoW**: Creating `/threads/t3` with 100KB `content`.
11. **Timestamp Forgery**: Creating `/threads/t4` with `createdAt` backdated to 2020.
12. **Orphaned Reply**: Creating `/threads/non_existent/replies/r1` when parent thread does not exist.
13. **Chat Eavesdropping / Request Bypass**: User `u3` reading `/conversations/u1_u2/messages/m1` or creating `/conversations/u1_u3` with `status: 'accepted'` without mutual `/follows`, or `u1` accepting their own pending request.
14. **Notification Spoofing**: User `u2` creating `/notifications/n1` with `type: 'follow_post'` for `u1` when `u1` does not follow `u2`, or reading `u1`'s `/notifications`.
15. **Unauthorized Global Font Hijack**: Regular user `u1` updating `/app_config/appearance` with `{ globalFont: "patrick_hand" }` or injecting an unlisted font key.
