# Requirements — Mythika v17.5 Deferred Evidence Walkthroughs

**Version:** Milestone: v17.5 — Deferred Evidence Walkthroughs  
**Status:** PLANNING

## Scope Summary
- Selected: WALK — Deferred Evidence Walkthroughs (new for v17.5)
- Deferred: none
- Out of Scope: new zones, new gameplay systems, backend changes, framework migration, DOM button simulation, Playwright/Puppeteer installation

## Validated Requirements (carried forward, unchanged)
- All LOS / STL / POS / AI / MAP / INT / STK / REN / SAV / PERF / CBT / GLD / XP / ZPR / TUT / SCR / FBX / VFX / MAT / GATE / WALK / PERF / AUD / ART / ONB / LAY / SHP / AFF / BST / ZON / GFT / SAV requirements from v1–v17 remain validated and unchanged.
- **WALK-01 through WALK-08** — validated in v17.4 (browser walkthroughs)
- **PERF-02 through PERF-05** — validated in v17.4 (performance walkthroughs)

## Active Requirements

### WALK — Browser Walkthroughs (new for v17.5)
- [ ] **WALK-09**: Worker/cache activation walkthrough on clean save fixture
- [ ] **WALK-10**: Legacy-save boot walkthrough on clean save fixture
- [ ] **WALK-11**: Event walkthrough on clean save fixture
- [ ] **WALK-12**: Full-loop journey matrix (10-combination) walkthrough on clean save fixture

## Future Requirements (deferred)
- None identified

## Out of Scope (explicit exclusions with reasoning)
- New zones or realm geography — out of scope for v17.5 (deferred evidence walkthroughs only)
- Backend synchronization, multiplayer, cloud sync, server authority — offline/localStorage is canonical
- Framework, renderer, bundler, ES-module migration — breaks `index.html` script-order contract
- New gameplay systems or combat rules — v17.5 is deferred evidence walkthroughs only
- Playwright/Puppeteer installation — AGENTS.md forbids dependency installs; stdlib only
- DOM button simulation — Canvas game has no DOM buttons; uses Canvas coordinate injection

## Traceability
- (filled by roadmap — each REQ-ID mapped to exactly one phase)
