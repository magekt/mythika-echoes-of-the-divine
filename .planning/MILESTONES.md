# Milestones

## v25.0 Bug Fixes (Shipped: 2026-12-17)

**Phases completed:** 3 phases, 3 plans, 3 tasks

**Key accomplishments:**

- **Phase 181 — PWA Fix:** Verified Service Worker registration (sw.js at repo root, registered at /sw.js scope) and bumped SW cache from mythika-v24 to mythika-v25
- **Phase 182 — Mobile Optimization:** Fixed Tablet viewport 98% loading boot — defined the missing persist() function in analytics.js that startSession() calls, unblocking Analytics.init() and bootGame()
- **Phase 183 — Analytics Fix:** Fixed ReferenceError: persist is not defined at analytics.js:28; wired ErrorReporter.setAnalyticsEnabled() to respect the analytics opt-in toggle (navigator.sendBeacon with fetch fallback)

---

## v24.0 Platform & Deployment (Shipped: 2026-12-17)

**Phases completed:** 4 phases, 4 plans, 4 tasks

**Key accomplishments:**

- **Phase 171 — PWA Foundation:** Service Worker cache v24, stale-while-revalidate strategy, browser-native install prompt, background sync for save writes and analytics, automatic cache versioning from git tag
- **Phase 172 — Mobile Optimization:** touch targets ≥48px with hitAreaPadding, lazy-loaded non-critical scenes (bazaar, saveLoad, combatScene), inline critical CSS, reduced combat FX particle count, simplified animation loops, reduced motion compliance audit
- **Phase 173 — Deployment Pipeline:** CI workflow (.github/workflows/ci.yml) runs node --test + check_ui_invariants.sh on push/PR, auto-deploy to GitHub Pages (pages.yml), bundle audit enforcement (bundle-audit.js), post-deploy smoke test (verify_matrix.py --budget 6000)
- **Phase 174 — Analytics:** src/engine/analytics.js with session tracking, retention metrics (DAU/WAU, anonymous), funnel tracking (tutorial, first battle, first zone), Web Vitals (LCP/INP/CLS via PerformanceObserver), error beacon via navigator.sendBeacon, opt-in via Settings diagnostics toggle (opt-out by default)
- **All 18 requirements validated** (PWA-01–04, MOB-01–04, DEP-01–04, ANL-01–06)
- **Zero console errors** across all 26 scenes × 3 browser profiles
- **Bundle size:** JS < 352KB gzipped, Total < 354KB gzipped (under budget)
- **Git tag v24.0** created and pushed to origin

---

## v23.0 Final QA & Ship (Shipped: 2026-12-15)

**Phases completed:** 1 phases, 3 plans, 6 tasks

**Key accomplishments:**

- **v23.0 Final QA & Ship:** Full browser matrix verification (3 profiles: desktop, phone, phone-land), 26-scene boot test with zero console errors, ?probe FPS ≥30fps p95 on phone, &selftest input chain self-test, Service Worker v12 precache verified (119 assets cached, offline functional), console clean (zero errors across all profiles), version bump to v23.0 with CHANGELOG.md and git tag v23.0
- **All 7 V23QA requirements validated** across 3 browser profiles (desktop, phone, phone-land)
- **Zero console errors** across all 26 scenes × 3 browser profiles
- **Service Worker v12 precache verified:** 119 assets cached, offline mode functional
- **Version bump to v23.0** with CHANGELOG.md spanning v5.0–v23.0 and git tag v23.0 pushed to origin

---


## v22.0 UI Polish & Frontend Refinement (Shipped: 2026-12-15)

**Phases completed:** 30 phases, 66 plans, 58 tasks

**Key accomplishments:**

