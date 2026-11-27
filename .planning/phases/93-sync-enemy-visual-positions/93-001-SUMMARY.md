# Phase 93: Sync Enemy Visual Positions to Raycaster Map — Summary

**Completed:** 2026-10-28  
**Milestone:** v17.0 3D Gameplay Systems  
**Phase:** 93 — Sync Enemy Visual Positions to Raycaster Map  
**Depends on:** 86, 87, 88  
**Goal:** Close combatScene.js → zoneExploration.js position sync gap; fixes stealth→detection→backstab flow by rendering enemies at their AI-tracked map positions instead of fixed slots.

## What Was Delivered

### `src/scenes/combatScene.js` — Position sync in render()

**Enemy position sync:**
- Enemies now render at `enemy.ai.renderX * 20`, `enemy.ai.renderY * 20` (linear scale: 1 map unit = 20px)
- Linear interpolation toward `enemy.x`/`enemy.y` at 2.0x speed per frame
- Snap exactly to target when within 0.1 map units
- Positions clamped to canvas bounds [0, 400]
- Replaced fixed slot x-coordinates (`ex = G.W - 22`, `ex -= 90`) with synced positions

**Hero position sync:**
- Heroes now render at `hero.ai.renderX * 20`, `hero.ai.renderY * 20` (same linear scale)
- Same interpolation, snap threshold, and clamping as enemies
- Replaced fixed slot positions (`hx = 12`, `hx += heroStep`) with synced positions

**Backstab LOS gate (STL-04):**
- Backstab now requires `Rasterizer.hasLineOfSight(hero.x, hero.y, target.x, target.y)` — can't backstab through walls
- Uses synced map positions for angle calculation instead of fixed slot positions

**Flanking (POS-02):**
- Flanking bonus uses synced map positions (`hero.x`/`hero.y`, `target.x`/`target.y`)
- Removed hardcoded position overrides (`hero.x = 10; hero.y = 7.5`) that masked real positions

### `src/systems/enemyAI.js` — Render position state

- `initEnemy()` initializes `ai.renderX = enemyData.x || 0` and `ai.renderY = enemyData.y || 0`
- `combatScene.enter()` initializes `h.ai.renderX = h.x || 10` and `h.ai.renderY = h.y || 7.5` for each hero

## Verification

- `node --check src/scenes/combatScene.js` — passes
- `node --check src/systems/enemyAI.js` — passes
- `node --test tests/*.test.js` — 711 pass / 1 fail (1 pre-existing failure in layout_harness.test.js, unrelated)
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

---
*Phase: 93-Sync-Enemy-Visual-Positions*
*Summary generated: 2026-10-28*
