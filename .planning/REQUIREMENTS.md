# Requirements: Milestone v25.0 Bug Fixes

## Analytics — Platform & Deployment

- [x] **ANL-07**: `persist` variable defined in `analytics.js` `startSession` — fixes `ReferenceError: persist is not defined` at line 28
- [x] **ANL-08**: Error beacon via `navigator.sendBeacon('/api/errors')` — errorReporter.flush() sends errors via beacon
- [x] **ANL-09**: Analytics opt-in via Settings diagnostics toggle (opt-out by default) — `Analytics.setEnabled()` and `ErrorReporter.setAnalyticsEnabled()` wired

## PWA — Platform & Deployment

- [x] **PWA-05**: `sw.js` exists at repository root, registered at `/sw.js` scope — fixes SW registration 404
- [x] **PWA-06**: Cache version bumped on each deployment — `CACHE` constant updated in `sw.js`

## Mobile — Platform & Deployment

- [x] **MOB-05**: Tablet viewport 98% loading boot fixed — game boots to title screen on tablet profile

## Out of Scope

- Firebase / cloud synchronization (removed in v13.0, localStorage is canonical)
- User accounts / authentication
- Third-party analytics scripts (Google Analytics, etc.)
- Push notifications without explicit user opt-in
- Frontend framework (React, Vue, etc.) or bundler (Webpack, Vite, etc.)
- ES modules (script-order contract preserved)
- WebGL (Canvas 2D contract preserved)

## Traceability

- PWA-05 → Phase 181 (sw.js exists at repo root, registered at `/sw.js` scope)
- PWA-06 → Phase 181 (cache version bumped from v12 to v24 in `sw.js`)
- MOB-05 → Phase 182 (Tablet viewport 98% loading boot fixed)
- ANL-07 → Phase 183 (`persist` variable defined in `analytics.js` `startSession`)
- ANL-08 → Phase 183 (errorReporter.flush() sends via `navigator.sendBeacon('/api/errors')`)
- ANL-09 → Phase 183 (Analytics opt-in via Settings diagnostics toggle, opt-out by default)
