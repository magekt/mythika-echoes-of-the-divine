# Phase 77 Verification Report — Gold Economy & Early Item Costs

**Phase:** 077 — Gold Economy & Early Item Costs
**Date:** 2026-10-23
**Milestone:** v15.0 — Combat Balance & Early-Game Onboarding

## Verification Results

### Requirement Coverage

| REQ-ID | Requirement | Status | Evidence |
|--------|-------------|--------|----------|
| GLD-01 | Early combat gold rewards increased to 10–15g per kill | PASS | Bandit 5→12, Wolf 3→10, Snake 4→10, Wild Boar 4→10, Giant Spider 6→12 |
| GLD-02 | HP Potion cost reduced to 8–10g | PASS | hpPotion cost 15→10 |
| GLD-03 | Guaranteed equipment drop from first 2-3 kills | PASS | generateLoot accepts guaranteed param; kill tracking in combatScene.endBattle() |

### Test Results

```
node --test tests/gold_economy.test.js
  ✔ 8 passing, 0 failing

node --test tests/*.test.js
  ✔ 669 passing, 0 failing, 1 skipped (pre-existing)

tools/check_ui_invariants.sh
  ✔ All checks passed
```

### Files Changed

| File | Change |
|------|--------|
| `src/data/enemies.js` | Bandit gold 5→12, Wolf 3→10, Snake 4→10, Wild Boar 4→10, Giant Spider 6→12 |
| `src/data/items.js` | hpPotion cost 15→10; generateLoot accepts `guaranteed` parameter |
| `src/systems/combat.js` | Zone kill count tracked in G.state.zoneKillCount; incremented in endBattle(); passed to generateLoot as guaranteed for first 3 kills |
| `tests/gold_economy.test.js` | New: 8 contract tests covering GLD-01 through GLD-03 |

## Verification Summary

All 3 requirements (GLD-01 through GLD-03) are satisfied:
- Early combat gold rewards increased to 10-15g per kill (Bandit 12g, Wolf 10g, Snake 10g, Wild Boar 10g, Giant Spider 12g)
- HP Potion cost reduced from 15g to 10g
- First 3 kills in a zone guarantee equipment drop (guaranteed parameter passed to generateLoot)
- Kill tracking implemented via G.state.zoneKillCount, incremented in combatScene.endBattle()

Save compatibility is preserved — no save shape changes (zoneKillCount is new but gracefully initialized with `|| {}`).
