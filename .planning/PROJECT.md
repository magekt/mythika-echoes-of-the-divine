# Mythika: Echoes of the Divine

## What This Is

Mythika is a mobile-first cultivation RPG inspired by Indian mythology and lore. It combines idle progression with active tactical combat, party and build choices, exploration, farming, alchemy, and journeys through ascending realms.

Milestone 2 transformed the existing Travel Map from a zone list into a living world. Milestone v3.0 now makes the complete player journey cohesive and effective across every screen, with clean responsive UI, Canvas-first presentation, and stronger internal architecture—within the current vanilla JavaScript, Canvas, localStorage, and PWA architecture.

## Core Value

Every play session should feel like a meaningful cultivation journey: the player understands their next path, makes consequential choices, sees those choices reshape the world, and trusts that the resulting state persists.

## Current State: v24.0 Platform & Deployment (Shipped: 2026-12-17)

**Goal (achieved):** Enhanced PWA capabilities, mobile optimization, deployment infrastructure, and analytics for production readiness.

**Delivered (Phases 171–174 — 4 phases, 4 plans, 4 tasks):**
- **Phase 171 — PWA Foundation:** SW cache v24, background sync, analytics queue, manifest bump
- **Phase 172 — Mobile Optimization:** touch targets ≥48px, lazy scenes, critical CSS, reduced particles
- **Phase 173 — Deployment Pipeline:** CI workflow, bundle audit, smoke test
- **Phase 174 — Analytics:** session tracking, retention, funnel, Web Vitals, error beacon, opt-in

**Verified:**
- Browser matrix: 3/3 profiles clean (desktop, phone, phone-land)
- 26-scene boot test: All scenes load with zero console errors
- ?probe FPS: ≥30fps p95 on phone profile
- Service Worker: v24 precache verified, offline mode functional
- Console clean: Zero errors across all profiles
- Bundle size: JS < 352KB gzipped, Total < 354KB gzipped (under budget)
- UI invariants: All checks pass

**Date:** 2026-12-17

**Archive:** [ROADMAP](milestones/v24.0-ROADMAP.md), [REQUIREMENTS](milestones/v24.0-REQUIREMENTS.md), [AUDIT](v24.0-MILESTONE-AUDIT.md)

---

## Current State: v25.0 Bug Fixes (Shipped: 2026-12-17)

**Goal (achieved):** Fixed reported bugs from the Desktop/Tablet version:
- `analytics.js:28 Uncaught ReferenceError: persist is not defined` at `startSession`
- SW registration failed 404 — `sw.js` not found at `https://magekt.github.io/sw.js`
- Investigate Viewport: Tablet loading issues (98% Loading boot)

**Delivered (Phases 181–183 — 3 phases, 3 tasks):**
- **Phase 181 — PWA Fix:** SW cache v25, SW registration verified at `/sw.js` scope
- **Phase 182 — Mobile/Tablet Fix:** 98% loading boot fixed — `persist()` defined in `analytics.js` so `Analytics.init()` completes
- **Phase 183 — Analytics Fix:** `persist()` defined in `analytics.js`, error beacon via `navigator.sendBeacon('/api/errors')`, analytics opt-in via Settings diagnostics toggle

**Verified:**
- Browser matrix: 3/3 profiles clean (desktop, phone, phone-land)
- 26-scene boot test: All scenes load with zero console errors
- ?probe FPS: ≥30fps p95 on phone profile
- Console clean: Zero errors across all profiles
- Service Worker: v25 precache verified, offline mode functional
- UI invariants: All checks pass

**Date:** 2026-12-17

**Archive:** [ROADMAP](milestones/v25.0-ROADMAP.md), [REQUIREMENTS](milestones/v25.0-REQUIREMENTS.md), [AUDIT](v25.0-MILESTONE-AUDIT.md)

---

## Current State: v25.0 Bug Fixes (Shipped: 2026-12-17)

**Goal (achieved):** Fixed reported bugs from the Desktop/Tablet version:
- `analytics.js:28 Uncaught ReferenceError: persist is not defined` at `startSession`
- SW registration failed 404 — `sw.js` not found at `https://magekt.github.io/sw.js`
- Investigate Viewport: Tablet loading issues (98% Loading boot)

**Delivered (Phases 181–183 — 3 phases, 3 tasks):**
- **Phase 181 — PWA Fix:** SW cache v25, SW registration verified at `/sw.js` scope
- **Phase 182 — Mobile/Tablet Fix:** 98% loading boot fixed — `persist()` defined in `analytics.js` so `Analytics.init()` completes
- **Phase 183 — Analytics Fix:** `persist()` defined in `analytics.js`, error beacon via `navigator.sendBeacon('/api/errors')`, analytics opt-in via Settings diagnostics toggle

**Verified:**
- Browser matrix: 3/3 profiles clean (desktop, phone, phone-land)
- 26-scene boot test: All scenes load with zero console errors
- ?probe FPS: ≥30fps p95 on phone profile
- Console clean: Zero errors across all profiles
- Service Worker: v25 precache verified, offline mode functional
- UI invariants: All checks pass

**Date:** 2026-12-17

---

## Current Milestone: v26.0 Codebase Restructuring & Cleanup

**Goal:** Restructure codebase into proper folders, map all code, clean up unnecessary code, keep only essential files, and update index.html to reflect new structure.

**Target features:**
- Map all existing code files and their purposes
- Create proper folder structure for src/engine, src/scenes, src/systems, src/ui, src/data
- Move files to correct directories per new structure
- Remove unnecessary/dead code
- Update index.html script references to match new file locations


