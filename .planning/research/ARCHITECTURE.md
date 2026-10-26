# Architecture Research

**Domain:** 3D rendering integration for a vanilla Canvas RPG.
**Researched:** 2026-10-23
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                    Verification Contract Layer                      │
├─────────────────────────────────────────────────────────────────────┤
│  node --test   check_ui_invariants.sh   verify_matrix.py            │
│  (647/0)       (syntax + UI invariants)   (3-profile browser)       │
└─────────────────────────────────────────────────────────────────────┘
                              │
├─────────────────────────────────────────────────────────────────────┤
│                    Game Runtime (vanilla Canvas + 3D overlay)       │
├─────────────────────────────────────────────────────────────────────┤
│  index.html  src/main.js  src/engine/game.js  src/systems/*         │
│  (script order) (boot)    (G, rAF, gScene)  (save, combat, …)       │
│  └──────────┬─────────────┬─────────────────┬─────────────────────┘
│             │             │                 │
│      ┌──────┴──────┐ ┌────┴────┐   ┌───────┴───────┐
│      │ 2D UI Layer │ │ 3D Layer│   │  Save Layer   │
│      │ (UI comps)  │ │(TinyRay)  │   │ (SaveSystem)  │
│      └──────┬──────┘ └────┬────┘   └───────┬─────────┘
│             │             │                 │
└─────────────┴─────────────┴─────────────────┴─────────────────────┘
│  localStorage / PWA (sole persistence; Firebase fully removed)      │
└─────────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| `src/engine/game.js` | `G`, rAF loop, `gScene`, `Fade`, error recovery, global timing | Owns boot; integrates 3D render layer into rAF |
| `src/engine/renderer.js` | `R.colors`, `R.fonts`, `R.radius`, renderer primitives | Existing renderer; 3D layer renders underneath UI |
| `src/systems/save.js` | Save persistence, migrations, legacy normalization | Adds 3D camera/player position to save state |
| `src/scenes/*` | Reusable immediate-mode Canvas components | 2D UI renders on top of 3D layer |
| `TinyRayCaster` | 3D raycasting engine | Renders 3D world to Canvas 2D context |
| TinyRayCaster adapter | Adapts TinyRayCaster to game loop | Converts game state to raycasting scene |

## Recommended Project Structure

```
src/
├── engine/
│   ├── game.js           # G, rAF loop, gScene (add 3D render hook)
│   ├── renderer.js       # R.colors, R.fonts, R.radius (add 3D render slot)
│   └── raycaster.js      # NEW: TinyRayCaster adapter/wrapper
├── systems/
│   └── save.js           # Save persistence (add camera/position state)
├── scenes/
│   └── combatScene.js    # Combat UI (3D enemy sprites)
│   └── zoneExploration.js # Zone exploration (3D world view)
├── data/
│   └── zones.js          # Zone data (add 3D wall/floor/ceiling defs)
└── main.js               # Boot (add TinyRayCaster script tag)
```

### Structure Rationale

- `src/engine/raycaster.js`: Single point of integration for TinyRayCaster; adapts game state to raycasting scene
- `src/data/zones.js`: 3D zone definitions (wall heights, floor colors, ceiling colors) — data-driven, not hardcoded
- `src/systems/save.js`: 3D camera position saved as part of existing save state
- 2D UI layer renders on top of 3D layer; no UI changes needed

## Architectural Patterns

### Pattern 1: Layered Rendering (2D UI over 3D World)

**What:** 3D world renders first (bottom layer), 2D UI renders on top (top layer). Both use Canvas 2D context.

**When to use:** Whenever you need 3D world + 2D UI in the same Canvas.

**Trade-offs:** Canvas 2D is not hardware-accelerated; 3D rendering is CPU-bound. Must limit resolution and effect complexity.

### Pattern 2: Data-Driven Zone Definitions

**What:** Zone geometry (walls, floor, ceiling) defined in data files, not hardcoded in render code.

**When to use:** Any zone-based game with multiple distinct environments.

**Trade-offs:** More data files to maintain; easier to add new zones without code changes.

### Pattern 3: Save-Compatible State Extension

**What:** New state (3D camera position) added to existing save schema without breaking old saves.

**When to use:** Any new feature that needs persistence but must not break existing saves.

**Trade-offs:** Must handle missing fields gracefully in migration.

## Data Flow

### Render Flow

```
[Game Loop (rAF)]
    ↓
[Update: game state, positions, AI]
    ↓
[Render 3D: TinyRayCaster draws world to Canvas 2D]
    ↓
[Render 2D: UI components draw on top]
    ↓
[Present: ctx.restore(), frame complete]
```

### Save Flow

```
[Save triggered]
    ↓
[Serialize: G.state including camera position]
    ↓
[localStorage: write JSON]
    ↓
[Load: hydrate including camera position]
```

### State Management

- Save state remains in `src/systems/save.js` (localStorage)
- 3D camera position added to `G.state.camera` (x, y, angle, fov)
- Save migration handles missing camera field gracefully

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|-------------------------|
| Single developer, local play | Edit `src/data/zones.js` directly; run `node --test` + manual play test |
| Multiple balance iterations | Keep `src/data/` diff; each change validated against 647/0 suite |

### Scaling Priorities

1. **First bottleneck:** Canvas 2D performance — raycasting is CPU-bound; may need resolution limits on phones
2. **Second bottleneck:** Save compatibility — must test legacy saves with new camera field

## Anti-Patterns

### Anti-Pattern 1: Rewriting Canvas 2D to WebGL

**What people do:** Replace Canvas 2D with WebGL for 3D rendering.

**Why it's wrong:** Breaks `index.html` script-order contract, adds bundler dependency, breaks offline/PWA.

**Do this instead:** Canvas 2D + raycasting (TinyRayCaster renders to Canvas 2D context).

### Anti-Pattern 2: Hand-rolling a 3D engine

**What people do:** Write custom 3D math, projection, rasterization from scratch.

**Why it's wrong:** High bug surface, hard to test, distracts from game logic.

**Do this instead:** Use TinyRayCaster (proven, tested, single-file).

### Anti-Pattern 3: 3D UI elements

**What people do:** Render UI buttons/text in 3D space.

**Why it's wrong:** Hard to read, breaks touch-first design, accessibility issues.

**Do this instead:** 2D UI layer on top of 3D world (existing `UI.Component` factory).

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| None | — | Firebase removed; offline/localStorage only |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `src/engine/raycaster.js` ↔ TinyRayCaster | TinyRayCaster API | Adapter wraps TinyRayCaster API; game calls adapter, not TinyRayCaster directly |
| `src/engine/game.js` ↔ `src/engine/raycaster.js` | Method calls | Game loop calls `raycaster.render()` each frame |
| `src/data/zones.js` ↔ `src/engine/raycaster.js` | Data constants | Zone definitions consumed by raycaster adapter |

## Sources

- `AGENTS.md` — Runtime Contracts, Verification, Data and Integration Constraints
- `src/engine/game.js` — Game loop architecture
- `src/engine/renderer.js` — Existing renderer primitives
- `src/systems/save.js` — Save persistence architecture
- TinyRayCaster — https://github.com/zu1k/tiny-raycaster

---
*Architecture research for: 3D rendering integration*
*Researched: 2026-10-23*
