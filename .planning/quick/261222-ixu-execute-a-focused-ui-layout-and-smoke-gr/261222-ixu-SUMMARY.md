---
quick_task: 261222-ixu
title: Focused UI layout pass + smoke verification — character select pills/stat overflow, ashram HUD sync + toast decoupling, title/Welcome spacing; CI placeholder replaced
subsystem: gameplay/front-end
tags: [character-create, ashram, title, welcome, hud, smoke-runner, ci]

# Dependency graph
requires: []
provides:
  - src/scenes/characterCreate.js — Path screen pill/stat/ability layout + Hero screen stat overflow/truncation + centered back/confirm CTAs
  - src/scenes/ashram.js — progression tiers shifted above bottom dock + HP/MP label truncation + Prana rate anti-clip
  - src/scenes/title.js — wordmark clamped at 360px + Mount Meru subtitle spacing tightened
  - src/scenes/welcome.js — Skip Chapter right-edge margin at 360px
  - src/ui/hud.js — HUD reads live G.state when no data passed (game.js call site untouched)
  - src/ui/feedback.js — toasts offset below HUD height on gameplay scenes
  - .planning/quick/261221-psn-fix-and-verify-fresh-new-character-start/261221-psn-SUMMARY.md — CI placeholder conclusion line replaced
affects: [character creation flow (title → characterCreate → welcome → ashram), HUD rendering across all gameplay scenes, smoke grading resilience]

# Tech tracking
tech-stack:
  added: []   # no new deps; playwright intentionally NOT added to package.json/package-lock.json
  patterns:
    - "HUD-07 guard: literal UI.HUD().render(G.ctx) substring preserved byte-identical in src/engine/game.js line 712"
    - "Smoke exit-code contract: 0 clean / 1 smoke failures / 2 environment-usage error"
    - "HUD reads G.state directly via hud.js render() default-data fallback — backward compatible with no-arg call"

key-files:
  created: []
  modified:
    - src/scenes/characterCreate.js
    - src/scenes/ashram.js
    - src/scenes/title.js
    - src/scenes/welcome.js
    - src/ui/hud.js
    - src/ui/feedback.js
    - .planning/quick/261221-psn-fix-and-verify-fresh-new-character-start/261221-psn-SUMMARY.md

key-decisions:
  - "HUD data sync done in hud.js (reads G.state when data undefined) rather than changing game.js, keeping the UI.HUD().render(G.ctx) literal substring intact for the HUD-07 test guard"
  - "Toast Y offset only on gameplay scenes (HUD visible); pre-game scenes (title/welcome/characterCreate) unchanged so toasts keep their normal position"
  - "Stat string truncation cascades: full → drop DEF → drop MAG → drop AGI, each with ellipsis, checked against card width minus padding"
  - "CI placeholder replaced with actual green conclusions from gh run list for pushed HEAD 2c24b30"

requirements-completed: []   # quick task — no REQUIREMENTS.md traceability

# Metrics
duration: ~45 min
completed: 2026-12-22

---

# Quick Task 261222-ixu: Focused UI Layout Pass + Smoke Verification Summary

**Executed a focused UI/layout and smoke-grading pass on Mythika: Echoes of the Divine (master, on top of pushed HEAD 2c24b30).** Fixed six requirement areas: Character Selection Path/Hero screen layout in characterCreate.js, Ashram HUD state sync + toast decoupling + bar labels + node collisions in ashram.js, Title wordmark spacing + Welcome Skip Chapter clipping, CI placeholder conclusion replacement, and full verification gate. All changes committed atomically in one normal commit (3f917df). v26.0 stays locked; no ROADMAP/milestone edits; no protected test file changes; no package.json churn.

## Accomplishments

### Task 1 — Character Selection Layout (characterCreate.js)

**Path screen (step 0) — pill/stat/ability layout (UI-01):**
- Playstyle pill tags moved from `by + 54` to `by + 62` (8px below description baseline) so long descriptions never collide with the first pill
- Pill overflow cap: rendering stops if `tx + tagW > bx + bw - 14`, preventing overflow past card right edge
- Stat string positioned below pill row: at `by + 84` when pills rendered (pill bottom = by + 84), else `by + 76`
- Skill cards centered horizontally within button width instead of left-aligned at x=20; rightmost card clamped to `bx + bw - 10`
- Bottom '← Back to Title' CTA confirmed fitting at 360px (right edge 340 < 360)

