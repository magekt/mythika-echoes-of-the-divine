# Architecture Research

**Domain:** Combat balance tuning and early-game onboarding for a vanilla Canvas RPG.
**Researched:** 2026-10-23
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    Balance Data Layer (src/data/)               │
├─────────────────────────────────────────────────────────────────┤
│  heroes.js   enemies.js   items.js   classes.js                 │
│  (STR/HP/DEF) (enemy HP/XP/gold) (item costs) (class bonuses)   │
│  └─────────┴─────────┴─────────┴─────────┘                      │
│                              │                                   │
├─────────────────────────────────────────────────────────────────┤
│                    Combat Math Layer                            │
├─────────────────────────────────────────────────────────────────┤
│  src/engine/combat.js  src/systems/combat.js                    │
│  (performAttack, damage calc, ailments, reaction windows)       │
│                              │                                   │
├─────────────────────────────────────────────────────────────────┤
│                    Tutorial Layer                               │
├─────────────────────────────────────────────────────────────────┤
│  TourSystem.start('firstBattle')  →  scripted tutorial steps    │
│  (melee → Bleed skill → Guard → HP potion)                      │
│                              │                                   │
└─────────────────────────────────────────────────────────────────┘
│  UI (immediate-mode Canvas)  SaveSystem (localStorage)          │
│  R.colors/R.fonts/R.radius       SaveSystem.hydrate/migrate     │
└─────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| `src/data/heroes.js` | Hero base stats (HP, STR, MAG, AGI, DEF), skills, ailments | Data constants; consumed by `createHeroState` |
| `src/data/enemies.js` | Enemy base stats, XP, gold, minLvl, abilities | Data constants; consumed by `createEnemyState` |
| `src/data/items.js` | Item costs, rarities, consumables | Data constants; consumed by `Economy` |
| `src/data/classes.js` | Class start bonuses, elite class bonuses | Data constants; consumed by character creation |
| `src/engine/combat.js` | Combat math: `performAttack`, damage, reaction windows | Authority for combat numbers; read-only consumers |
| `TourSystem` | Guided tutorial flow | `TourSystem.start('firstBattle')`; steps with toasts |
| `SaveSystem` | Save persistence/migration | `SaveSystem.hydrate()`; balance changes must not break saves |

## Recommended Project Structure

```
src/
├── data/
│   ├── heroes.js       # balance: hero stats, skills, ailments
│   ├── enemies.js      # balance: enemy HP, STR, XP, gold, minLvl
│   ├── items.js        # balance: item costs, rarities, consumables
│   ├── classes.js      # balance: class start/elite bonuses
│   └── ...             # existing data (untouched unless balance-related)
├── engine/
│   ├── combat.js       # combat math authority (do not rewrite rules)
│   └── game.js         # G, rAF loop, gScene (untouched)
└── scenes/
    └── combatScene.js  # combat UI (uses Combat authority; no rule changes)
tests/
└── *.test.js           # balance regression tests (647/0 baseline)
```

### Structure Rationale

- `src/data/**` is the single balance seam — all tuning happens here, not in engine code.
- `src/engine/combat.js` owns combat math authority; scenes consume it read-only.
- `TourSystem` owns tutorial flow; the first-battle script hooks into it.
- Tests live in `tests/*.test.js` and must stay green (647/0) after any balance change.

## Architectural Patterns

### Pattern 1: Data-Driven Balance (tuning seam)

**What:** All combat-relevant numbers live in `src/data/*.js` as constants; engine code reads them at runtime.

**When to use:** Any balance change (enemy HP, gold rewards, XP per kill, item costs).

**Trade-offs:** Requires editing data + engine together; cannot tune at runtime without a reload. Prevents scattering balance logic across the codebase.

### Pattern 2: Combat Authority (read-only consumers)

**What:** `src/engine/combat.js` (`Combat.performAttack`, damage calculation, ailment application) is the single authority; `combatScene.js` and other scenes call it but never reimplement combat math.

**When to use:** All combat damage/ailment/reaction logic.

**Trade-offs:** Centralizes combat rules; scenes cannot introduce ad-hoc damage formulas. Preserves the stable combat math contract (REQ-024).

