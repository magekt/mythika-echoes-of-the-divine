# Phase 151: UI Component Review - Context

**Phase:** 151 — UI Component Review
**Milestone:** v23.0 — Browser Audit & Roadmap
**Depends on:** Phase 148 (Scene-by-Scene Audit)
**Gathered:** 2026-12-09 via browser audit
**Status:** Ready for planning

<domain>
## Phase Boundary

Review button, panel, card, modal, text components for touch targets (≥48px), press feedback, reduced motion support, and HUD consistency.

## Implementation Decisions

### Components to Audit
- src/ui/button.js — base button, BtnGold, BtnSmall, BtnWide, MagneticBtn
- src/ui/panel.js — Panel, Dialog components
- src/ui/card.js — Card component
- src/ui/text.js — Text, TextTitle, TextBody, TextDim, TextGold, TextSection
- src/ui/feedback.js — Toast, InlineHint, ContextualBadge, BlockerTooltip
- src/ui/progressBar.js — ProgressBar, HPBar, MPBar, XPBar
- src/ui/list.js — ScrollList component

## Audit Areas
- Touch targets ≥48px on all interactive buttons
- Press feedback (0.97x scale) with spring back
- Reduced-motion support (R.reducedMotion() gating)
- HUD consistency across all screens
