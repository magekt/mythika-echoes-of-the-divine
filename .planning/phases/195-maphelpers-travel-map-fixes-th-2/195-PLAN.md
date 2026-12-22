# Quick Plan: 261222-jy9 - Fix remaining visual regressions from live dpr=2 Chrome captures

## Objective

Fix visual regressions found in live dpr=2 Chrome captures on master (after 346e994):

1. **Character Selection — Path Screen (Create Your Legend):**
   - Path cards: stat lines (HP+20 STR+5, STR+3 MAG+3) on their own vertical row below role/stat pills (zero overlap)
   - Path cards: clamp/pad ability tile badges (1.3x, rakta, agni, shila) inside tile bounds
   - Hero cards: fix garbled subtitle above 'Choose your hero'
   - Hero cards: stat/badge rows non-overlapping columns/wrapping
   - Hero cards: prevent right-edge clipping on preview labels
   - Confirm step: render compact summary card of chosen Path + Hero above 'Begin Journey' / '← Back'

2. **src/ui/hud.js & src/ui/feedback.js:**
   - Format/round the middle HUD counter (no raw 13.813119999999987 / 114.66592000000004 floats)
   - Move 'Auto-saved just now' toast completely clear of top HUD bar (below HUD + safe margin)

3. **src/scenes/ashram.js:**
   - Fix low-contrast/duplicate labels in resource bar row below HP/MP
   - Keep connector lines behind/outside building node text badges
   - Add bottom clearance above dock/floating button so Library Lv2 / Meditation Hall Lv.2 never collide

4. **Verification & Guardrails:**
   - node --check on touched JS files
   - tools/check_ui_invariants.sh
   - SMOKE_PORT=3001 ./tools/run_smoke.sh (no --grade) → PASS (0 console/page errors, 0 scene misses)
   - Commit & push non-force to origin/master
   - Check CI

## Constraints

- v26.0 locked: no /gsd-audit-milestone, no /gsd-complete-milestone, no ROADMAP/milestone lock edits
- tests/beast_hearts.test.js, tests/travel_map_perf.test.js, tests/welcome_transition.test.js byte-identical
- No Playwright in package.json/package-lock.json
- No force-push
- Normal (non-amend, non-force-push) commit for code changes
- STATE.md quick-task table row updated by orchestrator (not in this plan)

## Files to Modify

- src/scenes/characterCreate.js — path stat rows, hero subtitle/stat rows, confirm summary card
- src/ui/hud.js — HUD counter rounding
- src/ui/feedback.js — toast position below HUD bar
- src/scenes/ashram.js — resource bar contrast, connector/badge separation, dock clearance

## Verification Criteria

- node --check passes on all changed .js files
- tools/check_ui_invariants.sh exits 0
- SMOKE_PORT=3001 ./tools/run_smoke.sh (no --grade) → PASS (0 console/page errors, 0 scene misses across 7 profiles)
- Protected test files byte-identical vs HEAD
- git diff --check clean
- All changes committed atomically per task
- Pushed to origin/master (non-force)
- CI green for pushed HEAD
