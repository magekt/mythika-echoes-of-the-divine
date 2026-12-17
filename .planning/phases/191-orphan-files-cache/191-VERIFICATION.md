---
phase: 191-orphan-files-cache
verified: 2026-12-17
status: passed
---

# Phase 191 Verification: Resolve Orphan Files + Sync Asset Cache

## Goal
Wire the 3 runtime-orphan files into index.html and sync sw.js ASSETS with index.html.

## Verification Results

| Requirement | Status | Evidence |
|-------------|--------|----------|
| recovery.js, errorBoundary.js, loadingOverlay.js loaded via index.html in dependency order | ✅ PASS | recovery.js in engine group (after errorReporter.js); loadingOverlay.js + errorBoundary.js in ui group (after hud.js). Deps satisfied (UI from component.js, R from renderer.js). |
| sw.js ASSETS matches index.html (includes analytics.js) | ✅ PASS | analytics.js added; save_coherence Test 1 ("ASSETS includes every local script") passes. |
| No orphaned files remain | ✅ PASS | Orphan scan: 0 orphans — 115 src .js = 112 index.html scripts + 3 lazy scenes (bazaar/saveLoad/combatScene). |
| save_coherence tests pass | ✅ PASS | 4/4 (Tests 2–3 stale pins updated to match current correct sw.js). |
| Clean boot | ✅ PASS | `verify_matrix.py --budget 6000` → all 3 profiles booted clean with error-recovery/loading code active. |
| No regressions | ✅ PASS | Full suite 1137/38/1-skip (baseline 1134/41) — net −3 fail, zero regressions. |

## Evidence
- `node --check sw.js` clean.
- save_coherence: 4/4 pass.
- Orphan scan (every src/*.js checked against index.html + main.js LAZY_SCENES): 0 orphans.
- verify_matrix.py: desktop 3.2s, phone 3.1s, phone-land 3.1s — all booted clean.
- Full suite: 1137 pass / 38 fail / 1 skip (was 1134/41 before this phase).

## Code Review (self, risk-proportional)
Changes are small and additive (3 script tags + 1 sw.js asset + 2 stale-test updates), verified by the boot test + suite. The 2 save_coherence test updates are legitimate stale-fix corrections (Test 2: outdated v12 version-pin → version-agnostic; Test 3: outdated `if (hit)` → `if (hit && hit.ok)` matching the intentional SW ERR_NETWORK_CHANGED fix), not weakening. A comprehensive review occurs at the milestone audit.

## Notes
- Wiring activates never-run-in-browser error-recovery/loading code; clean boot (3/3) + existing Node tests for all 3 files mitigate the risk.
- Load-tracker constants (index.html:30-38) drift after wiring (engine +1, ui +2) — cosmetic, corrected in Phase 192.
- The 38 remaining failures are unrelated pre-existing clusters (save-migration, MapHelpers/getMapMetrics, balance-sim, PreviewTooltip, welcome_transition, manifest/SAVE_VERSION pins, expected_pairs).