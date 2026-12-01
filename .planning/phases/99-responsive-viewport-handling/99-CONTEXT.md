# Phase 99: Responsive Viewport Handling - Context

**Gathered:** 2026-10-28  
**Status:** Ready for planning

<domain>
## Phase Boundary

Make HUD elements reposition correctly at all viewport sizes (400×666 portrait, 720×400 landscape, 400×720 desktop card), implement adaptive canvas scaling for UI elements at non-integer viewports, and ensure HUD status indicators remain visible and readable across all viewport sizes. Closes UIX-04–06.

</domain>

<decisions>
## Implementation Decisions

### Area 1: Viewport-aware HUD Positioning
- HUD elements must use `Scene.responsive()` or `R.responsiveScale()` for positioning, not hardcoded 400×720 coordinates
- HUD elements must reposition on viewport change (rotation, resize)
- Existing HUD in `combatScene.js` uses fixed coordinates (hx = 12, hy = 62, etc.) — needs to be made responsive
- Enemy/hero render positions already synced via Phase 93 (renderX/renderY)

### Area 2: Adaptive Canvas Scaling
- `R.responsiveScale(baseSize)` helper to scale UI element sizes based on viewport
- Font sizes, icon sizes, and spacing should scale proportionally
- Minimum sizes must be maintained for readability on small viewports

### Area 3: HUD Status Indicators
- Gold, Prana, Level, Cultivation progress must remain visible across all viewports
- Font sizes must remain readable (minimum ~14px for body text)
- Elements must not overlap on small viewports

### OpenCode's Discretion
- Exact scaling formula for UI elements
- Whether HUD elements reposition or resize on viewport change
- How to handle edge cases (very small viewports)

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 99: Responsive Viewport Handling (Depends on: none) — UIX-04–06
- `.planning/REQUIREMENTS.md` — UIX-04–06

### Files Modified
- `src/engine/renderer.js` — R.responsiveScale() helper
- `src/scenes/combatScene.js` — HUD positioning made responsive
- `src/scenes/zoneExploration.js` — May need responsive adjustments
- `src/scenes/ashram.js` — May need responsive adjustments (if HUD elements present)

### Integration Points
- `src/engine/game.js` — rAF loop, viewport change detection
- `src/engine/scene.js` — Scene.responsive() method
- `src/scenes/combatScene.js` — HUD elements repositioned
- `src/scenes/zoneExploration.js` — May need responsive HUD adjustments

### Contract Gates
- `node --test tests/*.test.js` — must remain green (763+ pass / 1 pre-existing fail)
- `tools/check_ui_invariants.sh` — clean
- `tools/verify_matrix.py --budget 6000` — 3 profiles clean

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `Scene.responsive()` — Returns responsive layout info for current viewport
- `R.responsiveScale()` — Need to add (helper for viewport-aware scaling)
- `UI.HUD` — Existing HUD component in `src/ui/button.js` (line ~367)
- `R.fonts` — Font size tokens (R.fonts.md, R.fonts.lg, R.fonts.sm, R.fonts.xs)

### Established Patterns
- Scene.responsive() returns viewport-aware dimensions
- Canvas 2D immediate mode rendering
- Script-order dependency in index.html

### Integration Points
- `src/engine/game.js` — rAF loop, viewport tracking
- `src/scenes/combatScene.js` — HUD rendering uses fixed coordinates (line 1401-1438)
- `src/scenes/zoneExploration.js` — May have HUD elements

</code_context>

<specifics>
## Specific Ideas

- Add `R.responsiveScale(baseSize, minSize, maxSize)` — scales baseSize based on current viewport
- Update `combatScene.js` HUD rendering (lines 1401-1438) to use responsive positions
- Update `zoneExploration.js` if it has HUD elements
- Add viewport change listener in `game.js` to trigger scene re-layout
- Ensure font sizes scale appropriately (minimum 14px for readability)

</specifics>

<deferred>
## Deferred Ideas
- Per-zone HUD layouts
- Animated HUD transitions on viewport change
- Custom HUD layouts per zone type

</deferred>

---
*Phase: 99-Responsive-Viewport-Handling*
*Context gathered: 2026-10-28*
