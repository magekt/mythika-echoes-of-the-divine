# Research — Stack for Deferred Evidence Walkthroughs (v17.5)

## Existing Stack (DO NOT re-research)
- Vanilla ES6 JavaScript, HTML5 Canvas 2D, Web Audio API, localStorage, PWA
- `index.html` loads scripts in dependency order (script order contract)
- `tools/verify_matrix.py` — stdlib-only Python harness that boots headless Chrome across 3 profiles (desktop, phone, phone-land), proves rAF loop started via `[Mythika] booted dpr=` beacon, saves screenshots per profile
- `tools/layout_harness/` — layout sweep driver (inject.js + driver.js) for Phase 30 LAY-00
- `tools/walkthrough_inject.js` — Canvas-coordinate injection for UAT walkthroughs (Phase 107)
- `?probe` gate — regex `/[?&]probe(?:&|$)/` (bare probe or trailing, NOT ?probe=1)
- `&selftest` flag — input-chain self-test flag
- `tools/combat_sim.js`, `tools/combat_sim_early.js` — combat simulation for deterministic testing
- `Diagnostics` system — opt-in collectors, probe-group timing, openFromQuery('?probe')

## Stack Additions/Changes Needed for NEW capabilities
- **No new libraries or dependencies required** — all walkthroughs build on existing verify_matrix.py harness and Canvas 2D rendering
- Browser evidence requires manual click simulation via headless Chrome DevTools Protocol or scripted injection
- Canvas game has no DOM buttons — agent-browser cannot click DOM elements; needs alternate interaction simulation

## Integration Points
- `tools/verify_matrix.py` — existing browser matrix harness to extend for deferred evidence walkthroughs
- `index.html` — script loading order for injected walkthrough scripts
- `src/engine/game.js` — `G.state`, `G.init()` for boot beacon
- `Diagnostics` system — probe groups for timing evidence

## What NOT to add
- No Playwright/Puppeteer (AGENTS.md forbids dependency installs; stdlib only)
- No Firebase/backend (removed in v13.0)
- No DOM button simulation (Canvas game has no DOM buttons)
