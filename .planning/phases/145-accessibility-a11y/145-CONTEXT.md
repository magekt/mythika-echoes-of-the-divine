# Phase 145: Accessibility & A11y - Context

**Phase:** 145 — Accessibility & A11y
**Milestone:** v22.0 — UI Polish & Frontend Refinement
**Depends on:** Phase 144 (Design System Tokens)
**Gathered:** 2026-12-08
**Status:** Ready for planning

<domain>
## Phase Boundary

Add WCAG 2.2 compliant focus states and keyboard navigation support to UI components.

## Implementation Decisions

### Focus Ring
- `R.focusRing()` — WCAG 2.2 compliant focus indicator (≥2px thick, contrasting color, ≥1px offset adjacent to element boundary)
- Uses `R.colors.focus` (WCAG AA vs surface)
- Configurable radius, offset, thickness, gap parameters

### Keyboard Focus State
- `UI.Button._focused` boolean state
- `btn.focus()` / `btn.blur()` methods
- Focus ring rendered in button render hook when `_focused` is true

### Existing A11y Features (preserved)
- `R.touchTarget()` — ≥48px accessible touch areas (default 4px padding)
- `R.reducedMotion()` — OS preference + game state support
- `R.applyFontScale()` — user accessibility font scaling (1 / 1.15 / 1.3)
- `R.fluidFontScale()` — viewport-relative scaling (Phase 143)
- Touch targets on all buttons via `UI.mixinContains(btn, 's')`
