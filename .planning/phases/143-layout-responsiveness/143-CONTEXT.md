# Phase 143: Layout & Responsiveness - Context

**Phase:** 143 — Layout & Responsiveness
**Milestone:** v22.0 — UI Polish & Frontend Refinement
**Depends on:** Phase 142 (Component Refactoring)
**Gathered:** 2026-12-08
**Status:** Ready for planning

<domain>
## Phase Boundary

Add tablet breakpoint detection to `Scene.responsive()`, implement fluid typography via `R.applyFluidFontScale()`, and wire it into boot sequence.

## Implementation Decisions

### Tablet Breakpoint
- Tablet = short dimension 600–1024px (covers iPad, Surface, etc.)
- Separate `tablet` (portrait) and `tablet-land` (landscape) profiles
- Tablet layouts use `R.spacing` tokens (s=8, m=16, xl=32) matching existing mobile/desktop spacing
- Tablet-land profile reuses landscape layout values with spacing tokens

### Fluid Typography
- `R.applyFluidFontScale()` computes scale from min dimension relative to base (400px portrait / 720px landscape)
- Clamped to [0.75x, 1.5x] to prevent extreme scaling
- Combines multiplicatively with user accessibility `fontScale`
- Called during `bootGame()` after `gInit()` sets G.W/G.H

### Fallback
- `Scene.responsive()` falls back to hardcoded values when `R.spacing` is unavailable (test compatibility)
