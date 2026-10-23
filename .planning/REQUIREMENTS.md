# Requirements — Mythika v14.0 Browser Evidence & Verification

**Version:** Milestone: v14.0 — Browser Evidence & Verification
**Status:** PLANNING

## Scope Summary
- Selected: GATE — Contract gates, MAT — Browser matrix, GUARD — Regression guards, WALK — Deferred feature walkthroughs, PERF — Performance walkthroughs
- Deferred: none
- Out of Scope: new zones/element types, WebGL, frontend framework, bundler, ES-module migration, backend/sync/multiplayer, Firebase cloud-save/auth, unrelated content expansion

## Validated Requirements (carried forward, unchanged)
- All REQ / AFF / BST / ZON / GFT / SAV / LAY / SHP / ONB / ART / AUD / DMG / SCR / FBX / VFY requirements from v1–v13 remain validated and unchanged.

## Active Requirements

### GATE — Contract gates (prerequisite before any browser evidence)
- [ ] **GATE-01**: Node suite passes 647/0 with 0 failures before any browser evidence is collected (`node --test tests/*.test.js`).
- [ ] **GATE-02**: `tools/check_ui_invariants.sh` reports clean (syntax, script loading, UI invariants all pass) before browser matrix.

### MAT — Browser matrix (desktop, phone, phone-land via verify_matrix.py)
- [ ] **MAT-01**: `tools/verify_matrix.py --budget 6000` runs clean on desktop profile.
- [ ] **MAT-02**: `tools/verify_matrix.py --budget 6000` runs clean on phone profile.
- [ ] **MAT-03**: `tools/verify_matrix.py --budget 6000` runs clean on phone-land profile.

### GUARD — Regression guards (Firebase removal + version audit hold)
- [ ] **GUARD-01**: Grep-clean — no Firebase SDK/config/auth/authScene/cloud references remain in game code.
- [ ] **GUARD-02**: Grep-clean — no scene displays a stale version number (no `v1.0` displays across all 26 scenes).

### WALK — Deferred feature walkthroughs (on a clean save fixture)
- [ ] **WALK-01**: Affinity meter walkthrough verified on a clean save fixture.
- [ ] **WALK-02**: Bond scenes walkthrough verified on a clean save fixture.
- [ ] **WALK-03**: Combat log/Toast walkthrough verified on a clean save fixture.
- [ ] **WALK-04**: Duo button walkthrough verified on a clean save fixture.
- [ ] **WALK-05**: Feed/train taps walkthrough verified on a clean save fixture.
- [ ] **WALK-06**: Aura lines walkthrough verified on a clean save fixture.
- [ ] **WALK-07**: Variant tease walkthrough verified on a clean save fixture.
- [ ] **WALK-08**: Gift picker walkthrough verified on a clean save fixture.

### PERF — Performance walkthroughs (?probe / &selftest measurements)
- [ ] **PERF-01**: Mobile FPS walkthrough captured with `?probe` timing/FPS numbers.
- [ ] **PERF-02**: Dense-map walkthrough captured with `?probe` timing/FPS numbers.
- [ ] **PERF-03**: Reduced-motion walkthrough verified with `R.reducedMotion()` on and off.
- [ ] **PERF-04**: Existing-worker cache activation evidence captured.
- [ ] **PERF-05**: `&selftest` input-chain self-test captured.

## Future Requirements (deferred)
- CI-browser automation (out of v14.0 scope; project runs local verification).

## Out of Scope (explicit exclusions with reasoning)
- New zones, realms, element types, or broad progression content — v14.0 is evidence-only, no new geography.
- WebGL, frontend framework, bundler, ES-module migration — breaks `index.html` script-order and vanilla-Canvas contract.
- Backend synchronization, multiplayer, cloud sync, server authority — offline/localStorage is canonical.
- Firebase Authentication / Firestore cloud saves — removed entirely in v13.0.

## Traceability
- (filled by roadmap — each REQ-ID mapped to exactly one phase)
