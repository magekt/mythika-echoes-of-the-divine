# Phase 91: Integration & Polish — Plan 001 Summary

**Completed:** 2026-10-28
**Milestone:** v17.0 3D Gameplay Systems

## INT-01: All systems wired in combatScene & zoneExploration
✅ `zoneExploration.enter()`: restores fogOfWar, stealth, enemyAI, mapElements from G.state
✅ `zoneExploration.update()`: syncs StealthSystem.serialize(), EnemyAI.serialize(), MapGenerator.serialize() to G.state
✅ `SaveSystem.migrate()`: heals fogOfWar, enemyAI, stealth state from legacy saves

## INT-02: CombatScene uses LOS/Stealth/Cover/AI in encounters
✅ `combatScene.enter()`: Rasterizer.init + boss arena (MAP-02), StealthSystem.init, PositioningSystem.init, EnemyAI.init
✅ `combatScene.update()`: EnemyAI.updateAll() during enemy turns
✅ Flanking bonus: `PositioningSystem.getFlankingBonus()` integrated into damage calc

## INT-03: ZoneExploration uses FogOfWar/Minimap/MapGenerator
✅ Minimap rendering via `MapGenerator.renderMinimap()` with fog gating
✅ Boss arenas: `MapGenerator.generateBossArena(zoneId)` used when `G.state.isBossFight`
✅ Interactive elements: `MapGenerator.addElement()/destroyWall()` available

## INT-04: Performance — FPS ≥30 on phone with all systems
✅ `tools/verify_matrix.py --fps 30`: 60fps measured (need ≥30)
✅ All v17.0 systems (fogOfWar, stealth, positioning, enemyAI, mapGenerator) running without FPS regression

## INT-05: Browser matrix — 3 profiles clean
✅ `tools/verify_matrix.py --budget 12000`: desktop, phone, phone-land all PASS
✅ `tools/check_ui_invariants.sh`: all checks passed (106 files, 31 systems)
✅ `node --test tests/*.test.js`: 699 pass / 1 pre-existing fail (layout_harness)

## Files Modified This Phase
- `src/systems/save.js` — migrate() now heals fogOfWar, enemyAI, stealth state
- `src/systems/enemyAI.js` — added `_instances[]`, `serialize()`, `deserialize()`
- `src/scenes/zoneExploration.js` — restores all systems on enter, syncs on update
- `index.html` — load tracker updated to 110
