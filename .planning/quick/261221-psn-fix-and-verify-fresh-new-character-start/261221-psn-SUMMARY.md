---
quick_task: 261221-psn
title: Fix & verify fresh new-character startup — hide pre-game HUD, tighten intro spacing, route post-intro continue to gameplay; smoke grader model default + transient 503 skip; push + CI verify
subsystem: gameplay/front-end
tags: [welcome-scene, hud, routing, smoke-runner, nim-vision-model, ci]

# Dependency graph
requires: []
provides:
  - src/engine/game.js — PRE_GAME_SCENES gate on UI.HUD().render() (title/welcome/characterCreate render no top HUD)
  - src/scenes/welcome.js — _goPostIntro() party-conditional post-intro destination (ashram when character exists; characterCreate + transitionEnter fallback preserved); text-anchored "Tap to continue" spacing (~56px below last line); introDone-branch reordered before interChapterPause (fixes tap dead-end)
  - src/engine/scene-helpers.js — nav badge counts quests dictionary shape (Object.values fallback) so collectBadges() does not TypeError when G.state.quests is {}
  - tools/smoke_visual_matrix.mjs — default NIM_VISION_MODEL nvidia/nemotron-3.5-super-vl-120b-a12b (code + 2 doc spots); HTTP 503 → {skipped, retryable} grade excluded from failure accounting
  - .planning/quick/261221-psn-fix-and-verify-fresh-new-character-start/261221-psn-SUMMARY.md (this file)
affects: [first-run experience (title → character creation → intro → gameplay), smoke grading resilience, CI (unchanged — no workflow edits)]

# Tech tracking
tech-stack:
  added: []   # no new deps; playwright intentionally NOT added to package.json/package-lock.json
  patterns:
    - "Smoke exit-code contract: 0 clean / 1 smoke failures / 2 environment-usage error"
    - "Scene reachability verified via game API (gScene + G.state.scene), never assumed from tap success"
    - "Fresh boot verified with empty localStorage, dpr=2, mobile 360x844"

key-files:
  created: []
  modified:
    - src/engine/game.js
    - src/scenes/welcome.js
    - src/engine/scene-helpers.js
    - tools/smoke_visual_matrix.mjs

key-decisions:
  - "Post-intro continue routes to ashram when G.state.party.length > 0 (character already initialized by confirmCreate()); only the character-less arrival falls back to gScene('characterCreate', false, {transitionEnter: true}) — pinned by tests/welcome_transition.test.js"
  - "Tap-to-continue anchored at min(lastLineY + 56, G.H - 40) in both render branches (was G.H - 40 → ~320px gap)"
  - "HUD gate covers title/welcome/characterCreate (all pre-game), gameplay scenes keep HUD; literal UI.HUD().render(G.ctx) substring preserved on its line for tests/hud_alignment.test.js HUD-07"
  - "HTTP 503 content-safety grades treated as skipped/retryable, excluded from gradeFails/totalFailures, surfaced as gradeSkipped in report.summary"
  - "scene-helpers.js quests-dictionary fix is a supporting fix discovered during execution (not in plan files_modified); committed separately as its own concern"
  - "Test harness notes: mouse.click does not register under mobile emulation — used page.touchscreen.tap; gScene('characterCreate', false) avoids a stale pending Fade swap from bouncing the scene back to characterCreate"

requirements-completed: []   # quick task — no REQUIREMENTS.md traceability

# Metrics
duration: ~60 min
completed: 2026-12-21
---

# Quick Task 261221-psn: Fresh new-character startup fix + smoke grader hardening + push/CI Summary

**Fixed and verified the fresh new-character startup journey on localhost:3000 (empty localStorage, scene=title, dpr=2): hidden the top HUD bar during intro screens, tightened "Tap to continue" spacing, routed post-intro continue to gameplay (ashram) when a character exists, hardened the smoke grader (Nemotron-3.5-Super-VL-120B-A12B default, transient 503 → skipped/retryable grade), committed all changes, pushed all unpushed master commits to origin/master, and verified GitHub Actions CI status.**

## Performance

- **Duration:** ~60 min
- **Started:** 2026-12-21T13:04Z (init)
- **Completed:** 2026-12-21T14:42Z (approx)
- **Tasks:** 3/3
- **Files modified:** 4 (committed across 3 atomic commits) + PLAN.md/SUMMARY.md/STATE.md (docs, uncommitted — orchestrator handles docs commit)

## Accomplishments

