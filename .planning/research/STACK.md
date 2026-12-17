# Research: Stack — Codebase Restructuring (v24.0)

## Project Context

Mythika: Echoes of the Divine is a mobile-first cultivation RPG built with:
- Vanilla JavaScript (ES6), HTML5 Canvas 2D, Web Audio API
- localStorage persistence, PWA delivery
- No frameworks, bundlers, WebGL, ES modules
- `index.html` loads scripts in dependency order (script-order contract)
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

## Stack Recommendations for v26.0 (Restructuring)

No new stack additions needed. All restructuring uses existing infrastructure:

| Area | Current State | Recommendation |
|------|-----------|--------------|
| Source organization | Flat `src/` directory with mixed concerns | Organize by concern: `src/engine/`, `src/scenes/`, src/systems/, `src/ui/`, `src/data/` |
| Script loading | All scripts in `index.html` in dependency order | Maintain script-order contract; update paths to match new structure |
| Asset loading | All scripts loaded synchronously | Maintain script-order contract |
| File naming | Mixed conventions (`scene-helpers.js`, `scene-helpers.js`) | Establish consistent naming convention |

## What NOT to Add

- Firebase (removed in v13.0)
- Frontend framework (React, Vue, etc.)
- Bundler (Webpack, Vite, etc.)
- ES modules (script-order contract)
- WebGL (Canvas 2D contract)

## Integration Points

- `index.html` — Script loading order (dependency-ordered)
- `src/engine/game.js` — Game engine, G object, rAF loop
- `src/engine/renderer.js` — R object, renderer primitives
- `src/engine/scene.js` — Scene.create factory
- `src/engine/navigation.js` — Navigation system
- `src/engine/save.js` — SaveSystem
- `src/engine/combat.js` — CombatSystem
- `src/scenes/*.js` — All scene implementations
- `src/systems/*.js` — All system implementations
- `src/ui/*.js` — All UI components
- `src/data/*.js` — All data declarations

## Constraint Preservation

- No Firebase (localStorage canonical)
- No frontend framework (vanilla JS)
- No bundler (script-order contract)
- No WebGL (Canvas 2D)
- Firebase config files remain deleted
- authScene removed (v13.0)
