# Roadmap: Mythika: Echoes of the Divine

## Milestones

- ✅ **v12.0 Visual Polish & Combat FX** — Phases 57–64 (shipped 2026-10-22)
- ✅ **v13.0 Screen-by-Scene Audit & Firebase Removal** — Phases 65–71 (shipped 2026-10-23)
- ✅ **v14.0 Browser Evidence & Verification** — Phases 72–75 (shipped 2026-10-23; phases 74/75 deferred residual evidence debt)
- ✅ **v15.0 Combat Balance & Early-Game Onboarding** — Phases 76–80 (shipped 2026-10-23; 21 REQ-IDs verified) — [see archive](.planning/milestones/v15.0-ROADMAP.md)
- ✅ **v16.0 3D Rendering Integration** — Phases 81–85 (shipped 2026-10-27)
- ✅ **v17.0 3D Gameplay Systems** — Phases 86–97 (shipped 2026-10-28)
- ✅ **v17.1 UI/UX Polish & Responsiveness** — Phases 98–100 (shipped 2026-10-28) — [see archive](.planning/milestones/v17.1-ROADMAP.md)
- ✅ **v17.2 Save/Load Persistence Hardening** — Phases 101–102 (shipped 2026-12-01)
- ✅ **v17.3 Save/Load Enhancements** — Phases 103–106 (shipped 2026-12-01)
- ✅ **v17.4 Browser Evidence & UAT Walkthroughs** — Phases 107–113 (shipped 2026-12-01)
- 🚧 **v17.5 Deferred Evidence Walkthroughs** — Phases 114–117 (planned)
- 🚧 **v22.0 UI Polish & Frontend Refinement** — Phases 141–146 (planned: phase 141 plan created 2026-12-10)
- 🚧 **v23.0 Browser Audit, Onboarding & Polish** — Phases 147–170 (planned: phase 170 plans created 2026-12-14)

- [ ] Phase 141: UI Design Pass (Depends on: none) — UI-01–05: design system tokens, typography scale, color palette, spacing system, component variants (plan created 2026-12-10)
- [x] Phase 142: Component Refactoring (Depends on: 141) — UI-06–10: button refactor, card refactor, modal refactor, form field refactor, navigation refactor (completed 2026-12-09)
- [x] Phase 143: Layout & Responsiveness (Depends on: 142) — RSP-01–05: portrait viewport, landscape viewport, desktop viewport, tablet breakpoint, fluid typography (completed 2026-12-09)
- [x] Phase 144: Design System Tokens (Depends on: 143) — DS-01–05: color tokens, spacing tokens, typography tokens, radius tokens, shadow tokens (completed 2026-12-09)
- [x] Phase 145: Accessibility & A11y (Depends on: 144) — A11Y-01–05: touch targets, focus states, screen reader labels, color contrast, reduced motion (completed 2026-12-09)
- [x] Phase 146: Final UI QA (Depends on: 141, 142, 143, 144, 145) — QA-01–05: UI invariants check, browser matrix, visual regression, performance, smoke test (completed 2026-12-09)
- [ ] Phase 170: v23.0 Final QA & Ship (Depends on: 169) — V23QA-01–02: browser matrix, 26-scene boot, ?probe FPS, &selftest, SW precache, console clean, version bump (plans created 2026-12-14)

<details>
<summary>🚧 v17.5 Deferred Evidence Walkthroughs (Phases 114–117) — PLANNED</summary>

- [x] Phase 114: Worker/cache Activation Walkthrough (Depends on: 107) — WALK-09: verify service worker precache activation on clean save fixture
- [x] Phase 114: Worker/cache Activation Walkthrough (Depends on: 107) — WALK-09: verify service worker precache activation on clean save fixture
- [x] Phase 115: Legacy-save Boot Walkthrough (Depends on: 107) — WALK-10: verify legacy saves boot without error on clean save fixture
- [x] Phase 116: Event Walkthrough (Depends on: 107) — WALK-11: verify event system triggers and state changes on clean save fixture
- [x] Phase 117: Full-loop Journey Matrix Walkthrough (Depends on: 107) — WALK-12: verify complete player journey through all 10 zone/encounter combinations on clean save fixture

</details>

- [x] Phase 81: TinyRayCaster Integration (Depends on: none) — STK-01–04: single-file 3D library; raycaster adapter; Canvas 2D render target; game loop integration
- [x] Phase 82: Browser Matrix (Depends on: 81) — MAT-01–03: 3 Chrome profiles clean with 3D rendering
- [x] Phase 83: 3D Rendering (Depends on: 81) — REN-01–05: zone walls/floor/ceiling; combat enemy sprites; 2D UI preserved; reduced-motion skip
- [x] Phase 84: Save Compatibility (Depends on: 81) — SAV-01–03: camera state in save; legacy saves load
- [x] Phase 85: Performance (Depends on: 81) — PERF-01–03: ?probe FPS ≥30 on phone; reduced-motion skip; sw.js precache

</details>

<details>
<summary>✅ v17.0 3D Gameplay Systems (Phases 86–91) — SHIPPED 2026-10-28</summary>