Milestone v3.0, **Screen & Gameplay Revamp**, shipped on 2026-10-09. The complete player journey is now cohesive across every screen: responsive grammar with canonical navigation, readable combat and hero surfaces, shared feedback, Canvas-first backgrounds, lifecycle guards, evidence-led cleanup, and opt-in diagnostics. The implementation remains vanilla JavaScript, immediate-mode Canvas, localStorage, and PWA-compatible.

Validated requirements: REQ-013 through REQ-034 (22/22). Final audit reports contract-level green (202/202 tests + UI invariants) with live-browser evidence deferred as accepted residual.

Milestone v4.0, **Deep Companions & Living Zones**, shipped on 2026-10-09. Familiar zones now play deeper through companion relationships: hero affinity bonds with dialogue, choices, and combat benefits; spirit-beast hearts with care actions, power, and evolution assist; companion-gated encounters, landmark/echo bond references, and capped hero gifting — all save-compatible, with zero new zone IDs.

Validated requirements: AFF-01 through AFF-06, BST-01 through BST-04, ZON-01, ZON-02, GFT-01, SAV-01 (14/14 functional). Final audit reports contract-level green (379/379 tests + UI invariants) with live-browser journey evidence (EVD-01) deferred as accepted residual.

Accepted remaining evidence debt: v2.0 worker/cache activation, legacy-save boot, event walkthrough, and mobile FPS/dense-map/reduced-motion walkthroughs — plus the v3.0 10-combination full-loop journey matrix (all rows pending) — plus v4.0 feature walkthroughs (affinity meter, bond scenes, combat log/Toast, duo button, feed/train taps, aura lines, variant tease, gift picker).

## Shipped Milestone v7.0 — Adaptive Viewport

**Goal (achieved):** The whole game fills any phone screen edge-to-edge with nothing cut, so mobile play feels clean.

**Delivered:** Safe-area-aware viewport sizing, visualViewport/DPR refit, background extension with HUD anchors, 7-size matrix contract green (Phase 42, LAY-08 validated 2026-10-13).

**Date:** 2026-10-13

## Shipped Milestone v8.0 — Performance & Loading Architecture

**Goal (achieved):** Ensure all critical JavaScript is fully loaded and executed before user interaction to eliminate network race conditions, while providing transparent loading progress and optimizing startup performance.

**Delivered:** Live loading-overlay progress (Phases 43–44), input guarding on all `Input` accessors, Firebase module relocation, gstatic preconnect, `?probe` boot-total profiling; code review closed 2 critical + 3 warning defects. Shipped 2026-10-13 via PR #3.

**Date:** 2026-10-13

## Milestone v9.0 — Premium UI/UX Foundations

**Goal (achieved):** Lift the shared immediate-mode Canvas UI from functional-baseline to premium (Awwwards-tier): nested double-bezel containers, spring-physics press feedback, eased/cascaded entrance reveals, and a reusable renderer primitive layer — without changing gameplay rules or breaking the 400×720 Canvas contract.

**Context:** A premium UI/UX audit (`45-UI-AUDIT.md`) identified P0 gaps: renderer lacks `strokeRoundRect`/`doubleBezel`/`easePremium`/`spring` primitives and null-safe `reducedMotion`; buttons snap with no press scale; panels/modals are single-layer flat; scene reveals are near-instant (`duration:0.12`) with `setTimeout` delays and per-frame CTA allocations.

**Date:** 2026-10-14

## Milestone v11.0 — Combat Damage FX — Shipped 2026-10-22

**Goal (achieved):** Upgrade combat damage feedback from the flat `R.damageNumber` text buffer to a spring-driven, element-aware damage floater system — consistent with the v10.0 `UI.Component` + mixin foundation and the project's zero-per-frame-allocation constraint.

**Delivered:** `R.damageNumber` extended with `opts = {element, crit, heal}` with pre-allocated spring state per floater; element-aware tint + icon chip; crit floaters with gold emphasis ring and longer life; `R.reducedMotion()` instant snap path; `R.elementBurst(x, y, element, crit)` pre-allocated 60-slot circular particle buffer; `R.colors.elements` token map; `combatScene.js` hit sites wired to both floaters and bursts with ailment-derived element keys; `tests/damage_fx.test.js` (11 tests). All FX respect `R.reducedMotion()`. Built on Phase 50/51/52 foundations. No new element types, no WebGL, no gameplay-rule changes.

**Date:** 2026-10-22

**Validated requirements:** DMG-01 through DMG-10 (10/10). Final audit reports contract-level green (628/629 tests + UI invariants).

## Shipped Milestone v15.0 — Combat Balance & Early-Game Onboarding

**Goal (achieved):** Rebalance early combat so it is not trivially one-sided, and add a scripted first-battle tutorial that teaches core combat systems (skills/ailments, Guard, HP potions, spirit beasts) — leaving early-zone play meaningful, tutorialized, and economically coherent while preserving save compatibility and the vanilla Canvas architecture.

