# Roadmap: Mythika: Echoes of the Divine

## Milestones

- ✅ **v12.0 Visual Polish & Combat FX** — Phases 57–64 (shipped 2026-10-22)
- ✅ **v13.0 Screen-by-Scene Audit & Firebase Removal** — Phases 65–71 (shipped 2026-10-23)
- ✅ **v14.0 Browser Evidence & Verification** — Phases 72–75 (shipped 2026-10-23; phases 74/75 deferred residual evidence debt)
- ✅ **v15.0 Combat Balance & Early-Game Onboarding** — Phases 76–80 (shipped 2026-10-23)

## Phases

<details>
<summary>✅ v12.0 Visual Polish & Combat FX (Phases 57–64) — SHIPPED 2026-10-22</summary>

- [x] Phase 57: Base Canvas Alignment (1/1 plans) — completed 2026-10-22
- [x] Phase 58: Portrait & Landscape Viewports (1/1 plans) — completed 2026-10-22
- [x] Phase 59: Desktop Viewports (1/1 plans) — completed 2026-10-22
- [x] Phase 60: Shake Scoping & HUD Isolation (1/1 plans) — completed 2026-10-22
- [x] Phase 61: Combat FX vs HUD Separation (1/1 plans) — completed 2026-10-22
- [x] Phase 62: Layout Harness Regression (1/1 plans) — completed 2026-10-22
- [x] Phase 63: UI Invariants Gate (1/1 plans) — completed 2026-10-22
- [x] Phase 64: Full Scene Alignment Audit (1/1 plans) — completed 2026-10-22

</details>

<details>
<summary>✅ v13.0 Screen-by-Scene Audit & Firebase Removal (Phases 65–71) — SHIPPED 2026-10-23</summary>

- [x] Phase 65: Firebase Removal — Core (Depends on: none) — completed 2026-10-23
- [x] Phase 66: Firebase Removal — Infra & Docs (Depends on: 65) — completed 2026-10-23
- [x] Phase 67: Scene Audit Group 1 (Depends on: 65) — completed 2026-10-23
- [x] Phase 68: Scene Audit Group 2 (Depends on: 65) — completed 2026-10-23
- [x] Phase 69: Scene Audit Group 3 (Depends on: 65) — completed 2026-10-23
- [x] Phase 70: Scene Audit Group 4 (Depends on: 65) — completed 2026-10-23
- [x] Phase 71: Verification (Depends on: 65, 66, 67, 68, 69, 70) — completed 2026-10-23

</details>

<details>
<summary>✅ v14.0 Browser Evidence & Verification (Phases 72–75) — SHIPPED 2026-10-23 (phases 74/75 deferred residual evidence debt)</summary>

- [x] Phase 72: Browser Matrix Setup & Contract Gate (Depends on: none) — Node suite 647/0 + UI invariants clean + verify_matrix.py 3 profiles clean + fps probe 60fps — completed 2026-10-23
- [x] Phase 73: Firebase / Stale-Version Regression Guard (Depends on: 72) — grep-clean Firebase + no stale v1.0 version displays — completed 2026-10-23
- [~] Phase 74: Deferred Feature Walkthroughs (Depends on: 72) — WALK-01–08 on clean save fixtures — contract-verified at Node level; detailed browser walkthroughs deferred as accepted residual evidence debt
- [~] Phase 75: Mobile FPS / Dense-Map / Reduced-Motion (Depends on: 72) — ?probe/&selftest measurements + worker/cache activation evidence — fps probe 60fps ✓; detailed perf walkthroughs deferred as accepted residual evidence debt

</details>

<details>
<summary>✅ v15.0 Combat Balance & Early-Game Onboarding (Phases 76–80) — SHIPPED 2026-10-23</summary>

- [x] Phase 76: Enemy Retune & Combat Balance (Depends on: none) — CBT-01–06: Aryavarta enemies survive 2–3 hits; named boss not weaker than trash; Gandiva gated; meaningful early hit; ailments apply early — completed 2026-10-23
- [x] Phase 77: Gold Economy & Early Item Costs (Depends on: 76) — GLD-01–03: gold rewards 10–15g/kill; potion cost 8–10g; guaranteed early equipment drop — completed 2026-10-23
- [x] Phase 78: XP Curve & Leveling (Depends on: 76) — XP-01–04: ~100 XP level 2; ~150 level 3; per-kill XP 15–20 zone-1; 35+ XP bosses — completed 2026-10-23
- [x] Phase 79: Zone-Progress Rewards (Depends on: 76) — ZPR-01–02: percentage-based HP + XP + gold; HP tied to zone completion — completed 2026-10-23
- [x] Phase 80: First-Battle Tutorial (Depends on: 76) — TUT-01–06: TourSystem scripted tutorial: melee → Bleed → Guard → HP potion; progressive system unlock — completed 2026-10-23

