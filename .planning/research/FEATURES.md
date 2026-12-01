# Research — Features for Browser Evidence & UAT Walkthroughs (v17.4)

## Table Stakes (must-haves)
- Browser boot matrix already exists (verify_matrix.py, 3 profiles)
- `?probe` gate already exists (performance probe timing)
- `&selftest` flag already exists (input-chain self-test)

## Differentiators (new for v17.4)
- **WALK-01**: Affinity meter walkthrough — serve index.html, navigate to hero/affinity surface, verify meter displays and tiers respond to affinity changes
- **WALK-02**: Bond scenes walkthrough — trigger bond dialogue, verify 15-event arc progression
- **WALK-03**: Combat log/Toast walkthrough — trigger combat toast, verify lifecycle (scene-tagged cleared on transition, achievement banners exempt)
- **WALK-04**: Duo button walkthrough — trigger signature duo skill, verify cooldown and effects
- **WALK-05**: Feed/train taps walkthrough — trigger beast care actions, verify caps and denials
- **WALK-06**: Aura lines walkthrough — verify aura line rendering in zone exploration
- **WALK-07**: Variant tease walkthrough — verify companion-gated variant encounters
- **WALK-08**: Gift picker walkthrough — verify gift picker UI with diminishing returns
- **PERF-02**: Dense-map walkthrough — verify dense map rendering performance with ?probe
- **PERF-03**: Reduced-motion walkthrough — toggle R.reducedMotion(), verify on/off behavior
- **PERF-04**: Existing-worker cache activation — verify service worker precache activation
- **PERF-05**: &selftest input-chain — verify input-chain self-test captures events

## Anti-features (do not add)
- No Playwright/Puppeteer installation (stdlib only per AGENTS.md)
- No DOM button simulation (Canvas game has no DOM buttons)
- No backend/Firebase (removed in v13.0)

## Dependencies on Existing
- `verify_matrix.py` — headless Chrome boot matrix to extend
- `?probe` — existing performance probe gate
- `&selftest` — existing input-chain self-test flag
- Canvas 2D rendering — immediate-mode, no DOM elements
