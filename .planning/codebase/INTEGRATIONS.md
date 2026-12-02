# Integrations

## Internal Integration Points

All integration happens through shared global namespaces and direct function calls — no event bus, no dependency injection, no module system.

### Scene Lifecycle Integration

Every scene implements four lifecycle hooks:

- **`enter(options)`** — Called when the scene becomes active; builds UI, initializes state
- **`update(dt)`** — Called each frame (~60fps) via `gLoopFrame` in `game.js`
- **`render(ctx)`** — Called each frame to draw to the Canvas 2D context
- **`leave()`** — Called when transitioning away; cleans up listeners, timers, etc.

Scenes are registered in `src/main.js` and started via `gScene`/`Fade` transitions. The `Fade` overlay handles cross-scene transitions with async guards.

### Game Loop Integration

`src/engine/game.js` owns the single rAF loop (`gLoopFrame`):

1. `Notify.update(dt)` — toast lifecycle
2. `UI.Feedback.updateToasts(dt)` — feedback toasts
3. `R.updateEffects/Projectiles/LevelUp/ClickFx(dt)` — FX updates
4. `Fade.update(dt)` — transition overlay
5. `UI.Modal.updateButtons()` — modal button spring physics
6. `FarmSystem.tick()` / `WorldEvents.tick()` — idle systems
7. `G.currentScene.update(dt)` — active scene logic
8. Clear canvas, apply shake transform, draw background, render 3D (raycaster), render scene, render projectiles/effects/clickFX/enlightenment
9. `Fade.render(ctx)` / `Notify.render(ctx)` / `UI.Feedback.renderToasts(ctx)` / `UI.HUD().render(ctx)` — HUD rendered last, on top of all FX, never displaced by shake

### Save System Integration

`SaveSystem` (in `src/systems/save.js`) is the canonical persistence layer:

- `save()` — snapshots `G.state`, prunes diagnostics, compacts, writes to `localStorage`
- `hydrate(state)` — validates, merges into default state, runs migrations
- `migrate()` — version-aware chain: inventory/gear healing, numeric field clamping, affinity/beastBond normalization, linger/combo/gift flag healing, camera defaults
- `validateSave(state)` — basic object validation
- `load()` — reads localStorage, hydrates, runs idle catch-up (farm, cultivation, prana)
- `backupSave()` / `restoreFromBackup()` — `.bak` key with validation fallback

All reward, influence, quest, achievement, and event routing goes through canonical APIs; SaveSystem never overwrites existing inventory, party, or world branches during hydration.

### Cross-System Communication

Systems mutate `G.state` directly. There is no message bus or pub/sub. Integration happens through:

1. **Shared state:** `G.state` fields read/written by multiple systems (e.g., `G.state.affinity` read by `BondSystem`, `combatScene`, `settings`)
2. **Direct function calls:** Systems call each other's exported functions (e.g., `Combat.applyBondPassives()` reads `BondSystem.passiveFor()`)
3. **Canonical APIs:** Economy, BondSystem, Progression, SaveSystem own their domains; scenes and other systems route mutations through them
4. **Exactly-once behavior:** Bond flags, combo flags, gift flags use exactly-once write patterns to prevent double-application

### 3D / Raycaster Integration (v16.0–v17.0)

- `src/engine/tinyraycaster.js` — single-file DDA raycaster library (no npm, no ES modules)
- `src/engine/raycaster.js` — adapter wrapping TinyRayCaster API; game calls adapter, not TinyRayCaster directly
- Renders to existing Canvas 2D context (no WebGL, no new canvas element)
- `src/engine/game.js` rAF loop calls raycaster render each frame (3D renders before 2D UI)
- `G.state.camera` (x, y, angle, fov) persisted in save state via `SaveSystem.migrate()`
- `R.reducedMotion()` skips 3D rendering (instant 2D fallback)

### Probe / Diagnostics Integration

- `?probe` query param enables boot-total profiling and FPS measurement
- `&selftest` query param runs input-chain self-test (synthetic taps through real pipeline)
- `__mythikaLoadTracker` tracks script group loading progress in the loading overlay
- `__mythikaProbeGroup()` measures script group evaluation time
- `__mythikaProbeScriptResources()` reports network/cache timing for script resources
