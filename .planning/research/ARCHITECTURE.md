# Research — Architecture for Deferred Evidence Walkthroughs (v17.5)

## Existing Architecture (DO NOT re-research)
- `verify_matrix.py` boots headless Chrome across 3 device profiles, greps for `[Mythika] booted dpr=` beacon emitted by `gInit()`, saves screenshots per profile
- `verify_matrix.py --layout` runs layout sweep driver (inject.js + driver.js) for Phase 30 LAY-00
- `index.html` loads scripts in dependency order; `gInit()` emits boot beacon
- `Diagnostics` system — probe groups with `probeStart`/`probeEnd`, gated by `?probe`
- Canvas 2D immediate-mode rendering — no DOM elements, no button elements to click
- `G.state` global state object; `createDefaultGameState()` creates initial state

## Integration Points for NEW components
- **Walkthrough page serving** — extend `verify_matrix.py` to serve walkthrough pages (index.html with injected walkthrough scripts), served loopback-only at `/__walkthrough__.html`
- **Walkthrough inject script** — injected via script ORDER before first `src="src/"` game script; served loopback-only at `/tools/walkthrough_inject.js`
- **Interaction simulation** — since Canvas has no DOM buttons, walkthrough scripts must simulate input via Canvas coordinate injection or mouse event dispatch at canvas coordinates
- **Console capture** — verify_matrix.py already captures console; extend to walkthrough-specific console messages

## Data Flow Changes
1. Serve walkthrough page (index.html + injected walkthrough scripts)
2. Inject walkthrough script via script ORDER (before first `src="src/"` game script)
3. Walkthrough script simulates user interactions at Canvas coordinates
4. Capture screenshots and console per profile
5. Verify expected state changes in G.state after each interaction

## Build Order Considerations
1. Extend verify_matrix.py or create verify_walkthrough.py (lowest risk)
2. Create walkthrough inject script (like layout_harness/inject.js)
3. Create walkthrough driver script (like layout_harness/driver.js)
4. Wire walkthrough page into index.html script order