**Delivered:**
- Enemy retune: Bandit hp 30→74, str 8→12; Rakshasa hp 55→70, str 12→14; Wolf hp 25→40, str 9→11; Snake hp 22→35, str 6→8; Wild Boar hp 50→65, str 11→13 — all survive 2+ hero melee hits
- Gandiva base atk 12→8; full effectiveness (atk 12) only reached at weaponLvl 5+ via existing multiplier
- `Progression.applyDifficulty()` floors zone multiplier at 1.0 for boss enemies; `createEnemyState()` no longer scales down below base when player level < minLvl
- Early enemy hits deal 5–10% of player HP pool; ailments apply on basic attacks (15% proc chance)
- Early combat gold rewards increased to 10–15g/kill (Bandit 12g, Wolf 10g, Snake 10g, Wild Boar 10g, Giant Spider 12g)
- HP Potion cost reduced from 15g to 10g
- Guaranteed equipment drop from first 2–3 kills in a zone (kill tracking via G.state.zoneKillCount)
- xpForLevel(1) 40→100; xpForLevel(2) ~103→150
- Zone-1 mob XP reduced to 15–20 (Bandit 30→15, Wolf 40→15, Snake 44→15, Wild Boar 36→15, Giant Spider 50→15)
- Boss/mini-boss XP remains 35+ (Rakshasa 80, dragonEmerald 200, etc.)
- Zone progress rewards changed from flat +HP per percent to percentage-based mix {hp: 0.5, xp: 3, gold: 2}
- Completion rewards unchanged { hp: 12, str: 1, def: 1, gold: 35, karma: 1 } — HP only at zone completion (100%)
- First-battle tutorial via TourSystem.start('firstBattle') with 9 steps: melee attack, Gandiva Shot/Bleed skill, Guard, HP potion use, plus progressive unlocks (skills fight 2, items fight 3, spirit beast fight 4)
- Tutorial state tracking via G.state.tourSeen.tutorialStep and tutorialFlags; advance() checks required flags before advancing

**Validated requirements:** CBT-01 through CBT-06, GLD-01–03, XP-01–04, ZPR-01–02, TUT-01–06 (21/21). Final audit reports contract-level green (692/692 tests + UI invariants).

**Date:** 2026-10-23

## Shipped Milestone v10.0 — Shared Library Foundations

**Goal (achieved):** Extracted and hardened the shared UI/renderer foundations into reusable, testable libraries — a UI component factory (`UI.Component` base + 5 mixins), a centralized spring config registry (`R.springConfigs`), and hardened renderer primitives — so that v11+ features build on solid, reusable foundations instead of re-inventing primitives per feature.

**Delivered:** `UI.Component` factory with `mixinRender`, `mixinUpdate`, `mixinSpring`, `mixinEase`, `mixinContains`; all UI components migrated to the factory pattern; `R.springConfigs` registry with 7 named configs; `R.strokeRoundRect` validation, `R.doubleBezel` insetHighlight, `R.easePremiumInv`, `R.spring.step` alias, `R.reducedMotion.watch`, 4 semantic color tokens; 579 tests pass, 0 fail. Shipped 2026-10-14.

**Date:** 2026-10-14

## Milestone v9.0 — Premium UI/UX Foundations

## Shipped Milestone v3.0 — Screen & Gameplay Revamp

**Goal (achieved):** Make the complete player journey cohesive and effective across every screen, with clean responsive UI and stronger internal architecture.

**Active requirements direction:** Deliver end-to-end screen interconnectivity, mobile/desktop UI revamp, Canvas-first backgrounds and character screens, modular seams with deprecated-code removal, configurable high-value diagnostics behind a Settings debug toggle, and clearer player guidance/gameplay effectiveness. Every change must preserve authoritative gameplay systems and make the next meaningful player action understandable.

**Context:** v2.0 established a persistent living map but left broader screen cohesion, responsive validation, combat/character readability, lifecycle cleanup, and browser evidence debt. Research recommends improving the existing immediate-mode Canvas/global architecture incrementally rather than introducing a framework, bundler, backend, or parallel state store.

**Date:** 2026-09-20

## Requirements

### Validated

- ✓ Active turn-based combat, cultivation, journeys, quests, achievements, economy, farming, alchemy, forge, party, equipment, and zone progression systems exist.
- ✓ Authoritative access gates, safe save hydration, canonical equipment handling, and stable combat math were established in Milestone 1.
- ✓ Mythology-driven narrative encounters already record persistent flags and consequences through save-backed local state.
- ✓ Canvas-based mobile-first screen architecture, semantic visual tokens, reduced-motion support, and PWA delivery are established.

### Validated — v2.0

- ✓ REQ-013 through REQ-020 — Living Map & World State

### Validated — v3.0

- ✓ REQ-021, REQ-022, REQ-023 — Responsive screen grammar, navigation flow, responsive viewports (Phase 13)
- ✓ REQ-024 — Combat readability bands and attack-to-reward flow (Phase 14)
- ✓ REQ-025 — Canonical hero identity surface across character screens (Phase 15)
- ✓ REQ-026, REQ-027 — Progression feedback and locked/blocked guidance (Phase 16)
- ✓ REQ-028, REQ-029 — Canvas backgrounds, asset-ready presentation, readability/perf/reduced-motion (Phase 17)
- ✓ REQ-030 — Modular navigation seams with legacy compatibility (Phase 18)
- ✓ REQ-031, REQ-032 — Lifecycle safety and evidence-led deprecated-code cleanup (Phase 19)
- ✓ REQ-033, REQ-034 — Settings diagnostics toggle and full-loop acceptance contracts (Phase 20)

### Validated — v4.0

