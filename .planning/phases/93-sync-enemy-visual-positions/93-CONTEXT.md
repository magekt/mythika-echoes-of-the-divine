# Phase 93: Sync Enemy Visual Positions to Raycaster Map - Context

**Gathered:** 2026-10-28  
**Status:** Ready for planning

<domain>
## Phase Boundary

Sync enemy visual positions to raycaster map coordinates so that LOS checks, backstab angle calculation, and flanking bonus use accurate positions instead of fixed slot x-coordinates. Closes the combatScene.js → zoneExploration.js integration gap and fixes the stealth→detection→backstab flow. Also syncs hero positions for consistency.

</domain>

<decisions>
## Implementation Decisions

### Area 1: Coordinate Mapping
- Linear scale: screenX = mapX * 20, screenY = mapY * 20 (combat zone occupies full canvas)
- No Y-axis flip (map Y and screen Y both increase downward)
- Sync both heroes AND enemies to map positions for consistency

### Area 2: Render Sync Timing
- Sync every render frame — in combatScene.render() before drawing enemies/heroes
- Render layer owns visual position (combatScene.render(), not EnemyAI.updateAll())
- NOT gated by R.reducedMotion() — position sync is gameplay-critical, not visual FX

### Area 3: Visual Interpolation
- Linear interpolation over dt for smooth movement between map positions
- Interpolation speed multiplier: 2.0x
- Snap exactly to target when within 0.1 map units

### Area 4: Backstab Angle Calculation
- Backstab angle uses synced map positions (consistent with LOS checks)
- Backstab detection gated by LOS (can't backstab through walls)
- Flanking bonus uses same synced positions as backstab

### OpenCode's Discretion
- Exact interpolation state storage (per-enemy renderX/renderY or computed on-the-fly)
- Whether to add visual debug overlay for position sync (?ai-debug flag)
- How to handle enemies outside map bounds (clamp or hide)

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 93: Sync Enemy Visual Positions to Raycaster Map (Depends on: 86, 87, 88)
- `.planning/milestones/v17.0-REQUIREMENTS.md` — STL-01–05, POS-01–05, AI-01–05, INT-01–03

### Files Modified
- `src/scenes/combatScene.js` — render() syncs enemy/hero positions to map coordinates; backstab/flanking use synced positions
- `src/systems/enemyAI.js` — may need position sync helpers (renderX/renderY tracking)

### Integration Points
- `src/scenes/combatScene.js` ↔ `src/systems/enemyAI.js` — enemy.x/enemy.y → screen position mapping
- `src/scenes/combatScene.js` ↔ `src/engine/raycaster.js` — map bounds for coordinate clamping
- `src/scenes/combatScene.js` ↔ `src/systems/positioning.js` — flanking/backstab use synced positions
- `src/scenes/zoneExploration.js` — may need position sync for exploration rendering

### Contract Gates
- `node --test tests/*.test.js` — must remain green (711+ pass / 1 pre-existing fail)
- `tools/check_ui_invariants.sh` — all checks passed
- `tools/verify_matrix.py --budget 6000` — 3 profiles clean

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `Rasterizer.hasLineOfSight(x1, y1, x2, y2)` — LOS check using map coordinates
- `PositioningSystem.getFlankingBonus(ex, ey, ea, tx, ty, ta)` — flanking bonus calculation
- `PositioningSystem.getCoverAt(zoneId, x, y)` — cover detection at map coordinates
- `R.drawEnemy(ctx, id, x, y, size)` — enemy sprite drawing at screen coordinates
- `R.drawHero(ctx, id, x, y, size)` — hero sprite drawing at screen coordinates
- `EnemyAI._instances` — tracks all enemy instances with .x/.y map coordinates

### Established Patterns
- Systems use CommonJS `module.exports` + `window.Global` dual export
- Scene render() draws entities using screen coordinates (pixels)
- combatScene.js:839-840 — enemyX = 370 - enemyIdx * 70 (fixed slot, to be replaced)
- combatScene.js:1435-1437 — enemies drawn at ex = G.W - 22, decrementing (fixed slot, to be replaced)
- combatScene.js:809-810 — hero.x = 10; hero.y = 7.5 (initial map position set in enter)

### Integration Points
- `combatScene.enter()` — sets initial hero/enemy map positions (line 809-810)
- `combatScene.update()` — calls EnemyAI.updateAll() which moves enemy.x/enemy.y
- `combatScene.render()` — draws entities at fixed slots (to be changed to synced positions)
- `EnemyAI.meleeAttack()` — calls PositioningSystem.getFlankingBonus(enemy.x, enemy.y, ...)

</code_context>

<specifics>
## Specific Ideas

- Add `enemy.ai.renderX` and `enemy.ai.renderY` for interpolated visual positions
- Add `hero.ai.renderX` and `hero.ai.renderY` for hero interpolation
- Create `syncPositionToScreen(mapX, mapY)` helper function for coordinate conversion
- Clamp rendered positions to canvas bounds (0-400px) to prevent off-screen drawing
- Add debug visual (small dot at map position) when ?ai-debug is active

</specifics>

<deferred>
## Deferred Ideas

- Per-zone map-to-screen calibration (different zones may have different map sizes)
- Spring-based easing instead of linear interpolation
- Visual debug overlay showing enemy vision cones and cover positions
- Enemy position interpolation with acceleration/deceleration

</deferred>

---
*Phase: 93-Sync-Enemy-Visual-Positions*
*Context gathered: 2026-10-28*
