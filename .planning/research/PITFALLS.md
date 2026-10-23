# Pitfalls Research

**Domain:** Combat balance tuning and early-game onboarding for a vanilla Canvas RPG.
**Researched:** 2026-10-23
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: One-shot early combat (B-1)

**What goes wrong:**
Level 1 Arjuna (STR 17, Gandiva atk 12) defeats Bandit (35 HP) and Rakshasa (27 HP) in a single melee attack. The first two combats require zero decision-making — no skills, guard, items, or beast abilities used.

**Why it happens:**
Enemy HP is too low relative to starting hero damage; `Progression.applyDifficulty()` down-scales named bosses (Rakshasa) below trash mobs (Bandit); Gandiva's full effectiveness is available at level 1.

**How to avoid:**
- Retune Aryavarta enemy HP so Bandit/Rakshasa survive 2–3 hero hits.
- Re-tune `Progression.applyDifficulty()` so named bosses/mini-bosses are not weaker than trash mobs.
- Gate Gandiva's full effectiveness behind weapon level or milestone.

**Warning signs:**
First two combats end in one hit; player never opens the skill/guard/item/beast UI.

**Phase to address:**
Phase 76 (Enemy retune & combat balance).

---

### Pitfall 2: Gold economy constricted vs. upgrade costs (B-2)

**What goes wrong:**
Starting gold 50; combat rewards 4–5g/kill; Chain Mail costs 80g; Longbow of Vayu costs 500g. After 2 kills (~9g), player can buy ~3 HP potions or halfway to Chain Mail. A Longbow needs ~56 kills.

**Why it happens:**
Combat gold rewards are too low relative to early upgrade costs; consumables (HP Potion 15g = 30% of a kill reward) are too expensive to use freely.

**How to avoid:**
- Increase early combat gold rewards to 10–15g/kill, or add a zone-clear gold bonus.
- Reduce early consumable cost (HP Potion 8–10g) or increase starting gold to 100.
- Add a guaranteed equipment drop from the first 2–3 kills.

**Warning signs:**
Player hoards potions (never uses them); cannot afford Chain Mail after clearing Aryavarta.

**Phase to address:**
Phase 77 (Gold economy & early item costs).

---

### Pitfall 3: Front-loaded XP curve (B-3)

**What goes wrong:**
35–37 XP per kill; level 2 reached after Bandit + Rakshasa. Max HP jumps 115 → 133 (+18) on a single level from 2 trivial fights.

**Why it happens:**
Per-kill XP is too high for zone-1 mobs; level-up HP gain is too large relative to effort.

**How to avoid:**
- Flatten early XP: require ~100 XP for level 2, ~150 for level 3.
- Reduce per-kill XP to 15–20 for zone-1 mobs; reserve 35+ XP for bosses/mini-bosses.

**Warning signs:**
Player hits level 2 within the first 2–3 combats; outlevels Aryavarta immediately.

**Phase to address:**
Phase 78 (XP curve & leveling).

---

### Pitfall 4: Zone-progress HP rewards cause runaway HP inflation (B-4)

**What goes wrong:**
+15 HP per zone-progress commit (2 commits = +30 HP observed). Zone completion: +12 HP, +1 STR, +1 DEF, 35g, 1 karma. Max HP grows 100 → 133 in ~10 minutes.

**Why it happens:**
Flat +HP progress rewards scale HP faster than enemy damage, making later fights more one-sided.

**How to avoid:**
- Replace flat +HP progress rewards with smaller percentage-based HP or HP + XP + gold mix.
- Cap zone-progress HP bonuses or tie them to zone completion (100%) rather than partial progress.

**Warning signs:**
Max HP grows faster than enemy damage; later zones feel trivial.

**Phase to address:**
Phase 79 (Zone-progress rewards).

---

### Pitfall 5: No tutorial for combat systems (B-5)

**What goes wrong:**
First combat throws player into melee attack with no introduction to skills (Gandiva Shot/Bleed), Guard, HP potions, or the wolf beast. `TourSystem.start('firstBattle')` exists but isn't used for actionable teaching.

**Why it happens:**
No scripted first-battle tutorial; combat depth (reaction windows, signature combos, beast skills, ailments) is invisible in early play.

**How to avoid:**
- Script the first battle as a tutorial: force Gandiva Shot (Bleed), then Guard against a telegraphed attack, then use an HP potion.
- Unlock systems progressively (skills at fight 2, items at fight 3, beast at fight 4) with tutorial toasts.

**Warning signs:**
Player reaches ashram without ever using a skill, guarding, or using a potion.

**Phase to address:**
Phase 80 (First-battle tutorial).

---

### Pitfall 6: Enemy damage negligible vs. starting defenses (B-6)

**What goes wrong:**
Bandit counter-attack deals 4 damage to Arjuna (effective DEF ~11 from leather 3 + base 8 + level scaling). At 100–133 HP, this is <5% of the health pool per hit. Even a "missed" guard reaction only results in 4 damage.

**Why it happens:**
Early enemy STR is too low relative to player DEF/HP; player can facetank everything.

**How to avoid:**
- Increase early enemy STR or reduce player starting DEF so a hit is meaningful (5–10% of HP).
- Make ailments (Bleed, Stun, Burn, Freeze) apply more frequently early so players learn to manage them.

**Warning signs:**
Player takes no meaningful damage in early combat; DEF/armor stats feel irrelevant.

**Phase to address:**
Phase 76 (Enemy retune & combat balance).

---

### Pitfall 7: Breaking the combat math contract

