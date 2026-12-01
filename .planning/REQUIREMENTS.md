# Requirements: Milestone v18.0 QA & Ship

## QA — Code Logic Review

- [ ] **QA-01**: Review `src/systems/save.js` hydration and migration for null-safety on legacy saves
- [ ] **QA-02**: Review `src/engine/combatScene.js` combat math (damage, ailments, backstab) for off-by-one errors
- [ ] **QA-03**: Review `src/systems/bond.js` affinity/combo/gift state mutations for exactly-once behavior
- [ ] **QA-04**: Review `src/engine/navigation.js` and `src/engine/game.js` scene lifecycle guards for leaks
- [ ] **QA-05**: Grep `src/` for zero `firebase` references and zero stale `v1.0` version displays

## QA — Browser Verification

- [ ] **QA-06**: `tools/verify_matrix.py --budget 6000` passes on all 3 profiles (desktop, phone, phone-land)
- [ ] **QA-07**: `?probe` FPS probe measures ≥30fps on phone profile (baseline 60fps)
- [ ] **QA-08**: `&selftest` input-chain self-test captures without errors
- [ ] **QA-09**: All 26 scenes boot and render with zero console errors across profiles
- [ ] **QA-10**: Service worker precache activation verified on clean save fixture

## QA — Node Test Suite

- [ ] **QA-11**: `node --test tests/*.test.js` passes 763/0 with 0 failures (1 pre-existing skip allowed)

## QA — UI Invariants

- [ ] **QA-12**: `tools/check_ui_invariants.sh` clean — syntax, script loading, UI invariants all pass

## SHIP — Git Ship & Push

- [ ] **SHIP-01**: Review `git diff --stat` for 162 unpublished commits; stage only intended files
- [ ] **SHIP-02**: Commit all changes with conventional commit message
- [ ] **SHIP-03**: Push branch `feat/v11-combat-damage-fx` to origin `master`

## Future Requirements (deferred)

None — all QA categories selected for this milestone.

## Out of Scope

- No new gameplay features, zones, or elements
- No architecture changes (vanilla JS, Canvas 2D, localStorage preserved)
- No Firebase reintroduction
- No new dependencies or tooling

## Traceability

(empty — filled by roadmap)
