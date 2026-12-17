# Research: Architecture — Platform & Deployment (v24.0)

## Existing Architecture (Validated)

```
index.html → script-order dependencies → src/engine/game.js (G, rAF loop)
  → src/scenes/* (26 scenes, Scene.create lifecycle)
  → src/systems/* (SaveSystem, Combat, Progression, BondSystem, etc.)
  → src/ui/* (UI.Component factory, R.renderer)
  → src/data/* (declarative gameplay data)
  → sw.js (Service Worker v12 precache)
  → manifest.json (PWA manifest v23.0.0)
```

## Integration Points for v24.0

### PWA Layer (sw.js + manifest.json)

The Service Worker currently uses manual precache (119 assets, v12). For v24.0:

- **Cache versioning**: Increment cache name on each deployment (`mythika-v13`, etc.)
- **Runtime caching**: Cache API responses for analytics beacon endpoint
- **Background sync**: Register sync event to flush queued saves/analytics
- **Install prompt**: Listen to `beforeinstallprompt`, show custom UI

### Analytics Architecture (Privacy-First, localStorage-Based)

```
User Action → AnalyticsQueue (localStorage) → Background Sync → Beacon Endpoint
                              ↳ ErrorReporter (existing) → queued on next load
```

- No third-party scripts
- Data stored in `G.state._analytics` (localStorage via SaveSystem)
- Flushed via `navigator.sendBeacon()` or fetch on reconnect
- Opt-in via Settings (existing diagnostics toggle pattern)

### Mobile Optimization Architecture

```
Canvas Container → touch-action: none → will-change: transform → R.responsiveScale()
                              ↳ visualViewport refit (existing)
                              ↳ DPR-aware scaling (existing)
```

### Deployment Architecture (GitHub Pages)

```
GitHub Push → GitHub Actions CI (node --test + check_ui_invariants.sh)
  → Bundle Audit (<500KB gzipped)
  → GitHub Pages Deploy
  → Post-deploy smoke test (verify_matrix.py)
```

## Data Flow Changes

### Analytics Queue (New)

1. User action occurs (tutorial step, battle, zone complete)
2. Event pushed to `G.state._analytics.queue` (localStorage via SaveSystem)
3. On `online` event or page unload, flush queue via `navigator.sendBeacon()`
4. Server endpoint receives aggregated, anonymous events

### Save System Impact

- `G.state._analytics` added to `createDefaultState()`
- `SaveSystem.migrate()` handles analytics queue healing
- `SaveSystem.compactSave()` prunes old analytics entries

### Service Worker Impact

- Cache version bump (`mythika-v12` → `mythika-v13`)
- Background sync registration for analytics flush
- Install prompt event handling

## Files to Modify

| File | Change |
|------|--------|
| `src/engine/game.js` | Add analytics queue init, flush on unload/online |
| `src/systems/save.js` | Add `_analytics` to default state + migrate |
| `src/ui/feedback.js` | Add analytics event helper (optional) |
| `sw.js` | Cache version bump, background sync |
| `manifest.json` | Version bump, install-related fields |
| `index.html` | Add analytics beacon endpoint CSP |
| `.github/workflows/pages.yml` | Add CI steps (test, bundle audit, deploy) |
| `tools/bundle-audit.js` | Enforce budget |

## Files to Create

| File | Purpose |
|------|---------|
| `src/engine/analytics.js` | Analytics queue, flush, beacon sender |
| `tools/analytics-audit.js` | Verify analytics events are well-formed |
| `.github/workflows/ci.yml` | CI pipeline (if separate from pages) |

## Constraint Preservation

- No Firebase (localStorage canonical)
- No frontend framework (vanilla JS)
- No bundler (script-order contract)
- No WebGL (Canvas 2D)
- Firebase config files remain deleted
- authScene remains removed