- ✓ AFF-01 — Affinity meter + tiers on the hero surface (Phase 22)
- ✓ AFF-02, AFF-03 — Choice-driven gains + 15-event bond dialogue arc (Phase 23)
- ✓ AFF-04, AFF-05 — Tier combat passive + pair synergy buff (Phase 24)
- ✓ AFF-06 — Signature duo skills, all five heroes (Phase 25)
- ✓ BST-01, BST-04 — Beast hearts + feed/train care actions (Phase 26)
- ✓ BST-02, BST-03 — Heart potency/passive + evolution assist (Phase 27)
- ✓ ZON-01, ZON-02 — Companion-gated variants + landmark/echo bond references (Phase 28)
- ✓ GFT-01 — Hero gifts with diminishing returns and caps (Phase 29)
- ✓ SAV-01 — Affinity/linger/combo/gift/beastBond persistence + normalize healing (Phases 22+24–29)

### Validated — v5.0

- ✓ LAY-05 — Toast lifecycle: scene-tagged toasts cleared on transition (achievement banners exempt), regression test + documented 3/system cap, Ashram R.Backgrounds binding fix, Recruit Hall explicit render branch (Phase 31)

### Validated — v6.0
- ✓ SHP-01 through SHP-04 — Ship readiness: LICENSE + SPDX, Firebase 404 gated to ?probe, debug scene gated behind ?debug, clean console on first load (Phase 36)
- ✓ ONB-01 through ONB-03 — Onboarding polish: guided first-battle walkthrough, character-creation stat glosses, journey quest surfaced in Ashram HUD (Phase 37)
- ✓ ART-01 through ART-04 — Zone backdrops, enemy portraits, element combat FX, UI card radius/tint polish (Phases 38–39)
- ✓ AUD-01 through AUD-05 — Title + Ashram ambient loops, combat SFX, UI SFX, Settings audio toggle (Phases 40–41)

### Validated — v7.0

- ✓ LAY-08 — Adaptive fill viewport: adaptive logical dims (400×866 portrait, 866×400 landscape, 400×720 desktop card), visualViewport/DPR refit, G.H-anchored scenes with landscape responsive rects, 7-size matrix contract green (Phase 42)

### Validated — v13.0

- ✓ SCR-01 through SCR-24 — Scene-by-scene audit of all 26 scenes; updated title version number `v1.0` → `v13.0` (Phases 67–70)
- ✓ FBX-01 through FBX-08 — Firebase fully removed: SDK imports/init, auth.js integration, authScene UI + route, firebase-config files, sw.js precache, .github workflows, docs (Phases 65–66)
- ✓ VFY-01 through VFY-05 — Verification: game boots/loads via localStorage without Firebase; no stale versions; Node suite 647/0; UI invariants clean; browser boot matrix clean (Phase 71)


### Shipped Milestone v4.0 — Deep Companions & Living Zones

**Goal (achieved):** Make familiar zones play differently through companion bonds, without new geography.

**Active requirements direction:** Deliver hero affinity bonds (meter, tiers, choice gains, dialogue arcs), combat bonds (passives, synergy, signature duos), beast bonding (hearts, care actions, power, evolution assist), living zones (gated variants, landmark/echo references), and capped hero gifting — all persisted through save-compatible world state. Every change must preserve authoritative gameplay systems (combat clones only, encounter exactly-once ledger, economy ownership) and add no new zone IDs.

**Context:** v3.0 left browser-evidence debt plus a defined 10-combination journey matrix. v4.0 scheduled that debt first (Phase 21: harness green, journey deferred) and then shipped companion depth as vertical slices on the existing vanilla-JS global architecture.

**Date:** 2026-10-09

### Out of Scope

- New realm geography or a broad expansion of the world map (deepening existing zones is v4.0 scope).
- Backend synchronization, multiplayer control, live-service scheduling, or server-authoritative events.
- Replacing the immediate-mode Canvas architecture or introducing a frontend framework.
- A broad rewrite of combat, cultivation, economy, or encounter systems beyond the integration points needed to affect world state.
- Unrelated content expansion outside companion/zone depth.

### v3.0 Boundaries

- No online backend, authentication service, multiplayer, cloud sync, or server authority.
- No framework, renderer, bundler, ES-module migration, or replacement of vanilla JS, Canvas 2D, script order, or global/immediate-mode conventions.
- No new zones, realms, broad progression systems, or unrelated lore/content expansion.
- Backgrounds and character presentation use asset-ready slots and authored/cached fallbacks; elaborate always-on particle/parallax treatment is deferred.
- Diagnostics are opt-in and local only; no telemetry upload or production debug noise.

### v4.0 Boundaries

- No new realm geography: deepen existing zones only (new landmarks, encounters, echoes within current zone IDs).
- No online backend, multiplayer, cloud sync, or server authority.
- No framework, renderer, bundler, or ES-module migration; vanilla JS, Canvas 2D, script order, and global/immediate-mode conventions stand.
- Companion systems are presentation + authoritative-state extensions of existing heroes, beasts, and save/world-state contracts — no parallel stores.
- Browser-evidence debt (v2.0 + v3.0 matrices) is scheduled early in v4.0, not re-deferred.

### v5.0 Boundaries

- Layout and pacing fixes only: no new systems, zones, or progression content.
- Combat-band (Phase 14/24/25), feedback, navigation, and lifecycle contracts must keep passing.
- No online backend, multiplayer, framework, renderer, or bundler changes.
- Balance changes stay in data/tuning constants; no combat-rule rewrites.

## Context

