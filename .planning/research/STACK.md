# Research: Stack — Bug Fixes (v25.0)

## Project Context

Mythika: Echoes of the Divine is a mobile-first cultivation RPG built with:
- Vanilla JavaScript (ES6), HTML5 Canvas 2D, Web Audio API
- localStorage persistence, PWA delivery
- No frameworks, bundlers, WebGL, ES modules, or Firebase
- `index.html` loads scripts in dependency order (script-order contract preserved)
- Global namespace (`G`, `R`, `UI`, `Scene`, `Input`, `Audio`, `Notify`, `Fade`, `Combat`, `Progression`, `SaveSystem`, etc.)

## Current Stack (Validated)

| Layer | Technology | Status |
|-------|-----------|--------|
| Runtime | Vanilla JS, Canvas 2D | Shipping |
| Persistence | localStorage | Shipping |
| PWA | Service Worker, manifest.json | Shipping |
| Build | None (raw files served) | Shipping |
| Hosting | GitHub Pages | Shipping |
| Tests | Node.js `node --test` | Shipping |
| Linting | `check_ui_invariants.sh`, `node --check` | Shipping |
| Browser Matrix | `verify_matrix.py --budget 6000` | Shipping |

## Stack Additions for v25.0 (Bug Fixes)

No new stack additions needed. All fixes use existing infrastructure:

| Issue | Root Cause Area | Fix Location | Stack Impact |
|-------|----------------|--------------|--------------|
| analytics.js `persist is not defined` | `src/engine/analytics.js` line 28 | `src/engine/analytics.js` | None — existing file |
| SW registration 404 | `src/sw.js` not served at root | `sw.js`, `index.html` registration | None — existing file |

## What NOT to Add

- Firebase (removed in v13.0)
- Frontend framework (React, Vue, etc.)
- Bundler (Webpack, Vite, etc.)
- ES modules (script-order contract)
- WebGL (Canvas 2D contract)

## Integration Points

- `src/engine/analytics.js` — Analytics module (v24.0 Phase 174)
- `src/engine/game.js` — Game engine, Analytics.init() call
- `src/engine/errorReporter.js` — Error capture (v22.0 Phase 169)
- `sw.js` — Service Worker v12 (existing, precaches 119 assets)
- `index.html` — Script loading order, SW registration
- `src/scenes/settings.js` — Settings scene (analytics toggle)
- `.github/workflows/pages.yml` — GitHub Pages deploy

## Constraint Preservation

- No Firebase (localStorage canonical)
- No frontend framework (vanilla JS)
- No bundler (script-order contract)
- No WebGL (Canvas 2D)
- Firebase config files remain deleted
- authScene remains removed (v13.0)