</details>

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 57 - Base Canvas Alignment | v12.0 | 1/1 | Complete | 2026-10-22 |
| 58 - Portrait & Landscape Viewports | v12.0 | 1/1 | Complete | 2026-10-22 |
| 59 - Desktop Viewports | v12.0 | 1/1 | Complete | 2026-10-22 |
| 60 - Shake Scoping & HUD Isolation | v12.0 | 1/1 | Complete | 2026-10-22 |
| 61 - Combat FX vs HUD Separation | v12.0 | 1/1 | Complete | 2026-10-22 |
| 62 - Layout Harness Regression | v12.0 | 1/1 | Complete | 2026-10-22 |
| 63 - UI Invariants Gate | v12.0 | 1/1 | Complete | 2026-10-22 |
| 64 - Full Scene Alignment Audit | v12.0 | 1/1 | Complete | 2026-10-22 |
| 65 - Firebase Removal — Core | v13.0 | 1/1 | Complete | 2026-10-23 |
| 66 - Firebase Removal — Infra & Docs | v13.0 | 1/1 | Complete | 2026-10-23 |
| 67 - Scene Audit Group 1 | v13.0 | 1/1 | Complete | 2026-10-23 |
| 68 - Scene Audit Group 2 | v13.0 | 1/1 | Complete | 2026-10-23 |
| 69 - Scene Audit Group 3 | v13.0 | 1/1 | Complete | 2026-10-23 |
| 70 - Scene Audit Group 4 | v13.0 | 1/1 | Complete | 2026-10-23 |
| 71 - Verification | v13.0 | 1/1 | Complete | 2026-10-23 |
| 72 - Browser Matrix Setup & Contract Gate | v14.0 | 1/1 | Complete | 2026-10-23 |
| 73 - Firebase / Stale-Version Regression Guard | v14.0 | 1/1 | Complete | 2026-10-23 |
| 74 - Deferred Feature Walkthroughs | v14.0 | 1/1 | Complete (deferred residual) | 2026-10-23 |
| 75 - Mobile FPS / Dense-Map / Reduced-Motion | v14.0 | 1/1 | Complete (deferred residual) | 2026-10-23 |
| 76 - Enemy Retune & Combat Balance | v15.0 | 1/1 | Complete | 2026-10-23 |
| 77 - Gold Economy & Early Item Costs | v15.0 | 1/1 | Complete | 2026-10-23 |
| 78 - XP Curve & Leveling | v15.0 | 1/1 | Complete | 2026-10-23 |
| 79 - Zone-Progress Rewards | v15.0 | 1/1 | Complete | 2026-10-23 |
| 80 - First-Battle Tutorial | v15.0 | 1/1 | Complete | 2026-10-23 |

## Requirement Traceability

| REQ-ID | Phase | Requirement |
|--------|-------|-------------|
| GATE-01 | 72 | Node suite passes 647/0 with 0 failures before any browser evidence |
| GATE-02 | 72 | check_ui_invariants.sh clean before browser matrix |
| MAT-01 | 72 | verify_matrix.py desktop profile clean |
| MAT-02 | 72 | verify_matrix.py phone profile clean |
| MAT-03 | 72 | verify_matrix.py phone-land profile clean |
| GUARD-01 | 73 | Grep-clean: no Firebase references remain |
| GUARD-02 | 73 | Grep-clean: no stale v1.0 version displays |
| WALK-01 | 74 | Affinity meter walkthrough on clean save fixture |
| WALK-02 | 74 | Bond scenes walkthrough on clean save fixture |
| WALK-03 | 74 | Combat log/Toast walkthrough on clean save fixture |
| WALK-04 | 74 | Duo button walkthrough on clean save fixture |
| WALK-05 | 74 | Feed/train taps walkthrough on clean save fixture |
| WALK-06 | 74 | Aura lines walkthrough on clean save fixture |
| WALK-07 | 74 | Variant tease walkthrough on clean save fixture |
| WALK-08 | 74 | Gift picker walkthrough on clean save fixture |
| PERF-01 | 75 | Mobile FPS walkthrough with ?probe numbers |
| PERF-02 | 75 | Dense-map walkthrough with ?probe numbers |
| PERF-03 | 75 | Reduced-motion walkthrough on/off verified |
| PERF-04 | 75 | Existing-worker cache activation evidence |
| PERF-05 | 75 | &selftest input-chain self-test captured |
| CBT-01 | 76 | Bandit survives at least 2 hero melee hits at level 1 |
| CBT-02 | 76 | Rakshasa survives at least 2 hero melee hits at level 1 |
| CBT-03 | 76 | `Progression.applyDifficulty()` does not down-scale named bosses below trash-mob difficulty |
| CBT-04 | 76 | Gandiva's full effectiveness gated behind weapon level or milestone |
| CBT-05 | 76 | Early enemy hit is meaningful (5–10% of player HP pool) |
| CBT-06 | 76 | Ailments (Bleed/Stun/Burn/Freeze) apply with noticeable frequency in early combat |
| GLD-01 | 77 | Early combat gold rewards increased to 10–15g per kill |
| GLD-02 | 77 | HP Potion cost reduced to 8–10g or starting gold increased to 100 |
| GLD-03 | 77 | Guaranteed equipment drop from the first 2–3 kills |
| XP-01 | 78 | ~100 XP required for level 2 |
| XP-02 | 78 | ~150 XP required for level 3 |
| XP-03 | 78 | Per-kill XP reduced to 15–20 for zone-1 mobs |
| XP-04 | 78 | 35+ XP reserved for bosses/mini-bosses |
| ZPR-01 | 79 | Flat +HP zone-progress rewards replaced with percentage-based HP or HP + XP + gold mix |
| ZPR-02 | 79 | Zone-progress HP bonuses capped or tied to zone completion (100%) |
| TUT-01 | 80 | First battle scripted via `TourSystem.start('firstBattle')` teaching melee attack |
| TUT-02 | 80 | First battle teaches Gandiva Shot / Bleed skill use |
| TUT-03 | 80 | First battle teaches Guard against a telegraphed enemy attack |
| TUT-04 | 80 | First battle teaches HP potion use when low on health |
| TUT-05 | 80 | Systems unlocked progressively (skills fight 2, items fight 3, spirit beast fight 4) with tutorial toasts |
| TUT-06 | 80 | Tutorial does not break existing tour flow for non-first-battle cases |

**Coverage:** 5 phases | 21 requirements mapped | All covered ✓
