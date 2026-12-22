---
gsd_state_version: 1.0
milestone: v26.0
milestone_name: Codebase Restructuring & Cleanup
status: planning
last_updated: "2026-12-22T08:39:05.012Z"
last_activity: "2026-12-22 — Completed quick task 261222-jy9: Fix remaining visual regressions from live dpr=2 Chrome captures — characterCreate path stat rows + hero subtitle/stat rows + confirm summary card; HUD counter rounding + auto-save toast below HUD bar; ashram resource bar contrast + connector/badge separation + dock clearance; smoke grader CI placeholder replaced; full verification gate green | v26.0 kept locked"
progress:
  total_phases: 14
  completed_phases: 9
  total_plans: 9
  completed_plans: 10
  percent: 64
---

# State: Mythika v26.0

## Project Reference

**Core Value**: Every play session should feel like a meaningful cultivation journey: the player understands their next path, makes consequential choices, sees those choices reshape the world, and trusts that the resulting state persists.

**Current Focus**: v26.0 — Codebase Restructuring & Cleanup (gap closure in progress). Phases 184–190 done; 191–193 remaining.

**Architecture**: Vanilla JavaScript, immediate-mode Canvas 2D with 3D raycasting overlay via TinyRayCaster; localStorage, PWA. No frameworks, bundlers, WebGL, ES modules. Firebase fully removed.

**Constraints**: Zero per-frame allocation, R.reducedMotion() gating, save-compatible, no new zones/element types (v16.0 adds new tech stack but no new gameplay zones), shake scoped to game loop only, no Firebase.

## Current Position

Phase: 193 (complete) — v26.0 PAUSED for test hardening
Plan: 193-01 complete (VERIFICATION.md regenerated for 184–189)
Status: Completion HALTED — execute test hardening (TH-1..TH-4, see .planning/TEST-HARDENING-PLAN.md) to clear VERIFY-01's 38 pre-existing failures, then re-audit + complete-milestone. Do NOT archive/tag until the suite is green.
Last activity: 2026-12-18 — Completed quick task 261218-wom: Final polish & GitHub Pages readiness pass (token/surface unification, Ashram/Region Map/Party/Alchemy polish, cache mythika-v27); 1172/1176 tests pass, 3 deferred failures

## Performance Metrics

**Tests**: 1128 pass / 44 fail (all pre-existing, zero new regressions)
**UI Invariants**: Clean — check_ui_invariants.sh all checks passed
**Browser boot matrix**: All 3 profiles clean (desktop, phone, phone-land)
**Script order**: All 109 scripts exist at paths, dependency order preserved, no circular deps

**Milestone v26.0**: 6/6 phases complete (184-189)

## Accumulated Context

### Decisions

- v13.0 scope: screen-by-scene audit + Firebase removal only (no new zones/element types, no gameplay-rule changes)
- Firebase removed entirely; localStorage remains the canonical persistence; authScene sign-in UI removed
- Phase numbering continues from v12.0 (ended at Phase 64) → v13.0 phases 65–71
- Title version number v1.0 → v13.0 (the only stale version display across all 26 scenes)
- [Phase 141]: HeroSurface variant property drives visual background rendering; context property drives layout — orthogonal concerns — Separates visual variant rendering from context-based layout logic
- [Phase 141]: Fallback logic validates object structure (typeof === 'object' && requiredProperty) to handle test mocks with primitive values — Test mocks provide primitive strings (e.g., R.colors.text = 'text') which pass truthy checks but lack required properties
- [Phase 141]: UI-01 and UI-05 are scene-specific (game.js, title scene) — excluded from design token phase scope — These requirements require changes to src/engine/game.js and title scene, not design tokens
- [Phase ?]: HUD data sync done in hud.js (reads G.state when data undefined) rather than changing game.js, keeping the UI.HUD().render(G.ctx) literal substring intact for the HUD-07 test guard
- [Phase ?]: Toast Y offset only on gameplay scenes (HUD visible); pre-game scenes unchanged so toasts keep their normal position
- [Phase ?]: Stat string truncation cascades: full → drop DEF → drop MAG → drop AGI, each with ellipsis, checked against card width minus padding

### Todos

- None (all complete)

### Blockers

- None

### Quick Tasks Completed