**What goes wrong:**
Rewriting `Combat.performAttack` damage formula or adding new stats to "fix" balance.

**Why it happens:**
Balance tuning is easier via engine changes than data constants, but breaks the stable combat math contract (REQ-024) and invalidates existing combat tests.

**How to avoid:**
- Tune constants in `src/data/` only; keep `src/engine/combat.js` rules unchanged.
- Verify REQ-024 readability bands and combat tests pass after changes.

**Warning signs:**
Combat tests fail; readability bands overlap; `Combat.performAttack` behavior changes.

**Phase to address:**
All phases (guardrail).

---

### Pitfall 8: Save-shape changes from balance edits

**What goes wrong:**
Balance data edits accidentally alter `SaveSystem` save shape (e.g., adding new fields to hero/enemy objects that `SaveSystem.hydrate` doesn't expect).

**Why it happens:**
Data files define object shapes that flow into save state; adding fields without updating migration breaks legacy saves.

**How to avoid:**
- Keep balance data field shapes consistent with existing save schema.
- Run `SaveSystem` migration tests; verify legacy/partial/malformed saves still hydrate.

**Warning signs:**
Save load fails; `SaveSystem.migrate` throws; legacy saves corrupted.

**Phase to address:**
All phases (guardrail).

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Hardcode balance values in engine | Faster single change | Scattered balance logic; risky retuning | Never — data seam is established |
| Rewrite combat rules for balance | Perceived control over numbers | Breaks REQ-024 contract; invalidates combat tests | Never |
| Skip `SaveSystem` migration tests | Saves testing time | Legacy save corruption; data loss | Never |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| `src/data/` ↔ `src/engine/combat.js` | Editing engine damage formula instead of data constants | Edit data constants; engine reads them as parameters |
| `TourSystem` ↔ `combatScene.js` | Building new tutorial UI | Hook into `TourSystem.start('firstBattle')`; reuse existing combat UI |
| Balance data ↔ `SaveSystem` | Adding new hero/enemy fields without migration | Keep field shapes consistent; test legacy save hydration |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Per-frame allocation in tutorial toasts | FPS drops during tutorial | Use `R.reducedMotion()`; pre-allocated toasts; zero per-frame allocation | Mid-range phones; tutorial sequences |
| Unbounded FX in combat | Frame drops during enemy waves | Bounded particle buffers (existing 60-slot circular buffer) | Dense combat states |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| None specific | — | Balance tuning is offline/local; no network or auth surface |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| First fight one-shots player OR is one-shot by player | No learning; combat feels meaningless | Scripted tutorial; enemies survive 2–3 hits |
| Potions too expensive to use | Consumables hoarded; never used | Reduce potion cost or increase starting gold |
| Level 2 after 2 kills | Power spike feels unearned | Flatten XP curve; require ~100 XP for level 2 |

## "Looks Done But Isn't" Checklist

- [ ] **Enemy retune:** Bandit/Rakshasa survive 2–3 hero hits; named boss not weaker than trash.
- [ ] **Tutorial:** First battle teaches melee → Bleed → Guard → HP potion via TourSystem.
- [ ] **Gold:** Early rewards 10–15g/kill or zone-clear bonus; Chain Mail affordable in first zone.
- [ ] **XP:** ~100 XP for level 2; ~150 for level 3; per-kill XP 15–20 for zone-1 mobs.
- [ ] **Node suite:** 647/0 + 0 fail after all balance changes.
- [ ] **UI invariants:** `check_ui_invariants.sh` clean.
- [ ] **Save compatibility:** Legacy/partial/malformed saves still hydrate; `SaveSystem` migration tests pass.
- [ ] **Combat contract:** REQ-024 readability bands pass; `Combat.performAttack` unchanged.

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Enemy HP too high (fights drag) | LOW | Reduce HP by 10–20%; re-test first 3 fights. |
| Enemy HP too low (one-shot returns) | LOW | Increase HP by 10–20%; re-test. |
| Gold still too low | LOW | Increase kill reward by 2–5g; re-test affordability. |
| XP curve still too fast | LOW | Increase level-2 requirement by 25–50%; re-test level timing. |
| Save migration breaks | MEDIUM | Revert data field shapes; re-run migration tests; restore from git. |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| One-shot early combat | Phase 76 | Bandit/Rakshasa survive 2–3 hits; manual play test. |
| Gold economy constricted | Phase 77 | Chain Mail affordable in Aryavarta; potions used, not hoarded. |
| Front-loaded XP curve | Phase 78 | Level 2 requires ~100 XP; level 3 ~150 XP; manual play test. |
| Zone-progress HP inflation | Phase 79 | Max HP growth tied to zone completion; not partial progress. |
| No combat tutorial | Phase 80 | First battle scripted via TourSystem; player uses skill/guard/potion. |
| Enemy damage negligible | Phase 76 | Early hit is 5–10% of HP; ailments apply early. |
| Combat contract broken | All phases | `node --test` 647/0; REQ-024 bands pass; `Combat.performAttack` unchanged. |
| Save-shape corruption | All phases | `SaveSystem` migration tests pass; legacy saves hydrate. |

## Sources

- `.planning/Balance-And-Corrective.md` — balance issues B-1 through B-6 and correctives.
- `AGENTS.md` — Verification, Data and Integration Constraints sections.
- `src/data/heroes.js`, `src/data/enemies.js`, `src/data/items.js`, `src/data/classes.js` — balance data sources.
- `src/engine/combat.js` — combat math authority.

---
*Pitfalls research for: combat balance & early-game onboarding*
*Researched: 2026-10-23*
