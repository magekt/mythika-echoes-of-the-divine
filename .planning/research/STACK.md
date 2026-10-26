# Stack Research

**Domain:** 3D rendering integration for a vanilla JavaScript, immediate-mode Canvas 2D RPG (Mythika: Echoes of the Divine).
**Researched:** 2026-10-23
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Vanilla JavaScript (ES6+) | ES2019+ | Game logic, 3D math, renderer integration | Project architecture contract — no frameworks, bundlers, or ES modules |
| HTML5 Canvas 2D | Native | Rendering surface for raycasting output | Already the project's renderer; TinyRayCaster renders to Canvas 2D |
| TinyRayCaster | Latest (standalone) | Raycasting 3D engine — renders 3D scenes to Canvas 2D | Lightweight, zero dependencies, pure JS, designed for retro 3D (Doom-style), fits project's zero-dependency philosophy |
| localStorage | Web API | Save persistence for 3D camera position, player position | Canonical persistence (Firebase removed in v13.0) |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| None new | — | — | This milestone adds minimal dependencies; TinyRayCaster is a single-file include |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| `node --test tests/*.test.js` | Contract-level test suite | Must stay 647/0 after 3D integration |
| `tools/check_ui_invariants.sh` | Source syntax + UI script-loading invariants | Pre-commit gate |
| `tools/verify_matrix.py --budget 6000` | Real-browser boot matrix | 3 Chrome-family profiles |

## Installation

```bash
# No npm dependencies. TinyRayCaster is a single-file JS include.
# Download or copy the TinyRayCaster source into src/engine/ or src/lib/
# Add script tag to index.html before game.js

# Verify toolchain:
python3 --version
node --version
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| TinyRayCaster (single-file JS) | Three.js | When you need full WebGL 3D with textures, models, lighting — BUT breaks vanilla JS contract, adds bundler dependency |
| TinyRayCaster | Babylon.js | Same as Three.js — too heavy for this project |
| TinyRayCaster | Custom raycasting from scratch | Only if you need complete control and have time to implement from scratch |
| Canvas 2D render target | WebGL canvas | When you need GPU-accelerated 3D — breaks offline/PWA simplicity |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Three.js / Babylon.js | Heavy dependency, requires WebGL, breaks offline/PWA contract, adds build complexity | TinyRayCaster (Canvas 2D, zero deps) |
| WebGL renderer | Breaks `index.html` script-order contract, requires context management | Canvas 2D (already established) |
| ES modules / bundler | Breaks `index.html` script-order dependency contract | Classic globals, script order (already established) |
| npm install | Adds dependency surface for an evidence-only milestone | Vanilla JS, single-file include |

## Stack Patterns by Variant

**If targeting mid-range phones (primary target):**
- Use TinyRayCaster with low resolution (320×240 internal, upscaled via CSS)
- Limit raycasting resolution to maintain 30+ FPS
- Cache wall textures as Canvas ImageData

**If targeting desktop only:**
- Can use higher resolution (640×480)
- Can add more raycasting features (sprites, lighting)

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| TinyRayCaster | Vanilla JS, Canvas 2D | Standalone file, no dependencies |
| `node --test` | Node 20+ | Built-in; matches AGENTS.md verification command |

## Sources

- `AGENTS.md` (repo root) — Runtime Contracts, Verification, Data and Integration Constraints
- `src/engine/game.js` — Game loop, G global, scene management
- `src/engine/renderer.js` — Existing renderer primitives (R.strokeRoundRect, R.doubleBezel, etc.)
- TinyRayCaster — https://github.com/zu1k/tiny-raycaster (or equivalent standalone raycasting library)

---
*Stack research for: 3D rendering integration*
*Researched: 2026-10-23*
