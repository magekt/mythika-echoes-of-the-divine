# Phase 77 Summary — Gold Economy & Early Item Costs

**Phase:** 077 — Gold Economy & Early Item Costs
**Milestone:** v15.0 — Combat Balance & Early-Game Onboarding
**Date:** 2026-10-23
**Status:** Complete

## Overview

Rebalanced early-game gold economy so players can afford early equipment upgrades and consumables without excessive grinding. Increased early combat gold rewards, reduced HP potion cost, and guaranteed equipment drops from the first 2-3 kills in a zone. All changes stay in data/tuning constants; no combat-rule rewrites. Save-compatible vanilla Canvas architecture preserved.

## Changes Made

### src/data/enemies.js — Gold reward increases
- **Bandit:** gold 5→12
- **Wolf:** gold 3→10
- **Snake:** gold 4→10
- **Wild Boar:** gold 4→10
- **Giant Spider:** gold 6→12

### src/data/items.js — Potion cost + loot guarantee
- **HP Potion:** cost 15→10 (more affordable early consumable)
- **generateLoot():** accepts `guaranteed` parameter; when true, drop chance is 1.0 instead of 0.35

### src/systems/combat.js — Kill tracking
- **G.state.zoneKillCount:** New object tracking kills per zone
- **Incremented in combatScene.endBattle()** when an enemy dies
- **Passed to generateLoot()** as `guaranteed` for first 3 kills in a zone

### tests/gold_economy.test.js — New contract tests
- 8 tests covering GLD-01 through GLD-03
- All 8 pass; full Node suite remains 669 pass / 0 fail

## Requirements Coverage

| REQ-ID | Requirement | Status |
|--------|-------------|--------|
| GLD-01 | Early combat gold rewards increased to 10–15g per kill | PASS |
| GLD-02 | HP Potion cost reduced to 8–10g | PASS |
| GLD-03 | Guaranteed equipment drop from the first 2-3 kills | PASS |

## Verification

- `node --test tests/gold_economy.test.js` — 8 passing
- `node --test tests/*.test.js` — 669 passing, 0 failing, 1 skipped (pre-existing)
- `tools/check_ui_invariants.sh` — all checks passed

## Files Modified

| File | Change Type |
|------|-------------|
| `src/data/enemies.js` | Modified — early enemy gold values increased |
| `src/data/items.js` | Modified — hpPotion cost 15→10; generateLoot guaranteed parameter |
| `src/systems/combat.js` | Modified — zone kill count tracking, guaranteed drop for first 3 kills |
| `tests/gold_economy.test.js` | Created — 8 contract tests |

## Next Phase

Phase 78: XP Curve & Leveling (XP-01–04) — Depends on Phase 76
