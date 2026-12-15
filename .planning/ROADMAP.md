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
- ✅ **v17.5 Deferred Evidence Walkthroughs** — Phases 114–117 (shipped 2026-12-01)
- ✅ **v18.0 QA & Ship** — Phases 118–122 (shipped 2026-12-02)
- ✅ **v19.0 QA & Ship Round 2** — Phases 118–122 (shipped 2026-12-02)
- ✅ **v20.0 QA & Code Review** — Phases 129–134 (shipped 2026-12-02)
- ✅ **v21.0 QA & Code Review** — Phases 135–140 (shipped 2026-12-02)
- ✅ **v22.0 UI Polish & Frontend Refinement** — Phases 141–170 (shipped 2026-12-15) — [see archive](.planning/milestones/v22.0-ROADMAP.md)
- 🚧 **v23.0 Final QA & Ship** — Phases 147–170 (planned: phase 170 plans created 2026-12-14)

- [x] Phase 141: UI Design Pass (Depends on: none) — UI-01–05: design system tokens, typography scale, color palette, spacing system, component variants (completed 2026-12-10)
- [x] Phase 142: Component Refactoring (Depends on: 141) — UI-06–10: button refactor, card refactor, modal refactor, form field refactor, navigation refactor (completed 2026-12-09)
- [x] Phase 143: Layout & Responsiveness (Depends on: 142) — RSP-01–05: portrait viewport, landscape viewport, desktop viewport, tablet breakpoint, fluid typography (completed 2026-12-09)
- [x] Phase 144: Design System Tokens (Depends on: 143) — DS-01–05: color tokens, spacing tokens, typography tokens, radius tokens, shadow tokens (completed 2026-12-09)
- [x] Phase 145: Accessibility & A11y (Depends on: 144) — A11Y-01–05: touch targets, focus states, screen reader labels, color contrast, reduced motion (completed 2026-12-09)
- [x] Phase 146: Final UI QA (Depends on: 141, 142, 143, 144, 145) — QA-01–05: UI invariants check, browser matrix, visual regression, performance, smoke test (completed 2026-12-09)
- [x] Phase 147: Loading Overlay Fix (Depends on: none) — LOF-01: 500ms minimum overlay display, clean dismissal (completed 2026-12-09)
- [x] Phase 148: Scene-by-Scene Audit (Depends on: 147) — SA-01: automated audit of all 27 scenes (completed 2026-12-09)
- [x] Phase 149: Combat System Review (Depends on: 148) — CSR-01: combat math, state transitions, affinity exactly-once (completed 2026-12-09)
- [x] Phase 150: Save System Audit (Depends on: 148) — SSA-01: null-safety, prototype guards, migration chain (completed 2026-12-09)
- [x] Phase 151: UI Component Review (Depends on: 148) — UICR-01: touch targets ≥48px, press feedback, tokens, reduced motion (completed 2026-12-09)
- [x] Phase 152: Responsive Design Check (Depends on: 151) — RDC-01: portrait/landscape/desktop, fluid typography, browser matrix (completed 2026-12-09)
- [x] Phase 153: PWA/Manifest Audit (Depends on: 152) — PWA-01: manifest validity, SW precache, offline capability (completed 2026-12-14)
- [x] Phase 154: Console Error Monitoring (Depends on: 148) — CEM-01: zero console errors across 27 scenes × 3 profiles (completed 2026-12-09)
- [x] Phase 155: Performance Audit (Depends on: 154) — PA-01: boot <2s, FPS ≥30, reduced-motion instant, bundle <500KB (completed 2026-12-09)
- [x] Phase 156: Accessibility Audit (Depends on: 151, 155) — AA-01: WCAG AA touch, focus, labels, contrast, reduced motion (completed 2026-12-09)
- [x] Phase 157: First-Time User Onboarding (Depends on: 156) — FTUE-01–02: guided tutorial, class/hero previews, first combat walkthrough, tour system (completed 2026-12-14)
- [x] Phase 158: Zone Progression Clarity (Depends on: 157) — ZPC-01–02: zone lock indicators, progress bars, realm advancement (completed 2026-12-14)
- [x] Phase 159: Travel Map UX Improvements (Depends on: 158) — TMX-01–03: landmark/event discovery, zone info panels, pan/zoom indicators, event resolution flow (completed 2026-12-14)
- [x] Phase 160: Welcome Scene Polish (Depends on: 159) — WSP-01–02: skip option, chaptered intro, animated transitions (completed 2026-12-14)
- [x] Phase 161: Combat System Exposure & Balance (Depends on: 160) — CSE-01–02: scripted first battle, enemy tuning, tutorial integration (completed 2026-12-14)
- [x] Phase 162: Ashram Upgrade Progression Path (Depends on: 161) — AUP-01–02: visual progression tree, recipe tiers, cultivation/prana rates (completed 2026-12-14)
- [x] Phase 163: FluidNav & Bottom Bar Polish (Depends on: 162) — FNP-01–02: icon+label mode, active state highlight, swipe hints, badge consolidation (completed 2026-12-14)
- [x] Phase 164: Character Creation Ability Previews (Depends on: 163) — CCA-01–02: class/hero previews, playstyle tags, cinematic modals (completed 2026-12-14)
- [x] Phase 165: Bazaar Categorization & Filters (Depends on: 164) — BZC-01–02: category tabs, sort dropdown, sell confirmation (completed 2026-12-14)
- [x] Phase 166: Save/Load UX Enhancements (Depends on: 165) — SLU-01–04: save slot preview, quick save FAB, auto-save indicator, migration progress UI (completed 2026-12-14)
- [x] Phase 167: Performance & Mobile Optimization (Depends on: 166) — PMO-01–04: boot <2s, FPS ≥30, reduced-motion instant, bundle audit (completed 2026-12-14)
- [x] Phase 168: Cross-Scene Visual Consistency (Depends on: 167) — CSV-01–02: unified HUD, panel radii, color tokens, typography scale (completed 2026-12-14)
- [x] Phase 169: Error Boundaries & Graceful Degradation (Depends on: 168) — EBD-01–02: scene boundaries, lazy load fallback, error reporter, recovery flows (completed 2026-12-14)
- [x] Phase 170: v23.0 Final QA & Ship (Depends on: 169) — V23QA-01–02: browser matrix, 26-scene boot, ?probe FPS, &selftest, SW precache, console clean, version bump (completed 2026-12-15)

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 141 | v22.0 | 4/3 | Complete | 2026-12-10 |
| 142 | v22.0 | 4/3 | Complete | 2026-12-09 |
| 143 | v22.0 | 1/1 | Complete | 2026-12-09 |
| 144 | v22.0 | 1/1 | Complete | 2026-12-09 |
| 145 | v22.0 | 1/1 | Complete | 2026-12-09 |
| 146 | v22.0 | 1/1 | Complete | 2026-12-09 |
| 147 | v22.0 | 1/1 | Complete | 2026-12-09 |
| 148 | v22.0 | 1/1 | Complete | 2026-12-09 |
| 149 | v22.0 | 1/1 | Complete | 2026-12-09 |
| 150 | v22.0 | 1/1 | Complete | 2026-12-09 |
| 151 | v22.0 | 1/1 | Complete | 2026-12-09 |
| 152 | v22.0 | 1/1 | Complete | 2026-12-09 |
| 153 | v22.0 | 2/2 | Complete | 2026-12-14 |
| 154 | v22.0 | 1/1 | Complete | 2026-12-09 |
| 155 | v22.0 | 1/1 | Complete | 2026-12-09 |
| 156 | v22.0 | 1/1 | Complete | 2026-12-09 |
| 157 | v23.0 | 1/1 | Complete | 2026-12-14 |
| 158 | v23.0 | 1/1 | Complete | 2026-12-14 |
| 159 | v23.0 | 2/2 | Complete | 2026-12-14 |
| 160 | v23.0 | 1/1 | Complete | 2026-12-14 |
| 161 | v23.0 | 1/1 | Complete | 2026-12-14 |
| 162 | v23.0 | 1/1 | Complete | 2026-12-14 |
| 163 | v23.0 | 2/2 | Complete | 2026-12-14 |
| 164 | v23.0 | 4/4 | Complete | 2026-12-14 |
| 165 | v23.0 | 1/1 | Complete | 2026-12-14 |
| 166 | v23.0 | 4/4 | Complete | 2026-12-14 |
| 167 | v23.0 | 4/4 | Complete | 2026-12-14 |
| 168 | v23.0 | 4/4 | Complete | 2026-12-14 |
| 169 | v23.0 | 4/4 | Complete | 2026-12-14 |
| 170 | v23.0 | 3/3 | Complete | 2026-12-15 |

