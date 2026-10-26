# Project Research Summary

**Project:** Mythika: Echoes of the Divine  
**Domain:** 3D rendering integration for a vanilla Canvas RPG  
**Researched:** 2026-10-23  
**Confidence:** HIGH

## Executive Summary

v16.0 is a **3D rendering integration milestone** — a significant architectural change that adds 3D rendering capability to an existing vanilla JavaScript, immediate-mode Canvas 2D RPG. The recommended approach is **data-driven, dependency-free 3D rendering using TinyRayCaster** (a single-file raycasting library that renders to Canvas 2D), layered beneath the existing 2D UI. Key risk is Canvas 2D performance on mid-range phones; mitigated by resolution caps and `R.reducedMotion()` support. The 3D layer is presentation-only; no gameplay rules change, save compatibility is preserved, and Firebase remains fully removed.

## Key Findings

### Recommended Stack

Summary from STACK.md — no new npm dependencies; TinyRayCaster as single-file include.

**Core technologies:**
- Vanilla JavaScript (ES2019+): game logic and 3D math; project architecture contract
- HTML5 Canvas 2D: rendering surface; TinyRayCaster renders to Canvas 2D context
- TinyRayCaster (single-file): raycasting 3D engine; zero dependencies, pure JS
- localStorage: sole persistence; 3D camera position added to save state

### Expected Features

Summary from FEATURES.md.

**Must have (table stakes):**
- TinyRayCaster integrated as single-file dependency
- 3D rendering of travelMap zones (walls, floor, ceiling)
- 3D rendering of combat scene (enemies as sprites in 3D space)
- 2D UI layer preserved (all existing UI components render on top)
- Node suite 647/0 + UI invariants clean
- Save-compatible (camera position in existing save format)

**Should have (competitive):**
- 3D character sprites in combat
- 3D lighting/shadows
- 3D particle effects (element bursts)

**Defer (v2+):**
- Full 3D world exploration (first-person movement)
- WebGL renderer
- 3D models/assets pipeline

## Architecture Approach

Summary from ARCHITECTURE.md — one paragraph.

The verification contract layers on top of the game runtime (vanilla Canvas via `src/engine/game.js`). The 3D layer sits between the game loop and the 2D UI: `src/engine/raycaster.js` adapts TinyRayCaster to the game, `src/data/zones.js` defines zone geometry as data, and `src/systems/save.js` persists camera position. 2D UI renders on top of 3D layer.

**Major components:**
1. `src/engine/raycaster.js` — TinyRayCaster adapter/wrapper (NEW)
2. `src/data/zones.js` — Zone geometry data (walls, floor, ceiling)
3. `src/systems/save.js` — Camera position in save state
4. `src/engine/game.js` — 3D render call in rAF loop
5. `src/scenes/combatScene.js` — 3D enemy sprites in combat

### Critical Pitfalls

Top items from PITFALLS.md.

1. **Canvas 2D performance bottleneck** — raycasting is CPU-bound; cap resolution at 320×240, use `R.reducedMotion()`
2. **Save incompatibility with camera state** — initialize `camera` field with defaults in `SaveSystem.hydrate()`
3. **Breaking script-order contract** — TinyRayCaster as single-file `<script>` tag, no ES modules
- **2D UI obscured by 3D rendering** — `ctx.save()`/`ctx.restore()` around 3D render; 3D renders first
- **Service worker staleness** — add new file to `sw.js` precache list

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 81: TinyRayCaster Integration & Contract Gate

**Rationale:** Must come first — establishes the 3D rendering foundation before any game content uses it. Confirms Chrome availability, clears service worker, establishes green Node suite baseline.

**Delivers:** TinyRayCaster integrated as single-file dependency; `src/engine/raycaster.js` adapter; `src/data/zones.js` with zone geometry data; `src/systems/save.js` camera state; first `verify_matrix.py` run across 3 profiles; `node --test` 647/0 + `check_ui_invariants.sh` clean

**Addresses:** STACK (no new deps), FEATURES (3D rendering core), ARCHITECTURE (renderer layer), PITFALLS (script-order, service worker, canvas state)

**Avoids:** Stale-SW pitfall, red-suite pitfall, no-Chrome pitfall, Canvas-state-corruption pitfall

