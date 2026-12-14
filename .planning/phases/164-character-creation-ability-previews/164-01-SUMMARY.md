---
phase: 164-character-creation-ability-previews
plan: 01
subsystem: ui
tags: [tooltip, preview, skill, ability, feedback]
dependency_graph:
  requires: [src/ui/feedback.js, src/ui/component.js, src/engine/renderer.js]
  provides: [UI.PreviewTooltip, UI.Feedback.PreviewTooltip]
  affects: [src/scenes/characterCreate.js]
tech_stack:
  added: []
  patterns: ["UI.Component factory", "mixinContains hit-testing", "_updateHook/_renderHook lifecycle", "Input.peekTap tap-outside dismissal", "R.reducedMotion gating", "R.colors/R.fonts/R.spacing design tokens"]
key_files:
  created: []
  modified:
    - src/ui/feedback.js
decisions:
  - "Followed existing BlockerTooltip/UnlockTooltip patterns for consistency"
  - "Skill data structure includes: name, icon, description, damage, healing, ailment, cost, cooldown, multiplier, effects"
  - "Smart positioning: centers horizontally on anchor, prefers above, falls back to below, clamps to viewport with 5px margin"
  - "Arrow pointing to trigger center using existing arrow pattern from BlockerTooltip"
  - "Content sections: Header (icon+name, gold), Damage/Healing (element colors), Ailment (warning), Cost (info), Cooldown (textDim), Description (textDim, wrapped), Effects (gold)"
  - "Dismiss on tap outside with 100ms debounce using Input.peekTap"
  - "Respects R.reducedMotion() for instant show/hide"
metrics:
  duration: "0:15:00"
  completed_date: "2026-12-14"
---

# Phase 164 Plan 01: Character Creation Ability Previews - Summary

Created the `UI.PreviewTooltip` component in `src/ui/feedback.js` for a unified ability preview system. This foundational component will be used by both class skill previews and hero signal skill previews to show detailed skill information on tap/hover.

## Changes Made

### src/ui/feedback.js
- Added `UI.PreviewTooltip` factory function following existing tooltip patterns (BlockerTooltip, UnlockTooltip, RateBreakdownTooltip)
- Component accepts anchor position (x, y), anchor dimensions (w, h), skill data object, and options
- Skill data structure: `{ name, icon, description, damage, healing, ailment, ailmentName, cost, cooldown, multiplier, effects, mag }`
- Smart positioning: centers horizontally on anchor, prefers above trigger, falls back to below, clamps to viewport edges with 5px margin
- Arrow pointing to trigger center using the existing arrow pattern from BlockerTooltip
- Content sections rendered with design tokens:
  - **Header**: Icon + name (R.fonts.lg, gold color)
  - **Damage/Healing**: Shows damage multiplier or healing amount with element-appropriate colors (fire/holy)
  - **Ailment**: Shows ailment name + icon in warning color
  - **Cost**: MP/SP cost with blue info color and diamond icon
  - **Cooldown**: Turns with clock icon in dim text color
  - **Description**: Full text wrapped at tooltip width (R.fonts.sm, textDim)
  - **Special Effects**: Multiplier and effects array in gold
- Dismisses on tap outside using `Input.peekTap()` with 100ms debounce (existing pattern)
- Respects `R.reducedMotion()` for instant show/hide, no entrance animation
- Exported via `UI.Feedback.PreviewTooltip` in the public API

## Verification

- ✅ Syntax check: `node --check src/ui/feedback.js` passes
- ✅ Component exported: `UI.Feedback.PreviewTooltip` exists
- ✅ Pattern consistency: Follows BlockerTooltip/UnlockTooltip structure
- ✅ UI invariants: `tools/check_ui_invariants.sh` all checks passed
- ✅ File line count: ~315 lines added (well above 80 minimum)

## Threat Model Compliance

| Threat ID | Category | Component | Disposition | Mitigation |
|-----------|----------|-----------|-------------|------------|
| T-164-01-01 | Tampering | PreviewTooltip skill data | accept | Data is read-only display, no mutation |
| T-164-01-02 | Information Disclosure | Tooltip content | accept | No sensitive data in skill descriptions |
| T-164-01-03 | Denial of Service | Tap-outside dismissal loop | mitigate | 100ms debounce on tap dismissal (existing pattern) |

## Next Steps

This component is now ready for integration into `src/scenes/characterCreate.js` (Plan 02) for class skill previews and hero signal skill previews.

## Deviations from Plan

None - plan executed exactly as written.