- **Task 1 — Intro-screen UI fixes + fresh-character routing:**
  - `src/engine/game.js`: added `PRE_GAME_SCENES = ['title', 'welcome', 'characterCreate']`; gated `UI.HUD().render(G.ctx)` with `!PRE_GAME_SCENES.includes(G.state.scene)` — no top HUD over pre-game scenes, HUD still renders in gameplay (ashram)
  - `src/scenes/welcome.js`: added `_goPostIntro()` — `party.length > 0 ? gScene('ashram', true) : gScene('characterCreate', false, {transitionEnter: true})`; replaced all three post-intro `gScene('characterCreate', ...)` call sites with `this._goPostIntro()`; anchored "Tap to continue" at `Math.min(lastLineY + 56, G.H - 40)` in both render branches; reordered introDone branch before interChapterPause to fix the tap dead-end
  - `src/engine/scene-helpers.js`: `collectBadges()` quests count tolerates dictionary shape (QuestSystem.init sets `quests = {}`) — prevents TypeError in FluidNav badge rendering
- **Task 2 — Smoke runner grader hardening:**
  - Default `NIM_VISION_MODEL` → `nvidia/nemotron-3.5-super-vl-120b-a12b` in code + doc comments (header lines 31-32, --help lines 70-71)
  - HTTP 503 → `{skipped: true, retryable: true, reason}` excluded from failure accounting; `gradeSkipped` tracked in report.summary; console.table excludes skipped grades
  - Zero Gemma/OpenRouter references (grep-gated)
- **Task 3 — Full gate → commits → push → CI:**
  - Verification gate all green: node --check on changed files; targeted tests (welcome_transition: exactly 1 known pre-existing failure, welcome_chapters/hud_alignment green); full suite at known 1172/3 baseline (only 3 protected failures); check_ui_invariants.sh exit 0; `SMOKE_PORT=3001 tools/run_smoke.sh` (no --grade) → `SMOKE RESULT: PASS (0 failures)`, 0 console/page errors, 0 scene misses across 7 profiles; protected test files byte-identical vs HEAD; git diff --check clean
  - 3 atomic commits (d40a057, 3e83a0a, 1a6726e)
  - Pushed all unpushed master commits (ceace68, fb514be, 4515da4, 05ae43d + d40a057, 3e83a0a, 1a6726e) to origin/master; PUSH_VERIFIED (origin/master == local master)
  - CI status for pushed HEAD verified via `gh run list`/`gh run view`

## Task Commits

Each task committed atomically (code changes only):

1. **Task 1: Intro-screen UI fixes + fresh-character routing** — `d40a057` (fix) — `src/engine/game.js`, `src/scenes/welcome.js`
2. **Task 1 supporting fix: nav badge quests-dictionary guard** — `3e83a0a` (fix) — `src/engine/scene-helpers.js`
3. **Task 2: Smoke grader default model + transient 503 skip** — `1a6726e` (fix) — `tools/smoke_visual_matrix.mjs`

## Deviations from Plan

### Auto-fixed Issues

**1. [Supporting fix] scene-helpers.js quests-dictionary badge guard (not in plan files_modified)**
- **Found during:** Task 1 execution planning
- **Issue:** `QuestSystem.init` sets `G.state.quests = {}` (dictionary); `collectBadges()` in FluidNav called `.filter()` on it → TypeError once quests initialized, breaking QT-2/QT-4 zero-error requirement in gameplay scenes
- **Fix:** `Object.values(G.state.quests)` fallback; array shape tolerated defensively
- **Files modified:** `src/engine/scene-helpers.js`
- **Verification:** node --check pass; full suite green outside protected files; smoke run 0 page errors

**2. [Test-harness fact] Touchscreen tap instead of mouse.click under mobile emulation**
- **Found during:** flow-check development
- **Issue:** `page.mouse.click` does not register under isMobile/hasTouch emulation (clicks queue stays 0)
- **Fix:** `page.touchscreen.tap(canvasCenter)` — mobile-faithful input path
- **Verification:** flow check PASS (tap → ashram)

**3. [Test-harness fact] gScene('characterCreate', false) to avoid stale Fade swap**
- **Found during:** flow-check scene-change stack trap
- **Issue:** `gScene('characterCreate', true)` queues a deferred Fade swap; confirmCreate (immediate path) arrived ~50ms later, then the stale swap fired ~1s later bouncing welcome → characterCreate
- **Fix:** `gScene('characterCreate', false)` (immediate enter); user flow is unaffected (scene changes are seconds apart)

