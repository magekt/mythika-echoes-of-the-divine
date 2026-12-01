# Research Summary — v17.1 UI/UX Polish & Responsiveness

**Research Date:** 2026-11-27
**Milestone:** v17.1 UI/UX Polish & Responsiveness

## Stack Additions

### Existing Stack (Preserved)
- Vanilla ES6, HTML5 Canvas 2D immediate-mode rendering
- `R` renderer global (colors, fonts, radius, spring, reducedMotion, strokeRoundRect, doubleBezel, easePremium)
- `UI` global (Component factory, Button, Panel, Modal, Feedback, HeroSurface)
- `G`, `gScene`, `Fade`, `Input`, `Audio`, `Notify`, `Combat`, `Progression`, `SaveSystem`
- Script-order dependency in `index.html`, no bundler, no ES modules

### New Stack Additions
| Addition | Purpose | Files |
|----------|---------|-------|
| `R.touchTarget(size)` | ≥48px touch target helper | `src/engine/renderer.js` |
| `R.responsiveScale(baseSize)` | Viewport-aware scaling | `src/engine/renderer.js` |
| `R.motionSafe(fn, fallback)` | Reduced-motion-safe animation wrapper | `src/engine/renderer.js` |
| `UI.TouchButton` | Touch-optimized button with hit areas | `src/ui/button.js` |
| `UI.ResponsivePanel` | Adaptive panel sizing | `src/ui/panel.js` |
| `UI.LayoutGrid` | Grid-based responsive layout | `src/ui/layout.js` (new) |

## Feature Table — Table Stakes vs Differentiators

### Table Stakes (Must Have)
- ≥48px touch targets on all buttons — Low complexity
- Responsive viewport handling (portrait/landscape/desktop) — Medium complexity
- Reduced-motion instant snap for all animations — Low complexity
- Touch-optimized button hit areas — Low complexity
- Reduced-motion toggle in Settings UI — Low complexity

### Differentiators (Nice to Have)
- HUD status indicators (clear, readable) — Medium complexity
- Smooth entrance reveals with spring physics — Medium complexity
- Adaptive canvas scaling (non-integer viewports) — High complexity

## Architecture Integration

### New Components
- **UI.TouchButton** — Extends `UI.Button` with `hitArea` property and `isTouched(x, y)` hit test
- **UI.ResponsivePanel** — Extends `UI.Panel` with `viewportSize` and `responsiveLayout()` method

### Data Flow
1. rAF loop detects viewport change → updates `G.state.viewport`
2. Scene `update()` calls `UI.ResponsivePanel.responsiveLayout()` for panels
3. Scene `render()` draws components at responsive positions
4. Touch input uses `UI.TouchButton.hitArea` for hit testing

## Pitfalls & Prevention

| Pitfall | Prevention | Phase |
|---------|------------|-------|
| Changing visual size without updating hit area | Pair visual size with hit area in `UI.TouchButton` | Wave 1 |
| Hardcoding 400×720 positions | Use `Scene.responsive()` and `R.responsiveScale()` | Wave 2 |
| Animations ignoring `R.reducedMotion()` | Wrap with `R.motionSafe()`, check at animation start | Wave 3 |
| Touch target overlap (≥48px causes adjacent button overlap) | Layout audit, `UI.LayoutGrid` for spacing | Wave 1 |
| Canvas resize not propagating | `visualViewport` change listener in `game.js` | Wave 2 |
| Spring physics running under reduced motion | Check `R.reducedMotion()` before spring calc | Wave 3 |
| HUD obscuring gameplay on small viewports | HUD elements shrink/reposition via `UI.ResponsivePanel` | Wave 2 |
| Inconsistent touch feedback | All `UI.Button` subclasses implement press feedback | Wave 1 |
| Reduced-motion preference not persisted | Store in `G.state`, hydrate via `SaveSystem` | Wave 3 |

## Recommended Build Order

1. **Wave 1:** Touch targets (≥48px) + touch-optimized buttons — foundational for mobile
2. **Wave 2:** Responsive layout + HUD positioning — enables all viewport sizes
3. **Wave 3:** Reduced-motion gating + settings persistence — accessibility completion

## Key Dependencies
- `R.responsiveScale()` must exist before `UI.ResponsivePanel` can position elements
- `R.touchTarget()` must exist before `UI.TouchButton` can define hit areas
- `R.motionSafe()` must exist before any animation code checks `R.reducedMotion()`
- `G.state.viewport` must be tracked before responsive layout can respond to changes

---

*File: .planning/research/SUMMARY.md*