- [x] Phase 86: Line-of-Sight & Visibility (Depends on: 83) — LOS-01–05: raycast API, LOS boolean, vision cone, fog of war, dynamic lighting
- [x] Phase 87: Stealth & Detection (Depends on: 86) — STL-01–05: stealth system, enemy detection, player stealth, backstab, distractions
- [x] Phase 88: Tactical Positioning & Cover (Depends on: 86) — POS-01–05: cover system, flanking, zone control, height advantage, formations
- [x] Phase 89: Enemy AI with 3D Awareness (Depends on: 86, 87) — AI-01–05: behavior tree, ranged/melee tactics, boss phases, group coordination, morale
- [x] Phase 90: Enhanced Zone Maps (Depends on: 83) — MAP-01–05: procedural generation, boss arenas, zone themes, interactive elements, minimap
- [x] Phase 91: Integration & Polish (Depends on: 86, 87, 88, 89, 90) — INT-01–05: all systems wired, combatScene integration, zoneExploration integration, performance, browser matrix
- [x] Phase 92: Complete Boss AI Desperate Phase (Depends on: 89) — AI-03: implement bossArenaAttack() and bossDesperateAttack(); closes boss desperate phase gap — completed 2026-10-28
- [x] Phase 93: Sync Enemy Visual Positions to Raycaster Map (Depends on: 86, 87, 88) — closes combatScene.js → zoneExploration.js position sync gap; fixes stealth→detection→backstab flow — completed 2026-10-28
- [x] Phase 94: Persist Enemy AI State to Save System (Depends on: 89, 91) — closes enemyAI.js → save.js persistence gap; wires serialize()/deserialize() into combatScene lifecycle — completed 2026-10-28
- [x] Phase 95: Add Unit Tests for v17.0 Systems (Depends on: 86, 87, 88, 89) — adds tests/stealth.test.js, tests/positioning.test.js — completed 2026-10-28
- [x] Phase 96: Add VERIFICATION.md for All v17.0 Phases (Depends on: 86, 87, 88, 89, 90, 91) — closes missing VERIFICATION.md blocker for phases 086–091 — completed 2026-10-28
- [x] Phase 97: Add PLAN.md for Phases 090 and 091 (Depends on: 90, 91) — closes missing PLAN.md for phases 090 and 091 — completed 2026-10-28

</details>

