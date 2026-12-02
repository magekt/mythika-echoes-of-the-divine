# Research: QA & Code Review Features (v20.0)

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

### Bug Fixes (fill gaps)
- Fix logic flaws found during code review
- Fix edge cases that could lead to broken game states
- Verify all fixes are save-compatible (no regression in save/load)

### UI Sync (update UI for previous updates)
- Update UI for loading overlay fix (500ms minimum display)
- Update UI for touch targets (≥48px)
- Update UI for reduced-motion support
- Ensure consistent press feedback across all buttons
- Update UI for any previous v18.0/v19.0 changes not yet reflected in UI

### Pace Recommendation
- Recommend correct development pace forward
- Prioritize remaining work
- Identify quick wins vs. longer-term initiatives

### Gap Analysis
- Identify missing features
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
- All viewport sizes tested (400x720, 540x900, 720x400, 1024x768, 1440x900)
- Pace recommendation document
- Gap remediation plan with prioritization

## Anti-Features (explicitly not doing)
- No new gameplay features
- No new zones or elements
- No architecture changes
- No Firebase reintroduction