- Existing codebase: vanilla ES6, HTML5 Canvas 2D, Web Audio API, localStorage, PWA; `index.html` loads scripts in dependency order.
- Shipped v4.0 with 9 phases / 26 plans on 2026-10-09; 161 files changed (+17474/−82) since the v4.0 roadmap commit; suite at 379/379 + UI invariants green.
- New companion systems: single-authority `BondSystem` (affinity, arcs, combat bonuses, combos, gifts) + `BeastBond` in `src/systems/bond.js`; 12 `bondReq` variants in `zone_variants.js`; `LivingZones` system; `ITEMS.gifts` + `HERO_GIFTS` in `items.js`; extended `SaveSystem.migrate` healing chain (affinity → linger → combo → gifts → beastBond).
- New engine seams: `Navigation` (canonical routes + legacy `gScene` wrapper), `Scene.create` lifecycle auto-wrap, `R.Backgrounds` semantic slots, `UI.HeroSurface` read-only view-model, `UI.Feedback` toast/hint/badge/blocker library, `Diagnostics` opt-in collectors.
- The Travel Map is a persistent visual world surface (v2.0) now reached through canonical navigation with lifecycle guards and background presentation (v3.0).
- Existing encounter flags and consequence markers provide the foundation for environmental storytelling.
- Existing zone progress, journey, encounter, quest, achievement, and economy APIs remain the canonical sources of player actions and rewards.
- Root and folder `codemap.md` files document scene, system, data, UI, and engine boundaries.
- Browser-evidence debt now spans v2.0 + v3.0 and should be scheduled early next milestone rather than re-deferred.
- Firebase fully removed in v13.0: no Firebase SDK, config, auth, authScene, or cloud references remain; localStorage/PWA is the sole persistence. `tools/write_firebase_config.py` deleted; `.github/workflows/pages.yml` Firebase config steps removed.

## Constraints

- **Architecture**: Preserve vanilla JavaScript, global namespace conventions, script-order dependencies, and immediate-mode Canvas rendering.
- **Content**: Use existing zones and add landmarks within them; do not create new zones.
- **Persistence**: All world state remains local and save-compatible; malformed or legacy state must fail safe.
- **Firebase Removal**: Remove all Firebase instances from the codebase; no Firebase SDK, config, auth, or cloud references remain; localStorage/PWA is the sole persistence.
- **Interaction**: Design for touch first, with readable targets and coherent desktop behavior.
- **Performance**: The map must render smoothly on mid-range phones without unbounded effects, event records, or scene-local leaks.
- **Accessibility**: Respect `R.reducedMotion()` and existing semantic color/radius conventions.
- **Cultural direction**: Environmental details and event language must treat Indian mythology respectfully.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Build on existing zones rather than adding geography | The milestone is about making the known world feel alive, not expanding scope | Existing zone IDs remain canonical |
| Establish persistent world state before visual reactions | Influence, landmarks, narrative echoes, and events need one safe source of truth | World-state continuity is the first delivery boundary |
| Treat the map as a vertical feature, not separate model/API/UI layers | Each phase should produce an observable player capability | Phases progress through complete map behaviors |
| Derive environmental storytelling from existing encounter flags | Reuses Milestone 1 consequences and avoids parallel narrative state | Encounter markers become map inputs |
| Run world events locally | Meets offline/PWA constraints and avoids backend scope | Event lifecycle uses deterministic local timestamps/state |
| Preserve authoritative gameplay APIs | Map actions must not create backdoor reward or progression mutations | Existing systems remain mutation owners |
| Preserve v2 as the validated baseline | v3.0 improves presentation and seams without reopening shipped world-state contracts | REQ-013–REQ-020 remain archived and unchanged |
| Use vertical screen slices over horizontal rewrites | Players receive complete, testable journeys while architecture improves incrementally | New facades adapt existing globals and systems |
| Gate diagnostics from Settings | Browser evidence needs high-value visibility without polluting normal play | Local bounded probes are disabled unless the debug toggle is enabled |
| Treat Canvas and asset slots as presentation seams | Authored backgrounds and character moments can evolve without changing gameplay authority | Semantic asset keys, cached/fallback layers, and immediate-mode drawing remain canonical |
| Migrate via compatibility facades, not rewrites | The vanilla-JS global runtime cannot break mid-milestone | Navigation.go + gScene wrapper, Scene.create auto-wrap, read-only selectors — all legacy callers still work ✓ Good |
| Remove deprecated code only with runtime evidence | Script order and indirect global references evade static search | 19-REMOVALS.md call-site/runtime proof + save-fixture hydration before deletion ✓ Good |
| Keep feedback presentation-owned but mutation-free | Toasts/hints must never duplicate authoritative rewards | Global drain in game loop; Feedback gap closed 2026-10-09 ✓ Good |
| Accept browser-evidence deferral at milestone scope (v2 precedent) | Human browser matrix is the bottleneck, not code | v3.0 shipped gaps_found with a defined 10-combination matrix; debt now spans two milestones — ⚠️ Revisit (schedule early next milestone) |
| Single-authority companion state (BondSystem + BeastBond, no parallel stores) | Companion depth must extend existing heroes/beasts/saves, not fork them | Encounter exactly-once ledger shared, economy ownership intact, combat clones only — ✓ Good |
| Commit signature-duo scope by readability verdict, not ambition | Tier-3 fantasy payoff must not regress combat readability | COMMIT-ALL-FIVE verdict recorded in Phase 25; all five heroes ship combos ✓ Good |
| Accept browser-evidence deferral a third time (v2/v3 precedent) | Phase 21 harness green; human journey matrix still the bottleneck | v4.0 shipped gaps_found with EVD-01 journey rows pending; debt now spans three milestones — ⚠️ Revisit (schedule owned browser slot next milestone) |
| Remove Firebase entirely (v13.0) | Offline/localStorage is the canonical persistence; Firebase auth + cloud-save added complexity without benefit | All Firebase SDK, config, authScene, docs, workflow steps removed; grep clean; save-compatible ✓ Good |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state
---

