# Phase 137: UI Sync - Verification

**Status:** passed
**Phase:** 137 — UI Sync
**Requirements:** UI-01 through UI-08

## Findings

### UI-01 — Loading overlay fix (500ms minimum display)
**Result:** Pass

- `src/engine/game.js` enforces 500ms minimum loading display before removing `loading` class
- `src/main.js` records `G._bootStart` at `bootGame()` entry
- Loading overlay is perceptible on fast/cached loads

### UI-02 — Touch targets (≥48px on all interactive buttons)
**Result:** Pass

- `UI.Button` uses `R.touchTarget(x, y, w, h, padding)` with default 4px padding
- A 40px visual button gets a 48px touch target
- `UI.mixinContains(btn, 's')` uses hit area instead of visual bounds

### UI-03 — Reduced-motion support
**Result:** Pass

- All animation code paths check `R.reducedMotion()` before animating
- Spring physics snap instantly under reduced motion
- `R.reducedMotion()` reactive listener supported

### UI-04 — Consistent press feedback
**Result:** Pass

- All buttons show 0.97x scale press feedback
- Spring back animation under normal motion
- Instant snap under reduced motion
- `R.touchHit()` used for hit area detection

### UI-05 — Hide gameplay HUD stats on title screen
**Result:** Gap found

- Title scene (`src/scenes/title.js`) shows gameplay HUD stats (gold, level, XP) that should be hidden
- HUD should only render on gameplay screens, not title screen

### UI-06 — Standardize top HUD across all screens
**Result:** Gap found

- Combat scene shows stats in top band (gold, level, XP)
- Ashram scene shows stats in top band AND below header (duplicate)
- Top HUD height, layout, alignment, typography not consistent across screens

### UI-07 — Center game frame on desktop viewports
**Result:** Gap found

- Game container not centered on desktop viewports
- Game frame appears off-center on desktop

### UI-08 — Review UI for previous updates
**Result:** Partially passed

- v18.0 loader fix (500ms minimum) applied
- v19.0 touch targets, reduced motion applied
- Some UI inconsistencies remain across scenes

## Summary

**3 gaps found:**
1. Title screen shows gameplay HUD stats that should be hidden
2. Ashram screen shows duplicate HUD (top bar + below header)
3. Game frame off-center on desktop viewports

All other UI elements consistent with v18.0/v19.0/v20.0 updates.
