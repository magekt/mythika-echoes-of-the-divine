# Requirements — Mythika v17.4 Browser Evidence & UAT Walkthroughs

**Version:** Milestone: v17.4 — Browser Evidence & UAT Walkthroughs  
**Status:** PLANNING

## Scope Summary
- Selected: WALK — Browser Walkthroughs (new), PERF — Performance Evidence (new)
- Deferred: none
- Out of Scope: new zones, new gameplay systems, backend changes, framework migration, DOM button simulation, Playwright/Puppeteer installation

## Validated Requirements (carried forward, unchanged)
- All LOS / STL / POS / AI / MAP / INT / STK / REN / SAV / PERF / CBT / GLD / XP / ZPR / TUT / SCR / FBX / VFX / MAT / GATE / WALK / PERF / AUD / ART / ONB / LAY / SHP / AFF / BST / ZON / GFT / SAV requirements from v1–v17 remain validated and unchanged.
- **PERF-01** — validated in v14.0 (Mobile FPS walkthrough with ?probe numbers)

## Active Requirements

### WALK — Browser Walkthroughs (new for v17.4)
- [ ] **WALK-01**: Affinity meter walkthrough on clean save fixture
- [ ] **WALK-02**: Bond scenes walkthrough on clean save fixture
- [ ] **WALK-03**: Combat log/Toast walkthrough on clean save fixture
- [ ] **WALK-04**: Duo button walkthrough on clean save fixture
- [ ] **WALK-05**: Feed/train taps walkthrough on clean save fixture
- [ ] **WALK-06**: Aura lines walkthrough on clean save fixture
- [ ] **WALK-07**: Variant tease walkthrough on clean save fixture
- [ ] **WALK-08**: Gift picker walkthrough on clean save fixture

### PERF — Performance Evidence (new for v17.4)
- [ ] **PERF-02**: Dense-map walkthrough with ?probe numbers
- [ ] **PERF-03**: Reduced-motion walkthrough on/off verified
- [ ] **PERF-04**: Existing-worker cache activation evidence
- [ ] **PERF-05**: &selftest input-chain self-test captured

## Future Requirements (deferred)
- Timestamped backup history (multiple `.bak` files) — deferred from v17.3
- Automatic save compaction scheduling — deferred from v17.3
- Per-version save migration UI — deferred from v17.3

## Out of Scope (explicit exclusions with reasoning)
- New zones or realm geography — out of scope for v17.4 (browser evidence only)
- Backend synchronization, multiplayer, cloud sync, server authority — offline/localStorage is canonical
- Framework, renderer, bundler, ES-module migration — breaks `index.html` script-order contract
- New gameplay systems or combat rules — v17.4 is browser evidence only
- Playwright/Puppeteer installation — AGENTS.md forbids dependency installs; stdlib only
- DOM button simulation — Canvas game has no DOM buttons; uses Canvas coordinate injection

## Traceability
- (filled by roadmap — each REQ-ID mapped to exactly one phase)