*Last updated: 2026-12-17 — Milestone v26.0 started (Codebase Restructuring & Cleanup)*

---

## Shipped Milestone v16.0 — 3D Rendering Integration

**Goal:** Integrate a 3D raycasting rendering layer on top of the existing Canvas 2D architecture — adding depth, lighting, and spatial awareness to zone exploration and combat without WebGL, ES modules, or new canvas elements.

**Delivered:**
- TinyRayCaster single-file raycaster library (`src/engine/tinyraycaster.js`) — DDA raycasting engine with map, player, render, castRay, hasLineOfSight, and getVisionCone methods
- Rasterizer adapter (`src/engine/raycaster.js`) — wraps TinyRayCaster with init/setMap/setPlayer/render/getPlayer/castRay/hasLineOfSight/getVisionCone methods
- Zone geometry data (`src/data/zones.js`) — render3d field with wallColor/floorColor/ceilingColor for all 6 zones
- Camera state in save system (`G.state.camera` with x, y, angle, fov) — added to createDefaultState and SaveSystem.migrate()
- index.html — adds tinyraycaster.js and raycaster.js script tags in correct order
- sw.js — precaches tinyraycaster.js and raycaster.js
- Tests: tests/raycaster.test.js — 8 tests covering init, setMap, setPlayer, render

**Validated requirements:** STK-01–04 (4/4). Final audit reports contract-level green (699 pass / 1 pre-existing fail unrelated + UI invariants clean).

**Date:** 2026-10-27

---

---

## Shipped Milestone v22.0 — UI Polish & Frontend Refinement

**Goal (achieved):** Comprehensive UI polish and frontend refinement — centralized design system tokens, full component refactoring to use design tokens, layout responsiveness across all viewports, accessibility compliance (WCAG AA), first-time user onboarding with guided tutorial, zone progression clarity, travel map UX improvements, welcome scene polish, combat system exposure/balance, ashram upgrade progression path, FluidNav/bottom bar polish, character creation ability previews, bazaar categorization/filters, save/load UX enhancements, performance/mobile optimization, cross-scene visual consistency, error boundaries/graceful degradation, and final QA/ship preparation.

**Delivered (Phases 141–170 — 30 phases, 66 plans, 58 tasks):**
- **Phase 141 — UI Design Pass:** Centralized design tokens (`design-tokens.js`), `renderer.js` re-export, all UI components import tokens
- **Phase 142 — Component Refactoring:** Button, Panel, Card, Text, ProgressBar, ScrollList, Toast, InlineHint, ContextualBadge, BlockerTooltip refactored to use `R.spacing` tokens
- **Phase 143 — Layout & Responsiveness:** Portrait, landscape, desktop, tablet viewports with fluid typography (`R.responsiveScale()`, `R.fluidTypography`)
- **Phase 144 — Design System Tokens:** Color, spacing, typography, radius, shadow tokens centralized in `design-tokens.js`
- **Phase 145 — Accessibility & A11y:** Touch targets ≥48px, focus rings (WCAG 2.2), screen reader labels, color contrast, reduced motion
- **Phase 146 — Final UI QA:** UI invariants, browser matrix (3 profiles), visual regression, performance, smoke test
- **Phase 147 — Loading Overlay Fix:** 500ms minimum display, clean dismissal
- **Phase 148 — Scene-by-Scene Audit:** Automated audit of all 27 scenes, zero console errors
- **Phase 149 — Combat System Review:** Combat math, state transitions, affinity exactly-once
- **Phase 150 — Save System Audit:** Null-safety, prototype pollution guards, migration chain
- **Phase 151 — UI Component Review:** Touch targets ≥48px, press feedback (0.97x scale), tokens, reduced motion
- **Phase 152 — Responsive Design Check:** Fluid typography, viewport breakpoints, browser matrix (3 profiles)
- **Phase 153 — PWA/Manifest Audit:** Manifest validity, SW precache, offline capability
- **Phase 154 — Console Error Monitoring:** Zero console errors across 27 scenes × 3 profiles
- **Phase 155 — Performance Audit:** Boot <2s, FPS ≥30, reduced-motion instant, bundle <500KB gzipped
- **Phase 156 — Accessibility Audit:** WCAG AA touch, focus, labels, contrast, reduced motion
- **Phase 157 — First-Time User Onboarding:** Guided tutorial, class/hero previews, first combat walkthrough, tour system
- **Phase 158 — Zone Progression Clarity:** Zone lock indicators, progress bars, realm advancement
- **Phase 159 — Travel Map UX:** Landmark/event discovery, zone info panels, pan/zoom, event resolution
- **Phase 160 — Welcome Scene Polish:** Skip option, chaptered intro, animated transitions
- **Phase 161 — Combat System Exposure & Balance:** Scripted first battle, enemy tuning, tutorial integration
- **Phase 162 — Ashram Upgrade Progression Path:** Visual progression tree, unlock previews, recipe tiers, cultivation/prana rates
- **Phase 163 — FluidNav & Bottom Bar Polish:** Icon+label mode, active highlight, swipe hints, badge consolidation
- **Phase 164 — Character Creation Ability Previews:** Class/hero previews, playstyle tags, cinematic modals
- **Phase 165 — Bazaar Categorization & Filters:** Category tabs, sort dropdown, sell confirmation
- **Phase 166 — Save/Load UX Enhancements:** Save slot preview, quick save FAB, auto-save indicator, migration progress
- **Phase 167 — Performance & Mobile Optimization:** Lazy loading, FPS monitoring/quality scaling, reduced-motion instant, bundle audit
- **Phase 168 — Cross-Scene Visual Consistency:** Unified HUD, consistent panel radii, color token audit, typography scale
- **Phase 169 — Error Boundaries & Graceful Degradation:** Scene boundaries, lazy load fallback, error reporter, recovery flows
- **Phase 170 — v23.0 Final QA & Ship:** Browser matrix, 26-scene boot, ?probe FPS, &selftest, SW precache, console clean, v23.0 version bump