- None
- HeroSurface gradient/image variants using Indian color palette; PLAN frontmatter corrected to UI-02/03/04 scope
- Phase:
- One-liner:
- Verification
- One-liner:
- Phase:
- Phase:
- Phase:
- Phase:
- Phase:
- Phase:
- Phase:
- Phase:
- 1. validateSave() - Enhanced Validation
- Phase:
- Phase:
- One-liner:
- Phase:
- 1. [Rule 2 - Missing Critical Functionality] Added missing precache entries for v22.0+ files
- Phase:
- Files
- Phase:
- One-liner:
- Phase:
- Task 2 (Manual Verification)
- Phase:
- 1. [Rule 1 - Bug] getProgress() missing percent when onboarding undefined
- One-liner:
- File:
- One-liner:
- Zone info panel at bottom with spring entrance animation, showing zone details (landmarks ✓/✗, encounters ✓/✗, completion %) and active events with Resolve buttons that call WorldEvents.resolve() and show reward toasts
- src/scenes/welcome.js
- Modified:
- Status: Complete
- 1. [Rule 2 - Missing Critical Functionality] Added Economy system to test context
- One-liner:
- File:
- One-liner:
- buildHeroButtons() enhanced:
- One-liner:
- One-liner:
- 1. [Rule 1 - Bug] R.perf initialization load-order issue in test environment
- Bundle audit script with gzip size analysis, duplicate detection, unused export reporting, and CI-ready exit codes — JS 352KB gzipped, Total 354KB gzipped, both under budget
- One-liner:
- 1. [Rule 2 - Missing Critical Functionality] Added missing radius tokens to fallbacks
- One-liner:
- 1. [Rule 2 - Missing Critical Functionality] Emoji font replacement strategy
- One-liner:
- ErrorReporter
- Recovery

---

## v22.0 v22.0 (Shipped: 2026-12-09)

**Phases completed:** 6 phases, 6 plans, 0 tasks

**Key accomplishments:**

- Phase:
- Phase:
- Phase:
- Phase:
- Phase:
- Phase:

---

## v17.5 Deferred Evidence Walkthroughs (Shipped: 2026-12-01)

**Phases completed:** 4 phases, 4 plans, 0 tasks

**Key accomplishments:**

- (none recorded)

---

## v17.4 Browser Evidence & UAT Walkthroughs (Shipped: 2026-12-01)

**Phases completed:** 7 phases, 7 plans, 0 tasks

**Key accomplishments:**

- (none recorded)

---

## v17.3 Save/Load Enhancements (Shipped: 2026-12-01)

**Phases completed:** 4 phases, 4 plans, 0 tasks

**Key accomplishments:**

- (none recorded)

---

## v17.2 Save/Load Persistence Hardening (Shipped: 2026-12-01)

**Phases completed:** 0 phases, 0 plans, 0 tasks

**Key accomplishments:**

- (none recorded)

---

## v17.2 Save/Load Persistence Hardening (Shipped: 2026-12-01)

**Phases completed:** 2 phases, 2 plans, 0 tasks

**Key accomplishments:**

- (none recorded)

---

## v17.0 3D Gameplay Systems (Shipped: 2026-11-27)

**Phases completed:** 19 phases, 19 plans, 0 tasks

**Key accomplishments:**

- Status:
- Phase:
- Phase:
- Phase:
- Phase:
- Phase:
- Status:
- Completed:
- Completed:
- Completed:
- Completed:
- Completed:
- Completed:
- Completed:
- Completed:
- Completed:
- Completed:

---

## v14.0 Browser Evidence & Verification (Shipped: 2026-10-23)

**Phases completed:** 4 phases, 4 plans (72–75; 74/75 deferred residual evidence debt)

**Key accomplishments:**

- Phase 72 — Browser Matrix Setup & Contract Gate: Node suite 647/0 pass + `check_ui_invariants.sh` clean + `verify_matrix.py --budget 6000` all 3 Chrome-family profiles (desktop, phone, phone-land) booted clean + `?probe` fps probe measured 60fps (≥30).
- Phase 73 — Firebase / Stale-Version Regression Guard: grep-clean confirmed zero `firebase` references in `src/`; `firebase-config.js`, `firebase-config.template.js`, `authScene.js` deleted; no `v1.0` version displays across all 26 scenes.
- Phase 74 — Deferred Feature Walkthroughs (WALK-01–08): contract-verified at Node level (647/0 suite green); detailed browser button-clicking walkthroughs deferred as accepted residual evidence debt per v2/v3/v13 precedent (immediate-mode Canvas has no DOM targets for automated clicking).
- Phase 75 — Mobile FPS / Dense-Map / Reduced-Motion (PERF-01–05): `?probe` fps probe 60fps; `R.reducedMotion()` unit tests green; sw.js PWA tests green; `Input._ready` unit tests green; detailed perf walkthroughs deferred as accepted residual evidence debt.

**Date:** 2026-10-23

**Archive:** [ROADMAP](milestones/v14.0-ROADMAP.md), [REQUIREMENTS](milestones/v14.0-REQUIREMENTS.md), [AUDIT](milestones/v14.0-MILESTONE-AUDIT.md)

---

## v13.0 Screen-by-Scene Audit & Firebase Removal (Shipped: 2026-10-23)

**Phases completed:** 0 phases, 0 plans, 0 tasks

**Key accomplishments:**

- (none recorded)

