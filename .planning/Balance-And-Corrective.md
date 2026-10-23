# Balance & Corrective Document — Mythika: Echoes of the Divine

**Source:** Live-browser play session (fresh save, v14.0 build)
**Character:** Arjuna (Kshatriya / Knight-eligible), level 1 → 2
**Zone:** Aryavarta Grasslands (27% explored)
**Method:** Real-browser navigation through title → character creation → ashram → travelMap → zoneExploration → combatScene ×2, then ashram hub

---

## 1. Observed Balance (from live play)

### Starting state (new game)

| Stat | Value | Source |
|------|-------|--------|
| Gold | 50 | `characterCreate.js:370` |
| Max HP | 100 | Arjuna 80 + Kshatriya +20 |
| STR | 17 | Arjuna 12 + Kshatriya +5 |
| DEF | 8 | Arjuna base 8 |
| Weapon | Gandiva (atk 12, unique, cost 0) | `items.js:72`, `heroes.js:101` |
| Armor | Leather Armor (def 3) | `items.js:83`, `characterCreate.js:374` |
| Accessory | Simple Amulet (mag 2) | `items.js:92`, `heroes.js:103` |
| Consumables | 2 × HP Potion (heal 30, cost 15) | `items.js:101`, `characterCreate.js:386-387` |
| Spirit Beast | Wolf (starter) | `characterCreate.js:390-391` |

### Live combat results

| Encounter | Enemy (HP/STR) | Arjuna hit | Result | Reward |
|-----------|---------------|------------|--------|--------|
| Bandit | 35 HP / STR 9 | 31–32 dmg | One-shot | 5g, 35 XP, +15% zone, +15 HP |
| Rakshasa | 27 HP / STR 12 | 28 dmg | One-shot | 4g, 37 XP, +12% zone, +12 HP, **Level Up** |

### Level 2 state (after 2 kills)

| Stat | Value |
|------|-------|
| Level | 2 |
| Max HP | 133 (115 → 133) |
| HP | 96/133 |
| STR | 17 |
| Gold | 59 |
| Zone progress | 27% (Aryavarta) |
| Inventory | 2 × HP Potion |

---

## 2. Balance Issues Identified

### Issue B-1: Early combat is trivial — player one-shots all zone-1 enemies

**Evidence:** Level 1 Arjuna (STR 17, Gandiva atk 12, effective damage ≈ 23–27 per melee hit) defeats both the Bandit (35 HP) and Rakshasa (27 HP) in a single melee attack. No skills, items, potions, or beast abilities are needed. The first two combats required zero decision-making — just "Melee Attack."

**Why it breaks the game:**
- Combat has no tactical depth in the first zone; the player never touches skills, guard, items, or the beast system.
- The "Rakshasa" (a named demon, minLvl 6) is weaker than the Bandit in practice due to `Progression.applyDifficulty()` down-scaling, undermining enemy identity.
- Players breeze through Aryavarta without engaging any of the game's combat systems (skills, ailments, reactions, combos, beasts).

**Corrective:**
- Introduce a damage-variance or damage-reduction band so early enemies survive at least 2–3 hero hits, forcing the player to use Guard, skills, or HP potions.
- Re-tune `Progression.applyDifficulty()` so named bosses/mini-bosses (Rakshasa) are not weaker than trash mobs (Bandit).
- Gate Gandiva's full effectiveness behind a weapon level or milestone so level-1 damage is moderated.

---

### Issue B-2: Gold economy is severely constricted vs. upgrade costs

**Evidence:** Starting gold 50. Combat rewards 4–5 gold per kill. Upgrade/item costs:
- HP Potion: 15g (consumable, 1 use)
- Chain Mail: 80g (def 6, vs leather 3)
- Longbow of Vayu: 500g (atk 20, vs Gandiva 12)

After 2 kills (9g earned), the player has 59g — enough for ~3 HP potions or halfway to Chain Mail. A single Longbow requires ~56 kills at current reward rates.

