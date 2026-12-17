# Research: Architecture — Bug Fixes (v25.0)

## Existing Architecture (Validated)

```
index.html → script-order dependencies → src/engine/game.js (G, rAF loop)
  → src/scenes/* (26 scenes, Scene.create lifecycle)
  → src/systems/* (SaveSystem, Combat, Progression, BondSystem, etc.)
  → src/ui/* (UI.Component factory, R.renderer)
  → src/data/* (declarative gameplay data)
  → sw.js (Service Worker v12 precache)
  → manifest.json (PWA manifest)
```

## Integration Points for v25.0 Bug Fixes

### Analytics Module (`src/engine/analytics.js`)

Created in v24.0 Phase 174. The `persist` variable referenced in `startSession` at line 28 needs to be defined. Looking at the analytics module:

- `G.flushAnalytics()` — drains queue, sends via `sendBeacon`/`fetch`
- `G.enqueueAnalytics(eventType, data)` — pushes event, auto-flushes at 50 events
- `flush()` called on `pagehide` and `online` events

The `persist` reference at line 28 likely refers to a variable that should hold persistence-related state or a reference to `SaveSystem`. Need to define `persist` before `startSession` uses it.

### Service Worker (`sw.js`)

Existing SW v12 with 119 assets precached. The 404 error suggests:
- `sw.js` file may be missing from repository root
- Or `index.html` registers SW at wrong path
- Or GitHub Pages serving issue

### Architecture Constraints

| Constraint | Requirement |
|------------|-------------|
| Script Order | `index.html` loads scripts synchronously in dependency order |
| Global Namespace | `G`, `R`, `UI`, `Scene`, `Input`, `Audio`, `Notify`, `Fade`, `Combat`, `Progression`, `SaveSystem` |
| Persistence | `localStorage` via `SaveSystem` |
| No Firebase | Removed in v13.0 |
| No Framework | Vanilla JavaScript only |
| No Bundler | Raw files served |
| No WebGL | Canvas 2D only |

## Files to Modify

| File | Change |
|------|--------|
| `src/engine/analytics.js` | Define `persist` variable before `startSession` reference |
| `sw.js` | Ensure exists at root, correct cache version |
| `index.html` | Ensure SW registration at correct path |

## Files to Create

None — all fixes modify existing files.

## Constraint Preservation

- No Firebase (localStorage canonical)
- No frontend framework (vanilla JS)
- No bundler (script-order contract)
- No WebGL (Canvas 2D)
- Firebase config files remain deleted
- authScene remains removed (v13.0)