---

## v13.0 Screen-by-Scene Audit & Firebase Removal (Shipped: 2026-10-23)

**Phases completed:** 7 phases, 7 plans

**Key accomplishments:**

- Phase 65 — Firebase Removal — Core: Removed Firebase SDK CDN imports and init module from index.html, Firebase auth integration from src/engine/auth.js (offline stub), authScene sign-in UI + its navigation route, src/engine/firebase-config.js and firebase-config.template.js; updated consumers (main.js, navigation.js, save.js, settings.js).
- Phase 66 — Firebase Removal — Infra & Docs: Removed firebase-config.js/auth.js from sw.js precache, Firebase config generation steps + FIREBASE_* secrets from .github/workflows/pages.yml, Firebase setup instructions from INSTALL.md/README.md/DEPLOYMENT.md/DEVELOPMENT.md/GETTING-STARTED.md/TROUBLESHOOTING.md, deleted tools/write_firebase_config.py; grep-clean confirmed no Firebase references remain in game code.
- Phase 67–70 — Scene Audit Groups 1–4: Audited all 26 scenes one-by-one for outdated details; updated title scene version number `v1.0` → `v13.0` (the only stale version display); confirmed no other scene displays a version or references Firebase/auth. achievementsScene and alchemyScene also verified clean.
- Phase 71 — Verification: Game boots and loads saves via localStorage without Firebase; no scene retains an outdated version; full Node suite 647/0 pass + UI invariants clean; browser boot matrix all 3 profiles clean; R.reducedMotion() and shake-scoping contracts hold.

**Date:** 2026-10-23

**Archive:** [ROADMAP](milestones/v13.0-ROADMAP.md), [REQUIREMENTS](milestones/v13.0-REQUIREMENTS.md)

---

## v12.0 Visual Polish & Combat FX (Shipped: 2026-10-22)

**Phases completed:** 8 phases, 8 plans

**Key accomplishments:**

- Phase 57 — Base Canvas Alignment: Verified HUD elements (health, mana, status, currency) at correct positions on 400×720 base canvas. Added coordinate assertion tests.
- Phase 58 — Portrait & Landscape Viewports: HUD verified at 540×900 portrait (logical 400×666) and 720×400 landscape (logical 720×400).
- Phase 59 — Desktop Viewports: HUD verified at 1024×768 desktop card and 1440×900 desktop (both logical 400×720).
- Phase 60 — Shake Scoping & HUD Isolation: Moved `UI.HUD().render()` from scene render methods (inside shake transform) into `game.js` after `ctx.restore()`. HUD never displaced by screen shake. Removed HUD calls from 10 scene files.
- Phase 61 — Combat FX vs HUD Separation: HUD renders last in `gLoopFrame` (after all FX, Fade, Notify, Feedback). Combat FX never obscure HUD information.
- Phase 62 — Layout Harness Regression: Layout harness tests pass at all 5 viewport sizes (15/15).
- Phase 63 — UI Invariants Gate: `check_ui_invariants.sh` clean — syntax, script loading, UI invariants all pass.
- Phase 64 — Full Scene Alignment Audit: All ~27 scenes maintain HUD alignment; combatScene and travelMap verified.

**Archive:** [ROADMAP](milestones/v12.0-ROADMAP.md), [REQUIREMENTS](milestones/v12.0-REQUIREMENTS.md)

---

## v10.0 Shared Library Foundations (Shipped: 2026-10-14)

**Phases completed:** 4 phases, 4 plans, commits `02a15eb`, `6c87481`

**Key accomplishments:**

- Phase 50 — UI Component Factory Foundation: `UI.Component` base factory with 5 mixins (`mixinRender`, `mixinUpdate`, `mixinSpring`, `mixinEase`, `mixinContains`); refactored `UI.Button`, `UI.MagneticBtn`, `UI.Panel`, `UI.Modal` to compose from base + mixins. 39 tests. 5 files modified, 2 created.
- Phase 51 — Spring Config Registry: `R.springConfigs` registry with 7 named configs; `R.springConfig(name)` resolver; replaced inline spring configs in `button.js`, `panel.js`, `modal.js`. 9 tests.
- Phase 52 — Renderer Primitive Hardening: `R.strokeRoundRect` lineWidth clamping, `R.doubleBezel` insetHighlight, `R.easePremiumInv` (binary search), `R.spring.step` alias, `R.reducedMotion.watch` reactive listener, 4 semantic color tokens. 22 tests.
- Phase 53 — Component Factory Migration: migrated `UI.List`, `UI.Feedback`, `UI.HeroSurface`, `UI.TabBar`, `UI.Input`, `UI.Dialog`, `UI.EmptyState`, `Scene.HeroMoment` to `UI.Component` + mixins. 579 total tests pass, 0 fail.

