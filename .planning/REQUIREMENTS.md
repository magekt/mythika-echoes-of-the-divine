# Requirements: Milestone v21.0 QA & Code Review

## QA — Code Logic Review

- [ ] **QA-01**: Review `src/systems/save.js` hydration and migration for null-safety on legacy saves
- [ ] **QA-02**: Review `src/engine/combatScene.js` combat math for off-by-one errors
- [ ] **QA-03**: Review `src/systems/bond.js` affinity/combo/gift state mutations for exactly-once behavior
- [ ] **QA-04**: Review `src/engine/navigation.js` and `src/engine/game.js` scene lifecycle guards, leaks
- [ ] **QA-05**: Review `src/engine/raycaster.js` 3D raycaster adapter
- [ ] **QA-06**: Grep `src/` for zero `firebase` references and zero stale version displays

## QA — Gap Analysis

- [ ] **GAP-01**: Identify missing features across all systems
- [ ] **GAP-02**: Identify incomplete systems that need completion
- [ ] **GAP-03**: Identify unconnected components (features that don't integrate)
- [ ] **GAP-04**: Identify pacing issues (too fast/slow progression, missing unlock gates)

## QA — UI Sync

- [ ] **UI-01**: Update UI for loading overlay fix (500ms minimum display in `src/engine/game.js`)
- [ ] **UI-02**: Update UI for touch targets (≥48px on all interactive buttons)
- [ ] **UI-03**: Update UI for reduced-motion support (all animation code paths check `R.reducedMotion()`)
- [ ] **UI-04**: Ensure consistent press feedback across all buttons (0.97x scale, instant snap under reduced motion)
- [ ] **UI-05**: Hide gameplay HUD stats (gold, level, XP, etc.) on title screen
- [ ] **UI-06**: Standardize top HUD across all screens (consistent height, layout, alignment, typography)
- [ ] **UI-07**: Center game frame on desktop viewports with balanced margins
- [ ] **UI-08**: Review UI for all previous v18.0/v19.0/v20.0 updates not yet reflected in UI

## QA — Pace Recommendation

- [ ] **PACE-01**: Recommend correct development pace forward
- [ ] **PACE-02**: Prioritize remaining work (quick wins vs longer-term initiatives)
- [ ] **PACE-03**: Document pace recommendation with specific action items

## QA — Browser Verification

- [ ] **QA-07**: `tools/verify_matrix.py --budget 6000` passes on all 3 profiles (desktop, phone, phone-land)
- [ ] **QA-08**: `?probe` FPS probe measures ≥30fps on phone profile
- [ ] **QA-09**: `&selftest` input-chain self-test captures without errors
- [ ] **QA-10**: All 26 scenes boot and render with zero console errors across profiles
- [ ] **QA-11**: Full game loop verified (controls, progression, win/loss states, console/runtime errors)
- [ ] **QA-12**: Service worker precache activation verified on clean save fixture

## QA — UI Invariants

- [ ] **QA-13**: `tools/check_ui_invariants.sh` clean — syntax, script loading, UI invariants all pass

## Future Requirements (deferred)

None — all QA categories selected for this milestone.

## Out of Scope

- No new gameplay features, zones, or elements
- No architecture changes (vanilla JS, Canvas 2D, localStorage preserved)
- No Firebase reintroduction
- No new dependencies or tooling
- No Git ship & push (deferred to next milestone)

## Traceability

(empty — filled by roadmap)
