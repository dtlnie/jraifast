# Security Summary

**Reviewed Files**: 14 (`app.js`, `index.html`, `admin.html`, `src/firebase-client.ts`, `src/admin.ts`, `src/App.tsx`, `firestore.rules`, `firebase-blueprint.json`, `firebase-applet-config.json`, `vercel.json`, `vite.config.ts`, `package.json`, `.gitignore`, `.env.example`)  
**Issues Resolved**: 4  

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Unsanitized HTML in Community Tags & Word Lists | `app.js` | 1127, 2556–2557, 2655–2659 | `thread.tag`, search suggestion `term`/`meaning`, and browse dictionary fields from user-contributed words were inserted into `innerHTML` without HTML escaping. | High | Fixed | Wrapped all interpolated values and `data-user-id`/`data-word-id` attributes with `escapeHTML(...)`. |
| Unvalidated Audio URL Scheme | `app.js` | 2380–2390 | User-contributed `amThanhJrai` strings were passed directly to `new Audio(...)` without verifying the URL scheme. | Low | Fixed | Restricted `audioUrl` to `http://`, `https://`, or root-relative `/` paths before creating `Audio`. |
| Display-Name Attribution Collision | `app.js` | 1526, 1860 | Profile post lists and admin contributed-word lists matched by display name even when an author/contributor user ID was present. | Low | Fixed | Prioritized `authorId` / `contributedByUserId` matching and fell back to display name only when the ID field is missing. |
| Missing Production HTTP Security Headers | `vercel.json` | 6–37 | Vercel deployment configuration lacked `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`. | Medium | Fixed | Added global `/(.*)` security headers in `vercel.json` covering both HTML pages and static assets. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Private Contact Isolation | `firestore.rules` | Email, phone, and auth type are stored in `/users/{userId}/private/{docId}` readable and writable only by the signed-in owner or verified admin. |
| Admin Access & Rule Validation | `firestore.rules`, `src/admin.ts` | Root admin access requires a verified Google email (`dtlamm630@gmail.com`) and strict schema allowlists (`hasOnly`, string length bounds, ID regex). |
| Image Upload Safety | `src/firebase-client.ts`, `firestore.rules` | Avatar and badge uploads are center-cropped and re-encoded via `<canvas>` to PNG/JPEG/WEBP and strictly validated by regex on both client and Firestore rules. |
| Build & Secrets Hygiene | `vite.config.ts`, `.gitignore`, `.env.example` | No private API keys exist in client bundles, `.env*` is gitignored, and production builds in `dist/` emit zero `.js.map` source maps. |

## PoC Verification

### Unsanitized HTML in Community Tags & Word Lists

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsanitized HTML Injection |
| Impact | High |
| Affected File | `app.js:1127`, `app.js:2556-2557`, `app.js:2655-2659` |
| Test Scenario | User-contributed dictionary entry or thread tag containing `<img src=x onerror=alert(1)>` |

#### How It Was Fixed
Added `escapeHTML(...)` around `thread.tag`, `term`, `meaning`, `item.tiengViet`, `item.tiengJrai`, `item.loaiTu`, and `data-*` ID attributes before inserting markup into `innerHTML`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Payload `<img src=x onerror=alert(1)>` is loaded from `custom_words` or `threads` into `state.dictionary` / `state.threads`. | Input enters render loop |
| 2 | Reaches `escapeHTML(...)` in `app.js:1127`, `app.js:2556-2557`, or `app.js:2655-2659`. | Characters `<`, `>`, `"`, `'` are converted to HTML entities (`&lt;`, `&gt;`, etc.) |
| 3 | Browser parses escaped string inside `<span>` element. | **Handled Safely** (renders as literal text; no element or event handler executes) |

#### Conclusion
**Fix Verified** - User-supplied dictionary terms and thread tags can no longer inject executable HTML elements or event handlers into the DOM.

### Unvalidated Audio URL Scheme

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe URL Scheme Handling |
| Impact | Low |
| Affected File | `app.js:2380-2390` |
| Test Scenario | Contributed word with `amThanhJrai` set to `javascript:alert(1)` or `data:text/html,...` |

#### How It Was Fixed
Validated `cleanAudioUrl` against `/^https?:\/\//i` or leading `/` before instantiating `new Audio(cleanAudioUrl)`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `pronounce(text, audioUrl, ...)` receives `javascript:alert(1)` as `audioUrl`. | Input enters helper |
| 2 | Reaches scheme check at `app.js:2381` (`/^https?:\/\//i.test(cleanAudioUrl) \|\| cleanAudioUrl.startsWith('/')`). | Check evaluates to `false` and skips `new Audio(...)` |
| 3 | Execution falls through to `speakWithWebSpeech(text, lang)` at `app.js:2395`. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Non-HTTP(S) and non-relative URLs are ignored by the audio player and safely fall back to speech synthesis.
