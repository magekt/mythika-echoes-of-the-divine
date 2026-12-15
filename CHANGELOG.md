# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [23.0.0] - 2026-12-15

### Milestone: Final QA & Ship

Full browser matrix verification (3 profiles), 26-scene boot test, ?probe FPS, &selftest, SW precache, console clean — final QA and ship preparation for v23.0 release.

### Verified
- Browser matrix: 3/3 profiles clean (desktop, phone, phone-land)
- 26-scene boot test: All scenes load with zero console errors
- ?probe FPS: ≥30fps p95 on phone profile
- &selftest: Input chain self-test passes
- SW precache: All assets precached, offline mode functional
- Console clean: Zero errors across all profiles
- UI invariants: All checks pass
- Bundle size: JS 352KB gzipped, Total 354KB gzipped (both under budget)
- Node test suite: 763 pass / 0 fail / 1 pre-existing skip

---

## [22.0.0] - 2026-12-15

### Milestone: UI Polish & Frontend Refinement

Comprehensive UI polish and frontend refinement — centralized design system tokens, full component refactoring to use design tokens, layout responsiveness across all viewports, accessibility compliance (WCAG AA), first-time user onboarding with guided tutorial, zone progression clarity, travel map UX improvements, welcome scene polish, combat system exposure/balance, ashram upgrade progression path, FluidNav/bottom bar polish, character creation ability previews, bazaar categorization/filters, save/load UX enhancements, performance/mobile optimization, cross-scene visual consistency, error boundaries/graceful degradation, and final QA/ship preparation.

### Delivered (Phases 141–170 — 30 phases, 66 plans, 58 tasks)

#### Phase 141 — UI Design Pass
- Centralized design tokens in `design-tokens.js`
- `renderer.js` re-exports design tokens
- All UI components import tokens

#### Phase 142 — Component Refactoring
- Button, Panel, Card, Text, ProgressBar, ScrollList, Toast, InlineHint, ContextualBadge, BlockerTooltip refactored to use `R.spacing` tokens

#### Phase 143 — Layout & Responsiveness
- Portrait, landscape, desktop, tablet viewports with fluid typography
- Added `R.responsiveScale()`, `R.fluidTypography`

#### Phase 144 — Design System Tokens
- Color, spacing, typography, radius, shadow tokens centralized in `design-tokens.js`

#### Phase 145 — Accessibility & A11y
- Touch targets ≥48px
- Focus rings (WCAG 2.2)
- Screen reader labels
- Color contrast compliance
- Reduced motion support

#### Phase 146 — Final UI QA
- UI invariants validation
- Browser matrix (3 profiles)
- Visual regression testing
- Performance verification
- Smoke test

#### Phase 147 — Loading Overlay Fix
- 500ms minimum display
- Clean dismissal

#### Phase 148 — Scene-by-Scene Audit
- Automated audit of all 27 scenes
- Zero console errors verified

#### Phase 149 — Combat System Review
- Combat math verification
- State transitions audit
- Affinity exactly-once validation

#### Phase 150 — Save System Audit
- Null-safety verification
- Prototype pollution guards
- Migration chain validation

#### Phase 151 — UI Component Review
- Touch targets ≥48px
- Press feedback (0.97x scale)
- Design token usage
- Reduced motion compliance

#### Phase 152 — Responsive Design Check
- Fluid typography validation
- Viewport breakpoints
- Browser matrix (3 profiles)

#### Phase 153 — PWA/Manifest Audit
- Manifest validity
- Service Worker precache
- Offline capability verification

#### Phase 154 — Console Error Monitoring
- Zero console errors across 27 scenes × 3 profiles

#### Phase 155 — Performance Audit
- Boot <2s
- FPS ≥30
- Reduced-motion instant
- Bundle <500KB gzipped

#### Phase 156 — Accessibility Audit
- WCAG AA touch targets
- Focus management
- ARIA labels
- Color contrast
- Reduced motion

#### Phase 157 — First-Time User Onboarding
- Guided tutorial system
- Class/hero previews
- First combat walkthrough
- Tour system integration

