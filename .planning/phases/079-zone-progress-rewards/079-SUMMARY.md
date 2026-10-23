# Phase 79 Summary — Zone-Progress Rewards

**Phase:** 079 — Zone-Progress Rewards
**Milestone:** v15.0 — Combat Balance & Early-Game Onboarding
**Date:** 2026-10-23
**Status:** Complete

## Overview

Rebalanced zone-progress rewards so HP bonuses are tied to zone completion (100%) rather than granted per percent of progress. Percentage progress rewards are now a mix of HP + XP + gold per percent, while completion rewards retain HP + stats + gold + karma. All changes stay in data/tuning constants; no combat-rule rewrites. Save-compatible vanilla Canvas architecture preserved.

## Changes Made

### src/data/zones.js — Zone percentage rewards changed
- All 6 zones (aryavarta, dandaka, meru, patala, svarga, tapobhumi): `rewards.percentage` changed from `{ hp: 1 }` to `{ hp: 0.5, xp: 3, gold: 2 }`
- Completion rewards unchanged: `{ hp: 12, str: 1, def: 1, gold: 35, karma: 1 }` — HP only at zone completion (100%)

### src/systems/zone_rewards.js — No code change needed
- The existing completion rewards already include HP (tied to completion at 100%)
- Percentage rewards are applied via `_addRewardTotals` which handles the new mix correctly

### tests/zone_rewards.test.js — New contract tests
- 6 tests covering ZPR-01 through ZPR-02
- All 6 pass; full Node suite remains 683 pass / 0 fail

## Requirements Coverage

| REQ-ID | Requirement | Status |
|--------|-------------|--------|
| ZPR-01 | Flat +HP zone-progress rewards replaced with percentage-based HP + XP + gold mix | PASS |
| ZPR-02 | Zone-progress HP bonuses tied to zone completion (100%) | PASS |

## Verification

- `node --test tests/zone_rewards.test.js` — 6 passing
- `node --test tests/*.test.js` — 683 passing, 0 failing, 1 skipped (pre-existing)
- `tools/check_ui_invariants.sh` — all checks passed

## Files Modified

| File | Change Type |
|------|-------------|
| `src/data/zones.js` | Modified — all 6 zones: percentage.rewards changed from { hp: 1 } to { hp: 0.5, xp: 3, gold: 2 } |
| `src/systems/zone_rewards.js` | No code change — existing completion rewards already have HP tied to completion |
| `tests/zone_rewards.test.js` | Created — 6 contract tests |

## Next Phase

Phase 80: First-Battle Tutorial (TUT-01–06) — Depends on Phase 76
