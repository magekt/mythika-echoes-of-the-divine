---
phase: 190-lazy-scene-fix
verified: 2026-12-17
status: passed
---

# Phase 190 Verification: Fix Lazy-Scene Subsystem

## Goal
Make combat and bazaar reachable by fixing the dead lazy-scene loading path.

## Verification Results

| Requirement | Status | Evidence |
|-------------|--------|----------|
| `gScene('combatScene')` lazy-loads instead of redirecting to ashram | ✅ PASS | game.js:971 guard now excludes `LAZY_SCENE_NAMES`; code trace + structural tests |
| `Navigation.go()` handles lazy scenes | ✅ PASS | navigation.js:172 guard; behavioral test `lazy_scene_navigation.test.js` (go delegates lazy scene; ashram fallback preserved for truly-unavailable) |
| The 3 corroborating tests pass | ✅ PASS | Updated to assert lazy reachability (not stale eager-registration); 15/15 across the 3 files |
| No regressions | ✅ PASS | Full suite 1133 pass / 41 fail (pre-existing) / 1 skip; baseline 1128/44 — net +5 pass, zero regressions |

## Evidence
- `node --check`: game.js, navigation.js, and all 4 test files clean.
- Behavioral test: 2/2 pass — (1) `go('combat')` with combatScene unregistered+lazy delegates to `_rawGScene('combatScene')`, returns true, no ashram redirect; (2) `go('ghost')` with a non-lazy unregistered scene still hard-fails to ashram.
- Full suite: 1133/41/1-skip (was 1128/44/1-skip). The 3 stale tests flipped to pass; 2 new tests added; no previously-passing test broke.

## Recommended Follow-up (non-blocking)
- **Browser smoke test:** load the game, trigger combat navigation, confirm combatScene lazy-loads end-to-end (`ensureSceneLoaded` → `import('src/scenes/combatScene.js')` → register → transition). The runtime chain is verified by code trace + unit/behavioral tests, but not by a live browser E2E (the boot-only matrix does not navigate to combat).

## Notes
- combatScene remains **lazy** by v24.0 design (user decision: keep lazy + update the 3 stale tests). bazaar/saveLoad also remain lazy and benefit from the same path fix.
- The 41 remaining failures are unrelated pre-existing clusters (save-migration v15→v23, MapHelpers/getMapMetrics travel-map, balance-sim seeds, PreviewTooltip, welcome_transition, manifest/SAVE_VERSION=23 pins, sw.js ASSETS sync) — out of scope for Phase 190.