---
phase: 190-lazy-scene-fix
plan: 01
status: complete
date: 2026-12-17
summary: Phase 190 fixed the dead lazy-scene loading path. gScene() and Navigation.go() no longer hard-fail/redirect unregistered lazy scenes, making combat/bazaar/saveLoad reachable at runtime. Updated 3 stale boot-registration tests to assert lazy reachability and added a behavioral regression test.
---

# Phase 190: Fix Lazy-Scene Subsystem - Summary

## One-Liner
Fixed the dead lazy-scene path: `gScene()` and `Navigation.go()` no longer redirect/hard-fail unregistered lazy scenes, so combat/bazaar/saveLoad are reachable at runtime; 3 stale pre-v24.0 tests updated to assert lazy reachability + 1 new behavioral regression test.

## Verification Results

| Check | Status | Details |
|-------|--------|---------|
| game.js syntax | ✅ PASS | `node --check src/engine/game.js` |
| navigation.js syntax | ✅ PASS | `node --check src/engine/navigation.js` |
| Behavioral + pin tests | ✅ PASS | `tests/lazy_scene_navigation.test.js` 3/3 (lazy delegation, ashram fallback preserved, game.js mechanism pin) |
| 3 updated structural tests | ✅ PASS | character_surface_browser_matrix, final_acceptance_browser_matrix, navigation_integration — parse LAZY_SCENES block |
| Full suite | ✅ PASS | 1134 pass / 41 fail (pre-existing) / 1 skip — baseline was 1128/44; net +6 pass, zero regressions |
| Code review | ✅ PASS | gsd-code-reviewer: correct + effective, no critical/high; M1/M2 addressed, L1–L3 deferred as documented tech debt |

## Tasks Completed

### Task 190-01-01: Fix gScene lazy-scene interception
- `src/engine/game.js:971` — guard changed from `if (!G.scenes[name])` to `if (!G.scenes[name] && !LAZY_SCENE_NAMES.has(name))` so unregistered lazy scenes fall through to the existing lazy-load branch (line 974) instead of being rewritten to ashram.
- Fixes bazaar reachability (wrapper routes `bazaar`→`bazaar`→real gScene).

### Task 190-01-02: Fix Navigation.go lazy handling
- `src/engine/navigation.js:172` — guard changed to `if (!G.scenes[sceneName] && !(window.LAZY_SCENE_NAMES && window.LAZY_SCENE_NAMES.has(sceneName)))` so `go('combat')` (route scene `combatScene`, lazy) delegates to `_rawGScene` → real gScene lazy branch instead of hard-failing to ashram.
- Reuses the existing lazy loader (no duplication).

### Task 190-01-03: Update stale tests + verify
- `tests/character_surface_browser_matrix.test.js` — combatScene now asserted available via eager OR lazy (LAZY_SCENES), not boot-registered.
- `tests/final_acceptance_browser_matrix.test.js` — split eager vs lazy scenes; combatScene asserted to exist + be in LAZY_SCENES.
- `tests/navigation_integration.test.js` — route-scene resolution now accepts eager (SCENE_TABLE) OR lazy (LAZY_SCENES) scenes.
- Added `tests/lazy_scene_navigation.test.js` — behavioral proof that `go()` delegates lazy scenes and still hard-fails for truly-unavailable ones.

## Deviations from Plan
- The plan's success criterion said "the 3 failing tests pass." Investigation showed those 3 tests were **stale**: they asserted combatScene is eagerly boot-registered, but v24.0 intentionally made it lazy (mobile optimization). Per user decision, the tests were updated to assert the correct invariant (lazy reachability) rather than the obsolete eager-registration one. Regression protection is preserved (lazy scene must exist + be registered in LAZY_SCENES).
- Added a behavioral regression test (`lazy_scene_navigation.test.js`) beyond the original plan scope.