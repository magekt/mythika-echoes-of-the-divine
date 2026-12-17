---
phase: 191-orphan-files-cache
plan: 01
status: complete
date: 2026-12-17
summary: Phase 191 wired the 3 runtime-orphan files into index.html (recovery.js in engine group; loadingOverlay.js + errorBoundary.js in ui group) activating game.js's existing error-recovery/loading integrations, and synced sw.js ASSETS (added analytics.js). Updated 2 stale save_coherence tests. Boot verified clean; 0 orphans remain.
---

# Phase 191: Resolve Orphan Files + Sync Asset Cache - Summary

## One-Liner
Wired recovery.js/errorBoundary.js/loadingOverlay.js into index.html (dependency-ordered), added the missing analytics.js to sw.js ASSETS, and updated 2 stale save_coherence tests — activating the error-recovery/loading UI with a clean boot and zero orphans remaining.

## Verification Results

| Check | Status | Details |
|-------|--------|---------|
| sw.js syntax | ✅ PASS | `node --check sw.js` |
| save_coherence tests | ✅ PASS | 4/4 (Test 1 ASSETS sync fixed via analytics.js; Tests 2–3 stale pins updated) |
| Orphan check | ✅ PASS | 0 orphans — 115 src files = 112 index.html scripts + 3 lazy scenes |
| Clean boot | ✅ PASS | `verify_matrix.py --budget 6000` → all 3 profiles booted clean (error-recovery/loading code now active) |
| Full suite | ✅ PASS | 1137 pass / 38 fail (pre-existing) / 1 skip — baseline 1134/41; net −3 fail (save_coherence fixed), zero regressions |

## Tasks Completed

### Task 191-01-01: Wire 3 orphan files into index.html
- `src/engine/recovery.js` → after errorReporter.js (engine group, within probe-group 129–148). Provides `globalThis.Recovery` (game.js:570,807,1003).
- `src/ui/loadingOverlay.js` + `src/ui/errorBoundary.js` → after hud.js (ui group, before ui-end marker 217). loadingOverlay provides `window.LoadingOverlay` (game.js:474,727); errorBoundary provides `UI.ErrorFallback/ErrorBoundary/RecoveryDialog` (game.js:836,1059).
- Dependency order verified: errorBoundary needs `UI` (component.js/button.js at ui-group start) + `R` (renderer.js:146, loaded before ui group) — both satisfied.

### Task 191-01-02: Sync sw.js ASSETS
- Added `'src/engine/analytics.js'` (index.html:135 loads it; sw.js omitted it). The 3 orphans were already in sw.js ASSETS.

### Task 191-01-03: Update stale save_coherence tests + verify
- Test 2 (cache version): `mythika-v12` pin → version-agnostic `mythika-v\d+` (sw.js is v25; pin was stale). Lifecycle assertions (skipWaiting, cache cleanup) unchanged.
- Test 3 (cache-first): `if (hit) return hit` → `if (hit && hit.ok) return hit` (aligns with the intentional SW ERR_NETWORK_CHANGED fix, commit 89ad177).
- Boot + suite verified.

## Deviations from Plan
- None. Both stale test updates are legitimate (aligning tests with current correct sw.js), not weakening: Test 2 keeps the CACHE-format + lifecycle intent; Test 3 keeps the cache-first-strategy intent with the corrected condition.

## Self Code-Review
- Wiring is additive (3 script tags) within correct probe-group boundaries; no game.js code change needed (typeof guards flip live).
- Risk (activating never-run-in-browser code) mitigated by verify_matrix boot test (3/3 clean) + existing Node tests for all 3 files.
- sw.js change is a single ASSETS entry (analytics.js); save_coherence Test 1 confirms sw.js ⊇ index.html scripts.
- Deferred: load-tracker constants (index.html:30-38) drift after wiring (engine +1, ui +2) — corrected in Phase 192.