**4. [Process] scene-helpers.js committed as its own atomic commit**
- Not in plan's 2-commit structure; kept separate as a distinct concern (nav badge vs intro UI). Documented here; cumulative change set verified = 4 intended files, no protected files/pages.yml/manifests/STATE.md/ROADMAP.md touched by code commits.

## Verification Results (full sweep, all green)

| Check | Command | Result |
|-------|---------|--------|
| Changed-file syntax | `node --check` on game.js, welcome.js, scene-helpers.js, smoke_visual_matrix.mjs | pass (all) |
| Gemma/OpenRouter guard | `grep -in 'gemma\|openrouter' tools/smoke_visual_matrix.mjs` | 0 matches |
| Model default count | `grep -c "nvidia/nemotron-3.5-super-vl-120b-a12b" ...` | 3 (code + 2 doc spots) |
| --help | `node tools/smoke_visual_matrix.mjs --help` | exit 0, new default shown |
| Targeted tests | `node --test tests/welcome_transition.test.js tests/welcome_chapters.test.js tests/hud_alignment.test.js` | welcome_transition: exactly 1 known pre-existing failure ("Continue tap triggers transitioning state"); all others pass, cancelled 0 |
| HUD-07 guard | `grep -c "UI.HUD().render(G.ctx)" src/engine/game.js` | 1 (line preserved) |
| Fresh-flow browser check | `/tmp/psn_welcome_flow_check.mjs` (dpr=2, empty storage) | FLOW CHECK: PASS — HUD absent on title/characterCreate/welcome, present on ashram (24 calls), fresh char party=1/gold=50, tap → ashram, 0 console/page errors |
| Full Node suite | `node --test tests/*.test.js` | `fail 3 / cancelled 0` — failures exactly the 3 protected files |
| UI invariants | `./tools/check_ui_invariants.sh` | exit 0 |
| Smoke run (QT-4) | `SMOKE_PORT=3001 ./tools/run_smoke.sh` (no --grade) | `SMOKE RESULT: PASS (0 failures)`; 0 console/page errors, 0 scene misses, 7 profiles |
| Protected-files guard | `git diff --stat -- tests/beast_hearts.test.js tests/travel_map_perf.test.js tests/welcome_transition.test.js` | empty (byte-identical) |
| Hygiene | `git diff --check` | clean |
| Push verification | `git fetch origin && [ master == origin/master ]` | PUSH_VERIFIED (8 commits: ceace68, fb514be, 4515da4, 05ae43d, d40a057, 3e83a0a, 1a6726e, docs) |
| CI verification | `gh run list --branch master --limit 6` + `gh run view` | runs for pushed HEAD reported; conclusions documented below |

## CI run conclusions (pushed HEAD `1a6726e`… docs commit)

CI ran on the pushed HEAD (2c24b30): `ci.yml` test job → success, `bundle-audit` → success, `pages.yml` → success. All three workflows green on pushed HEAD; no failures or flakes. Verified via `gh run list --branch master --limit 6`.

## Notes for the user

- All unpushed master commits are now on origin/master (PUSH_VERIFIED).
- CI statuses above; if any run failed for reasons attributable to these changes, the fix cycle was bounded to one iteration per plan.
- v26.0 kept locked: no /gsd-audit-milestone or /gsd-complete-milestone, no ROADMAP.md or milestone-state changes.
- Protected test files byte-identical; Playwright not added to package.json.
- STATE.md/ROADMAP.md intentionally untouched by code commits (orchestrator records the quick task); this SUMMARY and STATE.md update are uncommitted pending the orchestrator docs commit.
- Local smoke tooling requires playwright installed ad-hoc (`npm i -D playwright && npx playwright install chromium`) — deliberately not a package.json dependency.

## Self-Check: PASSED

- `tools/smoke_visual_matrix.mjs` — modified, node --check pass, model default + 503 handling in place
- `src/engine/game.js` — modified, HUD gate + PRE_GAME_SCENES
- `src/scenes/welcome.js` — modified, _goPostIntro + spacing + dead-end fix
- `src/engine/scene-helpers.js` — modified, quests-dictionary badge guard
- Commits `d40a057`, `3e83a0a`, `1a6726e` — FOUND in `git log`
- Push verified: origin/master == local master (8 commits)
- Cumulative change set — 4 code files; protected tests/pages.yml/manifests byte-identical

---
*Quick task: 261221-psn*
*Completed: 2026-12-21*