**Why it breaks the game:**
- Gear progression is effectively stalled; the player cannot meaningfully upgrade equipment in the first zone.
- Consumables are too expensive to use freely (15g per 30 HP heal = 30% of a kill's reward), so they're hoarded, not used.
- The "Found: item (rarity)" loot drops (35% chance per kill) are the only reliable gear source, making gear acquisition feel random rather than earned.

**Corrective:**
- Increase early combat gold rewards to 10–15g per kill, or add a zone-clear gold bonus.
- Reduce early consumable cost (HP Potion 8–10g) or increase starting gold to 100.
- Add a guaranteed equipment drop from the first 2–3 kills so gear progression feels deterministic early on.

---

### Issue B-3: XP curve is front-loaded; level 2 after only 2 kills

**Evidence:** 35–37 XP per kill, level 2 reached after Bandit + Rakshasa. Max HP jumped 115 → 133 (+18) on a single level.

**Why it breaks the game:**
- The power spike from level 1 → 2 (+18 HP) is disproportionate to the effort (2 trivial fights).
- Players outlevel the first zone's content almost immediately, making remaining Aryavarta fights even more one-sided.

**Corrective:**
- Flatten early XP: require ~100 XP for level 2, ~150 for level 3, so leveling feels earned.
- Reduce per-kill XP to 15–20 for zone-1 mobs; reserve 35+ XP for bosses/mini-bosses.

---

### Issue B-4: Zone-progress HP rewards create runaway HP inflation

**Evidence:** +15 HP per zone-progress commit (2 commits observed: +15 HP each). Zone completion reward: +12 HP, +1 STR, +1 DEF, 35g, 1 karma. Max HP grew from 100 → 133 in ~10 minutes of play.

**Why it breaks the game:**
- HP inflates faster than enemy damage scales, making later fights even more one-sided.
- The "progress reward" (+HP) directly contradicts the need for combat to be challenging.

**Corrective:**
- Replace flat +HP progress rewards with smaller, percentage-based HP or a mix of HP + XP + gold.
- Cap zone-progress HP bonuses or tie them to zone completion (100%) rather than partial progress.

---

### Issue B-5: No tutorial or guidance for combat systems in the first fight

**Evidence:** The first combat throws the player into melee attack with no introduction to skills (Gandiva Shot, Rain of Arrows), Guard, items (HP potions), or the wolf beast. The TourSystem (`TourSystem.start('firstBattle')`) exists but its content wasn't observable as actionable teaching.

**Why it breaks the game:**
- Players don't learn skills, ailments (Bleed), guard/reactions, or beast mechanics until much later, by which point they've already outgeared the content.
- The depth of the combat system (reaction windows, signature combos, beast skills) is invisible in early play.

**Corrective:**
- Make the first battle a scripted tutorial: force the player to use Gandiva Shot (Bleed), then Guard against a telegraphed enemy attack, then use an HP potion.
- Unlock systems progressively (skills at fight 2, items at fight 3, beast at fight 4) with tutorial toasts.

---

### Issue B-6: Enemy damage is negligible against starting defenses

**Evidence:** Bandit counter-attack dealt 4 damage to Arjuna (effective DEF ~11 from leather 3 + base 8 + level scaling). Even a "missed" guard reaction only resulted in 4 damage. At 100–133 HP, this is <5% of the health pool per hit.

**Why it breaks the game:**
- There is no threat of death in early combat; the player can facetank everything.
- Defense stats (DEF, armor) are overshadowed by the massive HP pool.

**Corrective:**
- Increase early enemy STR or reduce player starting DEF so a hit is meaningful (5–10% of HP).
- Make ailments (Bleed, Stun, Burn, Freeze) apply more frequently early so players learn to manage them.

---

## 3. Positive Observations (preserve these)

| Element | Assessment |
|---------|------------|
| Combat feedback | Damage numbers, element tinting, crit emphasis, and death bursts are present and responsive |
| Zone structure | 6 zones with clear level gates (1→5→12→20→25→50) and distinct realms |
| Encounter variety | Narrative encounters (Naga, Rishi, Deva, Yaksha) with meaningful choice consequences |
| Beast system | Spirit beasts with skills (Howl, Venom Bite, etc.) and bond progression exist |
| Progression persistence | Save/load, XP carry-over, and zone progress persist correctly |

---

## 4. Recommended Corrective Priority

| Priority | Issue | Effort | Impact |
|----------|-------|--------|--------|
| P1 | B-1: Early combat one-shot triviality | Medium | High |
| P1 | B-5: No combat tutorial in first fight | Medium | High |
| P2 | B-2: Gold economy constricted | Low | Medium |
| P2 | B-3: Front-loaded XP curve | Low | Medium |
| P3 | B-4: HP inflation from zone rewards | Low | Low |
| P3 | B-6: Enemy damage negligible | Low | Low |

---

## 5. Suggested Next Milestone Scope

A "Combat Balance & Early-Game Onboarding" milestone should:

1. **Re-tune Aryavarta enemies** (HP, damage, gold, XP) so the first 3–5 fights require skills/items/guard.
2. **Add a scripted first-battle tutorial** teaching melee, skill (Bleed), Guard, and HP potion.
3. **Adjust gold rewards and early item costs** so the first zone offers 1–2 meaningful equipment upgrades.
4. **Flatten level 1→2 XP** so leveling feels earned, not automatic after 2 kills.
5. **Replace flat +HP zone-progress rewards** with percentage-based or completion-gated bonuses.

---

**Document ends.** This document is intended to feed into `/gsd-plan-phase` for the next milestone's combat/onboarding phase.