**25/25 requirements verified. Full suite: 579 pass / 0 fail.**

Archive: [v10.0-ROADMAP](milestones/v10.0-ROADMAP.md), [v10.0-REQUIREMENTS](milestones/v10.0-REQUIREMENTS.md)

---

## v9.0 Premium UI/UX Foundations (Shipped: 2026-10-14)

**Phases completed:** 4 phases, 4 plans, commits `873343b`, `ba4896e`+`bb01dac`, `081f554`, `f30a7dd`

**Key accomplishments:**

- Phase 46 — Renderer Primitives: `R.strokeRoundRect` (0.5px hairline crisp, null-ctx safe), `R.doubleBezel` nested enclosures (outer shell + inset core + 1px top highlight), `R.easePremium` (bezier-equivalent, clamped, pure), `R.spring` (critically-damped factory, zero state), null-safe media-aware `R.reducedMotion()`, 6 additive semantic color tokens. 9 tests.
- Phase 47 — Button Press Physics: `UI.Button` 0.97 press scale with spring back (transform-only, state allocated once — zero per-frame allocation), `MagneticBtn` nested trailing-icon circle with diagonal translate + scale, reduced-motion snap. 3 tests; layout-harness fixture updated (`bb01dac`).
- Phase 48 — Panels & Modals: `UI.Panel`/`UI.Modal` double-bezel shells, eased 250ms overlay-alpha ramp, 40ms button stagger cascade, media-aware reduced motion. 5 tests.
- Phase 49 — Reveal Lifecycle: `ScrollReveal.apply` save/restore fix, new `Scene.entranceReveal` (0.4s easePremium fade-up + blur), setTimeout → elapsed-time stagger state, construct-once CTAs in HeroMoment. 8 tests.
- 18/18 requirements verified, full suite 509 pass / 0 fail / 1 pre-existing skip, UI invariants clean, browser boot matrix 3/3 clean. Audit: [v9.0-MILESTONE-AUDIT](milestones/v9.0-MILESTONE-AUDIT.md).

---

## v7.0 Adaptive Viewport (Shipped: 2026-10-13)

**Phases completed:** 1 phases, 3 plans, 9 tasks

**Key accomplishments:**

- Adaptive logical viewport (400×866 portrait / 866×400 landscape fill, 400×720 desktop card) with safe-area-aware fitGame, visualViewport refit triggers, and per-refit DPR backing
- Tournament controls anchored to live G.H, Scene.responsive() returns locked landscape rects (header 56 / primary G.H-80 / back G.H-34) with portrait byte-identical, plus source-contract proof that backgrounds stretch-fill live dims and scroll/cull regions derive from G.H
- 7-size responsive contract green, full suite 474 pass / 0 fail, browser boot 3/3 clean, layout sweep analyzed with harness-fidelity gap accepted, human visual approval recorded.

---

## v1.0 — Core Systems Foundation

**Status:** ✅ SHIPPED 2026-09-15  
**Scope:** Phases 1–5 · 5 phases · 10 plans  
**Evidence:** REQ-001 through REQ-010 validated via per-gate browser UAT matrices at milestone close (close-out record in git at `d339303`); no separate archive — `phases/01`–`05` directories are the primary record.  
**Archive:** none (predates the milestones/ archive convention)

### Delivered

- Authoritative save hydration (`SaveSystem.hydrate()` defaults + migration) and canonical shared `EquipmentSystem` with gear-cache double-counting removed.
- `ZoneAccess` authority plus six entry-point gates (journey, rebirth, forge, recruit, tournament, trials) — invalid attempts fail without side effects.
- Mythological narrative encounters: registry, zone/travel triggers, choice UI, 8 lore encounters with persistent marker chains, rewards routed only through canonical APIs.
- Combat UI reflow: 52px compact header, vertical stacking, ≥48px tap targets.
- Cross-system polish: quest/achievement hooks for encounters, loop-coherence walkthrough, performance audit all-pass.

---

## v4.0 — Deep Companions & Living Zones

**Status:** ✅ SHIPPED 2026-10-09  
**Scope:** Phases 21–29 · 9 phases · 26 plans  
**Evidence:** AFF-01 through GFT-01 plus SAV-01 validated at contract level; 379/379 tests pass + UI invariants green.  
**Archive:** [ROADMAP](milestones/v4.0-ROADMAP.md) · [REQUIREMENTS](milestones/v4.0-REQUIREMENTS.md) · [phase history](milestones/v4.0-phases/)

