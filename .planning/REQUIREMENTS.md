# Requirements — Mythika v17.2 Save/Load Persistence Hardening

**Version:** Milestone: v17.2 — Save/Load Persistence Hardening  
**Status:** PLANNING

## Scope Summary
- Selected: UIX — UI/UX Polish & Responsiveness (carried forward), SAV — Save/Load Persistence Hardening (new)
- Deferred: none
- Out of Scope: new zones, new gameplay systems, backend changes, framework migration

## Validated Requirements (carried forward, unchanged)
- All LOS / STL / POS / AI / MAP / INT / STK / REN / SAV / PERF / CBT / GLD / XP / ZPR / TUT / SCR / FBX / VFX / MAT / GATE / WALK / PERF / AUD / ART / ONB / LAY / SHP / AFF / BST / ZON / GFT / SAV requirements from v1–v17 remain validated and unchanged.

## Active Requirements

### UIX — UI/UX Polish & Responsiveness (carried forward from v17.1)
- [ ] **UIX-01**: ≥48px touch targets on all interactive buttons
- [ ] **UIX-02**: Touch-optimized button hit areas (hit area may exceed visual bounds)
- [ ] **UIX-03**: Consistent press feedback on all buttons (spring scale or instant snap under reduced motion)
- [ ] **UIX-04**: Responsive viewport handling — HUD elements reposition correctly at 400×666 portrait, 720×400 landscape, 400×720 desktop
- [ ] **UIX-05**: Adaptive canvas scaling — UI elements scale appropriately at non-integer viewport sizes
- [ ] **UIX-06**: HUD status indicators remain visible and readable across all viewport sizes
- [ ] **UIX-07**: Reduced-motion instant snap for all UI animations (entrance reveals, spring physics, fades)
- [ ] **UIX-08**: Reduced-motion toggle in Settings UI (persists via SaveSystem)

### SAV — Save/Load Persistence Hardening (new for v17.2)
- [ ] **SAV-01**: Save version tracking — `G.state.saveVersion` records save format version
- [ ] **SAV-02**: Save validation on load — validate save integrity before hydrating state
- [ ] **SAV-03**: Save repair — auto-repair common corruption (missing fields, wrong types)
- [ ] **SAV-04**: Migration chain — version-aware migration from old save formats

## Future Requirements (deferred)
- Save backup before write — automatic backup before save operations
- Save file growth management — prune old/deprecated fields
- Per-version save migration UI — user-facing migration progress

## Out of Scope (explicit exclusions with reasoning)
- New zones or realm geography — out of scope for v17.2 (save/persistence only)
- Backend synchronization, multiplayer, cloud sync, server authority — offline/localStorage is canonical
- Framework, renderer, bundler, ES-module migration — breaks `index.html` script-order contract
- New gameplay systems or combat rules — v17.2 is save/persistence hardening only

## Traceability
- (filled by roadmap — each REQ-ID mapped to exactly one phase)
