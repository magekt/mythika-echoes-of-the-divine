---
slug: ashram-collision-fixes
created: 2026-12-17
status: in-progress
description: Fix text collisions, overlapping badges/sub-labels, and 393x852 mobile layout crowding on the Ashram screen (resource strip, amber progression tile, facility strip, blue activity tiles)
---

# Quick Task: Fix Ashram Text Collisions and Layout Crowding

## Goal
Fix all text collisions, overlapping badges/sub-labels, and 393x852 mobile layout crowding on the Ashram screen (src/scenes/ashram.js) while keeping existing JS game logic, save/state compaction, audio, input, and SW v14 intact.

## Issues to Fix

1. **Resource/Stat Strip Below Vital Bars** - `10049g` colliding with `+ 0` and `0 DF`. Give each slot explicit flex/grid track sizing, min-width: 0, gap, and tabular-nums so values never collide or clip.

2. **Center Amber Progression Tile** - `Ashram Lv.1` and `Party` colliding inside the middle amber card. Separate title, level badge, and secondary label onto distinct lines/slots with proper padding and contrast.

3. **Facility Strip Above Activities Grid** - `Shrine Lv.2`, `Garden Lv.1`, `Workshop Lv.1` crowding/overlapping across narrow widths. Use responsive flex/grid row with min-width: 0, clean gap, compact/truncating labels.

4. **Blue Activity Tiles** - Overlapping sub-labels (`Library Lv.1`, `Meditation Hall Lv.2`, `Shrine Lv.2`, etc.) inside/around activity tiles. Assign clean non-overlapping layout slots with high-contrast readable typography.

## Constraints
- Do NOT touch sw.js (v14 / commit 99a482c), core game logic, save compaction, SceneManager, Input, or Audio
- Verify layout at 393x852 (dpr=3) and 360px width with zero console errors/warnings
- Confirm existing test suite has zero new regressions
- Write GSD quick summary and commit atomically
