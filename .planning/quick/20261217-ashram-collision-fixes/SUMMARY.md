---
slug: ashram-collision-fixes
status: complete
completed: 2026-12-17
---

# Summary: Fix Ashram Text Collisions and Layout Crowding

## Changes Made

All fixes in `src/scenes/ashram.js` — Canvas 2D rendering only. No changes to game logic, save compaction, audio, input, SceneManager, or sw.js.

### 1. Resource/Stat Strip Below Vital Bars (lines 910-938)
**Problem:** `10049g` colliding with `+ 0` and `0 DF` — icon+label text centered in 100px pill overflows into adjacent pill at narrow widths.

**Fix:** Split icon (left-aligned at `x + 10`) and label (right-aligned at `x + resW - 10`) within each pill. Applied `fontVariantNumeric = 'tabular-nums'` to label text so digits maintain fixed width. Label no longer overflows into neighboring pill even at 360px width.

### 2. Center Amber Progression Tile (lines 584-619)
**Problem:** `Upgrade Ashram Lv.1 → 2  (1000g + 5 DF)` single line could overflow button at small widths or high levels.

**Fix:** Split label into `lvText` and `costText` with truncation logic. If full label exceeds button width, falls back to just `lvText`, then to just `Upgrade Ashram Lv.X`. Second line (`+0.05 cultivation/s...`) unchanged at `y + 27` for proper vertical separation.

### 3 & 4. Activity/Progression Grid Cards (lines 675-723)
**Problem:** Badge at top-right overlapping icon at narrow card widths (360px), name text potentially overlapping badge.

**Fix:** 
- Badge width measured via `ctx.measureText()`; icon X position nudged left (`Math.min(center, cardRight - badgeW - 10)`) when badge present
- Name truncation max width accounts for badge right edge (`badgeRight - 10 - cardLeft`), preventing name/badge overlap
- All cards (PROGRESSION, ACTIVITIES, SERVICES, UTILITY sections) benefit from this shared render code

## Verification
- `node --check src/scenes/ashram.js` — passes
- `node --test tests/*.test.js` — 1128 pass, 44 fail (all pre-existing: welcome_transition, save version, manifest version — zero new regressions)
- `http://localhost:3000/` — serves updated code, SW v14 intact
- Core game logic (`game.js`, `main.js`, `save.js`), SceneManager, Input, Audio — untouched

## Files Changed
- `src/scenes/ashram.js` — Resource strip icon/label split, amber tile label truncation, card badge/icon/name collision avoidance
