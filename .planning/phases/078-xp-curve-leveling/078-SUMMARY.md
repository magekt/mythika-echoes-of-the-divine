# Phase 78 Summary — XP Curve & Leveling

**Phase:** 078 — XP Curve & Leveling
**Milestone:** v15.0 — Combat Balance & Early-Game Onboarding
**Date:** 2026-10-23
**Status:** Complete

## Overview

Rebalanced XP progression so leveling feels earned rather than automatic after 2 kills. Increased XP required for levels 2 and 3, reduced per-kill XP for zone-1 mobs to 15-20, and ensured bosses/mini-bosses give 35+ XP. All changes stay in data/tuning constants; no combat-rule rewrites. Save-compatible vanilla Canvas architecture preserved.

## Changes Made

### src/systems/progression.js — XP curve rebalance
- **xpForLevel(1):** 40 → 100 (level 2 requires ~100 XP)
- **xpForLevel(2):** ~103 → 150 (level 3 requires ~150 XP)

### src/data/enemies.js — Zone-1 mob XP reduction
- **Bandit:** 30→15
- **Wolf:** 40→15
- **Snake:** 44→15
- **Wild Boar:** 36→15
- **Giant Spider:** 50→15
- **Rakshasa:** 80 (unchanged — boss XP already 35+)

### tests/xp_curve.test.js — New contract tests
- 8 tests covering XP-01 through XP-04
- All 8 pass; full Node suite remains 677 pass / 0 fail

## Requirements Coverage

| REQ-ID | Requirement | Status |
|--------|-------------|--------|
| XP-01 | ~100 XP required for level 2 | PASS |
| XP-02 | ~150 XP required for level 3 | PASS |
| XP-03 | Per-kill XP reduced to 15-20 for zone-1 mobs | PASS |
| XP-04 | 35+ XP reserved for bosses/mini-bosses | PASS |

## Verification

- `node --test tests/xp_curve.test.js` — 8 passing
- `node --test tests/*.test.js` — 677 passing, 0 failing, 1 skipped (pre-existing)
- `tools/check_ui_invariants.sh` — all checks passed

## Files Modified

| File | Change Type |
|------|-------------|
| `src/systems/progression.js` | Modified — xpForLevel(1) 40→100, xpForLevel(2) ~103→150 |
| `src/data/enemies.js` | Modified — zone-1 mob XP reduced to 15-20 |
| `tests/xp_curve.test.js` | Created — 8 contract tests |

## Next Phase

Phase 79: Zone-Progress Rewards (ZPR-01–02) — Depends on Phase 76
