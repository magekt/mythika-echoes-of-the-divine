---
phase: quick-261222-jy9
plan: 01
subsystem: ui/visual-regressions
tags: [visual, character-create, hud, ashram, renderer, smoke-tested]
dependency-graph:
  requires: []
  provides: [characterCreate path/hero/confirm visuals, HUD counter rounding, auto-save indicator position, ashram resource bar + connector lines + dock clearance]
  affects: [src/scenes/characterCreate.js, src/ui/hud.js, src/engine/renderer.js, src/scenes/ashram.js]
tech-stack:
  added: []
  patterns: [immediate-mode Canvas 2D, R.designTokens, UI.Button factory, Scene.create]
key-files:
  created: []
  modified:
    - src/scenes/characterCreate.js
    - src/ui/hud.js
    - src/engine/renderer.js
    - src/scenes/ashram.js
decisions:
  - Gloss labels rendered on a single row at by+104 (plan offered "per-label rows or skip if no vertical room"; single row satisfies zero-overlap and matches the explicit coordinate)
  - Confirm summary panel implemented as a non-interactive render object pushed into this.data.buttons (consistent with skillCard/signalPanel pattern), positioned at y=108 above Begin Journey/Back
metrics:
  duration: ~6 minutes
  completed_date: 2026-12-22T09:17:00Z
  tasks_completed: 3/3
---

# Phase quick-261222-jy9 Plan 01: Fix the remaining visual regressions Summary

**One-liner:** Path/hero/confirm visual fixes in characterCreate.js, HUD cultivation-counter float rounding + auto-save indicator moved below the HUD bar, and ashram resource-bar contrast/connector-line/badge/dock-clearance fixes — all verified and pushed to origin/master with green CI.

## Completed Tasks

| task | Name | Commit | Files |
| ---- | ---- | ------ | ----- |
| 1 | characterCreate.js path cards, hero cards, confirm summary | 44a6aaf | src/scenes/characterCreate.js |
| 2 | hud.js counter rounding + renderer.js auto-save indicator position | dd5d45f | src/ui/hud.js, src/engine/renderer.js |
| 3 | ashram.js resource bar, connector lines, dock clearance + verification and push | 0d9d35f | src/scenes/ashram.js |

## What Was Fixed

**characterCreate.js** — all four regressions:
- Path cards: stat line (bonusStr) moved to its own row at `by + 86` (6px gap below pills at `by + 62`); gloss labels (HP/STR/MAG/MP) moved to their own row at `by + 104`, zero vertical overlap.
- Ability tile badges (1.3x, rakta, agni, shila): each badge now checks `tx + badgeW <= this.x + this.w - R.spacing.xs` before rendering and stops on overflow, clamped inside the 100px skill card with right-edge padding.
- Hero cards: subtitle renders only when `cls` is defined (no garbled `?`); tags get a width check `tx + tagW <= bx + bw - 14`; stat row moved to `by + 72` (separate from tags at `by + 52`); preview button clamped via `Math.max(btn.x + 10, Math.min(previewBtn.x, btn.x + btn.w - 48))`.
- Confirm step: compact Path + Hero summary card at y=108 with icon+class name, hero name+title, and key stats line (HP/MP/STR/AGI/MAG/DEF), above Begin Journey / ← Back.

**hud.js + renderer.js:**
- HUD cultivation counter rounds via `Math.floor(x * 100) / 100` — no raw floats like `13.813119999999987`.
- Gold and prana render as integers (`Math.floor`).
- Auto-save indicator y moved from `R.spacing.m` (16px, overlapping HUD 0–48px) to `R.responsiveScale(R.spacing.xxl) + R.spacing.s` (~56px, below HUD bar + gap).

**ashram.js:**
- Resource bar labels use high-contrast `R.colors.textPrimary`; all values `Math.floor` formatted (including divineFragments); icon left at x+10 and label right-aligned at x+resW-10, no collision.
- Connector line endpoint changed from `to.y - to.radius` to `to.y - to.radius - 4` (4px above node, clear of unlock badge).
- Dock clearance margin `G.H - navBarHeight - 24` (was `-12`); Library Lv2 / Meditation Hall Lv2 clear the nav bar.

## Deviations from Plan

None material — plan executed exactly as written. One minor interpretation: the plan offered "per-label rows or skip if no vertical room" for gloss labels; I rendered all gloss labels on a single row at `by + 104`, which satisfies the zero-overlap requirement and matches the explicit coordinate given.

## Verification Gate (all green)

- `node --check` on all 4 touched JS files: PASS
- `tools/check_ui_invariants.sh`: PASS (all checks passed)
- `SMOKE_PORT=3001 ./tools/run_smoke.sh`: PASS — 0 console errors, 0 page errors, 0 scene misses across all 7 DPR/viewport profiles
- Full Node suite (`node --test tests/*.test.js`): exactly the 3 known pre-existing failures in the protected test files (`beast_hearts`, `travel_map_perf`, `welcome_transition`), zero new failures
- Protected-files byte-check (`git diff --stat -- tests/...`): empty — test files untouched
- `git push origin master` (non-force): succeeded; CI (Test & UI Invariants, Verify & Deploy, Pages build) all `success`

## Commits

- 44a6aaf: fix(quick-261222-jy9): characterCreate visual regressions — path stat row, badge clamp, hero rows, confirm summary
- dd5d45f: fix(quick-261222-jy9): HUD counter float rounding + auto-save indicator below HUD bar
- 0d9d35f: fix(quick-261222-jy9): ashram resource bar contrast, connector line/badge separation, dock clearance

## Known Stubs

None — all summary cards and labels render real data from `CLASS_DATA`/`HEROES`/`G.state`; no hardcoded empty values or placeholder text introduced.

## Threat Flags

None — changes are pure visual/layout fixes; no new network endpoints, auth paths, file-access patterns, or schema changes at trust boundaries.
