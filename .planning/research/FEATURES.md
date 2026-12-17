# Research: Features — Bug Fixes (v25.0)

## Table Stakes (Must Have)

### Analytics.js Fix — `persist is not defined`
- **Issue**: `analytics.js:28 Uncaught ReferenceError: persist is not defined` at `startSession`
- **Impact**: Analytics module fails to initialize, blocking game boot on some profiles
- **Fix**: Define `persist` variable/function in `src/engine/analytics.js` before `startSession` references it
- **Verification**: `node --check src/engine/analytics.js`, `node --test tests/*.test.js`, browser boot matrix clean

### Service Worker Registration 404
- **Issue**: `sw.js` not found at `https://magekt.github.io/sw.js` — 404 when fetching the script
- **Impact**: PWA features (offline capability, precache) not available in production
- **Fix**: Ensure `sw.js` exists at repository root and is correctly registered in `index.html`
- **Verification**: Browser boot matrix all 3 profiles clean, SW precache verified

### Tablet Viewport (98% Loading Boot)
- **Issue**: Game stuck at 98% loading boot on Tablet viewport
- **Impact**: Tablet users cannot progress past boot screen
- **Fix**: Investigate loading overlay, asset loading, or script execution on tablet viewport
- **Verification**: Browser boot matrix tablet profile clean

## Differentiators (Nice to Have)

None — this is a bug-fix milestone focused on stability.

## Anti-Features (Explicitly Out of Scope)

- New gameplay features, zones, or elements
- New gameplay systems
- Architecture changes (vanilla JS, Canvas 2D, localStorage preserved)
- New dependencies or tooling
- Firebase / cloud sync
- Frontend framework or bundler
- ES modules
- WebGL

## Dependencies on Existing Features

- `src/engine/analytics.js` — Analytics module created in v24.0 Phase 174
- `src/engine/game.js` — Game engine boot sequence
- `src/engine/errorReporter.js` — Error capture and reporting
- `sw.js` — Service Worker (v12, created in earlier milestones)
- `index.html` — Script loading order contract
- `src/scenes/settings.js` — Settings scene (analytics toggle)
- `.github/workflows/pages.yml` — GitHub Pages deploy configuration