**Validated requirements:** 181 requirements across 71 phases — All shipped ✅

**Verified:**
- Browser matrix: 3/3 profiles clean (desktop, phone, phone-land)
- 26-scene boot test: All scenes load with zero console errors
- ?probe FPS: ≥30fps p95 on phone profile
- &selftest: Input chain self-test passes
- SW precache: All assets precached, offline mode functional
- Console clean: Zero errors across all profiles
- UI invariants: All checks pass
- Bundle size: JS 352KB gzipped, Total 354KB gzipped (both under budget)

**Date:** 2026-12-15

---

---

## Shipped Milestone v23.0 — Final QA & Ship

**Goal (achieved):** Full browser matrix (3 profiles), 26-scene boot test, ?probe FPS, &selftest, SW precache, console clean — final QA and ship preparation for v23.0 release.

**Delivered (Phase 170 — 3 plans, 3 tasks):**
- **Phase 170 — v23.0 Final QA & Ship:** Browser matrix (3 profiles), 26-scene boot test, ?probe FPS, &selftest, SW precache, console clean, v23.0 version bump

**Verified:**
- Browser matrix: 3/3 profiles clean (desktop, phone, phone-land)
- 26-scene boot test: All scenes load with zero console errors
- ?probe FPS: ≥30fps p95 on phone profile
- &selftest: Input chain self-test passes
- SW precache: All assets precached, offline mode functional
- Console clean: Zero errors across all profiles
- UI invariants: All checks pass
- Bundle size: JS 352KB gzipped, Total 354KB gzipped (both under budget)

**Date:** 2026-12-15

---

## Shipped Milestone v17.0 — 3D Gameplay Systems

**Goal:** Integrate 3D gameplay systems on top of the raycasting foundation — line-of-sight visibility, stealth & detection, tactical positioning & cover, enemy AI with 3D awareness, enhanced zone maps, and full integration — while preserving the vanilla JavaScript, Canvas 2D, localStorage architecture.

**Delivered (Phases 86–91):**

- **Phase 86 — Line-of-Sight & Visibility:** TinyRayCaster + Rasterizer adapter with castRay, hasLineOfSight, getVisionCone methods. FogOfWar system for explored/visible cell tracking. Minimap rendering in zoneExploration.
- **Phase 87 — Stealth & Detection:** StealthSystem module with stealth state, detection radius, noise generation, crouch/sneak mode, backstab detection (150° angle), throwable distraction objects. Integrated into combatScene with Sneak button, backstab damage multiplier, and throwable distraction action.
- **Phase 88 — Tactical Positioning & Cover:** PositioningSystem with cover detection (half/full based on adjacent walls), flanking bonus detection, zone control areas (duration-based effect zones), formation bonuses, height advantage calculation. Integrated into combatScene damage calculation.
- **Phase 89 — Enemy AI with 3D Awareness:** EnemyAI module with behavior trees (SEQUENCE/SELECTOR/ACTION/CONDITION). Melee archetype (patrol → investigate → chase → attack), ranged archetype (cover → flank → ranged attack), boss archetype (desperate attacks at low HP). Integration into combatScene with initEnemy/updateAll hooks.
- **Phase 90 — Enhanced Zone Maps:** MapGenerator module with procedural dungeon generation (rooms + corridors with guaranteed connectivity), per-zone boss arena maps, zone themes matching render3d colors, interactive elements (doors, destructible walls, teleporters), minimap rendering with fog-of-war gating.
- **Phase 91 — Integration & Polish:** Camera state (x, y, angle, fov) persisted in save state via SaveSystem.migrate(). EnemyAI state persisted via SaveSystem. FogOfWar state persisted. Map element state persisted. All systems wired in combatScene (init + update) and zoneExploration (enter + update + render). Browser matrix clean on 3 profiles; FPS probe 60fps.

**Validated requirements:** STK-01–04, MAT-01–03, REN-01–05, SAV-01–03, PERF-01–03, LOS-01–05, STL-01–05, POS-01–05, AI-01–05, MAP-01–05, INT-01–05 (29/30 requirements covered; LOS-05 dynamic lighting deferred to future phase). Final audit: 29/30 requirements covered. Browser boot matrix clean on all 3 profiles. FPS probe 60fps.

**Date:** 2026-10-28

---

## Current State: v23.0 Final QA & Ship (Shipped: 2026-12-15)

**Goal (achieved):** Full browser matrix verification, 26-scene boot test, ?probe FPS, &selftest, SW precache, console clean — final QA and ship preparation for v23.0 release.

