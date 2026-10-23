# Requirements — Mythika v15.0 Combat Balance & Early-Game Onboarding

**Version:** Milestone: v15.0 — Combat Balance & Early-Game Onboarding
**Status:** PLANNING

## Scope Summary
- Selected: COMBAT — Enemy retune, TUTORIAL — First-battle tutorial, GOLD — Gold economy & early item costs, XP — XP curve & leveling, ZONE — Zone-progress rewards
- Deferred: none
- Out of Scope: new zones/element types, WebGL, frontend framework, bundler, ES-module migration, backend/sync/multiplayer, Firebase cloud-save/auth, unrelated content expansion, combat-rule rewrites (balance changes stay in data/tuning constants)

## Validated Requirements (carried forward, unchanged)
- All REQ / AFF / BST / ZON / GFT / SAV / LAY / SHP / ONB / ART / AUD / DMG / SCR / FBX / VFY requirements from v1–v14 remain validated and unchanged.

## Active Requirements

### COMBAT — Enemy retune (B-1/B-6: survive 2–3 hits, named boss not weaker than trash, Gandiva gated)
- [ ] **CBT-01**: Bandit survives at least 2 hero melee hits at level 1 (HP tuned so first fight is not one-shot)
- [ ] **CBT-02**: Rakshasa survives at least 2 hero melee hits at level 1 (named boss not weaker than Bandit)
- [ ] CBT-03: `Progression.applyDifficulty()` does not down-scale named bosses/mini-bosses below trash-mob difficulty
- [ ] **CBT-04**: Gandiva's full effectiveness gated behind weapon level or milestone (level-1 damage moderated)
- [ ] **CBT-05**: Early enemy hit is meaningful (5–10% of player HP pool); not negligible vs. starting defenses
- [ ] **CBT-06**: Ailments (Bleed/Stun/Burn/Freeze) apply with noticeable frequency in early combat so players learn to manage them

### TUTORIAL — First-battle tutorial (B-5: melee → Bleed → Guard → HP potion via TourSystem)
- [ ] **TUT-01**: First battle scripted via `TourSystem.start('firstBattle')` teaching melee attack
- [ ] **TUT-02**: First battle teaches Gandiva Shot / Bleed skill use
- [ ] **TUT-03**: First battle teaches Guard against a telegraphed enemy attack
- [ ] **TUT-04**: First battle teaches HP potion use when low on health
- [ ] **TUT-05**: Systems unlocked progressively (skills at fight 2, items at fight 3, spirit beast at fight 4) with tutorial toasts
- [ ] **TUT-06**: Tutorial does not break existing tour flow for non-first-battle cases

### GOLD — Gold economy & early item costs (B-2: 10–15g/kill, potion cost reduction, guaranteed equipment drop)
- [ ] **GLD-01**: Early combat gold rewards increased to 10–15g per kill (up from 4–5g)
- [ ] **GLD-02**: HP Potion cost reduced to 8–10g (from 15g) or starting gold increased to 100
- [ ] **GLD-03**: Guaranteed equipment drop from the first 2–3 kills so gear progression feels deterministic

### XP — XP curve & leveling (B-3: ~100 XP level 2, ~150 level 3, per-kill XP 15–20)
- [ ] **XP-01**: ~100 XP required for level 2 (up from ~35–37 per kill × 2 kills)
- [ ] **XP-02**: ~150 XP required for level 3
- [ ] **XP-03**: Per-kill XP reduced to 15–20 for zone-1 mobs
- [ ] **XP-04**: 35+ XP reserved for bosses/mini-bosses

### ZONE — Zone-progress rewards (B-4: percentage-based/completion-gated HP, replace flat +HP)
- [ ] **ZPR-01**: Flat +HP zone-progress rewards replaced with percentage-based HP or HP + XP + gold mix
- [ ] **ZPR-02**: Zone-progress HP bonuses capped or tied to zone completion (100%) rather than partial progress

## Future Requirements (deferred)
- Gear shop / vendor UI (out of v15.0 scope)
- New early-game zones or enemy types (out of v15.0 scope; "no new zones" constraint stands)

## Out of Scope (explicit exclusions with reasoning)
- New zones, realms, element types, or broad progression content — v15.0 is balance/tuning only; "no new zones" constraint stands.
- WebGL, frontend framework, bundler, ES-module migration — breaks `index.html` script-order and vanilla-Canvas contract.
- Backend synchronization, multiplayer, cloud sync, server authority — offline/localStorage is canonical.
- Firebase Authentication / Firestore cloud saves — removed entirely in v13.0.
- Combat-rule rewrites — balance changes stay in data/tuning constants; no combat-rule rewrites (v5.0 boundary).
- Unrelated content expansion outside combat balance/onboarding scope.

## Traceability
- (filled by roadmap — each REQ-ID mapped to exactly one phase)
