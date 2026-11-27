# Phase 92: Complete Boss AI Desperate Phase — Summary

**Completed:** 2026-10-28  
**Milestone:** v17.0 3D Gameplay Systems  
**Phase:** 92 — Complete Boss AI Desperate Phase  
**Depends on:** 89  
**Goal:** AI-03 — implement bossArenaAttack() and bossDesperateAttack() with actual combat damage integration. Closes boss desperate phase gap.

## What Was Delivered

### `src/systems/enemyAI.js` — Boss AI desperate phase implementation

**AI-03: Boss arena attack (`bossArenaAttack`)**
- Direct damage to target hero via `Combat.performEnemyAbility(enemy, target, { name: 'arena_attack', dmg: 1.5 })` — 1.5x base attack damage
- Keeps existing arena pillar reposition logic (breaks LOS behind pillar when no LOS to target)
- Keeps existing zone control AoE via `PositioningSystem.createZoneControl()` (2 radius, 'boss_aoe', 4 duration, damagePerTick 8, slow 0.5)
- Rate limited: max once per 3 AI turns via `enemy.ai.lastArenaAttackTurn` counter

**AI-03: Boss desperate attack (`bossDesperateAttack`)**
- Direct damage to target hero via `Combat.performEnemyAbility(enemy, target, { name: 'desperate_attack', dmg: 2.0 })` — 2.0x base attack damage, ignores cover reduction
- Keeps existing desperate AoE burst via `PositioningSystem.createZoneControl()` (3 radius, 'desperate_aoe', 2 duration, damagePerTick 15)
- Once per battle: `enemy.ai.desperateUsed` flag prevents re-trigger
- Triggers at HP < 30% (already in behavior tree `hpBelowThreshold` condition)

**AI state persistence (`serialize`/`deserialize`)**
- `EnemyAI.serialize()` now includes `desperateUsed` flag per enemy
- `EnemyAI.deserialize()` now restores `desperateUsed` from saved data
- `enemy.ai.desperateUsed` initialized to `false` in `initEnemy()`
- `enemy.ai.turnCount` initialized to `0` and incremented each `updateAll()` call
- `enemy.ai.lastArenaAttackTurn` tracks arena attack timing for rate limiting

### `src/scenes/combatScene.js` — AI state persistence wiring

- `enter()`: Calls `EnemyAI.deserialize(G.state.enemyAI)` to restore AI state from save; initializes `G.state.enemyAI = {}` if not present
- `update()`: Calls `G.state.enemyAI = EnemyAI.serialize()` after `EnemyAI.updateAll()` to persist AI state each enemy turn

### `tests/enemyAI.test.js` — 12 unit tests

- bossArenaAttack direct damage (1.5x multiplier)
- bossArenaAttack rate limiting (once per 3 turns)
- bossDesperateAttack direct damage (2.0x multiplier)
- bossDesperateAttack once-per-battle flag
- serialize/deserialize round-trip with desperateUsed flag
- Behavior tree: buildBossTree, checkMorale (boss/non-boss)

## Verification

- `node --check src/systems/enemyAI.js` — passes
- `node --check src/scenes/combatScene.js` — passes
- `node --test tests/enemyAI.test.js` — 12 pass / 0 fail
- `node --test tests/*.test.js` — 711 pass / 1 fail (1 pre-existing failure in layout_harness.test.js, unrelated)
- `tools/check_ui_invariants.sh` — clean (106 files, 31 systems)

## Decisions Captured (from CONTEXT.md)

- bossArenaAttack: direct damage + zone control AoE, pillar reposition required, 1.5x multiplier
- bossDesperateAttack: HP < 30% trigger, once per battle, ignores cover reduction, 2.0x multiplier
- Arena geometry required; fallback to desperate attack if no arena geometry
- Desperate attack state persists across save/reload in G.state.enemyAI
- Arena attack max once per 3 AI turns

---
*Phase: 92-Complete-Boss-AI-Desperate-Phase*
*Summary generated: 2026-10-28*
