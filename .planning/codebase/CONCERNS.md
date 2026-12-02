# Concerns

## Accepted Residual Evidence Debt (v2.0 / v3.0 / v4.0 / v14.0)

The following detailed walkthroughs are **deferred as accepted residual evidence debt**. All are contract-verified at Node level (test suite green, browser boot 3/3 clean, FPS probe 60fps, regression guards grep-clean); only real-browser button-clicking evidence is deferred because the Canvas game has no DOM targets for automated clicking.

| Phase | REQ-IDs | Feature | Reason |
|-------|---------|---------|--------|
| 74 | WALK-01–08 | Affinity meter, Bond scenes, Combat log/Toast, Duo button, Feed/train taps, Aura lines, Variant tease, Gift picker walkthroughs | Canvas game — no DOM buttons for agent-browser; needs recruited-hero state + manual clicks |
| 75 | PERF-02–05 | Dense-map, Reduced-motion on/off, Existing-worker cache activation, &selftest input-chain | Detailed perf walkthroughs need manual `?probe` run |

## Manual Validation Deferred

| Phase | REQ-IDs | Feature | Reason |
|-------|---------|---------|--------|
| 125 | QA-08 | &selftest input-chain self-test | verify_matrix.py doesn't support `&selftest` URL param; manual Chrome run needed |
| 125 | QA-09 | Full 26-scene navigation | verify_matrix.py only verifies boot; per-scene navigation needs manual browser testing |
| 125 | QA-10 | Full game loop (controls, progression, win/loss states) | Requires manual browser interaction through full game loop |
| 125 | QA-11 | Service worker precache activation | Requires browser with service worker support; sw.js tests pass in Node |

## Technical Debt

### Code Duplication

- Multiple systems implement similar null-safety and prototype pollution guards (`__proto__`, `constructor`, `prototype` checks)
- Multiple systems implement similar clamp/normalize patterns for affinity, XP, and numeric fields
- `G.state` is accessed directly from many systems without a single accessor layer

### Save System

- `validateSave()` is permissive (only checks state is an object); `migrate()` does the heavy healing
- Multiple systems have their own fallback normalization when `BondSystem`/`BeastBond`/`WorldState` are undefined
- No schema versioning beyond `saveVersion: 1`; v1→v2 migration is reserved but empty

### Architecture

- **Global namespace pollution** — All systems share `G.state`; no module boundaries or encapsulation
- **Script order contract** — `index.html` script order is a runtime contract; adding/removing scripts requires careful ordering
- **No ES modules** — Cannot tree-shake or code-split; all 110 scripts load on every boot
- **Canvas 2D only** — No WebGL; 3D is simulated via TinyRayCaster DDA raycaster rendering to Canvas 2D

### Performance

- **110 script files** loaded synchronously on boot — network/cache waits contribute to boot time
- **Probe instrumentation** — `__mythikaLoadTracker` and `__mythikaProbeGroup` add overhead to every script load
- **Zero per-frame allocation** — Strict constraint limits flexibility in animation and FX code

### Browser Compatibility

- **Canvas 2D only** — No WebGL fallback; 3D raycaster is CPU-bound DDA algorithm
- **DPR-aware scaling** — Viewport sizing must handle `visualViewport`, `devicePixelRatio`, and safe-area insets
- **Reduced motion** — All animation code paths must check `R.reducedMotion()`; instant snap path required

## Known Limitations

- **No new zones** — v16.0 adds 3D raycasting tech stack but no new gameplay zones; zone count is capped
- **No new element types** — Existing element system is fixed; adding new elements requires changes to multiple systems
- **No Firebase** — Fully removed in v13.0; `localStorage`/`PWA` is the sole persistence; no cloud sync
- **No multiplayer** — Single-player only; no networking or server authority
- **No ES modules** — All scripts are classic global-script; cannot use `import`/`export`