### Pattern 3: Guided Tutorial via TourSystem

**What:** `TourSystem.start('firstBattle')` drives a sequence of scripted steps with toasts and UI hints; each step gates on player action.

**When to use:** First-battle tutorial teaching melee, Bleed skill, Guard, HP potion.

**Trade-offs:** Reuses existing tour infrastructure; must not break existing tour flow for non-first-battle cases.

## Data Flow

### Balance Change Flow

```
[Edit src/data/enemies.js: enemy HP/damage/gold/XP]
    ↓
[Edit src/data/heroes.js: hero STR/DEF if needed]
    ↓
[node --test tests/*.test.js] → 647/0 required
    ↓
[tools/check_ui_invariants.sh] → clean required
    ↓
[Manual play test: first battle feels meaningful, not one-shot]
    ↓
[Commit balance change]
```

### Tutorial Flow

```
[New game → characterCreate → ashram → travelMap → zoneExploration]
    ↓
[TourSystem.start('firstBattle') on first combat entry]
    ↓
[Step 1: Toast "Use Gandiva Shot (Bleed)" → player uses skill]
    ↓
[Step 2: Toast "Guard against the counter" → player guards]
    ↓
[Step 3: Toast "Use HP Potion when low" → player uses item]
    ↓
[Tutorial complete; normal combat resumes]
```

### State Management

- Save state remains in `src/systems/save.js` (localStorage); balance data changes must not alter save shape.
- `R.reducedMotion()` respected across tutorial toasts and combat FX; no per-frame allocations.

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| Single developer, local balance tuning | Edit `src/data/` constants; run `node --test` + manual play test |
| Multiple balance iterations | Keep a `src/data/` diff; each change validated against 647/0 suite |

### Scaling Priorities

1. **First bottleneck:** Combat math contract — balance changes must not break `Combat.performAttack` or `REQ-024` readability bands.
2. **Second bottleneck:** Save compatibility — balance data changes must not alter `SaveSystem` save shape.

## Anti-Patterns

### Anti-Pattern 1: Hardcoding combat values in engine code

**What people do:** Putting enemy HP, damage multipliers, or XP values directly in `src/engine/combat.js` or `src/systems/combat.js`.

**Why it's wrong:** Scatters balance logic; makes retuning risky; breaks the data seam; engine changes are harder to test in isolation.

**Do this instead:** Keep all balance numbers in `src/data/*.js`; engine code reads them as parameters.

### Anti-Pattern 2: Rewriting combat rules for balance

**What people do:** Changing `Combat.performAttack` damage formula, adding new stats, or altering combat flow to "fix" balance.

**Why it's wrong:** Breaks the stable combat math contract; invalidates existing combat tests (REQ-024 readability bands); high regression risk.

**Do this instead:** Tune constants in `src/data/`; keep combat rules unchanged.

### Anti-Pattern 3: Tutorial as separate UI layer

**What people do:** Building a new tutorial UI system instead of reusing `TourSystem`.

**Why it's wrong:** Adds dependency surface; duplicates existing tour infrastructure; inconsistent with v10.0/v11.0 UI.Component foundations.

**Do this instead:** Hook the first-battle script into `TourSystem.start('firstBattle')`.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| None | — | Firebase removed; offline/localStorage only; no network calls in balance tuning |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `src/data/*.js` ↔ `src/engine/combat.js` | Data constants passed as parameters | Combat reads balance data; does not modify it |
| `TourSystem` ↔ `combatScene.js` | Tutorial steps gate on combat events | Tutorial uses existing combat UI; no new drawing |
| `SaveSystem` ↔ balance data | Save shape unaffected by balance constants | Balance changes must not alter save schema |

## Sources

- `AGENTS.md` — Runtime Contracts, Verification, Data and Integration Constraints.
- `.planning/Balance-And-Corrective.md` — balance correctives (B-1 through B-6).
- `src/data/heroes.js`, `src/data/enemies.js`, `src/data/items.js`, `src/data/classes.js` — balance data sources.
- `src/engine/combat.js` — combat math authority.

---
*Architecture research for: combat balance & early-game onboarding*
*Researched: 2026-10-23*
