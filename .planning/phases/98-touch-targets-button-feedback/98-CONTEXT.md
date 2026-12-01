# Phase 98: Touch Targets & Button Feedback - Context

**Gathered:** 2026-10-28  
**Status:** Ready for planning

<domain>
## Phase Boundary

Add ≥48px touch targets to all interactive buttons, create touch-optimized button variants with hit areas that may exceed visual bounds, and add consistent press feedback (spring scale or instant snap under reduced motion). Closes UIX-01–03.

</domain>

<decisions>
## Implementation Decisions

### Area 1: Touch Target Sizing
- Minimum touch target: 48×48px for all interactive buttons
- Visual button can be smaller (e.g., 44px) but hit area must be ≥48px
- Hit area padding: 4px default around visual bounds
- Applies to all UI.Button subclasses and interactive elements

### Area 2: Hit Area Implementation
- UI.TouchButton extends UI.Button with `hitArea` property
- `isTouched(x, y)` method tests against hitArea, not visual bounds
- Constructor accepts `hitAreaPadding` option (default: 4px)
- All existing UI.Button usages updated to use TouchButton or explicit hit area

### Area 3: Press Feedback
- All buttons show press feedback (visual scale down on press)
- Under R.reducedMotion(): instant snap instead of spring animation
- Press state resets on release or pointer exit
- Consistent across all button variants

### OpenCode's Discretion
- Exact hit area padding values per button type
- Spring vs snap transition timing
- Whether to create new UI.TouchButton class or add hitArea to existing UI.Button

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 98: Touch Targets & Button Feedback (Depends on: none) — UIX-01–03
- `.planning/REQUIREMENTS.md` — UIX-01–03

### Files Modified
- `src/ui/button.js` — UI.Button touch target and hit area
- `src/ui/panel.js` — May need touch target updates
- `src/ui/modal.js` — May need touch target updates

### Integration Points
- `src/ui/button.js` ↔ `src/engine/renderer.js` — R.touchTarget() helper
- `src/scenes/*.js` — Scenes using UI.Button updated to use touch targets
- `src/engine/renderer.js` — R.touchTarget() helper function

### Contract Gates
- `node --test tests/*.test.js` — must remain green (763+ pass / 1 pre-existing fail)
- `tools/check_ui_invariants.sh` — clean
- `tools/verify_matrix.py --budget 6000` — 3 profiles clean

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `UI.Button` — existing button component in `src/ui/button.js`
- `UI.Component` — base factory with mixins
- `R.spring`, `R.easePremium`, `R.reducedMotion()` — renderer primitives
- `UI.Feedback` — toast/hint/badge/blocker library

### Established Patterns
- Systems use CommonJS `module.exports` + `window.Global` dual export
- UI components use `UI.Component` base with mixins
- Renderer helpers (`R`) used for all drawing
- `R.reducedMotion()` gating for all animations

### Integration Points
- `src/ui/button.js` ↔ `src/engine/renderer.js` — R.touchTarget() helper
- `src/scenes/combatScene.js` — Uses UI.Button for combat actions
- `src/scenes/zoneExploration.js` — Uses UI.Button for zone actions

</code_context>

<specifics>
## Specific Ideas

- Add `R.touchTarget(x, y, width, height)` helper for hit testing
- Add `UI.TouchButton` class extending `UI.Button`
- Update all existing `UI.Button` usages to use touch targets
- Add press visual feedback (scale 0.97 on press, spring back)
- Under reduced motion, snap to pressed state instantly

</specifics>

<deferred>
## Deferred Ideas
- Touch target visualization debug mode (?touch-debug)
- Haptic feedback integration (if device supports)
- Gesture recognition (swipe, long-press)

</deferred>

---
*Phase: 98-Touch-Targets-Button-Feedback*
*Context gathered: 2026-10-28*
