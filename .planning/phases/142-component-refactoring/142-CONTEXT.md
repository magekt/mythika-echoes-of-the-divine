# Phase 142: Component Refactoring - Context

**Phase:** 142 — Component Refactoring
**Milestone:** v22.0 — UI Polish & Frontend Refinement
**Depends on:** Phase 141 (UI Design Pass)
**Gathered:** 2026-12-08
**Status:** Ready for planning

<domain>
## Phase Boundary

Refactor all UI components to use `R.spacing` tokens instead of ad-hoc hardcoded pixel values. Components covered: Button, Panel, Card, Text, ProgressBar, ScrollList, Feedback (Toast, InlineHint, ContextualBadge, BlockerTooltip).

## Implementation Decisions

### Token Mapping
- 4px → `R.spacing.xs` (padding, gaps, hit areas)
- 6px → inline (not a spacing token; kept as-is)
- 8px → `R.spacing.s` (button padding, small gaps)
- 10px → inline (not a spacing token; kept as-is)
- 12px → inline (HUD margin — not a spacing token)
- 14px → inline (not a spacing token)
- 16px → `R.spacing.m` (panel title offset, card title)
- 24px → `R.spacing.l` (dismiss button size)
- 32px → `R.spacing.xl` (dialog close button position)
- 36px → inline (not a spacing token)
- 40px → inline (not a spacing token)
- 44px → inline (default button height — not a spacing token)
- 200px → inline (tooltip width — not a spacing token)
- 80px → inline (close button width — not a spacing token)
- 60px → inline (small button width — not a spacing token)
- 160px → inline (wide button width — not a spacing token)

### Preserved
- All spring configs, colors, fonts, radius tokens unchanged
- All component behavior unchanged (only hardcoded spacing values replaced)
- WCAG compliance maintained (≥48px touch targets preserved via `R.spacing.xs` default padding)
