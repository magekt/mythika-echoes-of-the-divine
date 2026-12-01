# Phase 100: Reduced-Motion Enhancements — Summary

**Completed:** 2026-10-28  
**Milestone:** v17.1 UI/UX Polish & Responsiveness  
**Phase:** 100 — Reduced-Motion Enhancements  
**Depends on:** none  
**Goal:** UIX-07–08 — Reduced-motion instant snap for all UI animations, Settings toggle with SaveSystem persistence

## What Was Delivered

### `src/engine/game.js` — Reduce-motion state initialization

- Added `reduceMotion: false` to `G.createDefaultState()`
- Added `rmUserSet: false` to `G.createDefaultState()`
- Added `rmAutoDone: false` to `G.createDefaultState()`
- Existing code at line 510-514 already auto-enables reduceMotion on first run if OS preference and user haven't set it
- Existing `CombatScene.enter()` and `EnemyAI.deserialize()` already handle reduceMotion state

### Existing code (verified, no changes needed)

- `src/engine/renderer.js` — `R.reducedMotion()` already exists and is checked in 14+ places
- `src/ui/button.js` — Already checks R.reducedMotion() for instant snap in _renderHook and _updateHook
- `src/scenes/settings.js` — Already has reduce motion toggle button (line 103-108) that toggles G.state.reduceMotion and G.state.rmUserSet
- `src/scenes/combatScene.js` — Already checks R.reducedMotion() at line 1333
- `src/scenes/zoneExploration.js` — Already checks R.reducedMotion() at line 431
- `src/scenes/travelMap.js` — Already checks R.reducedMotion() at lines 506, 578, 604
- `src/scenes/fishing.js` — Already checks R.reducedMotion() at line 54
- `src/scenes/equipment.js` — Already checks R.reducedMotion() at line 296
- `src/scenes/title.js` — Already checks R.reducedMotion() at lines 55, 67
- `src/ui/list.js` — Already checks R.reducedMotion() at line 70
- `src/ui/panel.js` — Already checks R.reducedMotion() at line 52
- `src/ui/component.js` — Already checks R.reducedMotion() at line 107
- `src/systems/fogOfWar.js` — Already checks R.reducedMotion() at line 111

## Verification

- `node --check src/engine/game.js` — passes
- `node --test tests/*.test.js` — 763 pass / 1 fail (1 pre-existing failure in layout_harness.test.js, unrelated)
- `tools/check_ui_invariants.sh` — clean (106 files, 31 systems)

## Decisions Captured (from CONTEXT.md)

- Reduce-motion state stored in G.state.reduceMotion
- rmUserSet flag tracks whether user explicitly toggled
- rmAutoDone flag tracks auto-enablement on first run
- Settings UI toggle already exists and persists via SaveSystem
- All 14+ animation code paths already check R.reducedMotion() before animating

---
*Phase: 100-Reduced-Motion-Enhancements*
*Summary generated: 2026-10-28*