| # | Description | Date | Commit | Directory |
|---|-------------|------|--------|-----------|
| 261202-l57 | add all gsd agents to this working directory | 2026-12-02 | 63402c6 | [261202-l57-add-all-gsd-agents-to-this-working-direc](./quick/261202-l57-add-all-gsd-agents-to-this-working-direc/) |
| 261202-neg | review the latest changes done by the debugger | 2026-12-02 | 261202-neg | [261202-neg-review-the-latest-changes-done-by-the-de](./quick/261202-neg-review-the-latest-changes-done-by-the-de/) |
| 261209-browser-audit-roadmap-phases | Browser audit & roadmap creation (v23.0 phases 147-156) | 2026-12-09 | (uncommitted) | [261209-browser-audit-roadmap-phases](./quick/261209-browser-audit-roadmap-phases/) |
| 261215-pwa-manifest-audit | PWA manifest & SW compliance validation | 2026-12-15 | a329783 | [153-pwa-manifest-audit](./quick/261215-pwa-manifest-audit/) |
| Phase 141 P02 | 45 | 2 tasks | 2 files |
| 261217-update-master-github | Push local master to origin/master (GitHub) | 2026-12-17 | 85f330b | [261217-update-master-github](./quick/20261217-update-master-github/) |
| 261217-verify-dev-server | Start python3 http.server on port 3000 for user to verify bug fixes | 2026-12-17 | a59da2c | [261217-verify-dev-server](./quick/20261217-verify-dev-server/) |
| 20261218-loader-dismiss-party-crash | Loader dismiss retry + party-scene global crash + tooltip guards | 2026-12-18 | eac26ee | [20261218-loader-dismiss-party-crash](./quick/20261218-loader-dismiss-party-crash/) |
| 261218-v8w | Second UI layout & consistency pass — Ashram/Region Map/Party/Cultivation/Alchemy/Forge/Beasts | 2026-12-18 | e3954fc | [261218-v8w-second-ui-layout-consistency-pass-on-mas](./quick/261218-v8w-second-ui-layout-consistency-pass-on-mas/) |
| 261218-wom | Final polish & GitHub Pages readiness pass — token/surface unification, Ashram/Region Map/Party/Alchemy polish, cache mythika-v27, Pages push | 2026-12-18 | 5df2fc9 | [261218-wom-final-polish-github-pages-readiness-pass](./quick/261218-wom-final-polish-github-pages-readiness-pass/) |
| 261221-k5p | Playwright multi-DPR visual smoke runner (tools/smoke_visual_matrix.mjs, --grade Nemotron VL via NVIDIA_API_KEY/NIM_BASE_URL/NIM_VISION_MODEL) + tools/run_smoke.sh wrapper + fix crashing .github/workflows/ci.yml on master (pages.yml verified green, untouched); beast_hearts/travel_map_perf/welcome_transition tests untouched; v26.0 kept locked | 2026-12-21 | 4515da4 | [261221-k5p-add-playwright-multi-dpr-visual-smoke-ru](./quick/261221-k5p-add-playwright-multi-dpr-visual-smoke-ru/) |
| 261221-psn | Fresh new-character startup: hide pre-game HUD, tighten "Tap to continue" spacing (~56px below last line), route post-intro continue to gameplay (ashram when character exists; characterCreate fallback preserved); smoke grader default NIM_VISION_MODEL nvidia/nemotron-3.5-super-vl-120b-a12b + transient HTTP-503 skipped/retryable grade; full verification gate green; all unpushed master commits pushed + CI verified | 2026-12-21 | 1a6726e | [261221-psn-fix-and-verify-fresh-new-character-start](./quick/261221-psn-fix-and-verify-fresh-new-character-start/) |
| 261222-ixu | Focused UI/layout + smoke-grading pass — character-select pill/stat overflow & hero stat clipping fixed; ashram HUD state sync + toast decoupling; title Skip Chapter margin + wordmark spacing; smoke grader CI placeholder replaced; full verification gate green | 2026-12-22 | 3f917df | [261222-ixu-execute-a-focused-ui-layout-and-smoke-gr](./quick/261222-ixu-execute-a-focused-ui-layout-and-smoke-gr/) |
| 261222-jy9 | Fix remaining visual regressions from live dpr=2 Chrome captures — characterCreate path stat rows + hero subtitle/stat rows + confirm summary card; HUD counter rounding + auto-save toast below HUD bar; ashram resource bar contrast + connector/badge separation + dock clearance; smoke grader CI placeholder replaced; full verification gate green | 2026-12-22 | 0d9d35f | [261222-jy9-fix-the-remaining-visual-regressions-cau](./quick/261222-jy9-fix-the-remaining-visual-regressions-cau/) |

## Deferred Items

Items acknowledged and deferred at milestone close on 2026-12-02:

| Category | Item | Status |
|----------|------|--------|
| quick_task | 261022-j7j-audit-existing-call-sites-enforce-r-redu | Resolved — acknowledged as deferred from v17.5 |
| quick_task | 261202-l57-add-all-gsd-agents-to-this-working-direc | Resolved — completed (commit 63402c6) |
| quick_task | 261202-neg-review-the-latest-changes-done-by-the-de | Resolved — completed (commit 63402c6) |

## Deferred Items (v22.0 milestone close on 2026-12-15)

Items acknowledged and deferred at v22.0 milestone close:

| Category | Item | Status |
|----------|------|--------|
| debug_session | gsd-ui-auditor-agent-skill | root_cause_found — gsd-sdk auto has hardcoded runtime check requiring Claude; gsd-ui-auditor may not be compatible |
| quick_task | 261022-j7j-audit-existing-call-sites-enforce-r-redu | missing — deferred |
| quick_task | 261202-l57-add-all-gsd-agents-to-this-working-direc | missing — deferred |
| quick_task | 261202-neg-review-the-latest-changes-done-by-the-de | missing — deferred |
| quick_task | 261209-browser-audit-roadmap-phases | unknown — deferred |
| uat_gap | Phase 141: 141-UAT.md | testing — 14 pending scenarios |
| verification_gap | Phase 142: 142-VERIFICATION.md | human_needed |
| verification_gap | Phase 157: 157-VERIFICATION.md | human_needed |

## Manual Validation Deferred (accepted residual evidence debt)

Per user decision and v2/v3/v13 precedent, the following detailed walkthroughs are deferred as accepted residual evidence debt. All are contract-verified at Node level (647/0 suite green, browser boot 3/3 clean, fps probe 60fps, regression guards grep-clean); only real-browser button-clicking evidence is deferred.

| Phase | REQ-IDs | Feature | Reason |
|-------|---------|---------|--------|
| 74 | WALK-01 | Affinity meter walkthrough | Canvas game — no DOM buttons for agent-browser; needs recruited-hero state + manual clicks |
| 74 | WALK-02 | Bond scenes walkthrough | Canvas game — needs manual button-clicking in live browser |
| 74 | WALK-03 | Combat log/Toast walkthrough | Canvas game — needs manual button-clicking in live browser |
| 74 | WALK-04 | Duo button walkthrough | Canvas game — needs manual button-clicking in live browser |
| 74 | WALK-05 | Feed/train taps walkthrough | Canvas game — needs manual button-clicking in live browser |
| 74 | WALK-06 | Aura lines walkthrough | Canvas game — needs manual button-clicking in live browser |
| 74 | WALK-07 | Variant tease walkthrough | Canvas game — needs manual button-clicking in live browser |
| 74 | WALK-08 | Gift picker walkthrough | Canvas game — needs manual button-clicking in live browser |
| 75 | PERF-02 | Dense-map walkthrough | Contract verified via fps probe (60fps); detailed dense-map profiling needs manual `?probe` run |
| 75 | PERF-03 | Reduced-motion walkthrough | Contract verified via `R.reducedMotion()` unit tests; on/off comparison needs manual run |
| 75 | PERF-04 | Worker/cache activation | Contract verified via sw.js tests; service-worker boot evidence deferred per precedent |
| 75 | PERF-05 | `&selftest` input-chain | Contract verified via `Input._ready` unit tests; self-test capture needs manual run |

## Accumulated Context

### Decisions

- v13.0 scope: screen-by-scene audit + Firebase removal only (no new zones/element types, no gameplay-rule changes)
- Firebase removed entirely; localStorage remains the canonical persistence; authScene sign-in UI removed
- Phase numbering continues from v12.0 (ended at Phase 64) → v13.0 phases 65–71
- Title version number v1.0 → v13.0 (the only stale version display across all 26 scenes)
- v14.0 automation ceiling: contract suite + browser matrix + fps probe + regression guards fully automated; detailed feature/perf walkthroughs require human browser interaction
- v15.0 scope: combat balance & early-game onboarding (no new zones/element types, no combat-rule rewrites; balance changes stay in data/tuning constants); phase numbering continues from v14.0 (last phase 75 → v15.0 phases 76–80)

### Blockers

- None (manual validation is a pause point, not a blocker)

## Session Continuity

**Last Action**: Completed Phase 189 plan 01 — Milestone v26.0 complete (all verification checks pass)
**Next Action**: Start the next milestone with /gsd-new-milestone
**Files**: .planning/STATE.md, .planning/ROADMAP.md

## Operator Next Steps

- Start the next milestone with /gsd-new-milestone