## Progress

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
| 81 - TinyRayCaster Integration | v16.0 | 1/1 | Complete | 2026-10-27 |
| 82 - Browser Matrix | v16.0 | 1/1 | Complete | 2026-10-27 |
| 83 - 3D Rendering | v16.0 | 1/1 | Complete | 2026-10-27 |
| 84 - Save Compatibility | v16.0 | 1/1 | Complete | 2026-10-27 |
| 85 - Performance | v16.0 | 1/1 | Complete | 2026-10-27 |
| 86 - Line-of-Sight & Visibility | v17.0 | 1/1 | Complete | 2026-10-27 |
| 87 - Stealth & Detection | v17.0 | 1/1 | Complete | 2026-10-27 |
| 88 - Tactical Positioning & Cover | v17.0 | 1/1 | Complete | 2026-10-27 |
| 89 - Enemy AI with 3D Awareness | v17.0 | 1/1 | Complete | 2026-10-27 |
| 90 - Enhanced Zone Maps | v17.0 | 1/1 | Complete | 2026-10-28 |
| 91 - Integration & Polish | v17.0 | 1/1 | Complete | 2026-10-28 |
| 92 - Complete Boss AI Desperate Phase | v17.0 | 1/1 | Complete | 2026-10-28 |
| 93 - Sync Enemy Visual Positions to Raycaster Map | v17.0 | 1/1 | Complete | 2026-10-28 |
| 94 - Persist Enemy AI State to Save System | v17.0 | 1/1 | Complete | 2026-10-28 |
| 95 - Add Unit Tests for v17.0 Systems | v17.0 | 1/1 | Complete | 2026-10-28 |
| 96 - Add VERIFICATION.md for All v17.0 Phases | v17.0 | 1/1 | Complete | 2026-10-28 |
| 97 - Add PLAN.md for Phases 090 and 091 | v17.0 | 1/1 | Complete | 2026-10-28 |
| 98 - Touch Targets & Button Feedback | v17.1 | 1/1 | Complete | 2026-10-28 |
| 99 - Responsive Viewport Handling | v17.1 | 1/1 | Complete | 2026-10-28 |
| 100 - Reduced-Motion Enhancements | v17.1 | 1/1 | Complete | 2026-10-28 |
| 101 - Save Version Tracking & Validation | v17.2 | 2/2 | Complete | 2026-12-01 |
| 102 - Save Repair & Migration | v17.2 | 2/2 | Complete | 2026-12-01 |
| 103 - Save File Compaction | v17.3 | 2/2 | Complete | 2026-12-01 |
| 104 - Backup Restoration | v17.3 | 2/2 | Complete | 2026-12-01 |
| 105 - Migration UI in Settings | v17.3 | 2/2 | Complete | 2026-12-01 |
| 106 - Migration Progress Tracking | v17.3 | 2/2 | Complete | 2026-12-01 |
| 107 - Walkthrough Infrastructure | v17.4 | 2/2 | Complete | 2026-12-01 |
| 108 - Affinity Meter & Bond Scenes Walkthroughs | v17.4 | 2/2 | Complete | 2026-12-01 |
| 109 - Combat log/Toast & Duo button Walkthroughs | v17.4 | 2/2 | Complete | 2026-12-01 |
| 110 - Feed/train taps & Aura lines Walkthroughs | v17.4 | 2/2 | Complete | 2026-12-01 |
| 111 - Variant tease & Gift picker Walkthroughs | v17.4 | 2/2 | Complete | 2026-12-01 |
| 112 - Dense-map & Reduced-motion Walkthroughs | v17.4 | 2/2 | Complete | 2026-12-01 |
| 113 - Worker/cache & &selftest Walkthroughs | v17.4 | 2/2 | Complete | 2026-12-01 |
| 114 - Worker/cache Activation Walkthrough | v17.5 | 2/2 | Complete | 2026-12-01 |
| 115 - Legacy-save Boot Walkthrough | v17.5 | 2/2 | Complete | 2026-12-01 |
| 116 - Event Walkthrough | v17.5 | 2/2 | Complete | 2026-12-01 |
| 117 - Full-loop Journey Matrix Walkthrough | v17.5 | 2/2 | Complete | 2026-12-01 |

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
| STK-01 | 81 | TinyRayCaster added as single-file JS include in index.html (no npm, no ES modules) |
| STK-02 | 81 | `src/engine/raycaster.js` adapter wraps TinyRayCaster API; game calls adapter, not TinyRayCaster directly |
| STK-03 | 81 | TinyRayCaster renders to existing Canvas 2D context (no WebGL, no new canvas element) |
| STK-04 | 81 | `src/engine/game.js` rAF loop calls raycaster render each frame (3D renders before 2D UI) |
| MAT-01 | 82 | `tools/verify_matrix.py --budget 6000` desktop profile clean with 3D rendering |
| MAT-02 | 82 | `tools/verify_matrix.py --budget 6000` phone profile clean with 3D rendering |
| MAT-03 | 82 | `tools/verify_matrix.py --budget 6000` phone-land profile clean with 3D rendering |
| REN-01 | 83 | `src/data/zones.js` defines zone geometry data (walls, floor, ceiling colors) for Aryavarta |
| REN-02 | 83 | Aryavarta zone rendered in 3D (walls, floor, ceiling visible) |
| REN-03 | 83 | CombatScene renders enemies as 3D sprites in 3D space |
| REN-04 | 83 | 2D UI layer renders on top of 3D layer (all existing UI components visible) |
| REN-05 | 83 | `R.reducedMotion()` skips 3D rendering (instant 2D fallback) |
| SAV-01 | 84 | `G.state.camera` (x, y, angle, fov) added to save state |
| SAV-02 | 84 | `SaveSystem.hydrate()` initializes camera defaults for legacy saves (no crash) |
| SAV-03 | 84 | New saves include camera position; legacy v15.0 saves load without error |
| PERF-01 | 85 | `?probe` FPS probe measures ≥ 30 FPS on phone profile with 3D rendering |
| PERF-02 | 85 | `R.reducedMotion()` skips 3D rendering entirely (instant 2D fallback) |
| PERF-03 | 85 | `sw.js` precache includes new `src/engine/raycaster.js` file |
| LOS-01 | 86 | `Rasterizer.castRay(origin, angle, maxDist)` returns first wall hit with distance |
| LOS-02 | 86 | `Rasterizer.hasLineOfSight(fromX, fromY, toX, toY)` boolean LOS check |
| LOS-03 | 86 | Vision cone rendering on minimap (reduced-motion gated) |
| LOS-04 | 86 | Fog of war — unexplored cells hidden, revealed by vision cone + LOS |
| LOS-05 | 86 | Dynamic lighting — walls cast shadows from light sources |
| STL-01 | 87 | `StealthSystem` module — hidden/visible state, detection radius, noise |
| STL-02 | 87 | Enemy detection via LOS + distance + stealth level |
| STL-03 | 87 | Player stealth — crouch/sneak mode, breaks on attack |
| STL-04 | 87 | Backstab/critical from behind while hidden |
| STL-05 | 87 | Distraction mechanics — throwable noise makers |
| POS-01 | 88 | Cover system — wall cells provide half/full cover, ranged penalty |
| POS-02 | 88 | Flanking — melee bonus from side/rear relative to target facing |
| POS-03 | 88 | Zone control — skills create AoE zones impeding movement |
| POS-04 | 88 | Height advantage — simulated via zone tier (future: multi-level) |
| POS-05 | 88 | Formation bonuses — adjacent party members gain defensive bonuses |
| AI-01 | 89 | `EnemyAI` behavior tree using LOS: patrol → investigate → chase → attack |
| AI-02 | 89 | Ranged enemies seek cover; melee enemies flank |
| AI-03 | 89 | Boss AI phases using 3D arena geometry |
| AI-04 | 89 | Group coordination — shared detection, surround player |
| AI-05 | 89 | Morale/flee — low HP enemies retreat to nearest exit |
| MAP-01 | 90 | `MapGenerator` — procedural dungeons (rooms + corridors, connected) |
| MAP-02 | 90 | Hand-crafted boss arena maps in `zones.js` |
| MAP-03 | 90 | Map themes per zone (plains, forest, mountain, etc.) |
| MAP-04 | 90 | Interactive elements — doors, destructible walls, teleporters |
| MAP-05 | 90 | Minimap — explored area, enemy blips, player facing |
| INT-01 | 91 | All systems wired in combatScene & zoneExploration |
| INT-02 | 91 | CombatScene uses LOS/Stealth/Cover/AI in encounters |
| INT-03 | 91 | ZoneExploration uses FogOfWar/Minimap/MapGenerator |
| INT-04 | 91 | Performance — ?probe FPS ≥30 on phone with all systems |
| INT-05 | 91 | Browser matrix — 3 profiles clean with all systems active |
| UIX-01 | 98 | ≥48px touch targets on all interactive buttons |
| UIX-02 | 98 | Touch-optimized button hit areas (hit area may exceed visual bounds) |
| UIX-03 | 98 | Consistent press feedback on all buttons (spring scale or instant snap under reduced motion) |
| UIX-04 | 99 | Responsive viewport handling — HUD elements reposition correctly at 400×666 portrait, 720×400 landscape, 400×720 desktop |
| UIX-05 | 99 | Adaptive canvas scaling — UI elements scale appropriately at non-integer viewport sizes |
| UIX-06 | 99 | HUD status indicators remain visible and readable across all viewport sizes |
| UIX-07 | 100 | Reduced-motion instant snap for all UI animations (entrance reveals, spring physics, fades) |
| UIX-08 | 100 | Reduced-motion toggle in Settings UI (persists via SaveSystem) |
| SAV-01 | 101 | Save version tracking — `G.state.saveVersion` records save format version |
| SAV-02 | 101 | Save validation on load — validate save integrity before hydrating state |
| SAV-03 | 102 | Save repair — auto-repair common corruption (missing fields, wrong types) |
| SAV-04 | 102 | Migration chain — version-aware migration from old save formats |
| SAV-05 | 103 | Save file compaction — prune deprecated/empty/null fields before write |
| SAV-06 | 104 | Backup restoration — restore from .bak key with validateSave() check |
| UIX-09 | 105 | Migration UI in Settings — display saveVersion, last migration, re-run option |
| UIX-10 | 106 | Migration progress tracking — G.state._migrationLog array for UI display |
| WALK-01 | 108 | Affinity meter walkthrough on clean save fixture |
| WALK-02 | 108 | Bond scenes walkthrough on clean save fixture |
| WALK-03 | 109 | Combat log/Toast walkthrough on clean save fixture |
| WALK-04 | 109 | Duo button walkthrough on clean save fixture |
| WALK-05 | 110 | Feed/train taps walkthrough on clean save fixture |
| WALK-06 | 110 | Aura lines walkthrough on clean save fixture |
| WALK-07 | 111 | Variant tease walkthrough on clean save fixture |
| WALK-08 | 111 | Gift picker walkthrough on clean save fixture |
| PERF-02 | 112 | Dense-map walkthrough with ?probe numbers |
| PERF-03 | 112 | Reduced-motion walkthrough on/off verified |
| PERF-04 | 113 | Existing-worker cache activation evidence |
| PERF-05 | 113 | &selftest input-chain self-test captured |
| WALK-09 | 114 | Worker/cache activation walkthrough on clean save fixture |
| WALK-10 | 115 | Legacy-save boot walkthrough on clean save fixture |
| WALK-11 | 116 | Event walkthrough on clean save fixture |
| WALK-12 | 117 | Full-loop journey matrix walkthrough on clean save fixture |

