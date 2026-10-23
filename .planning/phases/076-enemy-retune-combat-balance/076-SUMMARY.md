# Phase 76 Summary — Enemy Retune & Combat Balance

**Phase:** 076 — Enemy Retune & Combat Balance
**Milestone:** v15.0 — Combat Balance & Early-Game Onboarding
**Date:** 2026-10-23
**Status:** Complete

## Overview

Rebalanced early combat in Aryavarta so the first 3-5 fights require skills, items, guard, or spirit beasts — no one-shot kills, meaningful enemy damage, and ailments that players feel. All changes stay in data/tuning constants; no combat-rule rewrites. Save-compatible vanilla Canvas architecture preserved.

## Changes Made

### src/data/enemies.js — Enemy retune
- **Bandit:** hp 30→74, str 8→12 (survives 2 hero melee hits; deals meaningful damage)
- **Rakshasa:** hp 55→70, str 12→14 (named boss not weaker than Bandit; survives 2 hits)
- **Wolf:** hp 25→40, str 9→11
- **Snake:** hp 22→35, str 6→8
- **Wild Boar:** hp 50→65, str 11→13

### src/systems/progression.js — Difficulty scaling fix
- `applyDifficulty()` now floors zone multiplier at 1.0 for `isBoss` enemies — named bosses are never down-scaled below trash-mob difficulty
- `createEnemyState()` no longer scales enemy stats down when player level < enemy minLvl — a level-1 player fighting a minLvl-6 Rakshasa no longer faces a pathetic 5-HP version

### src/data/items.js — Gandiva gating
- Gandiva base atk reduced from 12 to 8
- Full effectiveness (atk 12) only reached at weaponLvl 5+ via existing `_getEffectiveAtk` multiplier (1 + wLvl × 0.15)
- At weaponLvl 1, effective atk is 9 — significantly less dominant at level 1

### src/systems/combat.js — Ailment proc on basic attacks
- `performAttack()` applies attacker's innate ailment (e.g., Arjuna's Bleed/rakta) with 15% chance on basic attacks (no skill used)
- Skills with `ailment` property continue to apply as before

### tests/combat_balance.test.js — New contract tests
- 14 tests covering CBT-01 through CBT-06
- All 14 pass; full Node suite remains 661 pass / 0 fail

## Requirements Coverage

| REQ-ID | Requirement | Status |
|--------|-------------|--------|
| CBT-01 | Bandit survives at least 2 hero melee hits at level 1 | PASS |
| CBT-02 | Rakshasa survives at least 2 hero melee hits at level 1 | PASS |
| CBT-03 | `Progression.applyDifficulty()` does not down-scale named bosses below trash-mob difficulty | PASS |
| CBT-04 | Gandiva's full effectiveness gated behind weapon level or milestone | PASS |
| CBT-05 | Early enemy hit is meaningful (5–10% of player HP pool) | PASS |
| CBT-06 | Ailments (Bleed/Stun/Burn/Freeze) apply with noticeable frequency in early combat | PASS |

## Verification

- `node --test tests/combat_balance.test.js` — 14 passing
- `node --test tests/*.test.js` — 661 passing, 0 failing, 1 skipped (pre-existing)
- `tools/check_ui_invariants.sh` — all checks passed
- `grep -ri "firebase\|Firebase\|FIREBASE_" src/` — no matches (clean)
- `grep -ri "v1\.0" src/` — no stale version displays (clean)

## Files Modified

| File | Change Type |
|------|-------------|
| `src/data/enemies.js` | Modified — enemy HP/str retune |
| `src/systems/progression.js` | Modified — applyDifficulty boss floor, createEnemyState no-down-scale |
| `src/data/items.js` | Modified — Gandiva base atk 12→8 |
| `src/systems/combat.js` | Modified — basic attack ailment proc |
| `tests/combat_balance.test.js` | Created — 14 contract tests |

## Next Phase

Phase 77: Gold Economy & Early Item Costs (GLD-01–03) — Depends on Phase 76
