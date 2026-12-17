---
gsd_state_version: 1.0
milestone: v26.0
milestone_name: Bug Fixes
status: planning
last_updated: "2026-12-17T11:00:00.000Z"
last_activity: 2026-12-17 — Milestone v26.0 started (Codebase Restructuring & Cleanup)
progress:
  total_phases: 0
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
  percent: 0
---

# State: Mythika v17.0

## Project Reference

**Core Value**: Every play session should feel like a meaningful cultivation journey: the player understands their next path, makes consequential choices, sees those choices reshape the world, and trusts that the resulting state persists.

**Current Focus**: v17.0 — 3D Gameplay Systems (complete). All phases 86–91 shipped 2026-10-28.

**Architecture**: Vanilla JavaScript, immediate-mode Canvas 2D with 3D raycasting overlay via TinyRayCaster; localStorage, PWA. No frameworks, bundlers, WebGL, ES modules. Firebase fully removed.

**Constraints**: Zero per-frame allocation, R.reducedMotion() gating, save-compatible, no new zones/element types (v16.0 adds new tech stack but no new gameplay zones), shake scoped to game loop only, no Firebase.

## Current Position

Phase: Not started (defining requirements)
Plan: —
Status: Defining requirements
Last activity: 2026-12-17 — Milestone v25.0 started

## Performance Metrics

**Tests**: 763 pass / 0 fail / 1 pre-existing skip (layout_harness pre-existing)
**UI Invariants**: Clean — check_ui_invariants.sh all checks passed
**Browser boot matrix**: All 3 profiles clean (desktop, phone, phone-land)
**FPS probe**: 60fps measured (need ≥30) via `?probe` real-time window
**Scenes**: 26 audited; title version v1.0 → v13.0; authScene removed
**Firebase**: Zero `firebase` references in `src/`; firebase-config.js, firebase-config.template.js, authScene.js deleted

**Phase 153 Plan 01**: 25 PWA tests pass, audit 38/38 checks pass, duration 15min

## Accumulated Context

### Decisions

- v13.0 scope: screen-by-scene audit + Firebase removal only (no new zones/element types, no gameplay-rule changes)
- Firebase removed entirely; localStorage remains the canonical persistence; authScene sign-in UI removed
- Phase numbering continues from v12.0 (ended at Phase 64) → v13.0 phases 65–71
- Title version number v1.0 → v13.0 (the only stale version display across all 26 scenes)
- [Phase 141]: HeroSurface variant property drives visual background rendering; context property drives layout — orthogonal concerns — Separates visual variant rendering from context-based layout logic
- [Phase 141]: Fallback logic validates object structure (typeof === 'object' && requiredProperty) to handle test mocks with primitive values — Test mocks provide primitive strings (e.g., R.colors.text = 'text') which pass truthy checks but lack required properties
- [Phase 141]: UI-01 and UI-05 are scene-specific (game.js, title scene) — excluded from design token phase scope — These requirements require changes to src/engine/game.js and title scene, not design tokens
- [Phase 153 Plan 01]: Added missing precache entries for v22.0+ files (errorReporter.js, recovery.js, hud.js, design-tokens.js, errorBoundary.js, loadingOverlay.js) to ensure offline capability
- [Phase 153 Plan 01]: Fixed pwaAudit.js network-first detection regex to match actual `url.endsWith('/index.html')` pattern in sw.js
- [Phase 153 Plan 01]: Auto-approved human-verify checkpoint (offline verification) per auto_advance config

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
| 261215-pwa-manifest-audit | PWA manifest & SW compliance validation (phase 153 plan 01) | 2026-12-15 | a329783 | [153-pwa-manifest-audit](./quick/261215-pwa-manifest-audit/) |
| Phase 141 P02 | 45 | 2 tasks | 2 files |
| 261217-update-master-github | Push local master to origin/master (GitHub) | 2026-12-17 | 85f330b | [261217-update-master-github](./quick/20261217-update-master-github/) |
| 261217-verify-dev-server | Start python3 http.server on port 3000 for user to verify bug fixes | 2026-12-17 | a59da2c | [261217-verify-dev-server](./quick/20261217-verify-dev-server/) |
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

**Last Action**: Completed Phase 153-pwa-manifest-audit plan 01 — PWA manifest & SW validated
**Next Action**: Continue with Phase 153 next plan or next phase per roadmap
**Files**: .planning/phases/153-pwa-manifest-audit/153-01-SUMMARY.md, .planning/STATE.md, .planning/ROADMAP.md

## Operator Next Steps

- Start the next milestone with /gsd-new-milestone