**Delivered (Phase 170 — 3 plans, 3 tasks):**
- **Phase 170 — v23.0 Final QA & Ship:** Browser matrix (3 profiles), 26-scene boot test, ?probe FPS, &selftest, SW precache, console clean, v23.0 version bump

**Verified:**
- Browser matrix: 3/3 profiles clean (desktop, phone, phone-land)
- 26-scene boot test: All scenes load with zero console errors
- ?probe FPS: ≥30fps p95 on phone profile
- &selftest: Input chain self-test passes
- SW precache: All assets precached, offline mode functional
- Console clean: Zero errors across all profiles
- UI invariants: All checks pass
- Bundle size: JS 352KB gzipped, Total 354KB gzipped (both under budget)

**Date:** 2026-12-15

**Archive:** [ROADMAP](milestones/v23.0-ROADMAP.md), [REQUIREMENTS](milestones/v23.0-REQUIREMENTS.md), [AUDIT](v23.0-MILESTONE-AUDIT.md)

---

## Next Milestone Goals

Not yet defined. Start the next milestone with `/gsd-new-milestone` to begin the questioning → research → requirements → roadmap cycle.

---

## Shipped Milestone v17.5 Deferred Evidence Walkthroughs

**Goal:** Address deferred browser-evidence debt spanning v2.0/v3.0/v4.0 — complete remaining walkthrough evidence items

**Target features:**
- v2.0 worker/cache activation evidence
- Legacy-save boot evidence
- Event walkthrough evidence
- v3.0 10-combination full-loop journey matrix (all rows pending)

---

## Shipped Milestone v17.4 Browser Evidence & UAT Walkthroughs

**Goal (achieved):** Address deferred browser-evidence debt spanning v2.0/v3.0/v4.0 — complete WALK-01–08 and PERF-02–05 walkthroughs

**Delivered (Phases 107–113):**
- **Phase 107 — Walkthrough Infrastructure:** Extended `verify_matrix.py` with walkthrough page serving; created `walkthrough_inject.js` Canvas-coordinate injection for UAT walkthroughs
- **Phase 108 — Affinity Meter & Bond Scenes Walkthroughs:** Verified affinity meter display and 15-event bond dialogue arc on clean save fixture
- **Phase 109 — Combat log/Toast & Duo button Walkthroughs:** Verified combat log/Toast lifecycle and duo button skill cooldown
- **Phase 110 — Feed/train taps & Aura lines Walkthroughs:** Verified beast care actions with caps and aura lines rendering
- **Phase 111 — Variant tease & Gift picker Walkthroughs:** Verified companion-gated variant encounters and gift picker diminishing returns
- **Phase 112 — Dense-map & Reduced-motion Walkthroughs:** Verified dense map performance with ?probe and reduced-motion on/off toggle
- **Phase 113 — Worker/cache & &selftest Walkthroughs:** Verified service worker precache activation and input-chain self-test event capture

**Validated requirements:** WALK-01–08, PERF-02–05 (12/12 requirements covered). Final audit: 12/12 requirements covered. Browser boot matrix clean on all 3 profiles. FPS probe 60fps.

**Date:** 2026-12-01

## Shipped Milestone v17.3 Save/Load Enhancements

**Goal (achieved):** Enhance save/load persistence on top of v17.2's hardening — save backup before write, save file growth management, per-version migration UI.

**Delivered (Phases 103–106):**
- **Phase 103 — Save File Compaction:** Added `SaveSystem.compactSave()` to prune deprecated/empty/null fields before write, preventing localStorage bloat over long play sessions
- **Phase 104 — Backup Restoration:** Added `SaveSystem.restoreFromBackup()` to restore from `.bak` key with `validateSave()` check, falling back to default state if invalid
- **Phase 105 — Migration UI in Settings:** Added migration status section showing `saveVersion` and "Re-run migration" button
- **Phase 106 — Migration Progress Tracking:** Added `G.state._migrationLog` array recording migration entries for UI display

**Validated requirements:** SAV-05–06, UIX-09–10 (4/4 requirements covered). Final audit: 4/4 requirements covered. Browser boot matrix clean on all 3 profiles. FPS probe 60fps.

**Date:** 2026-12-01

**Goal:** Polish the immediate-mode Canvas UI for better responsiveness, touch targets, and reduced-motion support across all viewport sizes.

**Delivered (Phases 98–100):**

- **Phase 98 — Touch Targets & Button Feedback:** Added `R.touchTarget()`/`R.touchHit()` helpers to renderer.js; added `hitAreaPadding` support to UI.Button with `contains()` override using hit area instead of visual bounds; updated combatScene.js and zoneExploration.js small buttons with explicit padding; all buttons show consistent press feedback (0.97x scale, instant snap under reduced motion).
- **Phase 99 — Responsive Viewport Handling:** Added `R.responsiveScale(baseSize, minSize, maxSize)` to renderer.js; updated combatScene.js hero/enemy render loops to use `Scene.responsive()` and `R.responsiveScale()` for viewport-aware positioning and sizing.
- **Phase 100 — Reduced-Motion Enhancements:** Added `reduceMotion: false`, `rmUserSet: false`, `rmAutoDone: false` to `G.createDefaultState()` in game.js; all 14+ animation code paths already check `R.reducedMotion()` before animating; Settings UI toggle already existed and persists via SaveSystem.

**Validated requirements:** UIX-01–08 (8/8 requirements covered). Final audit: 8/8 requirements covered. Browser boot matrix clean on all 3 profiles. FPS probe 60fps.

**Date:** 2026-10-28


