# Walkthrough — Security Audit & Remediation (v4.7.2)

Applied the full `benavlabs/vibe-check` workflow: installed `AGENTS.md` in the project root, ran the automated `check.py` scanner and `bun audit`, audited all 17 categories, remediated verified findings in code, updated `security/AUDIT_SUMMARY.md` and affected reports/plans, and re-scanned to confirm improvements.

# Security Summary

**Reviewed Files**: `server.ts`, `src/firebase-client.ts`, `src/admin.ts`, `app.js`, `index.html`, `admin.html`, `vite.config.ts`, `vercel.json`, `firestore.rules`, `package.json`, `bun.lock`
**Issues Resolved**: 6

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Missing API Sign-In Check | `server.ts`, `src/firebase-client.ts` | 269, 1243 | `POST /api/moderate` accepted unauthenticated requests and forwarded them directly to the Gemini API. | High | Fixed | Added `requireAuth` middleware verifying the Firebase ID token (`Authorization: Bearer`) before the handler runs, and updated the client to attach the token. |
| Missing Request Rate Limiting | `server.ts` | 127 | `POST /api/moderate` had no per-user or per-IP rate limiting and used a global `10mb` JSON body limit. | Medium | Fixed | Added fixed-window rate limiting (`40/15m` per socket IP, `25/15m` per UID) returning `429`, plus a route-scoped JSON limit (`6mb` for moderation, `100kb` globally). |
| Missing Security Headers & Broad Policy | `server.ts`, `vercel.json` | 222, 28 | Express lacked global security headers, exposed `X-Powered-By`, and CSP used wildcard domains / bare `https:`; `vercel.json` blocked same-origin microphone access needed for voice messages. | Medium | Fixed | Added global security headers with exact Google/Firebase origins, disabled `X-Powered-By`, blocked sensitive paths (`404`), allowed `microphone=(self)`, and enabled `X-Frame-Options: DENY` + HSTS in production. |
| Missing Image Magic-Byte Validation | `server.ts` | 146 | `parseImageDataUrl` checked only the base64 MIME prefix string without verifying actual image file bytes. | Medium | Fixed | Added magic-byte verification for PNG, JPEG, GIF, and WebP headers before passing image data to the moderation model. |
| Missing Safe Media URL Guard | `app.js` | 5899 | `openMediaLightbox` and `renderMediaGridCardsHtml` inserted media URLs without restricting URI schemes. | Medium | Fixed | Added `isSafeMediaUrl()` allowing only `https:`, `http:`, relative `/`, `blob:`, and safe image/video base64 data URLs. |
| Rules Allowlist & Build Config | `firestore.rules`, `vite.config.ts` | 409, 22 | `firestore.rules` lacked the 7 newly added font keys in `isValidAppAppearanceConfig`, and `vite.config.ts` relied on implicit `sourcemap: false`. | Low | Fixed | Synced all 7 font keys in `firestore.rules` and explicitly set `build.sourcemap: false` in `vite.config.ts`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Live HTTP Scan (`check.py`) | `server.ts` | Improved from `3 FAIL / 3 WARN / 7 PASS` to **`0 FAIL / 1 WARN (dev-only iframe compatibility) / 17 PASS`**. |
| Secrets & Sensitive Paths | `server.ts`, `.gitignore` | `.env*` is git-ignored; `/.env`, `/firestore.rules`, `/server.ts`, and `/package.json` return `404`; zero `*.map` files generated in `dist/`. |
| Origin / CORS Restriction | `server.ts` | `/api/*` rejects foreign `Origin` headers with `403` and never sends wildcard `*`. |
| Safe Error Responses | `server.ts` | Global Express error handler returns generic JSON messages (`400` / `413` / `500`) without stack traces or internal library details. |
| Dependency Health | `bun.lock` | `bun audit` reported **0 vulnerabilities** across 442 checked packages. |
| HTML Rendering Safety | `app.js`, `src/admin.ts` | Zero inline `<script>` tags or `on*=` attributes; user text and search highlights pass through `escapeHTML()`. |

## PoC Verification

### Unauthenticated Access & Cross-Origin Request to `/api/moderate`

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Sign-In Check & Origin Restriction |
| Impact | High |
| Affected File | `server.ts:242-270` |
| Test Scenario | `POST /api/moderate` with no `Authorization` header, and with `Origin: https://evil.example`, and with malformed JSON `{badjson` |

#### How It Was Fixed
Added an origin allowlist check on `/api`, a Firebase ID token verification middleware (`requireAuth`) before the moderation handler, and a global error handler returning generic JSON.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Anonymous request hits `POST /api/moderate` without `Bearer` token | Reaches `requireAuth` (`server.ts:107`) |
| 2 | `authHeader.match(/^Bearer\s+(\S+)$/i)` fails | Returns `401 {"error":"Authentication required"}` |
| 3 | Foreign `Origin: https://evil.example` hits `/api/moderate` | Blocked by `isOriginAllowed` (`server.ts:244`) with `403 {"error":"Origin not allowed"}` |
| 4 | Malformed JSON body `{badjson` hits Express JSON parser | Caught by global error handler (`server.ts:389`), returns `400 {"error":"Invalid request payload"}` |

#### Conclusion
**Fix Verified** - Live requests confirmed `401` (unauthenticated), `403` (foreign origin), and `400` (malformed JSON generic response) with no internal details exposed.

### Sensitive File & Source Map Exposure

#### Summary
| Field | Value |
|---|---|
| Issue Type | Exposed Config / Source Maps |
| Impact | Medium |
| Affected File | `server.ts:210`, `vite.config.ts:22` |
| Test Scenario | `GET /.env`, `GET /firestore.rules`, `GET /server.ts`, `GET /package.json`, and checking `dist/assets/*.map` |

#### How It Was Fixed
Added `SENSITIVE_PATH_PATTERN` blocking sensitive files in the global middleware with `404`, set `dotfiles: 'deny'` on static serving, and set `build.sourcemap: false` in `vite.config.ts`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request arrives for `/.env`, `/firestore.rules`, `/server.ts`, or `/package.json` | Matched by `SENSITIVE_PATH_PATTERN` (`server.ts:210`) |
| 2 | Middleware sends `404 Not found` before Vite or static file serving | All 4 paths verified `404` |
| 3 | Production build outputs `dist/assets/` | Zero `.map` files present (`NO_MAPS`) |

#### Conclusion
**Fix Verified** - Configuration files, rules, server source, and source maps are not publicly served.

### Unsafe Media URL Scheme in Lightbox / Search Grid

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe URL Rendering |
| Impact | Medium |
| Affected File | `app.js:5899`, `app.js:6739` |
| Test Scenario | Media entry containing `javascript:alert(1)` or `data:image/svg+xml;base64,...` passed to `openMediaLightbox()` or `renderMediaGridCardsHtml()` |

#### How It Was Fixed
Added `isSafeMediaUrl()` restricting schemes to `https:`, `http:`, relative `/`, `blob:`, and safe raster image/video base64 data URLs.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Untrusted `src` enters `openMediaLightbox(src)` or `renderMediaGridCardsHtml()` | Calls `isSafeMediaUrl(src)` |
| 2 | Neither allowed prefix (`blob:`, relative `/`, safe image/video base64) nor `http:`/`https:` protocol matches | Returns `false` |
| 3 | Handler aborts / emits empty string instead of `<img>`/`<video>` tag | **Handled Safely** |

#### Conclusion
**Fix Verified** - Dangerous URL schemes are rejected before reaching DOM `src` attributes.