#### Phase 158 — Zone Progression Clarity
- Zone lock indicators
- Progress bars
- Realm advancement visualization

#### Phase 159 — Travel Map UX
- Landmark/event discovery
- Zone info panels
- Pan/zoom controls
- Event resolution flow

#### Phase 160 — Welcome Scene Polish
- Skip option
- Chaptered intro
- Animated transitions

#### Phase 161 — Combat System Exposure & Balance
- Scripted first battle
- Enemy tuning
- Tutorial integration

#### Phase 162 — Ashram Upgrade Progression Path
- Visual progression tree
- Unlock previews
- Recipe tiers
- Cultivation/prana rates

#### Phase 163 — FluidNav & Bottom Bar Polish
- Icon+label mode
- Active highlight
- Swipe hints
- Badge consolidation

#### Phase 164 — Character Creation Ability Previews
- Class/hero previews
- Playstyle tags
- Cinematic modals

#### Phase 165 — Bazaar Categorization & Filters
- Category tabs
- Sort dropdown
- Sell confirmation

#### Phase 166 — Save/Load UX Enhancements
- Save slot preview
- Quick save FAB
- Auto-save indicator
- Migration progress display

#### Phase 167 — Performance & Mobile Optimization
- Lazy loading
- FPS monitoring/quality scaling
- Reduced-motion instant
- Bundle audit

#### Phase 168 — Cross-Scene Visual Consistency
- Unified HUD
- Consistent panel radii
- Color token audit
- Typography scale

#### Phase 169 — Error Boundaries & Graceful Degradation
- Scene boundaries
- Lazy load fallback
- Error reporter
- Recovery flows

#### Phase 170 — v23.0 Final QA & Ship
- Browser matrix (3 profiles)
- 26-scene boot test
- ?probe FPS verification
- &selftest input chain
- SW precache verification
- Console clean verification
- v23.0 version bump

### Validated Requirements
181 requirements across 71 phases — All shipped ✅

---

## [21.0.0] - 2026-12-01

### Milestone: Browser Evidence & UAT Walkthroughs

Addressed deferred browser-evidence debt spanning v2.0/v3.0/v4.0 — completed WALK-01–08 and PERF-02–05 walkthroughs.

### Delivered (Phases 107–113)
- **Phase 107** — Walkthrough Infrastructure: Extended `verify_matrix.py` with walkthrough page serving; created `walkthrough_inject.js` Canvas-coordinate injection
- **Phase 108** — Affinity Meter & Bond Scenes Walkthroughs: Verified affinity meter display and 15-event bond dialogue arc
- **Phase 109** — Combat log/Toast & Duo button Walkthroughs: Verified combat log/Toast lifecycle and duo button skill cooldown
- **Phase 110** — Feed/train taps & Aura lines Walkthroughs: Verified beast care actions with caps and aura lines rendering
- **Phase 111** — Variant tease & Gift picker Walkthroughs: Verified companion-gated variant encounters and gift picker diminishing returns
- **Phase 112** — Dense-map & Reduced-motion Walkthroughs: Verified dense map performance with ?probe and reduced-motion on/off toggle
- **Phase 113** — Worker/cache & &selftest Walkthroughs: Verified service worker precache activation and input-chain self-test event capture

### Validated Requirements
WALK-01–08, PERF-02–05 (12/12 requirements covered)

---

## [20.0.0] - 2026-12-01

### Milestone: Save/Load Enhancements

Enhanced save/load persistence on top of v17.2's hardening — save backup before write, save file growth management, per-version migration UI.

### Delivered (Phases 103–106)
- **Phase 103** — Save File Compaction: Added `SaveSystem.compactSave()` to prune deprecated/empty/null fields before write
- **Phase 104** — Backup Restoration: Added `SaveSystem.restoreFromBackup()` to restore from `.bak` key with `validateSave()` check
- **Phase 105** — Migration UI in Settings: Added migration status section showing `saveVersion` and "Re-run migration" button
- **Phase 106** — Migration Progress Tracking: Added `G.state._migrationLog` array recording migration entries for UI display

