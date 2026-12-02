# Research: QA & Code Review Features (v21.0)

## Feature Categories

### Code Review (all systems)
- Review `src/systems/save.js` — save hydration, migration, null-safety
- Review `src/engine/combatScene.js` — combat math, off-by-one errors
- Review `src/systems/bond.js` — affinity, combo, gift state mutations, exactly-once behavior
- Review `src/engine/navigation.js` and `src/engine/game.js` — scene lifecycle guards, leaks
- Review `src/engine/raycaster.js` — 3D raycaster adapter
- Review all `src/ui/` components — immediate-mode UI factories
- Review all `src/scenes/` — enter/update/render/leave lifecycle
- Grep `src/` for zero `firebase` references and zero stale version displays

### Gap Analysis
- Identify missing features across all systems
- Identify incomplete systems that need completion
- Identify unconnected components (features that don't integrate)
- Identify pacing issues (too fast/slow progression, missing unlock gates)

### UI Sync (update UI for previous updates)
- Update UI for loading overlay fix (500ms minimum display in `src/engine/game.js`)
- Update UI for touch targets (≥48px on all interactive buttons)
- Update UI for reduced-motion support (all animation code paths check `R.reducedMotion()`)
- Ensure consistent press feedback across all buttons (0.97x scale, instant snap under reduced motion)
- Review UI for all previous v18.0/v19.0 updates not yet reflected in UI
- Fix title screen HUD (hide gameplay stats on title/main menu screen)
- Standardize top HUD across all scenes (consistent height, layout, alignment, typography)
- Center game frame on desktop viewports

### Pace Recommendation
- Recommend correct development pace forward
- Prioritize remaining work (quick wins vs longer-term initiatives)
- Document pace recommendation with specific action items

### Gap Analysis
- Identify missing features across all systems
- Identify incomplete systems
- Identify unconnected components
- Recommend remediation order

## Table Stakes (must do)
- Code review across all key systems
- Browser boot matrix 3/3 clean
- FPS probe ≥30fps
- Zero `firebase` references
- Zero stale version displays
- Node test suite green
- UI invariants clean
- Git working tree clean after commit
- Push to origin master

## Differentiators (nice to do)
- Full 26-scene manual browser walkthrough
- All 5 viewport sizes tested
- Pace recommendation document
- Gap remediation plan with prioritization

## Anti-Features (explicitly not doing)
- No new gameplay features
- No new zones or elements
- No architecture changes
- No Firebase reintroduction
