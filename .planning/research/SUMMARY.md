# Research Summary — Browser Evidence & UAT Walkthroughs (v17.4)

## Stack additions
No new libraries or dependencies required. All enhancements build on the existing `verify_matrix.py` harness (stdlib-only Python), Canvas 2D rendering, and `?probe` gate. The vanilla JS, Canvas 2D, localStorage, PWA architecture is preserved — no Playwright, no Puppeteer, no Firebase, no bundler.

## Feature table stakes
- Browser boot matrix already exists (verify_matrix.py, 3 profiles: desktop, phone, phone-land)
- `?probe` gate already exists (performance probe timing, regex `/[?&]probe(?:&|$)/`)
- `&selftest` flag already exists (input-chain self-test)

## Watch Out For
- **Canvas has no DOM buttons** — walkthrough scripts must simulate input via Canvas coordinate injection or direct G.state manipulation
- **?probe gate is regex-sensitive** — must be bare `?probe` or trailing (`?x=1&probe`), never `?probe=1`
- **Headless Chrome timing** — boot beacon `[Mythika] booted dpr=` emitted asynchronously; verification must wait for beacon
- **Canvas coordinate space** — logical coordinates (~400×720) with DPR-aware scaling; click coordinates must be scaled by devicePixelRatio
- **Console capture is profile-specific** — desktop/phone/phone-land may produce different console output

## Recommended v17.4 scope
1. **Extend verify_matrix.py** — add walkthrough page serving with injected interaction script
2. **Create walkthrough inject script** — Canvas coordinate injection for WALK-01–08 interactions
3. **Create walkthrough driver** — per-profile screenshot and console capture (like layout_harness/driver.js)
4. **Wire walkthrough page into index.html script order** — before first `src="src/"` game script

## Integration points
- `tools/verify_matrix.py` — extend for walkthrough evidence capture
- `index.html` — script loading order for injected walkthrough scripts
- `src/engine/game.js` — `G.state`, `G.init()` boot beacon
- `Diagnostics` system — probe groups for timing evidence
