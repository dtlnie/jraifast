# Security Audit Report: DEPENDENCIES

**Date**: 2026-11-28  
**Category**: 17. DEPENDENCIES  
**Status**: MEDIUM  

## Scope Investigated
- `package.json`, `bun.lock`
- Executed `bun audit` against `bun.lock`

## Findings
1. **Lockfile Committed**:
   - `bun.lock` is present and committed; `package-lock.json` is not used.
2. **Transitive Vulnerability Reported by `bun audit`**:
   - `@grpc/grpc-js@1.9.16` (transitive via `firebase` -> `@firebase/firestore-compat` -> `@firebase/firestore` -> `@grpc/grpc-js`):
     - **High**: `GHSA-m9gg-hp2v-232j` (`<1.13.6`, server/gRPC auth context certificate check)
     - **Low**: `GHSA-f596-whhp-79r4` (`<1.13.6`, error message status disclosure)
   - *Context*: `@grpc/grpc-js` is a Node.js server gRPC library and is NOT included in the browser Vite client bundle (`dist/assets/*.js`). However, keeping the transitive dependency flagged is tracked as `MEDIUM`.
3. **Semver Ranges & Unused Template Packages**:
   - `package.json` uses caret ranges (`^`) rather than exact pinned versions.
   - Unused template packages (`express`, `@types/express`, `@google/genai`, `react`, `react-dom`, `lucide-react`, `motion`) remain in `package.json` even though JraiFast runs as a pure vanilla/TS Vite frontend.

## Verification Checklist
- [x] `bun.lock` is present and verified with `bun audit`.
- [x] All packages are legitimate official npm packages (`firebase`, `vite`, `eslint`, `typescript`, etc.).
- [ ] Upgrade `firebase` / `@grpc/grpc-js` when an upstream Firebase release bumps `@grpc/grpc-js >= 1.13.6`, pin exact versions in `package.json`, and remove unused template dependencies.
