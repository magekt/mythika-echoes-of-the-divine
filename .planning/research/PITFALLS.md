# Research: PITFALLS — v17.1 UI/UX Polish & Responsiveness

**Research Type:** Common mistakes when adding UI/UX polish to existing Canvas game.

## Common Pitfalls

### Pitfall: Changing Visual Size Without Updating Hit Area
**Problem:** Making a button visually larger but not increasing its touch target. On mobile, users tap where they see the button, not where the code expects.
**Prevention:** Always pair visual size changes with hit area updates in `UI.TouchButton`. Test on actual touch device, not just mouse.
**Phase:** Wave 1 (touch targets)

### Pitfall: Assuming Fixed 400×720 Canvas
**Problem:** Hardcoding positions at 400×720 logical coords breaks on portrait (400×666) and landscape (720×400) viewports.
**Prevention:** Use `Scene.responsive()` and `R.responsiveScale()` for all positioning. Test all 5 viewport sizes.
**Phase:** Wave 2 (responsive layout)

### Pitfall: Animations Ignoring Reduced Motion
**Problem:** Spring physics and ease animations run even when `R.reducedMotion()` is true, causing motion sickness and performance issues.
**Prevention:** Wrap all UI animations with `R.motionSafe(fn, fallback)`. Check `R.reducedMotion()` at animation start, not just render time.
**Phase:** Wave 3 (reduced motion)

### Pitfall: Touch Target Overlap
**Problem:** Increasing button hit areas to 48px causes adjacent buttons to overlap, making neither tappable.
**Prevention:** Layout audit — ensure minimum spacing between touch targets. Use `UI.LayoutGrid` for consistent spacing.
**Phase:** Wave 1 (touch targets)

### Pitfall: Canvas Resize Not Propagating
**Problem:** Viewport changes (rotation, resize) don't trigger scene re-layout, leaving elements at old positions.
**Prevention:** Add `visualViewport` change listener in `src/engine/game.js` that triggers scene `update()` with new dimensions.
**Phase:** Wave 2 (responsive layout)

### Pitfall: Spring Physics Fighting Reduced Motion
**Problem:** `R.spring()` continues calculating spring physics even when reduced motion is enabled, wasting cycles.
**Prevention:** Check `R.reducedMotion()` before spring calculation. Return target value immediately.
**Phase:** Wave 3 (reduced motion)

### Pitfall: HUD Obscuring Gameplay on Small Viewports
**Problem:** On 400×666 portrait, HUD elements cover gameplay area, making game unplayable.
**Prevention:** HUD elements must shrink/reposition on smaller viewports. Use `UI.ResponsivePanel` for HUD containers.
**Phase:** Wave 2 (responsive layout)

### Pitfall: Inconsistent Touch Feedback
**Problem:** Some buttons show press feedback, others don't. Inconsistent feel on touch devices.
**Prevention:** All `UI.Button` subclasses must implement press scale animation (or instant snap under reduced motion).
**Phase:** Wave 1 (touch targets)

### Pitfall: Reduced-Motion Not Persisted
**Problem:** User's reduced-motion preference resets on page reload.
**Prevention:** Store `R.reducedMotion()` preference in `G.state` and `SaveSystem`. Hydrate on load.
**Phase:** Wave 3 (reduced motion)

---

*File: .planning/research/PITFALLS.md*