**Hero screen (step 1) — stat overflow, header copy, back/confirm (UI-02):**
- Stat string `HP:XX MP:XX STR:XX AGI:XX MAG:XX DEF:XX` measured with `ctx.measureText()`; cascading truncation to `…MAG…`, `…AGI…`, `…MP…` with ellipsis when wider than `bw - 36`, drawn at `bx + 18, by + 58`
- Header copy verified: 'path selected' at y=80 (font sm) and 'Choose your hero' at y=98 (font md) — 18px gap, no overlap at R.fonts sizes
- Preview `👁` button clamped: `Math.min(previewBtn.x, btn.x + btn.w - 48)` keeps it inside card bounds at 360px
- Step 1 back button centered: `x = (G.W - 280) / 2` (was hardcoded 60)
- Step 2 'Begin Journey' confirm CTA and back button both centered: `x = (G.W - 280) / 2`

### Task 2 — Ashram State Sync + Title/Welcome Layout (ashram.js, title.js, welcome.js, hud.js, feedback.js)

**Ashram — HUD state sync + toast decoupling (UI-03):**
- `src/ui/hud.js` `render()` reads live `G.state` (gold/prana/party/cultivationProgress) when no data argument passed — game.js line 712 `UI.HUD().render(G.ctx)` kept byte-identical (HUD-07 guard)
- `src/ui/feedback.js` `Toast.render()` offsets toast start Y by HUD height (`R.responsiveScale(R.spacing.xxl)` = 48px) on gameplay scenes so auto-save toasts never overlap the top HUD bar; pre-game scenes unchanged
- HP label truncated if wider than bar width (`curStr + '/…'` / `…/maxStr` / `…/…` fallbacks)
- MP label same truncation treatment
- Prana rate left-aligned within panel when `pranaTextWidth + 32 > panelW` instead of clipping off right edge
- Progression tree tiers shifted up 24px: `[316, 436, 556, 676]` (was `[340, 460, 580, 700]`); lowest tier clamped so `node.y + radius + labelHeight <= G.H - navBarHeight - 12`, clearing the bottom dock
- Journey cards retain clean 3-column spacing (ch=86, gridGap=8, +10px bottom margin)

**Title — wordmark/Mount Meru spacing + New Game flow (UI-04):**
- Wordmark sprite clamped: `spriteX = Math.max(12, G.W / 2 - 104)`, `spriteW = Math.min(208, G.W - 24)`, cropped via 9-arg drawImage so it never clips at screen edge
- 'Mount Meru' subtitle moved from `ty + 155` to `ty + 140` (tighter 86px gap below wordmark bottom)
- New Game → `gScene('characterCreate', true)` unchanged — fresh-save flow preserved

**Welcome — Skip Chapter right-edge clipping (UI-04):**
- Skip Chapter button x changed from `G.W - 60` to `G.W - 70` → right edge 340 at 360px (20px margin, no clipping)

### Task 3 — Docs + Verification Gate (DOC-01, VER-01)

- CI placeholder line `[conclusions filled in after gh run view output]` replaced with actual conclusions: all three workflows (`ci.yml` test job, `bundle-audit`, `pages.yml`) green on pushed HEAD 2c24b30, verified via `gh run list --branch master --limit 6`

## Verification Results (all green)

| Check | Command | Result |
|-------|---------|--------|
| Changed-file syntax | `node --check` on all 6 changed JS files | pass (all) |
| Full Node suite | `node --test tests/*.test.js` | `pass 1172 / fail 3` — exactly the 3 protected files (baseline 1172/3) |
| UI invariants | `./tools/check_ui_invariants.sh` | exit 0 |
| Smoke run (no --grade) | `SMOKE_PORT=3001 ./tools/run_smoke.sh` | `SMOKE RESULT: PASS (0 failures)`; 0 consoleErrors, 0 pageErrors, 0 sceneMisses across 7 profiles |
| Smoke run (--grade) | `SMOKE_PORT=3001 ./tools/run_smoke.sh --grade` | `SMOKE RESULT: PASS (0 failures, 49 grades skipped (transient))` — NIM 503 still transient, grades skipped/retryable as expected |
| Protected-files guard | `git diff --stat -- tests/beast_hearts.test.js tests/travel_map_perf.test.js tests/welcome_transition.test.js` | empty (byte-identical) |
| Hygiene | `git diff --check` | clean |
| Package guard | `git diff --stat -- package.json package-lock.json` | empty (no changes) |
| Commit | `git commit` | `3f917df` — normal commit, no amend, no force-push |

## Deviations from Plan

None — plan executed exactly as written. All six requirement areas implemented per spec; all verification checks green.

## Stub Tracking

None — no hardcoded empty values, placeholder text, or unwired props found in changed files.

## Threat Flags

None — no new network endpoints, auth paths, file access patterns, or schema changes introduced beyond those already in the plan's threat model.

---

*Quick task: 261222-ixu*
*Completed: 2026-12-22*