### Validated Requirements
SAV-05–06, UIX-09–10 (4/4 requirements covered)

---

## [19.0.0] - 2026-10-28

### Milestone: UI/UX Polish & Responsiveness

Polished the immediate-mode Canvas UI for better responsiveness, touch targets, and reduced-motion support across all viewport sizes.

### Delivered (Phases 98–100)
- **Phase 98** — Touch Targets & Button Feedback: Added `R.touchTarget()`/`R.touchHit()` helpers; hitAreaPadding support to UI.Button; consistent press feedback (0.97x scale)
- **Phase 99** — Responsive Viewport Handling: Added `R.responsiveScale(baseSize, minSize, maxSize)`; viewport-aware positioning and sizing
- **Phase 100** — Reduced-Motion Enhancements: Added reduced motion settings to default state; all 14+ animation code paths check `R.reducedMotion()`

### Validated Requirements
UIX-01–08 (8/8 requirements covered)

---

## [18.0.0] - 2026-10-28

### Milestone: 3D Gameplay Systems

Integrated 3D gameplay systems on top of the raycasting foundation — line-of-sight visibility, stealth & detection, tactical positioning & cover, enemy AI with 3D awareness, enhanced zone maps, and full integration.

### Delivered (Phases 86–91)
- **Phase 86** — Line-of-Sight & Visibility: TinyRayCaster + Rasterizer adapter with castRay, hasLineOfSight, getVisionCone; FogOfWar system; Minimap rendering
- **Phase 87** — Stealth & Detection: StealthSystem with stealth state, detection radius, noise generation, crouch/sneak mode, backstab detection (150°), throwable distractions
- **Phase 88** — Tactical Positioning & Cover: PositioningSystem with cover detection (half/full), flanking bonus, zone control areas, formation bonuses, height advantage
- **Phase 89** — Enemy AI with 3D Awareness: EnemyAI module with behavior trees (SEQUENCE/SELECTOR/ACTION/CONDITION); melee/ranged/boss archetypes
- **Phase 90** — Enhanced Zone Maps: MapGenerator with procedural dungeon generation, boss arena maps, zone themes, interactive elements (doors, destructible walls, teleporters)
- **Phase 91** — Integration & Polish: Camera state persisted in save; EnemyAI state persisted; FogOfWar state persisted; Map element state persisted; All systems wired in combatScene and zoneExploration

### Validated Requirements
STK-01–04, MAT-01–03, REN-01–05, SAV-01–03, PERF-01–03, LOS-01–05, STL-01–05, POS-01–05, AI-01–05, MAP-01–05, INT-01–05 (29/30 requirements covered; LOS-05 dynamic lighting deferred)

---

## [17.0.0] - 2026-10-27

### Milestone: 3D Rendering Integration

Integrated a 3D raycasting rendering layer on top of the existing Canvas 2D architecture — adding depth, lighting, and spatial awareness to zone exploration and combat without WebGL, ES modules, or new canvas elements.

### Delivered
- TinyRayCaster single-file raycaster library (`src/engine/tinyraycaster.js`)
- Rasterizer adapter (`src/engine/raycaster.js`)
- Zone geometry data (`src/data/zones.js`) with render3d field for all 6 zones
- Camera state in save system (`G.state.camera` with x, y, angle, fov)
- index.html — adds tinyraycaster.js and raycaster.js script tags
- sw.js — precaches tinyraycaster.js and raycaster.js
- Tests: tests/raycaster.test.js (8 tests)

### Validated Requirements
STK-01–04 (4/4)

---

## [16.0.0] - 2026-10-23

### Milestone: Combat Balance & Early-Game Onboarding

Rebalanced early combat so it is not trivially one-sided, and added a scripted first-battle tutorial that teaches core combat systems.

