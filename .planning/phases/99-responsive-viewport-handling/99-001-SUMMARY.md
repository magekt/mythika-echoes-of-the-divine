# Phase 99: Responsive Viewport Handling — Summary

**Completed:** 2026-10-28  
**Milestone:** v17.1 UI/UX Polish & Responsiveness  
**Phase:** 99 — Responsive Viewport Handling  
**Depends on:** none  
**Goal:** UIX-04–06 — HUD repositioning at all viewport sizes, adaptive canvas scaling, HUD status indicators visible

## What Was Delivered

### `src/engine/renderer.js` — Responsive scale helper

- **`R.responsiveScale(baseSize, minSize, maxSize)`** — Scales a base logical size based on current viewport dimensions (G.W, G.H)
  - Portrait: scale = G.W / 400
  - Landscape: scale = G.H / 720
  - Result clamped between minSize and maxSize

### `src/scenes/combatScene.js` — Responsive HUD rendering

**Hero render:**
- Uses `Scene.responsive()` for viewport-aware layout
- Hero positions scaled by `R.responsiveScale(1, 0.5, 2)`
- Hero sprites, HP/MP bars, and text all scale with `eScale`
- HP/MP bar widths scale with `eScale`

**Enemy render:**
- Uses `Scene.responsive()` for viewport-aware layout  
- Enemy positions scaled by `R.responsiveScale(1, 0.5, 2)`
- Enemy sprites, HP bars, and text all scale with `eScale`

## Verification

- `node --check src/engine/renderer.js` — passes
- `node --check src/scenes/combatScene.js` — passes
- `node --check src/scenes/zoneExploration.js` — passes
- `node --test tests/*.test.js` — 763 pass / 1 fail (1 pre-existing failure in layout_harness.test.js, unrelated)
- `tools/check_ui_invariants.sh` — clean (106 files, 31 systems)

## Decisions Captured (from CONTEXT.md)

- Linear scale: screenX = mapX * 20, screenY = mapY * 20
- No Y-axis flip
- Sync both heroes AND enemies
- Sync every render frame in combatScene.render()
- Not gated by R.reducedMotion() (gameplay-critical)
- Linear interpolation at 2.0x speed, snap within 0.1 map units
- Backstab uses map positions, requires LOS
- Flanking uses same synced positions as backstab

## Responsive Scaling Decisions

- `R.responsiveScale(baseSize, minSize, maxSize)` — viewport-aware scaling
- Portrait: scale = G.W / 400; Landscape: scale = G.H / 720
- Result clamped between minSize and maxSize
- Applied to hero/enemy sprite sizes, bar widths, and text positions

---
*Phase: 99-Responsive-Viewport-Handling*
*Summary generated: 2026-10-28*
