# Project Research Summary

**Project:** Mythika: Echoes of the Divine
**Domain:** Combat balance tuning and early-game onboarding for a vanilla Canvas RPG.
**Researched:** 2026-10-23
**Confidence:** HIGH

## Executive Summary

v15.0 is a combat balance & early-game onboarding milestone, not a feature-expansion milestone. The stack is unchanged: vanilla JavaScript, immediate-mode Canvas 2D, localStorage/PWA persistence, Firebase fully removed. Balance lives in `src/data/*.js` (heroes, enemies, items, classes) as data constants consumed by `src/engine/combat.js` — the single combat-math authority. The recommended approach is data-driven retuning (enemy HP/damage/gold/XP, hero starting stats, item costs, XP curve) plus a scripted first-battle tutorial via `TourSystem.start('firstBattle')`, gated by the existing contract: `node --test` 647/0 + `check_ui_invariants.sh` clean before any manual play test. Key risk is breaking the stable combat math contract (REQ-024) or save compatibility; both are mitigated by editing data constants only and running the full suite after each change.

## Key Findings

### Recommended Stack

Summary from STACK.md — no new dependencies; balance tuned via existing `src/data/` files.

**Core technologies:**
- Vanilla JavaScript (ES2019+): game logic and balance constants; project architecture contract.
- HTML5 Canvas 2D: rendering; zero new dependency.
- localStorage: sole persistence; balance changes must not alter save shape.
- Node.js `node --test`: balance regression tests; contract gate (647/0 baseline).

### Expected Features

Summary from FEATURES.md.

**Must have (table stakes):**
- First combat winnable but not trivial — enemies survive 2–3 hero hits.
- Clear teaching of skills, ailments, Guard, potions via scripted first-battle tutorial.
- Predictable gold/XP progression — tune in `src/data/enemies.js`.
- Save-compatible balance changes — data constants only; no save-shape changes.

**Should have (competitive):**
- Mythology-themed combat tutorial (Bleed, Guard, beast skills).
- Data-driven balance constants for rapid retuning.

**Defer (v2+):**
- Gear shop / vendor UI.
- New early-game zones or enemy types.

### Architecture Approach

Summary from ARCHITECTURE.md — one paragraph.

The balance tuning seam is `src/data/*.js` (heroes, enemies, items, classes) feeding `src/engine/combat.js` as the combat-math authority; scenes consume it read-only. `TourSystem.start('firstBattle')` drives the tutorial. Save state stays in `src/systems/save.js` (localStorage); balance data must not alter save shape.

**Major components:**
1. `src/data/heroes.js` — hero base stats, skills, ailments.
2. `src/data/enemies.js` — enemy HP, STR, XP, gold, minLvl, abilities.
3. `src/data/items.js` — item costs, rarities, consumables.
4. `src/data/classes.js` — class start/elite bonuses.
5. `src/engine/combat.js` — combat math authority (`performAttack`, damage, ailments, reactions).
6. `TourSystem` — guided tutorial flow.

### Critical Pitfalls

Top items from PITFALLS.md.

1. **One-shot early combat (B-1/B-6)** — retune Aryavarta enemy HP/damage so they survive 2–3 hits; named boss not weaker than trash; early hit meaningful (5–10% of HP).
2. **Gold economy constricted (B-2)** — increase kill rewards to 10–15g/kill or add zone-clear bonus; reduce potion cost; guaranteed early equipment drop.
3. **Front-loaded XP curve (B-3)** — ~100 XP for level 2; ~150 for level 3; per-kill XP 15–20 for zone-1 mobs.
4. **Zone-progress HP inflation (B-4)** — replace flat +HP with percentage-based or completion-gated bonuses.
5. **No combat tutorial (B-5)** — script first battle via TourSystem: melee → Bleed → Guard → HP potion.
6. **Combat contract broken** — tune data constants only; `src/engine/combat.js` rules unchanged; REQ-024 bands pass.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 76: Enemy Retune & Combat Balance (B-1, B-6)
**Rationale:** Must come first — one-shot triviality is the highest-impact balance issue and blocks all later play testing. Establishes meaningful early combat before tutorial or economy tuning.
**Delivers:** Aryavarta enemies (Bandit/Rakshasa) retuned to survive 2–3 hero hits; `Progression.applyDifficulty()` re-tuned so named boss not weaker than trash; early enemy hit meaningful (5–10% of HP); Gandiva full effectiveness gated behind weapon level/milestone.
**Addresses:** B-1 (one-shot triviality), B-6 (enemy damage negligible).
**Avoids:** Combat-contract-broken pitfall; save-shape-corruption pitfall.