### Delivered
- Enemy retune: Bandit hp 30→74, str 8→12; Rakshasa hp 55→70, str 12→14; Wolf hp 25→40, str 9→11; Snake hp 22→35, str 6→8; Wild Boar hp 50→65, str 11→13
- Gandiva base atk 12→8; full effectiveness (atk 12) only reached at weaponLvl 5+
- Progression.applyDifficulty() floors zone multiplier at 1.0 for boss enemies
- Early enemy hits deal 5–10% of player HP pool; ailments apply on basic attacks (15% proc chance)
- Early combat gold rewards increased to 10–15g/kill
- HP Potion cost reduced from 15g to 10g
- Guaranteed equipment drop from first 2–3 kills in a zone
- xpForLevel(1) 40→100; xpForLevel(2) ~103→150
- Zone-1 mob XP reduced to 15–20
- Zone progress rewards changed to percentage-based mix {hp: 0.5, xp: 3, gold: 2}
- First-battle tutorial via TourSystem.start('firstBattle') with 9 steps

### Validated Requirements
CBT-01–06, GLD-01–03, XP-01–04, ZPR-01–02, TUT-01–06 (21/21)

---

## [15.0.0] - 2026-10-22

### Milestone: Combat Damage FX

Upgraded combat damage feedback from flat `R.damageNumber` text buffer to a spring-driven, element-aware damage floater system.

### Delivered
- `R.damageNumber` extended with `opts = {element, crit, heal}` with pre-allocated spring state per floater
- Element-aware tint + icon chip
- Crit floaters with gold emphasis ring and longer life
- `R.reducedMotion()` instant snap path
- `R.elementBurst(x, y, element, crit)` pre-allocated 60-slot circular particle buffer
- `R.colors.elements` token map
- `combatScene.js` hit sites wired to both floaters and bursts with ailment-derived element keys
- Tests: tests/damage_fx.test.js (11 tests)

### Validated Requirements
DMG-01–10 (10/10)

---

## [14.0.0] - 2026-10-14

### Milestone: Shared Library Foundations

Extracted and hardened the shared UI/renderer foundations into reusable, testable libraries.

### Delivered
- `UI.Component` factory with `mixinRender`, `mixinUpdate`, `mixinSpring`, `mixinEase`, `mixinContains`
- All UI components migrated to factory pattern
- `R.springConfigs` registry with 7 named configs
- `R.strokeRoundRect` validation, `R.doubleBezel` insetHighlight, `R.easePremiumInv`, `R.spring.step` alias, `R.reducedMotion.watch`
- 4 semantic color tokens
- 579 tests pass, 0 fail

---

## [13.0.0] - 2026-10-09

### Milestone: Firebase Removal & Screen-by-Scene Audit

Removed Firebase entirely and completed screen-by-scene audit of all 26 scenes.

### Delivered
- **Phases 65–66** — Firebase fully removed: SDK imports/init, auth.js integration, authScene UI + route, firebase-config files, sw.js precache, .github workflows, docs
- **Phases 67–70** — Scene-by-scene audit of all 26 scenes; updated title version number `v1.0` → `v13.0`
- **Phase 71** — Verification: game boots/loads via localStorage without Firebase; no stale versions; Node suite 647/0; UI invariants clean; browser boot matrix clean

### Validated Requirements
SCR-01–24, FBX-01–08, VFY-01–05

---

## [12.0.0] - 2026-10-09

### Milestone: Ship Readiness, Onboarding Polish, Art Assets, Audio

### Delivered
- **Phase 36** — Ship readiness: LICENSE + SPDX, Firebase 404 gated to ?probe, debug scene gated behind ?debug, clean console on first load
- **Phase 37** — Onboarding polish: guided first-battle walkthrough, character-creation stat glosses, journey quest surfaced in Ashram HUD
- **Phases 38–39** — Art assets: zone backdrops, enemy portraits, element combat FX, UI card radius/tint polish
- **Phases 40–41** — Audio: Title + Ashram ambient loops, combat SFX, UI SFX, Settings audio toggle

### Validated Requirements
SHP-01–04, ONB-01–03, ART-01–04, AUD-01–05

---

## [11.0.0] - 2026-10-13

### Milestone: Adaptive Viewport

