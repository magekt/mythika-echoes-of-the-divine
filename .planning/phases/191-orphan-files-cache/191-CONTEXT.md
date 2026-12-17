# Phase 191: Resolve Orphan Files + Sync Asset Cache - Context

**Gathered:** 2026-12-17
**Status:** Ready for planning

<domain>
## Phase Boundary

Wire the 3 runtime-orphan files (recovery.js, errorBoundary.js, loadingOverlay.js) into index.html so game.js's existing error-recovery/loading integrations activate, and sync sw.js ASSETS with index.html (add the missing analytics.js). User decision: WIRE (not delete) — these are built, test-covered files game.js already integrates behind `typeof` guards.

</domain>

<decisions>
## Implementation Decisions

### Orphan files + what they provide
- `src/engine/recovery.js` → `globalThis.Recovery` (self-contained IIFE; `Recovery.handleSceneError`). game.js uses it at lines 570, 807, 1003.
- `src/ui/errorBoundary.js` → attaches `UI.ErrorFallback`, `UI.ErrorBoundary`, `UI.RecoveryDialog` (defensively creates `globalThis.UI`). game.js uses UI.ErrorBoundary (836), UI.RecoveryDialog (1059), ErrorFallback via _showLazyLoadErrorFallback.
- `src/ui/loadingOverlay.js` → `window.LoadingOverlay` (explicit assignment). game.js uses LoadingOverlay.show/hide (474, 727-731).

### Insertion points (dependency-ordered, within probe-group boundaries)
- recovery.js → engine group, after `errorReporter.js` (index.html:133), before game.js (134). Self-contained; error-handling grouping.
- loadingOverlay.js + errorBoundary.js → ui group, after `hud.js` (216), before the ui-group-end marker (217). errorBoundary needs `UI` (defined in component.js/button.js at ui-group start) and `R` (renderer.js:146, loaded before ui group) — both satisfied at this position.

### sw.js sync
- Add `'src/engine/analytics.js'` to sw.js ASSETS (index.html:135 loads it; sw.js omits it → save_coherence Test 1 fails). The 3 orphans are ALREADY in sw.js ASSETS (recovery:45, errorBoundary:114, loadingOverlay:115) — after wiring they're correctly in both index.html and sw.js.

### Stale save_coherence tests (update to match current correct sw.js)
- Test 2 (line 67): pins `mythika-v12`; sw.js is `mythika-v25`. Stale version-pin → update.
- Test 3 (line 84): expects `if (hit) return hit`; sw.js intentionally uses `if (hit && hit.ok) return hit` (SW ERR_NETWORK_CHANGED fix, commit 89ad177). Stale → update.

### Constraint
- Wiring activates never-run-in-browser code. MUST verify clean boot (verify_matrix.py 3 profiles, zero console errors). If LoadingOverlay.show() or ErrorBoundary breaks boot, investigate before proceeding.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- game.js already integrates all 3 behind `typeof !== 'undefined'` guards — wiring flips them live with no game.js code change.
- sw.js ASSETS already lists the 3 orphans + lazy scenes (precache); only analytics.js is missing.

### Established Patterns
- index.html probe-groups: engine (129–148), data (148–169), systems (169–203), ui (203–217), scenes (217–242), lazy-scenes (242–245), boot (245–247). Insertions stay within group boundaries.
- Load-tracker constants (index.html:30-38: TOTAL=114, engine cumDone:18, ui cumDone:85) are hardcoded and will drift after wiring — Phase 192 corrects them.

</code_context>

<specifics>
## Specific Ideas

Verification: save_coherence tests pass; verify_matrix.py boots clean (3 profiles, zero console errors); full suite no new regressions; no orphan files remain (all 3 now in index.html).

</specifics>

<deferred>
## Deferred Ideas

- Load-tracker constant correction → Phase 192.
- Other stale version-pin tests (manifest 23.0.0, SAVE_VERSION 23) → known-gap cluster, out of Phase 191 scope.

</deferred>