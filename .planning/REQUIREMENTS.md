# Requirements — Mythika v16.0 3D Rendering Integration

**Version:** Milestone: v16.0 — 3D Rendering Integration  
**Status:** PLANNING

## Scope Summary
- Selected: STK — TinyRayCaster integration, MAT — Browser matrix, REN — 3D rendering, SAV — Save compatibility, PERF — Performance
- Deferred: none
- Out of Scope: WebGL renderer, frontend framework, bundler, ES-module migration, 3D models/assets pipeline, 3D models/asset pipeline, new zones/element types, backend/sync/multiplayer, Firebase cloud-save/auth

## Validated Requirements (carried forward, unchanged)
- All REQ / AFF / BST / ZON / GFT / SAV / LAY / SHP / ONB / ART / AUD / DMG / SCR / FBX / VFY / CBT / TUT / GLD / XP / ZPR requirements from v1–v15 remain validated and unchanged.

## Active Requirements

### STK — TinyRayCaster integration (core dependency + raycaster adapter)
- [ ] **STK-01**: TinyRayCaster added as single-file JS include in index.html (no npm, no ES modules)
- [ ] **STK-02**: `src/engine/raycaster.js` adapter wraps TinyRayCaster API; game calls adapter, not TinyRayCaster directly
- [ ] **STK-03**: TinyRayCaster renders to existing Canvas 2D context (no WebGL, no new canvas element)
- [ ] **STK-04**: `src/engine/game.js` rAF loop calls raycaster render each frame (3D renders before 2D UI)

### MAT — Browser matrix (3 Chrome profiles clean with 3D)
- [ ] **MAT-01**: `tools/verify_matrix.py --budget 6000` desktop profile clean with 3D rendering
- [ ] **MAT-02**: `tools/verify_matrix.py --budget 6000` phone profile clean with 3D rendering
- [ ] **MAT-03**: `tools/verify_matrix.py --budget 6000` phone-land profile clean with 3D rendering

### REN — 3D rendering (zones + combat + 2D UI preserved)
- [ ] **REN-01**: `src/data/zones.js` defines zone geometry data (walls, floor, ceiling colors) for Aryavarta
- [ ] **REN-02**: Aryavarta zone rendered in 3D (walls, floor, ceiling visible)
- [ ] **REN-03**: CombatScene renders enemies as 3D sprites in 3D space
- [ ] **REN-04**: 2D UI layer renders on top of 3D layer (all existing UI components visible)
- [ ] **REN-05**: `R.reducedMotion()` skips 3D rendering (instant 2D fallback)

### SAV — Save compatibility (camera state in save)
- [ ] **SAV-01**: `G.state.camera` (x, y, angle, fov) added to save state
- [ ] **SAV-02**: `SaveSystem.hydrate()` initializes camera defaults for legacy saves (no crash)
- [ ] **SAV-03**: New saves include camera position; legacy v15.0 saves load without error

### PERF — Performance (FPS probe; reduced-motion 3D skip)
- [ ] **PERF-01**: `?probe` FPS probe measures ≥ 30 FPS on phone profile with 3D rendering
- [ ] **PERF-02**: `R.reducedMotion()` skips 3D rendering entirely (instant 2D fallback)
- [ ] **PERF-03**: `sw.js` precache includes new `src/engine/raycaster.js` file

## Future Requirements (deferred)
- 3D character models/sprites pipeline
- 3D lighting/shadows
- 3D particle effects (element bursts in 3D space)
- Full 3D world exploration (first-person movement)
- WebGL renderer

## Out of Scope (explicit exclusions with reasoning)
- WebGL / frontend framework / bundler / ES-module migration — breaks `index.html` script-order contract and vanilla-Canvas architecture
- 3D models/assets pipeline — asset pipeline complexity, breaks vanilla JS constraint
- New zones/element types — out of scope for v16.0 (evidence-only milestone for new tech stack)
- Backend synchronization / multiplayer / cloud sync / server authority — offline/localStorage is canonical
- Firebase Authentication / Firestore cloud saves — removed entirely in v13.0
- Combat-rule rewrites — 3D is presentation-only; combat math unchanged

## Traceability
- (filled by roadmap — each REQ-ID mapped to exactly one phase)
