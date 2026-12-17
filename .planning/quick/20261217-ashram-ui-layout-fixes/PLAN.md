---
slug: ashram-ui-layout-fixes
created: 2026-12-17
status: in-progress
description: Implement proper UI skills and layout fixes for the Ashram screen at 393x852 (dpr=3): eliminate text/badge collisions, fix contrast/typography/hierarchy, fix mobile viewport/grid/touch ergonomics, apply tabular-nums to numbers.
---

# Quick Task: Ashram Home Screen UI & Layout Fixes

## Goal
Fix the Ashram home screen UI at 393x852 (dpr=3) with Canvas rendering:
1. Eliminate text/badge collisions under vital bars
2. Fix contrast, typography & visual hierarchy
3. Fix mobile viewport, grid & touch ergonomics
4. Apply font-variant-numeric: tabular-nums to numbers/rates/counters
5. Keep all game logic, save/compaction, audio, input, boot, and SW behavior intact

## Files to Modify
- `src/engine/renderer.js` — Add tabular-nums support to R.text()
- `src/scenes/ashram.js` — Fix card contrast, progress labels, progression tree layout, resource row alignment, nav bar
- `styles/game.css` — Add safe-area bottom padding, overflow-x hidden enforcement

## Tasks
- [ ] Add tabular-nums font-variant to R.text() in renderer.js
- [ ] Fix badge/node collisions under HP/MP vital bars (ashram.js)
- [ ] Fix low-contrast tile text on Progression and Activities grids (ashram.js)
- [ ] Apply tabular-nums to all numbers/rates/counters (ashram.js)
- [ ] Align Cultivation/Prana rates without collision (ashram.js)
- [ ] Enforce equal-width grid columns with consistent gap (ashram.js)
- [ ] Add safe-area bottom padding and overflow-x hidden (styles/game.css)
- [ ] Verify no regressions in game.js/main.js/save.js boot flows
- [ ] Write SUMMARY.md and commit atomically
