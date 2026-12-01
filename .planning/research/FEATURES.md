# Research: FEATURES — v17.1 UI/UX Polish & Responsiveness

**Research Type:** Feature table stakes vs differentiators for UI/UX polish in Canvas game.

## Feature Table

| Feature | Table Stakes / Differentiator | Complexity | Dependencies |
|---------|------------------------------|------------|--------------|
| ≥48px touch targets on all buttons | Table stakes | Low | `R.touchTarget()` helper |
| Responsive viewport handling (portrait/landscape/desktop) | Table stakes | Medium | `R.responsiveScale()`, existing Scene.responsive() |
| Reduced-motion instant snap for all animations | Table stakes | Low | `R.motionSafe()` wrapper |
| Touch-optimized button hit areas | Table stakes | Low | `UI.TouchButton` |
| HUD status indicators (clear, readable) | Differentiator | Medium | `UI.Feedback`, `UI.HeroSurface` |
| Smooth entrance reveals with spring physics | Differentiator | Medium | `R.spring`, `R.easePremium` |
| Adaptive canvas scaling (non-integer viewports) | Differentiator | High | `R.responsiveScale()`, canvas resize handler |
| Reduced-motion toggle in Settings UI | Table stakes | Low | Existing Settings scene, `R.reducedMotion()` |

## Feature Details

### Touch Targets (≥48px)
All interactive buttons, taps, and clickable areas must have a minimum 48×48px touch target. This is essential for mobile playability. Existing `UI.Button` components may need hit-area padding beyond visual bounds.

### Responsive Layout
The Canvas 2D game renders at logical 400×720 but must adapt to:
- Portrait (540×900 → logical 400×666)
- Landscape (720×400 → logical 720×400)
- Desktop card (1024×768 → logical 400×720)
- Desktop (1440×900 → logical 400×720)

HUD elements must reposition/scale appropriately across all sizes.

### Reduced Motion
`R.reducedMotion()` already exists but needs to be applied to all UI animations (entrance reveals, spring physics, fade transitions). When enabled, animations should snap instantly rather than tween.

### Touch-Optimized Buttons
`UI.Button` needs larger hit areas for finger touch. Visual button can be smaller (e.g., 44px) but touch target must be ≥48px.

---

*File: .planning/research/FEATURES.md*