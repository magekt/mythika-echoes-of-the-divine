# Requirements — Mythika v17.1 UI/UX Polish & Responsiveness

**Version:** Milestone: v17.1 — UI/UX Polish & Responsiveness  
**Status:** PLANNING

## Scope Summary
- Selected: UIX — UI/UX polish & responsiveness (touch targets ≥48px, responsive viewport handling, reduced-motion enhancements)
- Deferred: none
- Out of Scope: new zones, new gameplay systems, backend changes, framework migration

## Validated Requirements (carried forward, unchanged)
- All LOS / STL / POS / AI / MAP / INT / STK / REN / SAV / PERF / CBT / GLD / XP / ZPR / TUT / SCR / FBX / VFY / MAT / GATE / WALK / PERF / AUD / ART / ONB / LAY / SHP / AFF / BST / ZON / GFT / SAV requirements from v1–v17 remain validated and unchanged.

## Active Requirements

### UIX — UI/UX Polish & Responsiveness
- [ ] **UIX-01**: ≥48px touch targets on all interactive buttons
- [ ] **UIX-02**: Touch-optimized button hit areas (hit area may exceed visual bounds)
- [ ] **UIX-03**: Consistent press feedback on all buttons (spring scale or instant snap under reduced motion)
- [ ] **UIX-04**: Responsive viewport handling — HUD elements reposition correctly at 400×666 portrait, 720×400 landscape, 400×720 desktop
- [ ] **UIX-05**: Adaptive canvas scaling — UI elements scale appropriately at non-integer viewport sizes
- [ ] **UIX-06**: HUD status indicators remain visible and readable across all viewport sizes
- [ ] **UIX-07**: Reduced-motion instant snap for all UI animations (entrance reveals, spring physics, fades)
- [ ] **UIX-08**: Reduced-motion toggle in Settings UI (persists via SaveSystem)

## Future Requirements (deferred)
- Adaptive canvas scaling with non-integer viewport sizes (UIX-05 may be deferred if complexity is too high)
- HUD status indicators repositioning (UIX-06 may be deferred to v17.2)

## Out of Scope (explicit exclusions with reasoning)
- New zones or realm geography — out of scope for v17.1 (UI polish only)
- Backend synchronization, multiplayer, cloud sync, server authority — offline/localStorage is canonical
- Framework, renderer, bundler, or ES-module migration — breaks `index.html` script-order contract
- New gameplay systems or combat rules — v17.1 is UI/UX polish only, no gameplay-rule changes

## Traceability
- (filled by roadmap — each REQ-ID mapped to exactly one phase)
