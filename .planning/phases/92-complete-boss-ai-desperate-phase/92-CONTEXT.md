# Phase 92: Complete Boss AI Desperate Phase - Context

**Gathered:** 2026-10-28
**Status:** Ready for planning

<domain>
## Phase Boundary

Complete boss AI desperate phase — implement `bossArenaAttack()` and `bossDesperateAttack()` with actual combat damage integration. Closes AI-03 gap (boss desperate phase not fully implemented). The boss behavior tree already references these actions when `hpBelowThreshold(0.3)` is met; this phase makes them deal real damage through the combat system.

</domain>

<decisions>
## Implementation Decisions

### Area 1: Boss Arena Attack Damage Integration
- `bossArenaAttack()` deals direct damage through Combat system + zone control AoE
- Pillar reposition is core to arena attack (breaks LOS behind arena pillar first)
- 1.5x base attack damage multiplier (arena attacks are telegraphed, avoidable)

### Area 2: Boss Desperate Attack Trigger Conditions
- Desperate phase triggers at HP < 30% (already in behavior tree condition `hpBelowThreshold`)
- Desperate attack usable once per boss battle (boss flag set after use, prevents re-trigger)
- Desperate attack ignores cover reduction (full damage, no cover mitigation)

### Area 3: Arena Geometry Dependency
- `bossArenaAttack()` requires arena geometry (`hasArenaGeometry` condition); falls back to regular attack if none
- If no arena geometry exists when desperate phase triggers, fall back to `bossDesperateAttack` directly
- Arena pillar reposition breaks enemy LOS from player temporarily (tactical reposition)

### Area 4: Desperate Attack Rate Limiting & State Persistence
- Desperate attack: once per battle (boss flag `desperateUsed` set after use)
- Desperate attack state persists across save/reload in `G.state.enemyAI` (can't reuse after reload)
- Arena attack: max once per 3 AI turns (rate limiting via `lastArenaAttackTurn` counter)

### OpenCode's Discretion
- Exact damage calculation formula (integration with existing Combat.damageDealt or similar)
- How the boss flag is stored on the enemy object vs G.state
- UI/toast feedback when desperate phase activates

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 92: Complete Boss AI Desperate Phase (Depends on: 89) — AI-03
- `.planning/milestones/v17.0-REQUIREMENTS.md` — AI-03

### Files Modified
- `src/systems/enemyAI.js` — `bossArenaAttack()`, `bossDesperateAttack()` damage integration; rate limiting; desperate state tracking

### Integration Points
- `src/systems/enemyAI.js` ↔ `src/scenes/combatScene.js` — combat damage application, behavior tree execution
- `src/systems/enemyAI.js` ↔ `src/engine/raycaster.js` — arena geometry check via `Rasterizer.raycaster.map`
- `src/systems/enemyAI.js` ↔ `src/systems/positioning.js` — zone control AoE via `PositioningSystem.createZoneControl`
- `src/systems/enemyAI.js` ↔ `src/systems/save.js` — AI state persistence (Phase 94 dependency)

### Contract Gates
- `node --test tests/*.test.js` — must remain green (699+ pass)
- `tools/check_ui_invariants.sh` — all checks passed
- `tools/verify_matrix.py --budget 6000` — 3 profiles clean

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `EnemyAI.serialize()` / `EnemyAI.deserialize()` exist at enemyAI.js:848-872 (not wired into combatScene lifecycle)
- `EnemyAI._instances` array tracks all enemy instances
- `PositioningSystem.createZoneControl()` — creates AoE zones with damagePerTick
- `Rasterizer.hasLineOfSight()` — LOS check for pillar reposition
- `Combat` system — existing damage application (to be used for direct boss damage)

### Established Patterns
- Systems use CommonJS `module.exports` + `window.Global` dual export
- Behavior tree: SEQUENCE/SELECTOR/CONDITION/ACTION nodes, executeTree() returns 'success'/'failure'/'running'
- Boss tree already references `bossArenaAttack` and `bossDesperateAttack` actions
- `checkMorale()` uses `retreatThreshold: 0.2` for non-boss enemy flee

### Integration Points
- `combatScene.update()` calls `EnemyAI.updateAll()` during enemy turns
- `combatScene.enter()` calls `EnemyAI.initEnemy()` per enemy
- `EnemyAI.buildBossTree()` — phase-based behavior tree with hpBelowThreshold → desperate attacks

</code_context>

<specifics>
## Specific Ideas

- Track `desperateUsed` flag per boss enemy instance to enforce once-per-battle
- Track `lastArenaAttackTurn` counter for arena attack rate limiting (max once per 3 AI turns)
- Store `G.state.enemyAI[zoneId]` with boss state for save/load persistence
- Add `tests/enemyAI.test.js` unit tests for behavior tree execution, boss attack damage, desperate phase trigger

</specifics>

<deferred>
## Deferred Ideas

- Dynamic light sources cast real shadows in 3D (LOS-05 deferred to future phase)
- Enemy navigation mesh for complex pathfinding (current uses simple step-toward)
- Multi-enemy flanking coordination (share flank positions, attack simultaneously)
- Enemy skill cooldowns and ability rotation within behavior tree

</deferred>

---
*Phase: 92-Complete-Boss-AI-Desperate-Phase*
*Context gathered: 2026-10-28*
