# Phase 78 Verification Report — XP Curve & Leveling

**Phase:** 078 — XP Curve & Leveling
**Date:** 2026-10-23
**Milestone:** v15.0 — Combat Balance & Early-Game Onboarding

## Verification Results

### Requirement Coverage

| REQ-ID | Requirement | Status | Evidence |
|--------|-------------|--------|----------|
| XP-01 | ~100 XP required for level 2 | PASS | xpForLevel(1) = 100 |
| XP-02 | ~150 XP required for level 3 | PASS | xpForLevel(2) = 150 |
| XP-03 | Per-kill XP reduced to 15-20 for zone-1 mobs | PASS | Bandit 30→15, Wolf 40→15, Snake 44→15, Wild Boar 36→15, Giant Spider 50→15 |
| XP-04 | 35+ XP reserved for bosses/mini-bosses | PASS | Rakshasa 80, dragonEmerald 200, etc. |

### Test Results

```
node --test tests/xp_curve.test.js
  ✔ 8 passing, 0 failing

node --test tests/*.test.js
  ✔ 677 passing, 0 failing, 1 skipped (pre-existing)

tools/check_ui_invariants.sh
  ✔ All checks passed
```

### Files Changed

| File | Change |
|------|--------|
| `src/systems/progression.js` | xpForLevel(1): 40→100; xpForLevel(2): ~103→150 |
| `src/data/enemies.js` | Bandit 30→15, Wolf 40→15, Snake 44→15, Wild Boar 36→15, Giant Spider 50→15 |
| `tests/xp_curve.test.js` | New: 8 contract tests covering XP-01 through XP-04 |

## Verification Summary

All 4 requirements (XP-01 through XP-04) are satisfied:
- Level 2 requires ~100 XP (was 40)
- Level 3 requires ~150 XP (was ~103)
- Zone-1 mob XP reduced to 15-20 (was 30-50)
- Boss/mini-boss XP remains 35+ (Rakshasa 80, etc.)

Save compatibility is preserved — no save shape changes (XP values are data, not save schema). Vanilla Canvas architecture maintained.