### Phase 77: Gold Economy & Early Item Costs (B-2)
**Rationale:** Independent of combat tuning; low cost, high confidence. Makes early gear upgrades affordable so progression feels earned.
**Delivers:** Early combat gold rewards 10–15g/kill or zone-clear gold bonus; HP Potion cost reduced to 8–10g or starting gold increased to 100; guaranteed equipment drop from first 2–3 kills.
**Addresses:** B-2 (gold economy constricted).
**Avoids:** None specific.

### Phase 78: XP Curve & Leveling (B-3)
**Rationale:** Independent tuning; prevents players from outleveling Aryavarta after 2 trivial fights.
**Delivers:** ~100 XP required for level 2; ~150 for level 3; per-kill XP reduced to 15–20 for zone-1 mobs; 35+ XP reserved for bosses/mini-bosses.
**Addresses:** B-3 (front-loaded XP curve).
**Avoids:** None specific.

### Phase 79: Zone-Progress Rewards (B-4)
**Rationale:** Independent tuning; stops HP from inflating faster than enemy damage.
**Delivers:** Flat +HP progress rewards replaced with percentage-based HP or HP + XP + gold mix; zone-progress HP bonuses capped or tied to zone completion (100%).
**Addresses:** B-4 (zone-progress HP inflation).
**Avoids:** None specific.

### Phase 80: First-Battle Tutorial (B-5)
**Rationale:** Requires meaningful combat (Phase 76) so the tutorial teaches real decisions, not one-shot mechanics. Last because it depends on tuned combat.
**Delivers:** Scripted first battle via `TourSystem.start('firstBattle')`: force Gandiva Shot (Bleed), then Guard against a telegraphed attack, then use an HP potion; systems unlocked progressively (skills fight 2, items fight 3, beast fight 4) with tutorial toasts.
**Addresses:** B-5 (no combat tutorial).
**Avoids:** Tutorial-as-separate-UI-layer pitfall; per-frame-allocation trap.

### Phase Ordering Rationale

- Phase 76 first because all later phases (tutorial, economy validation) depend on meaningful combat.
- Phases 77–79 are independent, low-cost data retunes; run them in any order after 76.
- Phase 80 last because the tutorial must teach decisions that matter in tuned combat.
- Ordering avoids the combat-contract-broken, save-shape-corruption, tutorial-as-separate-UI, and per-frame-allocation pitfalls identified in research.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 76:** Enemy HP/damage tuning is play-test dependent; numbers may need iteration based on manual combat feel.
- **Phase 80:** Tutorial scripting via TourSystem may require understanding existing tour flow to avoid breaking non-first-battle cases.

Phases with standard patterns (skip research-phase):
- **Phase 77:** Straightforward data constant edits (gold rewards, item costs); established pattern from v13.0 data-driven balance.
- **Phase 78:** Straightforward data constant edits (XP values); established pattern.
- **Phase 79:** Straightforward data constant edits (zone-progress rewards); established pattern.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | No new dependencies; toolchain already verified. |
| Features | HIGH | Feature list derived directly from Balance-And-Corrective.md correctives. |
| Architecture | HIGH | Balance seam (`src/data/` → `combat.js`) is explicit in codebase; runtime unchanged. |
| Pitfalls | HIGH | Pitfalls map to documented B-1 through B-6 correctives and AGENTS.md validation rules. |

**Overall confidence:** HIGH

### Gaps to Address

- **Play-test iteration:** Enemy HP/damage numbers (Phase 76) may need iteration based on manual combat feel; plan for 1–2 tuning passes.
- **Tutorial flow:** TourSystem first-battle script may need to coexist with existing tour flow; verify non-first-battle cases unaffected.

## Sources

### Primary (HIGH confidence)
- `.planning/Balance-And-Corrective.md` — observed balance issues and correctives (B-1 through B-6).
- `AGENTS.md` (repo root) — Runtime Contracts, Verification, Data and Integration Constraints.
- `src/data/heroes.js`, `src/data/enemies.js`, `src/data/items.js`, `src/data/classes.js` — balance data sources.
- `src/engine/combat.js` — combat math authority.

### Secondary (MEDIUM confidence)
- None.

### Tertiary (LOW confidence)
- None.

---
*Research completed: 2026-10-23*
*Ready for roadmap: yes*