</details>

<details>
<summary>🚧 v18.0 QA & Ship (Phases 118–122) — PLANNED</summary>

- [x] Phase 118: Code Logic Review (Depends on: none) — QA-01–05: review save hydration, combat math, bond state mutations, navigation lifecycle guards; grep-clean Firebase + stale versions
- [x] Phase 119: Browser Verification (Depends on: 118) — QA-06–10: verify_matrix.py 3 profiles, ?probe FPS ≥30fps, &selftest input-chain, 26 scenes boot clean, SW precache activation
- [x] Phase 120: Node Test Suite (Depends on: none) — QA-11: node --test tests/*.test.js 763/0 pass
- [x] Phase 121: UI Invariants (Depends on: none) — QA-12: check_ui_invariants.sh clean
- [x] Phase 122: Ship & Push (Depends on: 119, 120, 121) — SHIP-01–03: review diff, commit, push to origin master

</details>

<details>
<summary>✅ v19.0 QA & Ship Round 2 (Phases 118–122) — SHIPPED 2026-12-02</summary>

- [x] Phase 118: Code Logic Review (Depends on: none) — QA-01–05: review save.js, combatScene.js, bond.js, navigation.js, game.js; grep-clean Firebase + stale versions
- [x] Phase 119: Browser Verification (Depends on: 118) — QA-06–QA-11: verify_matrix.py 3 profiles, ?probe FPS ≥30fps, &selftest input-chain, 26 scenes boot clean, full game loop, SW precache activation
- [x] Phase 120: Node Test Suite (Depends on: none) — QA-11: node --test tests/*.test.js 763/0 pass
- [x] Phase 121: UI Invariants (Depends on: none) — QA-12: check_ui_invariants.sh clean
- [x] Phase 122: Ship & Push (Depends on: 119, 120, 121) — SHIP-01–03: review diff, commit, push to origin master

</details>

<details>
<summary>✅ v20.0 QA & Code Review (Phases 129–134) — SHIPPED 2026-12-02</summary>

- [x] Phase 129: Code Logic Review (Depends on: none) — QA-01–06: review save.js, combatScene.js, bond.js, navigation.js, game.js, raycaster.js; grep-clean Firebase + stale versions
- [x] Phase 130: Gap Analysis (Depends on: 129) — GAP-01–04: identify missing features, incomplete systems, unconnected components, pacing issues
- [x] Phase 131: UI Sync (Depends on: 129) — UI-01–05: update UI for loading overlay fix, touch targets, reduced motion, press feedback, previous updates
- [x] Phase 132: Pace Recommendation (Depends on: 129, 130) — PACE-01–03: recommend correct development pace, prioritize remaining work
- [x] Phase 133: Browser Verification (Depends on: 131) — QA-07–QA-12: verify_matrix.py 3 profiles, ?probe FPS ≥30fps, &selftest input-chain, 26 scenes boot clean, full game loop, SW precache activation
- [x] Phase 134: UI Invariants (Depends on: 131) — QA-13: check_ui_invariants.sh clean

</details>

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 129 - Code Logic Review | v20.0 | 1/1 | Complete | 2026-12-02 |
| 130 - Gap Analysis | v20.0 | 1/1 | Complete | 2026-12-02 |
| 131 - UI Sync | v20.0 | 1/1 | Complete | 2026-12-02 |
| 132 - Pace Recommendation | v20.0 | 1/1 | Complete | 2026-12-02 |
| 133 - Browser Verification | v20.0 | 1/1 | Complete | 2026-12-02 |
| 134 - UI Invariants | v20.0 | 1/1 | Complete | 2026-12-02 |

## Requirement Traceability

| REQ-ID | Phase | Requirement |
|--------|-------|-------------|
| QA-01 | 129 | Review save.js hydration and migration for null-safety on legacy saves |
| QA-02 | 129 | Review combatScene.js combat math for off-by-one errors |
| QA-03 | 129 | Review bond.js affinity/combo/gift state mutations for exactly-once behavior |
| QA-04 | 129 | Review navigation.js and game.js scene lifecycle guards, leaks |
| QA-05 | 129 | Review raycaster.js 3D raycaster adapter |
| QA-06 | 129 | Grep src/ for zero firebase references and zero stale version displays |
| GAP-01 | 130 | Identify missing features across all systems |
| GAP-02 | 130 | Identify incomplete systems that need completion |
| GAP-03 | 130 | Identify unconnected components (features that don't integrate) |
| GAP-04 | 130 | Identify pacing issues (too fast/slow progression, missing unlock gates) |
| UI-01 | 131 | Update UI for loading overlay fix (500ms minimum display in game.js) |
| UI-02 | 131 | Update UI for touch targets (≥48px on all interactive buttons) |
| UI-03 | 131 | Update UI for reduced-motion support (all animation code paths check R.reducedMotion()) |
| UI-04 | 131 | Ensure consistent press feedback across all buttons (0.97x scale, instant snap under reduced motion) |
| UI-05 | 131 | Review UI for all previous v18.0/v19.0 updates not yet reflected in UI |
| PACE-01 | 132 | Recommend correct development pace forward |
| PACE-02 | 132 | Prioritize remaining work (quick wins vs. longer-term initiatives) |
| PACE-03 | 132 | Document pace recommendation with specific action items |
| QA-07 | 133 | verify_matrix.py --budget 6000 passes on all 3 profiles |
| QA-08 | 133 | ?probe FPS probe measures ≥30fps on phone profile |
| QA-09 | 133 | &selftest input-chain self-test captures without errors |
| QA-10 | 133 | All 26 scenes boot and render with zero console errors across profiles |
| QA-11 | 133 | Full game loop verified (controls, progression, win/loss states, console/runtime errors) |
| QA-12 | 133 | Service worker precache activation verified on clean save fixture |
| QA-13 | 134 | check_ui_invariants.sh clean — syntax, script loading, UI invariants pass |

**Coverage:** 48 phases | 132 requirements mapped | All covered ✓

<details>
<summary>🚧 v21.0 QA & Code Review (Phases 135–140) — PLANNED</summary>

- [x] Phase 135: Code Logic Review (Depends on: none) — QA-01–06: review save.js, combatScene.js, bond.js, navigation.js, game.js, raycaster.js; grep-clean Firebase + stale versions
- [x] Phase 136: Gap Analysis (Depends on: 135) — GAP-01–04: identify missing features, incomplete systems, unconnected components, pacing issues
- [x] Phase 137: UI Sync (Depends on: 135) — UI-01–05: update UI for loading overlay fix, touch targets, reduced motion, press feedback, previous updates, centered viewport, HUD consistency
- [x] Phase 138: Pace Recommendation (Depends on: 135, 136) — PACE-01–03: recommend correct development pace, prioritize remaining work
- [x] Phase 139: Browser Verification (Depends on: 137) — QA-07–QA-12: verify_matrix.py 3 profiles, ?probe FPS ≥30fps, &selftest input-chain, 26 scenes boot clean, full game loop, SW precache activation
- [x] Phase 140: UI Invariants (Depends on: 137) — QA-13: check_ui_invariants.sh clean

</details>

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 129 - Code Logic Review | v20.0 | 1/1 | Complete | 2026-12-02 |
| 130 - Gap Analysis | v20.0 | 1/1 | Complete | 2026-12-02 |
| 131 - UI Sync | v20.0 | 1/1 | Complete | 2026-12-02 |
| 132 - Pace Recommendation | v20.0 | 1/1 | Complete | 2026-12-02 |
| 133 - Browser Verification | v20.0 | 1/1 | Complete | 2026-12-02 |
| 134 - UI Invariants | v20.0 | 1/1 | Complete | 2026-12-02 |
| 135 - Code Logic Review | v21.0 | 1/1 | Complete | 2026-12-02 |
| 136 - Gap Analysis | v21.0 | 1/1 | Complete | 2026-12-02 |
| 137 - UI Sync | v21.0 | 1/1 | Complete | 2026-12-02 |
| 138 - Pace Recommendation | v21.0 | 1/1 | Complete | 2026-12-02 |
| 139 - Browser Verification | v21.0 | 1/1 | Complete | 2026-12-02 |
| 140 - UI Invariants | v21.0 | 1/1 | Complete | 2026-12-02 |
| 141 - UI Design Pass | v22.0 | 4/3 | Complete    | 2026-12-10 |
| 142 - Component Refactoring | v22.0 | 1/1 | Complete | 2026-12-09 |
| 143 - Layout & Responsiveness | v22.0 | 1/1 | Complete | 2026-12-09 |
| 144 - Design System Tokens | v22.0 | 1/1 | Complete | 2026-12-09 |
| 145 - Accessibility & A11y | v22.0 | 1/1 | Complete | 2026-12-09 |
| 146 - Final UI QA | v22.0 | 1/1 | Complete | 2026-12-09 |
| 147 - Loading Overlay Fix | v22.0 | 1/1 | Complete | 2026-12-09 |
| 148 - Scene-by-Scene Audit | v22.0 | 1/1 | Complete | 2026-12-09 |
| 149 - Combat System Review | v22.0 | 1/1 | Complete | 2026-12-09 |
| 150 - Save System Audit | v22.0 | 1/1 | Complete | 2026-12-09 |
| 151 - UI Component Review | v22.0 | 1/1 | Complete | 2026-12-09 |
| 152 - Responsive Design Check | v22.0 | 1/1 | Complete | 2026-12-09 |
| 153 - PWA/Manifest Audit | v22.0 | 1/1 | Complete | 2026-12-09 |
| 154 - Console Error Monitoring | v22.0 | 1/1 | Complete | 2026-12-09 |
| 155 - Performance Audit | v22.0 | 1/1 | Complete | 2026-12-09 |
| 156 - Accessibility Audit | v22.0 | 1/1 | Complete | 2026-12-09 |
| 157 - First-Time User Onboarding | v23.0 | 1/1 | Plan created | — |
| 158 - Zone Progression Clarity | v23.0 | 1/1 | Plan created | — |
| 159 - Travel Map UX Improvements | v23.0 | 2/2 | Plan created | — |
| 160 - Welcome Scene Polish | v23.0 | 0/1 | Planned | — |
| 161 - Combat System Exposure & Balance | v23.0 | 0/1 | Planned | — |
| 162 - Ashram Upgrade Progression Path | v23.0 | 0/1 | Planned | — |
| 163 - FluidNav & Bottom Bar Polish | v23.0 | 0/1 | Planned | — |
| 164 - Character Creation Ability Previews | v23.0 | 4/4 | Plan created | — |
| 165 - Bazaar Categorization & Filters | v23.0 | 1/1 | Plan created | — |
| 166 - Save/Load UX Enhancements | v23.0 | 0/1 | Planned | — |
| 167 - Performance & Mobile Optimization | v23.0 | 0/1 | Planned | — |
| 168 - Cross-Scene Visual Consistency | v23.0 | 0/1 | Planned | — |
| 169 - Error Boundaries & Graceful Degradation | v23.0 | 0/1 | Planned | — |
| 170 - v23.0 Final QA & Ship | v23.0 | 3/3 | Plan created | — |

## Requirement Traceability

| REQ-ID | Phase | Requirement |
|--------|-------|-------------|
| QA-01 | 129 | Review save.js hydration and migration for null-safety on legacy saves |
| QA-02 | 129 | Review combatScene.js combat math for off-by-one errors |
| QA-03 | 129 | Review bond.js affinity/combo/gift state mutations for exactly-once behavior |
| QA-04 | 129 | Review navigation.js and game.js scene lifecycle guards, leaks |
| QA-05 | 129 | Review raycaster.js 3D raycaster adapter |
| QA-06 | 129 | Grep src/ for zero firebase references and zero stale version displays |
| GAP-01 | 130 | Identify missing features across all systems |
| GAP-02 | 130 | Identify incomplete systems that need completion |
| GAP-03 | 130 | Identify unconnected components (features that don't integrate) |
| GAP-04 | 130 | Identify pacing issues (too fast/slow progression, missing unlock gates) |
| UI-01 | 131 | Update UI for loading overlay fix (500ms minimum display in game.js) |
| UI-02 | 131 | Update UI for touch targets (≥48px on all interactive buttons) |
| UI-03 | 131 | Update UI for reduced-motion support (all animation code paths check R.reducedMotion()) |
| UI-04 | 131 | Ensure consistent press feedback across all buttons (0.97x scale, instant snap under reduced motion) |
| UI-05 | 131 | Hide gameplay HUD stats (gold, level, XP, etc.) on title screen |
| UI-06 | 131 | Standardize top HUD across all screens (consistent height, layout, alignment, typography) |
| UI-07 | 131 | Center game frame on desktop viewports with balanced margins |
| UI-08 | 131 | Review UI for all previous v18.0/v19.0/v20.0 updates not yet reflected in UI |
| PACE-01 | 132 | Recommend correct development pace forward |
| PACE-02 | 132 | Prioritize remaining work (quick wins vs. longer-term initiatives) |
| PACE-03 | 132 | Document pace recommendation with specific action items |
| QA-07 | 133 | verify_matrix.py --budget 6000 passes on all 3 profiles |
| QA-08 | 133 | ?probe FPS probe measures ≥30fps on phone profile |
| QA-09 | 133 | &selftest input-chain self-test captures without errors |
| QA-10 | 133 | All 26 scenes boot and render with zero console errors across profiles |
| QA-11 | 133 | Full game loop verified (controls, progression, win/loss states, console/runtime errors) |
| QA-12 | 133 | Service worker precache activation verified on clean save fixture |
| QA-13 | 134 | check_ui_invariants.sh clean — syntax, script loading, UI invariants pass |
| FTUE-01 | 157 | Guided first-time user experience with class/hero previews and combat walkthrough |
| FTUE-02 | 157 | Tour system integration for progressive system unlocks |
| ZPC-01 | 158 | Visual zone unlock requirements and progress indicators |
| ZPC-02 | 158 | Realm advancement path clarity |
| TMX-01 | 159 | Landmark/event discovery and zone info panels |
| TMX-02 | 159 | Pan/zoom indicators and selected zone highlight |
| TMX-03 | 159 | Event resolution flow clarity |
| WSP-01 | 160 | Skip option for returning players |
| WSP-02 | 160 | Chaptered intro with animated transitions |
| CSE-01 | 161 | First combat encounter reachable and balanced |
| CSE-02 | 161 | Scripted first battle with tutorial integration |
| AUP-01 | 162 | Visual ashram upgrade progression tree |
| AUP-02 | 162 | Recipe tier indicators and cultivation/prana rate display |
| FNP-01 | 163 | FluidNav icon+label mode with active state |
| FNP-02 | 163 | Badge consolidation and swipe hints |
| CCA-01 | 164 | Class/hero ability previews and playstyle tags |
| CCA-02 | 164 | Starting skills and stats visibility |
| BZC-01 | 165 | Bazaar category tabs and sort/filter options |
| BZC-02 | 165 | Sell confirmation and price/rarity sort |
| SLU-01 | 166 | Save slot preview with level/zone/playtime |
| SLU-02 | 166 | Quick save FAB and auto-save indicator |
| PMO-01 | 167 | Boot time <2s, FPS ≥30 on low-end phone |
| PMO-02 | 167 | Reduced-motion instant skip and bundle size audit |
| CSV-01 | 168 | Unified HUD height and consistent panel radii |
| CSV-02 | 168 | Color token usage audit and typography scale enforcement |
| EBD-01 | 169 | Scene-level error boundaries and fallback UI |
| EBD-02 | 169 | Console error capture and recovery flows |
| V23QA-01 | 170 | Full browser matrix (3 profiles), 26-scene boot test |
| V23QA-02 | 170 | ?probe FPS, &selftest, SW precache, console clean |

**Coverage:** 71 phases | 181 requirements mapped | All covered ✓

## v22.0 UI Polish & Frontend Refinement

### Phase 141: UI Design Pass

**Goal:** Establish design system tokens, typography scale, color palette, spacing system, and component variants
**Depends on:** none
**Plans:** 4/3 plans complete
**Plan list:**
- [x] 141-01-PLAN.md — Create centralized design-tokens module, refactor renderer.js to re-export, refactor all UI components to import designTokens with consistent variant definitions

### Phase 142: Component Refactoring

**Goal:** Refactor all UI components (Button, Panel, Card, Text, ProgressBar, ScrollList, Toast, InlineHint, ContextualBadge, BlockerTooltip) to use R.spacing tokens
**Depends on:** 141
**Plans:** 3 plans created
**Plan list:**
- [x] 142-01-PLAN.md — Refactor Button, Panel, Card components (src/ui/button.js, panel.js, card.js)
- [x] 142-02-PLAN.md — Refactor Text, ProgressBar, ScrollList components (src/ui/text.js, progressBar.js, list.js)
- [x] 142-03-PLAN.md — Refactor Feedback components (Toast, InlineHint, ContextualBadge, BlockerTooltip in src/ui/feedback.js)

### Phase 143: Layout & Responsiveness

**Goal:** Implement portrait, landscape, desktop, tablet viewports with fluid typography
**Depends on:** 142

### Phase 144: Design System Tokens

**Goal:** Create color, spacing, typography, radius, and shadow tokens
**Depends on:** 143

### Phase 145: Accessibility & A11y

**Goal:** Implement touch targets, focus states, screen reader labels, color contrast, reduced motion
**Depends on:** 144

### Phase 146: Final UI QA

**Goal:** UI invariants check, browser matrix, visual regression, performance, smoke test
**Depends on:** 141, 142, 143, 144, 145

### Phase 147: Loading Overlay Fix

**Goal:** 99% "Loading boot" overlay — ensure overlay completes/dismisses properly on fast/cached loads
**Depends on:** none

### Phase 148: Scene-by-Scene Audit

**Goal:** Verify all 27 scenes load and render without console errors
**Depends on:** 147

### Phase 149: Combat System Review

**Goal:** combatScene.js logic, damage calculation, win/loss states, affinity gains
**Depends on:** 148

### Phase 150: Save System Audit

**Goal:** save.js persistence, hydration, migration, null-safety, prototype pollution guards
**Depends on:** 148

### Phase 151: UI Component Review

**Goal:** button, panel, card, modal, text components — touch targets, press feedback, reduced motion
**Depends on:** 148

### Phase 152: Responsive Design Check

**Goal:** portrait/landscape/desktop viewports, fluid typography, touch targets
**Depends on:** 151

### Phase 153: PWA/Manifest Audit

**Goal:** manifest.json, service worker, offline capability, precache activation
**Depends on:** 152

### Phase 154: Console Error Monitoring

**Goal:** Verify zero console errors across all scenes and profiles
**Depends on:** 148

### Phase 155: Performance Audit

**Goal:** Boot time, FPS probe ≥30fps on phone, reduced-motion skip
**Depends on:** 154

### Phase 156: Accessibility Audit

**Goal:** touch targets (≥48px), focus states, screen reader labels, color contrast, reduced motion
**Depends on:** 151, 155

### Phase 157: First-Time User Onboarding

**Goal:** Implement guided tutorial flow for new players — character creation hints, class/hero ability previews, first combat walkthrough, tour system integration
**Depends on:** 156
**Based on:** Browser audit — no guided FTUE, class selection shows no ability previews, first combat not reached in playthrough
**Plans:** 1 plan created
**Plan list:**
- [ ] 157-02-PLAN.md — Gap closure: create missing test files (onboarding.test.js, save_onboarding.test.js)

### Phase 158: Zone Progression Clarity

**Goal:** Clear visual indicators for zone unlock requirements, progress tracking, and realm advancement — why zones are locked, what unlocks them
**Depends on:** 157
**Based on:** Browser audit — 5/6 zones locked with no clear progression path, only Aryavarta available
**Plans:** 1 plan created
**Plan list:**
- [ ] 158-01-PLAN.md — Zone lock indicators, zone progress bars, realm progress section

### Phase 159: Travel Map UX Improvements

**Goal:** Better landmark/event discovery, zone info panels, pan/zoom indicators, selected zone highlight, event resolution flow
**Depends on:** 158
**Based on:** Browser audit — map pan/drag works but landmarks/events unclear, no zone info on hover, enter zone button state confusing
**Plans:** 2 plans created
**Plan list:**
- [ ] 159-01-PLAN.md — Pulsing landmark/event indicators, minimap, selected zone highlight
- [ ] 159-02-PLAN.md — Zone info panel with event resolution flow

### Phase 160: Welcome Scene Polish

**Goal:** Skip option for returning players, shorter text or chaptered intro, animated transitions to character create
**Depends on:** 159
**Based on:** Browser audit — long typewriter text with no visible skip, no chapter breaks

### Phase 161: Combat System Exposure & Balance

**Goal:** Ensure first combat encounter is reachable and balanced — scripted first battle, enemy HP/damage tuning, tutorial integration
**Depends on:** 160
**Based on:** Browser audit — playthrough reached bazaar but not combat; first battle tutorial exists but not triggered

### Phase 162: Ashram Upgrade Progression Path

**Goal:** Visual progression tree for ashram upgrades, unlock previews, recipe tier indicators, cultivation/prana rate display
**Depends on:** 161
**Based on:** Browser audit — upgrade costs shown but no progression tree, recipe unlocks unclear

### Phase 163: FluidNav & Bottom Bar Polish

**Goal:** Icon + label mode, active state highlight, swipe gesture hints, badge consolidation
**Depends on:** 162
**Based on:** Browser audit — FluidNav is functional but icons-only, no labels, badge counts could be clearer

### Phase 164: Character Creation Ability Previews

**Goal:** Show class/hero stats, starting skills, playstyle tags before selection — hover/tap for details
**Depends on:** 163
**Based on:** Browser audit — class selection shows name/desc/focus but no ability previews, hero stats shown but no playstyle context
**Plans:** 4 plans created
**Plan list:**
- [ ] 164-01-PLAN.md — Create UI.PreviewTooltip component in feedback.js for unified ability preview system
- [ ] 164-02-PLAN.md — Add starting skills to CLASS_DATA and implement Class Ability Previews with Playstyle Tags
- [ ] 164-03-PLAN.md — Implement Hero Signal Skill Preview with Playstyle Tags and cinematic modal
- [ ] 164-04-PLAN.md — Integration testing, unit tests, and manual verification across mobile/desktop

### Phase 165: Bazaar Categorization & Filters

**Goal:** Category tabs (weapons, armor, consumables, materials), sort by price/rarity, sell confirmation
**Depends on:** 164
**Based on:** Browser audit — basic shop scene, no categorization, all items in single list
**Plans:** 1 plan created
**Plan list:**
- [ ] 165-01-PLAN.md — Category tabs, sort dropdown, sell confirmation modal, rarity visuals

### Phase 166: Save/Load UX Enhancements

**Goal:** Save slot preview (level, zone, playtime), quick save FAB, auto-save indicator, migration progress UI
**Depends on:** 165
**Based on:** Browser audit — Continue button works but no save preview, auto-save runs silently
**Plans:** 4 plans created
**Plan list:**
- [ ] 166-01-PLAN.md — Save Slot Preview Cards (SaveSlotCard component, SaveLoadScene integration)
- [ ] 166-02-PLAN.md — Quick Save FAB (FAB component, game.js scene lifecycle integration)
- [ ] 166-03-PLAN.md — Auto-Save Indicator (SaveSystem events, renderer.js HUD rendering)
- [ ] 166-04-PLAN.md — Migration Progress UI (SaveSystem migration events, MigrationProgressModal)

### Phase 167: Performance & Mobile Optimization

**Goal:** Boot time <2s, FPS ≥30 on low-end phone, reduced-motion instant skip, bundle size audit
**Depends on:** 166
**Based on:** Browser audit — DPR 2 on desktop, need phone profile verification
**Plans:** 4 plans created
**Plan list:**
- [ ] 167-01-PLAN.md — Boot Time Optimization: Lazy loading for non-critical scenes (bazaar, saveLoad, combatScene)
- [ ] 167-02-PLAN.md — FPS Optimization: Frame budget monitoring, auto quality scaling at 20fps/15fps
- [ ] 167-03-PLAN.md — Reduced Motion Instant Skip: R.spring/R.easePremium instant paths, CSS prefers-reduced-motion
- [ ] 167-04-PLAN.md — Bundle Size Audit: tools/bundle-audit.js, JS <500KB gzipped, Total <1MB

### Phase 168: Cross-Scene Visual Consistency

**Goal:** Unified HUD height, consistent panel radii, color token usage audit, typography scale enforcement
**Depends on:** 167
**Based on:** Browser audit — Ashram HUD differs from travel map, title has no HUD, bazaar unknown

### Phase 169: Error Boundaries & Graceful Degradation

**Goal:** Scene-level error boundaries, fallback UI for failed loads, console error capture, recovery flows
**Depends on:** 168
**Based on:** Browser audit — no errors encountered but no error boundary infrastructure visible

### Phase 170: v23.0 Final QA & Ship

**Goal:** Full browser matrix (3 profiles), 26-scene boot test, ?probe FPS, &selftest, SW precache, console clean
**Depends on:** 169
**Based on:** Browser audit — establishes complete verification checklist
**Plans:** 3 plans created
**Plan list:**
- [ ] 170-01-PLAN.md — Browser Matrix & 26-Scene Boot Test (verify_matrix.py 3 profiles, boot_test.js 26 scenes, ?probe FPS, &selftest)
- [ ] 170-02-PLAN.md — SW Precache & Console Clean (Cache Storage verification, zero console errors/warnings)
- [ ] 170-03-PLAN.md — Version Bump & Release (manifest.json 23.0.0, saveVersion 23, CHANGELOG.md, git tag v23.0)
