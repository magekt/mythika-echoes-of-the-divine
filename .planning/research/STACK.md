# Stack Research

**Domain:** Combat balance tuning and early-game onboarding for a vanilla JavaScript, immediate-mode Canvas 2D RPG (Mythika: Echoes of the Divine).
**Researched:** 2026-10-23
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Vanilla JavaScript (ES6) | ES2019+ | Game logic, balance constants, combat math | Project architecture contract — no frameworks, bundlers, or ES modules; immediate-mode Canvas global namespace |
| HTML5 Canvas 2D | Native | Rendering and damage/element FX | Already the project's renderer; zero new dependency |
| localStorage | Web API | Save persistence for XP/gold/inventory state | Canonical persistence (Firebase removed in v13.0) |
| Node.js `node --test` | Node 20+ | Balance regression tests | Built-in test runner; contract gate before any balance change ships |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| None new | — | — | This milestone adds no runtime dependencies; balance is tuned via data constants in `src/data/` |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| `node --test tests/*.test.js` | Contract-level test suite | Must stay 647/0 after balance changes |
| `tools/check_ui_invariants.sh` | Source syntax + UI script-loading invariants | Pre-change gate |
| `src/data/heroes.js`, `src/data/enemies.js`, `src/data/items.js`, `src/data/classes.js` | Balance data sources | Edit these for tuning; no new files needed |

## Installation

```bash
# No new dependencies. Verify existing toolchain:
node --version
node --test tests/*.test.js   # expect 647/0 baseline before changes
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Data-driven balance constants in `src/data/*.js` | Hardcoded combat formulas in `src/engine/` | Never — data files are the established balance seam; engine changes risk breaking script-order contracts |
| Vanilla JS `node --test` | Vitest/Jest | Only if the project migrates off Node's built-in runner; current contract uses `node --test` |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Firebase / cloud-save | Removed in v13.0; offline/localStorage canonical | localStorage (already sole persistence) |
| Frontend framework / bundler / ES modules | Breaks `index.html` script-order contract | Vanilla JS, immediate-mode Canvas, global namespace |
| New runtime test framework | Adds dependency for a balance-tuning milestone | `node --test` (already green) |
| WebGL / particle system | Breaks Canvas 2D contract + performance budget | Canvas 2D; bounded existing FX only |

## Stack Patterns by Variant

**If adding new balance-relevant data:**
- Add to existing `src/data/` files (`heroes.js`, `enemies.js`, `items.js`, `classes.js`) rather than creating new data modules — preserves the established data seam and import order in `index.html`.

**If a new tutorial UI is needed:**
- Use existing `UI.Component` factory + mixins (`mixinRender`, `mixinUpdate`, `mixinContains`) rather than ad-hoc drawing — consistent with v10.0/v11.0 foundations.

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| `src/data/*` balance constants | `src/engine/combat.js`, `src/systems/combat.js` | Tuning constants are consumed by combat math; edit together |
| `node --test` | Node 20+ | Built-in; matches AGENTS.md verification command |

## Sources

- `AGENTS.md` (repo root) — Runtime Contracts, Verification, Data and Integration Constraints.
- `.planning/Balance-And-Corrective.md` — observed balance issues and correctives.
- `src/data/heroes.js`, `src/data/enemies.js`, `src/data/items.js`, `src/data/classes.js` — balance data sources.

---
*Stack research for: combat balance & early-game onboarding*
*Researched: 2026-10-23*