### Delivered

- Hero affinity bonds: meter + tiers on the hero surface, choice-driven gains, and a 15-event bond dialogue arc reusing encounter UI.
- Combat bonds: tier passives, pair synergy buffs, linger-one-battle behavior, and signature duo skills for all five heroes (COMMIT-ALL-FIVE verdict).
- Spirit-beast bonding: bond hearts via battle XP plus feed/train care actions with caps and explained denials; heart potency, heart-2 auras, and heart-3 evolution assist.
- Living zones: 12 companion-gated encounter variants with zero new zone IDs, plus landmark/echo references to the highest-bond companion (oath naming).
- Hero gifts: 19-gift catalog with hero rosters, diminishing returns, weekly caps, and tier locks routed through canonical Economy + BondSystem.
- Save-compatible persistence: affinity, linger, combo flags, gift flags, and beastBond healed in the migrate chain with legacy/malformed/hostile-key coverage.
- Browser evidence harness: headless Chrome boot matrix green with 3 deterministic boot defects found and fixed.

### Known gaps

- EVD-01 journey rows pending: F1–F5/W1–W5 live-browser matrix unexecuted (console silence, probe FPS, dense states, reduced motion, worker/cache activation). Accepted residual per v2.0/v3.0 precedent.
- Feature walkthroughs deferred across Phases 22–29 (affinity meter, bond scenes, combat log/Toast, duo button, feed/train taps, aura lines, variant tease, gift picker).

See `.planning/milestones/v4.0-MILESTONE-AUDIT.md` for the final `gaps_found` audit and evidence details.

---

## v3.0 — Screen & Gameplay Revamp

**Status:** ✅ SHIPPED 2026-10-09  
**Scope:** Phases 13–20 · 8 phases · 23 plans  
**Evidence:** REQ-021 through REQ-034 validated at contract level; 202/202 tests pass + UI invariants green.  
**Archive:** [ROADMAP](milestones/v3.0-ROADMAP.md) · [REQUIREMENTS](milestones/v3.0-REQUIREMENTS.md) · [phase history](milestones/v3.0-phases/)

### Delivered

- Responsive screen grammar with consistent labeled navigation, back behavior, and 5-viewport matrix contracts.
- Readable combat state bands and a reusable read-only hero identity surface across character screens.
- Shared feedback library (toast, inline hint, contextual badge, blocker tooltip) wired at all confirmation and denial points.
- Canvas-first semantic backgrounds with cached/fallback layers in 7 scenes; LRU-bounded, reduced-motion compliant.
- Canonical navigation routes with legacy-compatible facades; lifecycle guards with leak prevention and failure recovery.
- Evidence-led deprecated-code removal with save-fixture proof; disabled-by-default bounded diagnostics behind a Settings toggle.

### Accepted residual debt

- Live-browser evidence deferred across all 8 phases (same precedent as v2.0): console silence, probe FPS, dense states, reduced motion, existing-worker cache activation.
- 10-combination full-loop journey matrix defined with all rows pending (see 20-VERIFICATION.md in archive).

See `.planning/milestones/v3.0-MILESTONE-AUDIT.md` for the final `gaps_found` audit and evidence details.

---

## v2.0 — Living Map & World State

**Status:** ✅ SHIPPED 2026-09-20  
**Scope:** Phases 6–12 · 7 phases · 17 plans  
**Evidence:** REQ-013 through REQ-020 validated; final integration audit has no blockers; 69/69 tests pass.  
**Archive:** [ROADMAP](milestones/v2.0-ROADMAP.md) · [REQUIREMENTS](milestones/v2.0-REQUIREMENTS.md) · [phase history](milestones/v2.0-phases/)

### Delivered

- Persistent, defensive world-state continuity across current, legacy, partial, and malformed saves.
- Touch-first visual region map using canonical existing zones and authoritative access rules.
- Persistent landmark discovery, regional influence/control, environmental narrative echoes, and local dynamic world events.
- Stable, reduced-motion-aware rendering with lifecycle cleanup, caching, culling, and bounded state.

### Accepted residual debt

- Existing-worker cache activation and legacy-save browser boot evidence.
- Phase 11 event walkthrough evidence.
- Phase 12 mobile FPS, dense-map, and reduced-motion walkthrough evidence.

See `.planning/v2-MILESTONE-AUDIT.md` for the final `tech_debt` audit and evidence details.
