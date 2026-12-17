# Phase 190: Fix Lazy-Scene Subsystem - Context

**Gathered:** 2026-12-17
**Status:** Ready for planning

<domain>
## Phase Boundary

Make combat and bazaar reachable in the browser by repairing the dead lazy-scene loading path. This is a targeted bug fix, not a feature: the lazy-scene subsystem exists and is test-covered, but two wiring defects make it unreachable at runtime. No new scenes, no new gameplay, no redesign of the lazy-loading architecture.

</domain>

<decisions>
## Implementation Decisions

### Root cause (confirmed by audit integration trace)
- `src/engine/game.js` `gScene()` (~line 971): the guard `if (!G.scenes[name])` rewrites ANY unregistered scene name to `'ashram'` BEFORE the lazy-load check at ~line 974. Because lazy scenes are unregistered until loaded, `LAZY_SCENE_NAMES.has(name)` is never reached for them — the lazy branch is provably dead.
- `src/systems/navigation.js` `go()` (~lines 172–238): hard-fails on unregistered `combatScene` (`if (!G.scenes['combatScene'])` → "Destination unavailable" toast → bounce to ashram). `go()` has no lazy handling. `legacySceneMap['combatScene'] = 'combat'` (line ~229–238).
- Entry points: `zoneExploration.js:350,370` → `gScene('combatScene')`; `ashram.js:471,555` → bazaar "Shop" buttons.
- `LAZY_SCENE_NAMES` is a window global populated by `main.js` (names removed on register, ~line 70); `ensureSceneLoaded` (main.js:76) does the dynamic `import()` (~line 91).

### Fix approach (OpenCode's discretion, constrained)
- In `gScene()`: do NOT rewrite to ashram when the name is a lazy scene. Minimal form: `if (!G.scenes[name] && !LAZY_SCENE_NAMES.has(name))` for the ashram fallback, so lazy names fall through to the existing lazy-load branch. Preserve the "Destination unavailable" redirect for names that are neither registered nor lazy.
- In `navigation.js go()`: make lazy destinations load before transitioning — either trigger `ensureSceneLoaded`/`gScene` lazy path for `combatScene`/`bazaar`, or map the legacy name to the lazy-loaded scene. Do not duplicate the lazy loader.
- Keep the lazy-error UI (`_showLazyLoadErrorFallback`, `G._lazyLoadFallback`) reachable after the fix (it depends on this branch). Note: it also depends on orphan files wired in Phase 191 — out of scope here, but do not further entangle.

### Constraints
- Do not regress working (eagerly-registered) scenes.
- Do not change the lazy-loading architecture or add scenes.
- `saveLoad` scene has no navigator in src/ — OUT OF SCOPE for 190 (defer; do not invent a nav entry).

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `window.ensureSceneLoaded(name)` (main.js:76) — existing lazy loader, dynamic import at main.js:91.
- `LAZY_SCENE_NAMES` (window global) — set of unregistered lazy scene names.
- `gScene()` lazy branch (game.js ~974+) — already implements load-then-transition; just unreachable.

### Established Patterns
- Classic-script globals (no ES modules); `G.scenes` registry; `Navigation.go()` wrapper over `gScene`.
- Tests encode correct expectations: `character_surface_browser_matrix.test.js:15`, `final_acceptance_browser_matrix.test.js:60`, `navigation_integration.test.js:96`.

### Integration Points
- `src/engine/game.js` gScene(); `src/systems/navigation.js` go(); `src/main.js` lazy registry.

</code_context>

<specifics>
## Specific Ideas

Verification target: the 3 corroborating tests must pass; combat + bazaar reachable; full suite regressions must not increase (currently 1128 pass / 44 fail — the 3 lazy-scene failures should clear, leaving ~41 pre-existing).

</specifics>

<deferred>
## Deferred Ideas

- saveLoad scene navigation (no navigator exists) — deferred, not a 190 regression.
- The ~41 other pre-existing test failures (save-migration cluster, MapHelpers.getWorldEvents, etc.) — out of scope; tracked as Known Gap.

</deferred>