# Test Hardening Plan — Pre-Completion Gate for v26.0

**Status:** Scheduled (v26.0 completion HALTED per user decision — do not archive/tag until this is done)
**Created:** 2026-12-17
**Driver:** VERIFY-01 ("all Node tests pass") is the sole unmet v26.0 requirement. Phase 189 verification empirically proved all 38 failures are **pre-existing** (identical at baseline commit `07a2ede`), with **zero v26.0 regressions**. v26.0's restructuring goal (phases 184–193) is complete and verified.

## Current State

- Suite: **1137 pass / 38 fail / 1 skip** (1176 total).
- All 38 failures are pre-existing debt from v22–v25 work, not v26.0 changes.
- Phases 190–192 code changes proven harmless to the failures (failing tests mock `gScene`; phase 190's own tests pass 3/3).
- **Exit criterion:** `node --test tests/*.test.js` → 0 failures → VERIFY-01 satisfied → v26.0 can complete.

## Failure Clusters (38)

| # | Cluster | ~Count | Tests | Likely nature | Approach |
|---|---------|--------|-------|---------------|----------|
| 1 | Save migration + version pins | ~17 | migrate(v15→v16→v17→v22), SaveSystem.load/migrate, needsMigration, MigrationProgressModal, saveVersion, round-trip, slot previews, manifest 23.0.0, SAVE_VERSION=23, version consistency | Stale version pins (app is v26) + possible migration-logic drift | Investigate save.js SAVE_VERSION + migration chain; update stale pins or fix migration |
| 2 | MapHelpers / travel-map | ~6 | _cachedMetrics, _cachedRects, _descCache, getMapMetrics once-per-render, viewport culling, resetState caches (+ "getWorldEvents is not a function") | Possible real missing API vs test drift | Investigate MapHelpers world_events/getWorldEvents; implement or update tests |
| 3 | Balance simulation | ~5 | same-seed identical stdout, different-seed finite metrics, BAL-01/02 shape, honesty guard, --fights 20 speed | Sim output drift | Investigate balance sim determinism/metrics |
| 4 | Welcome / scene transitions | ~4 | welcomeScene→characterCreate, Continue tap transitioning, reducedMotion instant transition (×2) | Transition/reduced-motion behavior | Investigate welcome_transition + reducedMotion gating |
| 5 | Event panel / render | ~4 | renderRegion event dot, event detail panel, expired events, _render meter+tier | Scene render behavior | Investigate event panel + meter rendering |
| 6 | Misc | ~2 | PreviewTooltip positioning, expected_pairs.json counts, reward paths (combat gold/hero-XP + save healing) | Frozen-oracle drift + behavior | Update expected_pairs oracle; investigate PreviewTooltip + reward paths |

## Proposed Phases (cluster-grouped, 2–4 tasks each)

- **TH-1 — Save migration + version pins (~17):** Investigate save.js versioning; fix stale pins (manifest/SAVE_VERSION/version-consistency) and any migration-chain drift. Largest cluster; likely the quickest wins (pins) plus migration investigation.
- **TH-2 — MapHelpers / travel-map (~6):** Resolve getWorldEvents + caching/culling. Determine real-bug vs test-drift.
- **TH-3 — Balance sim + welcome/transitions + event panel (~13):** Behavioral investigation across three clusters.
- **TH-4 — Misc + suite green (~2 + final):** PreviewTooltip, expected_pairs oracle, reward paths; then full suite → 0 failures; re-run `/gsd-audit-milestone` (VERIFY-01 → satisfied) → complete v26.0.

## Structure Decision (pending user)

Two options for where these phases live:
- **(A) v26.0 phases 194–197** — most direct: v26.0 completes only after the suite is green (matches "fix before completing v26.0"). Single active milestone.
- **(B) New milestone v27.0 "Test Hardening"** — cleaner separation, but v26.0 stays un-archived/un-tagged until v27.0 finishes (an incomplete milestone gating the next is unusual).

**Recommendation:** (A) — it directly implements "fix the failures before completing v26.0" and keeps one active milestone.

## Notes
- Some clusters may be genuine product bugs (e.g., MapHelpers.getWorldEvents), not just stale tests — fixing those is real engineering, scope beyond v26.0's restructuring. Budget accordingly.
- Do NOT rubber-stamp tests to pass; fix root causes (stale pins → update to correct values; real bugs → implement; genuine drift → correct the test only if the code behavior is intended).