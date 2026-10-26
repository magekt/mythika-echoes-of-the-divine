# Feature Research

**Domain:** 3D rendering integration for a vanilla Canvas RPG.
**Researched:** 2026-10-23
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| 3D rendering of game world | Users expect depth perception in modern games | HIGH | Core v16.0 deliverable |
| Backward compatibility with 2D | Existing players expect game to still work | MEDIUM | 2D fallback mode required |
| Save-compatible persistence | Existing saves must not break | LOW | 3D camera/position added to existing save schema |
| No new dependencies beyond 3D lib | Users don't want complex installs | LOW | TinyRayCaster is single-file |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| 3D dungeon/zones with depth | Differentiates from other 2D RPGs | HIGH | Core v16.0 feature |
| 3D combat visuals | Combat feedback more visceral | MEDIUM | Damage floaters in 3D space |
| Canvas 2D + 3D hybrid | Best of both worlds | MEDIUM | UI stays 2D, world renders 3D |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Full WebGL 3D | Modern graphics | Breaks offline/PWA, adds bundler, complex | Stay with Canvas 2D + raycasting |
| 3D models/assets | Rich visuals | Asset pipeline complexity, breaks vanilla JS | Procedural raycasting, no models |
| Full 3D camera control | Player freedom | Complex UI, breaks touch-first design | Fixed camera angles per zone |

## Feature Dependencies

```
TinyRayCaster library (single file)
    └──requires──> Canvas 2D context (already available)
                       └──requires──> Game loop integration (src/engine/game.js)
```

### Dependency Notes

- **TinyRayCaster requires Canvas 2D**: Already the project's renderer; no new rendering surface needed
- **3D rendering requires game loop integration**: Must hook into `src/engine/game.js` rAF loop
- **3D camera state must be savable**: Add to `src/systems/save.js` save/load cycle

## MVP Definition

### Launch With (v1)

- [ ] TinyRayCaster integrated as single-file dependency in `index.html`
- [ ] 3D rendering of travelMap zones (walls, floor, ceiling)
- [ ] 3D combat scene (enemies as sprites in 3D space)
- [ ] 2D UI layer preserved (all existing UI components render on top)
- [ ] Node suite 647/0 + UI invariants clean
- [ ] Save-compatible (camera position saved in existing save format)

### Add After Validation (v1.x)

- [ ] 3D character models (sprites in 3D space)
- [ ] 3D lighting/shadows
- [ ] 3D particle effects (element bursts in 3D)
- [ ] Camera movement controls

### Future Consideration (v2+)

- [ ] Full 3D world exploration (first-person movement)
- [ ] WebGL renderer (if Canvas 2D proves insufficient)
- [ ] 3D models/assets pipeline

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| TinyRayCaster integration | HIGH | HIGH | P1 |
| 3D travelMap zones | HIGH | HIGH | P1 |
| 3D combat scene | MEDIUM | MEDIUM | P2 |
| 2D UI overlay preserved | HIGH | LOW | P1 |
| Save compatibility | HIGH | LOW | P1 |

## Competitor Feature Analysis

| Feature | Competitor A | Competitor B | Our Approach |
|---------|--------------|--------------|--------------|
| 3D rendering | Full 3D (WebGL) | 2D only | Canvas 2D + raycasting (hybrid) |
| Offline play | Yes | Yes | Yes (localStorage, no backend) |
| No dependencies | Yes | No | Yes (single-file include) |

## Sources

- `AGENTS.md` — Runtime Contracts, Verification, Data and Integration Constraints
- `src/engine/game.js` — Game loop architecture
- `src/engine/renderer.js` — Existing renderer primitives
- `src/scenes/combatScene.js` — Combat rendering patterns
- TinyRayCaster — https://github.com/zu1k/tiny-raycaster

---
*Feature research for: 3D rendering integration*
*Researched: 2026-10-23*