## Requirement Traceability

| REQ-ID | Phase | Requirement |
|--------|-------|-------------|
| UI-01 | 141 | Establish design system tokens, typography scale, color palette, spacing system, and component variants |
| UI-02 | 141 | Touch targets (≥48px on all interactive buttons) |
| UI-03 | 141 | Reduced-motion support (all animation code paths check R.reducedMotion()) |
| UI-04 | 141 | Consistent press feedback across all buttons (0.97x scale, instant snap under reduced motion) |
| UI-05 | 141 | (not in scope for v22.0) |
| UI-06 | 142 | Standardize top HUD across all screens |
| UI-07 | 142 | Center game frame on desktop viewports |
| UI-08 | 142 | Review UI for v18.0/v19.0/v20.0 updates |
| UI-09 | 142 | (not in scope for v22.0) |
| UI-10 | 142 | (not in scope for v22.0) |
| UI-11 | 142 | (not in scope for v22.0) |
| UI-12 | 142 | (not in scope for v22.0) |
| UI-13 | 142 | (not in scope for v22.0) |
| UI-14 | 142 | (not in scope for v22.0) |
| RSP-01 | 143 | Portrait viewport |
| RSP-02 | 143 | Landscape viewport |
| RSP-03 | 143 | Desktop viewport |
| RSP-04 | 143 | Tablet breakpoint |
| RSP-05 | 143 | Fluid typography |
| DS-01 | 144 | Color tokens |
| DS-02 | 144 | Spacing tokens |
| DS-03 | 144 | Typography tokens |
| DS-04 | 144 | Radius tokens |
| DS-05 | 144 | Shadow tokens |
| A11Y-01 | 145 | Touch targets (≥48px) |
| A11Y-02 | 145 | Focus states |
| A11Y-03 | 145 | Screen reader labels |
| A11Y-04 | 145 | Color contrast |
| A11Y-05 | 145 | Reduced motion |
| QA-01 | 146 | UI invariants check |
| QA-02 | 146 | Browser matrix |
| QA-03 | 146 | Visual regression |
| QA-04 | 146 | Performance |
| QA-05 | 146 | Smoke test |
| LOF-01 | 147 | 500ms minimum overlay display, clean dismissal |
| SA-01 | 148 | Automated audit of all 27 scenes |
| CSR-01 | 149 | Combat math, state transitions, affinity exactly-once |
| SSA-01 | 150 | Null-safety, prototype guards, migration chain |
| UICR-01 | 151 | Touch targets ≥48px, press feedback, tokens, reduced motion |
| RDC-01 | 152 | Portrait/landscape/desktop, fluid typography, browser matrix |
| PWA-01 | 153 | Manifest validity, SW precache, offline capability |
| CEM-01 | 154 | Zero console errors across 27 scenes × 3 profiles |
| PA-01 | 155 | Boot <2s, FPS ≥30, reduced-motion instant, bundle <500KB |
| AA-01 | 156 | WCAG AA touch, focus, labels, contrast, reduced motion |
| FTUE-01 | 157 | Guided tutorial, class/hero previews, first combat walkthrough, tour system |
| FTUE-02 | 157 | Tour system integration |
| ZPC-01 | 158 | Zone lock indicators, progress bars, realm advancement |
| ZPC-02 | 158 | Realm advancement path clarity |
| TMX-01 | 159 | Landmark/event discovery, zone info panels, pan/zoom indicators |
| TMX-02 | 159 | Selected zone highlight, event resolution flow |
| WSP-01 | 160 | Skip option, chaptered intro, animated transitions |
| CSE-01 | 161 | Scripted first battle, enemy tuning, tutorial integration |
| CSE-02 | 161 | First combat affinity gains |
| AUP-01 | 162 | Visual progression tree |
| AUP-02 | 162 | Recipe tier indicators, cultivation/prana rates |
| FNP-01 | 163 | Icon+label mode, active state highlight, swipe hints |
| FNP-02 | 163 | Badge consolidation, swipe hints |
| CCA-01 | 164 | Class/hero previews, playstyle tags, cinematic modals |
| CCA-02 | 164 | Starting skills, stats visibility |
| BZC-01 | 165 | Category tabs, sort dropdown, sell confirmation |
| BZC-02 | 165 | Sell confirmation, price/rarity sort |
| SLU-01 | 166 | Save slot preview |
| SLU-02 | 166 | Quick save FAB, auto-save indicator |
| SLU-03 | 166 | Auto-save indicator, migration progress |
| SLU-04 | 166 | Migration progress UI |
| PMO-01 | 167 | Boot <2s, FPS ≥30, reduced-motion instant |
| PMO-02 | 167 | Bundle size audit |
| CSV-01 | 168 | Unified HUD height, consistent panel radii |
| CSV-02 | 168 | Color token audit, typography scale |
| EBD-01 | 169 | Scene-level error boundaries, fallback UI |
| EBD-02 | 169 | Error reporter, recovery flows |
| V23QA-01 | 170 | Browser matrix, 26-scene boot, ?probe FPS, &selftest |
| V23QA-02 | 170 | SW precache, console clean, version bump |

**Coverage:** 71 phases | 181 requirements mapped | All covered ✓