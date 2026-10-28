# Phase 81: TinyRayCaster Integration - Context

**Gathered:** 2026-10-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Integrate TinyRayCaster (single-file JavaScript raycasting library) as the 3D rendering engine for Mythika. The raycaster renders to the existing Canvas 2D context — no WebGL, no bundler, no ES modules. Phase 81 establishes the foundation: adapter wrapper, index.html script tag, game loop integration, save state hooks, and contract tests. No gameplay changes; 3D rendering is presentation-only.

</domain>

<decisions>
## Implementation Decisions

### D-01: TinyRayCaster as single-file dependency
- TinyRayCaster source code added to `src/engine/tinyraycaster.js` (vendored copy, no npm dependency)
- Added as a `<script>` tag in `index.html` before `src/engine/game.js` (engine group, before game.js loads)
- Preserves script-order dependency contract; no ES modules introduced

### D-02: Rasterizer adapter pattern
- `src/engine/raycaster.js` wraps TinyRayCaster
- Adapter exposes: `init(ctx, w, h)`, `setMap(walls, floor, ceiling)`, `setPlayer(x, y, angle)`, `render(ctx)`
- Game code depends only on the adapter, not TinyRayCaster directly

### D-03: Zone data drives 3D geometry
- `src/data/zones.js` extended with `render3d` field per zone: `{ wallColor, floorColor, ceilingColor, wallMap (2D grid) }`
- Existing zones get default 3D values; new zones can define custom 3D geometry

### D-04: Save-compatible camera state
- `G.state.camera` = `{ x, y, angle, fov }` added to save state
- `SaveSystem.hydrate()` initializes camera defaults for legacy saves (no crash on old saves)
- Camera position initialized from player start position on new game

### D-05: Render order (layered architecture)
- `src/engine/game.js` gLoopFrame: R.damageNumber → R.elementBurst → raycaster.render() → combatScene.render() → 2D UI
- 3D world renders FIRST (bottom layer), 2D UI renders on top (top layer)
- `ctx.save()`/`ctx.restore()` around 3D render to prevent Canvas state corruption

### OpenCode's Discretion
- Exact TinyRayCaster API wrapper method names
- Exact `ctx.save()`/`ctx.restore()` placement around 3D render
- Exact service worker precache addition for raycaster.js

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 81: TinyRayCaster Integration (Depends on: none)
- `.planning/REQUIREMENTS.md` — STK-01–04 (TinyRayCaster integration)

### Files to Create/Modify
- `src/engine/raycaster.js` (NEW) — TinyRayCaster adapter/wrapper
- `src/engine/tinyraycaster.js` (NEW) — Vendored TinyRayCaster source
- `src/engine/game.js` — Add raycaster render call in gLoopFrame (after R.updateElementBursts, before scene render)
- `src/data/zones.js` — Add `render3d` field with wall/floor/ceiling colors
- `src/systems/save.js` — Add camera state to hydrate/migrate chain
- `index.html` — Add `<script src="src/engine/tinyraycaster.js"></script>` before `src/engine/game.js`
- `src/systems/save.js` — Add camera state migration
- `tests/raycaster.test.js` (NEW) — Contract tests for adapter

### Contract Gates (from v14.0/v15.0)
- `node --test tests/*.test.js` — 647/0 baseline, must remain green
- `tools/check_ui_invariants.sh` — all checks passed
- `tools/verify_matrix.py --budget 6000` — browser boot matrix clean

### Service Worker
- `sw.js` — Add `src/engine/raycaster.js` to precache list

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/engine/game.js` — `G`, rAF loop, `gScene`, `Fade`, error recovery, `gLoopFrame` at line 433
- `src/engine/renderer.js` — `R` namespace with `R.colors`, `R.fonts`, `R.radius`, renderer primitives
- `src/systems/save.js` — `SaveSystem.hydrate()`, `SaveSystem.migrate()`, save/load cycle
- `src/data/zones.js` — Zone definitions (`ZONES` object with 6 zones)
- `index.html` — Script order contract (engine group lines 43-130, data group lines 131-150)
- `sw.js` — Service worker precache list

### Established Patterns
- Vanilla JavaScript globals, script-order dependencies in `index.html`
- `save.js` owns persistence; `hydrate()` + `migrate()` chain handles legacy saves
- Canvas 2D rendering via `G.ctx` in `src/engine/game.js`
- `src/engine/combat.js` owns combat math authority (`Combat.performAttack`)

### Integration Points
- `src/engine/raycaster.js` ↔ TinyRayCaster — adapter wraps TinyRayCaster API
- `src/engine/game.js` ↔ `src/engine/raycaster.js` — gLoop calls `raycaster.render()` each frame
- `src/data/zones.js` ↔ `src/engine/raycaster.js` — zone geometry data consumed by raycaster adapter
- `src/systems/save.js` ↔ game state — camera position persisted in save/load cycle

</code_context>

<specifics>
## Specific Ideas

- Use `R.strokeRoundRect` for drawing 3D floor/ceiling strips if needed for debugging
- Wall height in raycaster maps to combat damage number height (visual consistency)
- `R.elementBurst` could render 3D particle bursts in future phases
- Debug overlay: toggle with `?debug` to show 3D wireframe overlay

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---
*Phase: 081-TinyRayCaster-Integration*
*Context gathered: 2026-10-23*
