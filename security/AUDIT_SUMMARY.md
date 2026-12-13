# Security Audit Summary

Date: 2026-11-28

## Results

| # | Category | Status | Report | Plan |
|---|----------|--------|--------|------|
| 1 | SECRETS_EXPOSURE | LOW | [report](reports/SECRETS_EXPOSURE_REPORT.md) | [plan](plans/SECRETS_EXPOSURE_PLAN.md) |
| 2 | DATABASE_ACCESS | MEDIUM | [report](reports/DATABASE_ACCESS_REPORT.md) | [plan](plans/DATABASE_ACCESS_PLAN.md) |
| 3 | AUTH_MIDDLEWARE | PASS | [report](reports/AUTH_MIDDLEWARE_REPORT.md) | [plan](plans/AUTH_MIDDLEWARE_PLAN.md) |
| 4 | ACCESS_CONTROL | LOW | [report](reports/ACCESS_CONTROL_REPORT.md) | [plan](plans/ACCESS_CONTROL_PLAN.md) |
| 5 | FRONTEND_SECRETS | PASS | [report](reports/FRONTEND_SECRETS_REPORT.md) | [plan](plans/FRONTEND_SECRETS_PLAN.md) |
| 6 | SSRF | PASS | [report](reports/SSRF_REPORT.md) | [plan](plans/SSRF_PLAN.md) |
| 7 | CSRF | PASS | [report](reports/CSRF_REPORT.md) | [plan](plans/CSRF_PLAN.md) |
| 8 | SECURITY_HEADERS | LOW | [report](reports/SECURITY_HEADERS_REPORT.md) | [plan](plans/SECURITY_HEADERS_PLAN.md) |
| 9 | CORS | LOW | [report](reports/CORS_REPORT.md) | [plan](plans/CORS_PLAN.md) |
| 10 | RATE_LIMITING | MEDIUM | [report](reports/RATE_LIMITING_REPORT.md) | [plan](plans/RATE_LIMITING_PLAN.md) |
| 11 | SQL_INJECTION | PASS | [report](reports/SQL_INJECTION_REPORT.md) | [plan](plans/SQL_INJECTION_PLAN.md) |
| 12 | XSS | PASS | [report](reports/XSS_REPORT.md) | [plan](plans/XSS_PLAN.md) |
| 13 | PAYMENT_WEBHOOKS | N/A | [report](reports/PAYMENT_WEBHOOKS_REPORT.md) | [plan](plans/PAYMENT_WEBHOOKS_PLAN.md) |
| 14 | FILE_UPLOADS | LOW | [report](reports/FILE_UPLOADS_REPORT.md) | [plan](plans/FILE_UPLOADS_PLAN.md) |
| 15 | ERROR_HANDLING | LOW | [report](reports/ERROR_HANDLING_REPORT.md) | [plan](plans/ERROR_HANDLING_PLAN.md) |
| 16 | PASSWORD_HASHING | N/A | [report](reports/PASSWORD_HASHING_REPORT.md) | [plan](plans/PASSWORD_HASHING_PLAN.md) |
| 17 | DEPENDENCIES | MEDIUM | [report](reports/DEPENDENCIES_REPORT.md) | [plan](plans/DEPENDENCIES_PLAN.md) |

## Critical issues

None remaining after in-turn remediations. Three stored script-injection sinks found during the audit in `app.js` (`thread.tag`, `displaySuggestions`, and `renderBrowseList`) and missing global security headers in `vercel.json` were patched and verified in this turn.

## Remaining manual verification

- **SECRETS_EXPOSURE**: Remove `/public/assets/aistudio/Screenshot_20261128_111705_Chrome_7753b5df.png` if unused before production deploy; restrict the Firebase Web API key by HTTP referrer in Google Cloud Console; confirm `/.env`, `/.git/config`, `/package.json`, and `/backup/` return `404` without directory listings on Vercel.
- **DATABASE_ACCESS**: Move leaderboard point updates (`pointsMonth`, `pointsAll`, `wordsAdded`) and `threads.repliesCount` tracking into Firebase Cloud Functions triggers to prevent client-side word add/delete score farming and `repliesCount` tampering; test unauthenticated and cross-user denial in Firestore Rules Playground.
- **AUTH_MIDDLEWARE**: Ensure `Email/Password` sign-in provider is enabled in Firebase Console for `animated-nuance-pg33w`; optionally add `isVerifiedUser()` to `isAdmin()` if delegated admins are added.
- **ACCESS_CONTROL**: Verify cross-user write denial across two non-admin accounts and retire legacy display-name attribution fallbacks once all documents include `authorUid`/`contributedByUserId`.
- **FRONTEND_SECRETS**: Confirm `<bundle>.js.map` returns `404` on the deployed Vercel site and restrict Firebase Authorized Domains to production domains.
- **SECURITY_HEADERS**: Inspect live Vercel response headers on `/` and `/assets/*.js`; test Google Sign-In popup, avatar upload, and Firestore sync in Chrome DevTools to confirm zero CSP violations; append `; preload` to HSTS only after confirming every subdomain is HTTPS-only.
- **CORS**: Run `curl -sI -H "Origin: https://evil.example"` against the live Vercel URL and `/dictionary.json` to verify no wildcard `Access-Control-Allow-Origin: *` or origin reflection appears.
- **RATE_LIMITING**: Configure reCAPTCHA and enable Firebase App Check for Cloud Firestore and Authentication to protect `username_directory` lookups and community writes from automated abuse.
- **XSS**: Smoke-test `<img src=x onerror=alert(1)>` in Search Suggestions, Browse List, and Community Feed tags to confirm literal escaped text rendering.
- **FILE_UPLOADS**: Verify `.svg` and oversized payloads are rejected by client checks and Firestore rules; consider migrating uploaded images to Firebase Storage at larger scale.
- **ERROR_HANDLING**: Verify `/docs`, `/openapi.json`, and `/graphql` return `404` on production Vercel and optionally gate `console.error` email diagnostics behind `import.meta.env.DEV`.
- **PASSWORD_HASHING**: Optionally tighten the minimum password policy in Firebase Console beyond 6 characters.
- **DEPENDENCIES**: Upgrade `firebase` once an upstream release bumps `@grpc/grpc-js >= 1.13.6` (`GHSA-m9gg-hp2v-232j`), remove unused template packages (`express`, `@google/genai`, etc.), and pin exact dependency versions in `package.json`.
