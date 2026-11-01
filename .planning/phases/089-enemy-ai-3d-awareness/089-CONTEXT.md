# Phase 89: Enemy AI with 3D Awareness — Context

**Gathered:** 2026-10-28
**Status:** Complete (execution done, needs verification)

## domain>
## Phase Boundary

Implement 3D-aware enemy AI for Mythika's tactical combat system. Enemies use line-of-sight (raycasting), cover detection, flanking, and group coordination to make intelligent decisions. Supports melee, ranged, and boss enemy types with distinct behavior trees. Integrates with existing systems: TinyRayCaster LOS, PositioningSystem (cover/flanking), StealthSystem (detection), and FogOfWar (vision).

## /domain>

## decisions>
## Implementation Decisions

### D-01: EnemyAI as a standalone system module
- Created `src/systems/enemyAI.js` as a self-contained system module (like StealthSystem, PositioningSystem)
- Exports via CommonJS pattern: `module.exports = EnemyAI` + `window.EnemyAI`
- Loaded in `index.html` after positioning.js, before narrative_echoes.js
- Included in `sw.js` precache list

### D-02: Behavior tree with node types
- Three node types: SEQUENCE, SELECTOR, ACTION, CONDITION
- Trees are built per-enemy-type at init time (`buildBehaviorTree`)
- Boss trees have phase-based fallbacks; ranged trees prioritize cover; melee trees prioritize flanking
- `executeTree()` returns 'success'/'failure'/'running' like a standard BT

### D-03: Enemy position tracked in AI blackboard
- Each enemy gets `enemy.ai` object with `state`, `targetId`, `lastKnownTargetPos`, `patrolPoint`, `coverPosition`, `flankPosition`
- Movement via direct `enemy.x`/`enemy.y` modification (no pathfinding — simple step-toward)
- `updateAll(combat, zoneId, dt)` is called every enemy turn from `combatScene.update()`

### D-04: LOS-gated detection and attacks
- `checkCondition('targetVisible')` calls `Rasterizer.hasLineOfSight(enemy.x, enemy.y, target.x, target.y)`
- Ranged enemies refuse to fire without LOS (returns 'failure' from action)
- Enemies update memory.lastSeenTarget when LOS is confirmed

### D-05: Cover-seeking for ranged enemies
- `findNearbyCover(enemy, zoneId)` scans map cells within coverSearchRadius (4 tiles)
- Uses `PositioningSystem.getCoverAt()` to find half/full cover
- Moves toward best cover via direct position update

### D-06: Flanking behavior
- `flankTarget()` calculates position behind target using `target.angle`
- Uses `PositioningSystem.getFlankingBonus()` for damage calculation in combatScene
- Ranged enemies flank when target is in cover

### D-07: Morale and flee
- `checkMorale()` returns true when HP < 20% and no allies nearby
- `flee()` moves toward nearest map edge (minimizes distance to 4 edges)
- Flee speed is 1.5x normal movement speed

### OpenCode's Discretion
- Exact behavior tree structure per enemy type
- Whether AI runs every frame or only on intent preparation
- How enemy positions sync with the visual rendering (currently AI moves `enemy.x/y` but combat render uses fixed slots)
- Save format for AI state (not yet implemented)

## /decisions>

## canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 89: Enemy AI with 3D Awareness (Depends on: 86, 87)
- `.planning/milestones/v17.0-REQUIREMENTS.md` — AI-01–05

### Files Created
- `src/systems/enemyAI.js` — Core AI system (behavior trees, movement, morale)
- `src/scenes/combatScene.js` — Modified to integrate EnemyAI (init + update hooks)

### Integration Points
- `src/systems/enemyAI.js` ↔ `src/engine/raycaster.js` — LOS checks via `Rasterizer.hasLineOfSight()`
- `src/systems/enemyAI.js` ↔ `src/systems/positioning.js` — Cover detection via `PositioningSystem.getCoverAt()`
- `src/systems/enemyAI.js` ↔ `src/systems/stealth.js` — Detection radius and stealth level checks
- `src/scenes/combatScene.js` ↔ `src/systems/enemyAI.js` — `EnemyAI.initEnemy()` in enter(), `EnemyAI.updateAll()` in update()

### Contract Gates
- `node --test tests/*.test.js` — must remain at 699 pass
- `tools/check_ui_invariants.sh` — all checks passed
- `tools/verify_matrix.py --budget 6000` — 3 profiles clean

## /canonical_refs>

## code_context>
## Existing Code Insights

### AI Behavior Trees Already Built
- `buildMeleeTree()`: patrol → investigate → chase → attack (with flank condition)
- `buildRangedTree()`: seek_cover → flank → attack_from_cover → ranged_attack
- `buildBossTree()`: hp_below_threshold → arena_attack / desperate_attack; under_fire → seek_cover; target_in_cover → flank; has_allies → coordinate; standard_behavior

### Condition Checks Implemented
- `hpBelowThreshold`, `hasArenaGeometry`, `underFire`, `targetInCover`, `hasAllies`
- `inCover`, `hasCover`, `targetVisible`, `outOfRange`, `inRange`, `hasLastKnownPos`
- `inRangedRange`, `hasRangedAbility`

### Actions Implemented
- `standardBehavior`, `patrol`, `investigate`, `chaseTarget`, `meleeAttack`, `rangedAttack`
- `seekCover`, `moveToCover`, `attackFromCover`, `flankTarget`, `coordinateAttack`
- `bossArenaAttack` (stub), `bossDesperateAttack` (stub)

### Open Issues (Gray Areas)
1. **Enemy positions not reflected in combat rendering** — AI sets `enemy.x`/`enemy.y` but combatScene renders enemies at fixed x positions (0, 70, 140, ...). Need a sync mechanism or remove position updates from AI.
2. **No enemyAI tests** — Should add `tests/enemyAI.test.js` with unit tests for behavior tree execution, LOS conditions, cover finding.
3. **AI state not saved/loaded** — `G.state.enemyAI` should be persisted alongside `G.state.fogOfWar` for session continuity across reloads.
4. **Boss arena attacks are stubs** — `bossArenaAttack()` and `bossDesperateAttack()` return 'success' immediately without actual effects.
5. **Group coordination is shallow** — `coordinateAttack()` sets AI state on allies but doesn't share target info or calculate coordinated attack angles.

## /code_context>

## specific>
## Specific Ideas

- Add `EnemyAI.syncPositions()` that maps `enemy.x`/`enemy.y` to visual x-coordinates for the combat canvas (enemies rendered at fixed slots but positions affect LOS calculations)
- Store AI memory snapshots in `G.state.enemyAIMemory[zoneId]` for save/load
- Add a debug overlay flag `?ai-debug` that shows enemy vision cones and cover positions on the minimap
- Use `PositioningSystem.getFormationBonus()` to give enemies defense bonuses when adjacent to allies (mirrors player formation bonus)

## /specific>

## deferred>
## Deferred Ideas

- Dynamic light sources cast real shadows in 3D (LOS-05 was deferred to future phase)
- Procedural dungeon generation for boss arenas (MAP-01–05, Phase 90)
- Enemy navigation mesh for complex pathfinding (current implementation uses simple step-toward)
- Multi-enemy flanking coordination (share flank positions, attack simultaneously)
- Enemy skill cooldowns and ability rotation within behavior tree

## /deferred>

---
*Phase: 089-Enemy-AI-with-3D-Awareness*
*Context gathered: 2026-10-28*
