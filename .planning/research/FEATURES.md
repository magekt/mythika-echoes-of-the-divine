# Research — Features for Deferred Evidence Walkthroughs (v17.5)

## Table Stakes (must-haves)
- Browser boot matrix already exists (verify_matrix.py, 3 profiles)
- `?probe` gate already exists (performance probe timing)
- `&selftest` flag already exists (input-chain self-test flag)
- `walkthrough_inject.js` already exists (Canvas-coordinate injection from v17.4)

## Differentiators (new for v17.5)
- **WALK-09: Worker/cache activation walkthrough** — Verify service worker precache activation on clean save fixture
- **WALK-10: Legacy-save boot walkthrough** — Verify legacy saves boot without error on clean fixture
- **WALK-11: Event walkthrough** — Verify event system triggers and state changes on clean save fixture
- **WALK-12: Full-loop journey matrix (10-combination)** — Verify complete player journey through all 10 zone/encounter combinations on clean save fixture

## Anti-features (do not add)
- No Playwright/Puppeteer installation (stdlib only per AGENTS.md)
- No DOM button simulation (Canvas game has no DOM buttons)
- No Firebase/backend (removed in v13.0)

## Dependencies on Existing
- `verify_matrix.py` — headless Chrome boot matrix to extend
- `?probe` — existing performance probe gate
- `&selftest` — existing input-chain self-test flag
- `walkthrough_inject.js` — existing Canvas-coordinate injection (v17.4)
- Canvas 2D immediate-mode rendering — no DOM elements