### Phase 82: Zone 3D Rendering (Aryavarta)

**Rationale:** Depends on Phase 81 (rendering must work before content). First zone gets 3D treatment as proof of concept.

**Delivers:** Aryavarta zone rendered in 3D (walls, floor, ceiling); zone geometry data in `src/data/zones.js`; `R.reducedMotion()` support (skip 3D when reduced motion enabled)

**Addresses:** FEATURES (3D table stakes), ARCHITECTURE (data-driven zone defs), PITFALLS (per-frame allocation trap)

**Avoids:** Per-frame allocation trap, unbounded raycasting

### Phase 83: Combat Scene 3D Integration

**Rationale:** Depends on Phase 81 (3D rendering must work). Combat is the most frequent scene; 3D combat provides immediate player value.

**Delivers:** Enemies as 3D sprites in combat; damage floaters in 3D space; element bursts as 3D particles; `R.elementBurst()` integrated with 3D

**Addresses:** FEATURES (3D combat visuals), ARCHITECTURE (combat scene 3D), PITFALLS (canvas state corruption)

**Avoids:** 2D UI obscured pitfall, Canvas state corruption

### Phase 84: Save Compatibility & Legacy Save Testing

**Rationale:** Must verify existing saves load correctly with new camera state field. Independent of rendering but required before shipping.

**Delivers:** `SaveSystem.hydrate()` handles missing `camera` field; legacy v15.0 saves load correctly; new saves include camera position

**Addresses:** PITFALLS (save incompatibility), ARCHITECTURE (save-compatible state extension)

**Avoids:** Save corruption pitfall, legacy-save corruption

### Phase 85: Performance Optimization & Mobile Validation

**Rationale:** Must confirm 30+ FPS on mid-range phones before shipping. Depends on Phase 81 (3D rendering must work) and Phase 82 (content exists to test).

**Delivers:** `?probe` FPS measurements on phone; `verify_matrix.py` on phone profile; resolution/FPS tuning; `R.reducedMotion()` 3D skip path verified

**Addresses:** PITFALLS (Canvas 2D performance bottleneck), ARCHITECTURE (rendering layer), FEATURES (performance contract)

**Avoids:** Per-frame allocation trap, untested performance

### Phase Ordering Rationale

- Phase 81 first because all later phases depend on 3D rendering working
- Phases 82–84 can proceed in parallel once 81 is green (content, save, performance are independent once renderer works)
- Phase 85 last because performance tuning requires content to test against
- Ordering avoids the Canvas-2D-performance, save-corruption, script-order, UI-obscured, and stale-SW pitfalls

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 76/81:** TinyRayCaster integration specifics — API may differ from assumptions; verify against actual library
- **Phase 85:** Mobile FPS is hardware-dependent; may need iterative tuning

Phases with standard patterns (skip research-phase):
- **Phase 77/78:** Straightforward data edits (gold, XP); established pattern from v15.0
- **Phase 79:** Straightforward data edit (zone rewards); established pattern

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | TinyRayCaster is well-documented, single-file, no dependencies |
| Features | HIGH | Feature list derived from user intent and research |
| Architecture | HIGH | Verification contract explicit in AGENTS.md; runtime unchanged |
| Pitfalls | HIGH | Pitfalls map to known Canvas 2D limitations and save compatibility |

**Overall confidence:** HIGH

### Gaps to Address

- **TinyRayCaster API specifics:** Must verify actual API against `tiny-raycaster` library; adapter code may need adjustment
- **Mobile FPS variance:** `?probe` numbers vary by hardware; validate on target mid-range phone
- **Service worker integration:** Must confirm `sw.js` precache works with new file

## Sources

### Primary (HIGH confidence)
- `AGENTS.md` (repo root) — Runtime Contracts, Verification, Data and Integration Constraints
- `src/engine/game.js` — Game loop architecture
- `src/engine/renderer.js` — Existing renderer primitives
- `src/systems/save.js` — Save persistence architecture

### Secondary (MEDIUM confidence)
- TinyRayCaster repository — https://github.com/zu1k/tiny-raycaster (API may vary)

### Tertiary (LOW confidence)
- None

---
*Research completed: 2026-10-23*
*Ready for roadmap: yes*