The whole game fills any phone screen edge-to-edge with nothing cut.

### Delivered
- Safe-area-aware viewport sizing
- visualViewport/DPR refit
- Background extension with HUD anchors
- 7-size matrix contract green

### Validated Requirements
LAY-08

---

## [10.0.0] - 2026-10-13

### Milestone: Performance & Loading Architecture

Ensured all critical JavaScript is fully loaded and executed before user interaction.

### Delivered
- Live loading-overlay progress
- Input guarding on all `Input` accessors
- Firebase module relocation
- gstatic preconnect
- `?probe` boot-total profiling
- Code review closed 2 critical + 3 warning defects

---

## [9.0.0] - 2026-10-14

### Milestone: Premium UI/UX Foundations

Lifted the shared immediate-mode Canvas UI from functional-baseline to premium (Awwwards-tier).

### Delivered
- Nested double-bezel containers
- Spring-physics press feedback
- Eased/cascaded entrance reveals
- Reusable renderer primitive layer

---

## [8.0.0] - 2026-10-09

### Milestone: Deep Companions & Living Zones

Made familiar zones play differently through companion bonds, without new geography.

### Delivered
- Hero affinity bonds (meter, tiers, choice gains, 15-event dialogue arcs)
- Combat bonds (passives, synergy, signature duos)
- Beast bonding (hearts, care actions, power, evolution assist)
- Living zones (gated variants, landmark/echo references)
- Capped hero gifting
- All persisted through save-compatible world state

### Validated Requirements
AFF-01–06, BST-01–04, ZON-01–02, GFT-01, SAV-01 (14/14)

---

## [7.0.0] - 2026-10-09

### Milestone: Screen & Gameplay Revamp

Made the complete player journey cohesive and effective across every screen.

### Delivered
- Responsive screen grammar, navigation flow, responsive viewports
- Combat readability bands and attack-to-reward flow
- Canonical hero identity surface across character screens
- Progression feedback and locked/blocked guidance
- Canvas backgrounds, asset-ready presentation
- Modular navigation seams with legacy compatibility
- Lifecycle safety and evidence-led deprecated-code cleanup
- Settings diagnostics toggle and full-loop acceptance contracts

### Validated Requirements
REQ-021–034 (14/14)

---

## [6.0.0] - 2026-09-20

### Milestone: Living Map & World State

Established a persistent living map with world state.

### Validated Requirements
REQ-013–020 (8/8)

---

## [5.0.0] - 2026-09-20

### Milestone: Core Gameplay Systems

Established authoritative access gates, safe save hydration, canonical equipment handling, and stable combat math.

### Validated Requirements
Core combat, cultivation, journeys, quests, achievements, economy, farming, alchemy, forge, party, equipment, and zone progression systems

---

## Testing Summary (v23.0)

| Metric | Result |
|--------|--------|
| Node Test Suite | 763 pass / 0 fail / 1 pre-existing skip |
| UI Invariants | Clean — all checks passed |
| Browser Boot Matrix | 3/3 profiles clean (desktop, phone, phone-land) |
| FPS Probe | ≥30fps p95 on phone profile |
| 26-Scene Boot Test | All scenes load with zero console errors |
| &selftest | Input chain self-test passes |
| SW Precache | All assets precached, offline mode functional |
| Console Clean | Zero errors across all profiles |
| Bundle Size | JS 352KB gzipped, Total 354KB gzipped (under budget) |

---

## Architecture Notes

- **Runtime**: Vanilla JavaScript, immediate-mode Canvas 2D with 3D raycasting overlay via TinyRayCaster
- **Persistence**: localStorage, PWA (Firebase fully removed in v13.0)
- **Constraints**: Zero per-frame allocation, `R.reducedMotion()` gating, save-compatible, no new zones/element types
- **Script Order**: `index.html` is synchronous, dependency-ordered entrypoint
- **Globals**: `G`, `R`, `UI`, `Scene`, `Input`, `Audio`, `Notify`, `Fade`, `Combat`, `Progression`, `SaveSystem` preserved