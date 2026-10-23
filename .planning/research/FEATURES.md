# Feature Research

**Domain:** Combat balance tuning and early-game onboarding for a vanilla Canvas RPG.
**Researched:** 2026-10-23
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| First combat is winnable but not trivial | Players need to learn systems without being steamrolled or bored | MEDIUM | Balance Bandit/Rakshasa so they survive 2–3 hero hits |
| Clear teaching of skills, ailments, Guard, potions | Combat depth (Bleed, Guard, reaction windows, beasts) exists but is invisible early | MEDIUM | Scripted first-battle tutorial via TourSystem |
| Predictable gold/XP progression | Players can plan gear purchases and leveling | LOW | Tune gold rewards and XP curve in `src/data/enemies.js` |
| Save-compatible balance changes | Existing saves must not break | LOW | Edit data constants only; no save-shape changes |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Mythology-themed combat tutorial (Bleed, Guard, beast skills) | Distinguishes Mythika from generic idle RPGs | MEDIUM | Reuse TourSystem + existing encounter UI |
| Data-driven balance constants | Rapid retuning without code changes | LOW | `src/data/` files are the balance seam |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| New zones or enemies for early game | More content feels better | Breaks "no new zones" constraint; delays balance fixes | Re-tune existing Aryavarta enemies instead |
| Combat-rule rewrite (new stats, new damage formula) | Perceived depth | Breaks stable combat math contract; invalidates existing tests | Tune constants in `src/data/`, not rules |
| Gear shop / vendor | Deterministic gear progression | Adds UI + economy surface; out of scope | Guaranteed early equipment drops via loot |

## Feature Dependencies

```
Balance constants (src/data/*.js)
    └──requires──> Combat math (src/engine/combat.js, src/systems/combat.js)
                       └──requires──> Tutorial TourSystem (first-battle script)
```

### Dependency Notes

- **Balance constants require combat math:** Enemy HP/damage and hero STR/DEF are consumed by combat; tune `src/data/` and combat together, then verify with `node --test`.
- **Tutorial requires TourSystem:** `TourSystem.start('firstBattle')` already exists; the tutorial script must hook into it without breaking existing tour flow.

## MVP Definition

### Launch With (v1)

- [ ] Aryavarta enemies retuned (Bandit/Rakshasa survive 2–3 hits; named boss not weaker than trash)
- [ ] First-battle tutorial scripted (melee → Bleed skill → Guard → HP potion)
- [ ] Early gold rewards increased (10–15g/kill) or zone-clear gold bonus added
- [ ] Level 1→2 XP raised (~100 XP); per-kill XP reduced to 15–20
- [ ] Node suite 647/0 + UI invariants clean after changes

### Add After Validation (v1.x)

- [ ] Guaranteed early equipment drop (first 2–3 kills)
- [ ] Percentage-based zone-progress HP rewards (replace flat +HP)
- [ ] Early enemy ailment frequency increased (teach Bleed/Stun/Burn management)

### Future Consideration (v2+)

- [ ] Gear shop / vendor UI
- [ ] New early-game zones or enemy types

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Enemy retune (Aryavarta) | HIGH | MEDIUM | P1 |
| First-battle tutorial | HIGH | MEDIUM | P1 |
| Gold reward increase | MEDIUM | LOW | P2 |
| XP curve flattening | MEDIUM | LOW | P2 |
| Zone-progress HP reward change | LOW | LOW | P3 |
| Guaranteed early equipment drop | MEDIUM | MEDIUM | P3 |

## Competitor Feature Analysis

| Feature | Competitor A | Competitor B | Our Approach |
|---------|--------------|--------------|--------------|
| Tutorial combat | Scripted first fight | Unlocked gradually | Scripted first battle via TourSystem + existing encounter UI |
| Balance transparency | Hidden formulas | Patch notes only | Data-driven constants in `src/data/` (editable, testable) |

## Sources

- `.planning/Balance-And-Corrective.md` — observed balance issues (B-1 through B-6) and correctives.
- `src/data/heroes.js`, `src/data/enemies.js`, `src/data/items.js`, `src/data/classes.js` — balance data sources.
- `AGENTS.md` — verification contract (Node suite, UI invariants).

---
*Feature research for: combat balance & early-game onboarding*
*Researched: 2026-10-23*
