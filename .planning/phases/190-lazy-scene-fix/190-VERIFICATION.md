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
- Full suite: 1134/41/1-skip (was 1128/44/1-skip). The 3 stale tests flipped to pass; 3 new tests added (2 behavioral + 1 mechanism pin); no previously-passing test broke.

## Code Review Response (gsd-code-reviewer, commit da34ca7)

Verdict: **fix correct and effective, zero regressions, no critical/high blockers.** Findings were test-coverage + robustness notes.

| Finding | Severity | Disposition |
|---------|----------|-------------|
| M1 — no runtime test for game.js lazy branch | Medium | **Mitigated:** added source-level pin test (`lazy_scene_navigation.test.js`) guarding the `var LAZY_SCENE_NAMES` window-global mechanism + gScene lazy-branch calls. Full game.js VM load deemed brittle (lexical `const G` not context-accessible); reviewer empirically proved the mechanism works. Browser smoke test still recommended below. |
| M2 — weak substring lazy-registration assertions | Medium | **Fixed:** character_surface + final_acceptance tests now parse the `var LAZY_SCENES = {...}` block and assert membership (not raw substring). |
| L1 — asymmetric defensiveness (game.js bare `.has()`, no ensureSceneLoaded guard) | Low | **Deferred** (documented tech debt): functionally equivalent today; ensureSceneLoaded always set by main.js before boot. Minimal-fix scope preserved. |
| L2 — concurrent double-load of same lazy scene | Low | **Deferred** (documented tech debt): requires in-flight promise cache in main.js ensureSceneLoaded; low likelihood, no current impact. |
| L3 — gScene return type mixed (Promise vs undefined) for lazy | Low | **Deferred** (documented tech debt): navigation.go ignores the return; latent hazard only for future callers branching on it. |
| L4 — missing trailing newline | Low | **Fixed.** |

**Deferred tech debt (L1–L3):** robustness/maintainability notes, not defects in shipped behavior. Recommend a future hardening pass + the browser smoke test below.

## Recommended Follow-up (non-blocking)
- **Browser smoke test:** load the game, trigger combat navigation, confirm combatScene lazy-loads end-to-end (`ensureSceneLoaded` → `import('src/scenes/combatScene.js')` → register → transition). The runtime chain is verified by code trace + unit/behavioral tests, but not by a live browser E2E (the boot-only matrix does not navigate to combat).

## Notes
- combatScene remains **lazy** by v24.0 design (user decision: keep lazy + update the 3 stale tests). bazaar/saveLoad also remain lazy and benefit from the same path fix.
- The 41 remaining failures are unrelated pre-existing clusters (save-migration v15→v23, MapHelpers/getMapMetrics travel-map, balance-sim seeds, PreviewTooltip, welcome_transition, manifest/SAVE_VERSION=23 pins, sw.js ASSETS sync) — out of scope for Phase 190.