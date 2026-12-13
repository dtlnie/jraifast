# Remediation Plan: DEPENDENCIES

**Category**: 17. DEPENDENCIES  
**Current Status**: MEDIUM  

## Automated / Completed Actions
- Ran `bun audit` and verified `bun.lock` integrity and package legitimacy.

## Remaining Manual Verification & Hardening Steps
1. **Resolve Transitive `@grpc/grpc-js` Advisory**:
   - Upgrade `firebase` via `install_applet_package` / `bun update firebase` once a release pulls `@grpc/grpc-js >= 1.13.6` (or add a lockfile override if supported by your package manager), then re-run `bun audit` to verify zero high/critical advisories.
2. **Prune Unused Dependencies & Pin Exact Versions**:
   - Remove unused packages (`express`, `@types/express`, `@google/genai`, `lucide-react`, `motion`, and `react`/`react-dom` if unused) from `package.json` to reduce maintenance surface, and pin exact production versions (removing `^` and `~`).
