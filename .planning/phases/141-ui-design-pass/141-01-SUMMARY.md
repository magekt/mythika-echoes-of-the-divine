---
phase: 141-ui-design-pass
plan: 01
subsystem: ui
tags: ["design-system", "tokens", "components", "refactor"]
dependency_graph:
  requires: []
  provides: ["design-tokens", "ui-components"]
  affects: ["renderer", "button", "card", "modal", "panel", "text", "list", "tabbar", "heroSurface", "feedback"]
tech_stack:
  added: ["design-tokens.js (centralized design system)"]
  patterns: ["centralized tokens", "semantic color tokens", "8px spacing grid", "variant-based components"]
key_files:
  created:
    - "src/ui/design-tokens.js"
  modified:
    - "src/engine/renderer.js"
    - "src/ui/button.js"
    - "src/ui/card.js"
    - "src/ui/modal.js"
    - "src/ui/panel.js"
    - "src/ui/text.js"
    - "src/ui/list.js"
    - "src/ui/tabbar.js"
    - "src/ui/heroSurface.js"
    - "src/ui/feedback.js"
decisions:
  - "Used getter function pattern for designTokens to avoid re-declaration issues in test VM contexts"
  - "Created flat fonts object in renderer.js for backward compatibility with R.fonts.lg, R.fonts.md, etc."
  - "Kept self-contained fallbacks in each UI component for test environment compatibility"
  - "Organized colors into palette/semantic/text/state/element/legacy categories for clarity"
  - "Added variant support to all UI components (primary/secondary/ghost for buttons, default/elevated/glass for cards/panels, etc.)"
metrics:
  duration: "~45 minutes"
  completed_date: "2026-12-10"
---

# Phase 141 Plan 01: UI Design System Tokens & Component Variants Summary

## One-Liner
Centralized design system tokens (colors, spacing, radius, typography, shadows, transitions, zIndex, breakpoints) with variant-based UI components replacing ad-hoc hardcoded values.

## Changes Made

### 1. Created `src/ui/design-tokens.js` (New)
Single authoritative source for all design tokens organized into 8 categories:
- **colors**: Palette, semantic, text, state, element, legacy (60+ tokens)
- **spacing**: 8px grid (xs=4, s=8, m=16, l=24, xl=32, xxl=48, xxxl=64)
- **radius**: Shape consistency lock (xs=3, s=5, m=8, l=10)
- **typography**: Font families + modular scale (display 36→10, sans 20→10, mono 12, tabular 14)
- **shadows**: Elevation tokens (sm→xl, focus)
- **transitions**: Duration/easing (fast=150ms, normal=250ms, slow=400ms, spring, premium)
- **zIndex**: Layering (base=0, dropdown=100, modal=200, toast=300, tooltip=400, loading=500)
- **breakpoints**: Viewport tokens (phone=400, phoneLand=720, tablet=768, desktop=1024, wide=1440)

Tokens frozen in production (threat model T-141-01). Works in browser (globalThis) and Node (module.exports).

### 2. Refactored `src/engine/renderer.js`
- Loads designTokens from centralized module
- Spreads all tokens into `R` for backward compatibility
- Creates flat `R.fonts` object from typography.scale for legacy code compatibility
- Complete fallback tokens for test environments where design-tokens.js isn't loaded
- Fixed syntax errors in `drawZoneBackground` (trailing periods → semicolons)

### 3. Refactored All 9 UI Components
Each component now:
- Imports design tokens via getter function pattern (avoids re-declaration in test VM)
- Uses `c`, `sp`, `rad`, `ty` variables from tokens (not R.colors directly)
- Defines semantic variants using design tokens
- Has self-contained fallbacks for test environments

**Component Variants Added:**
| Component | Variants |
|-----------|----------|
| Button | primary, secondary, ghost (MagneticBtn); BtnGold, BtnSmall, BtnWide |
| Card | default, elevated, glass, bordered, interactive |
| Modal | default, confirm, alert, form |
| Panel | default, elevated, glass, bordered |
| Text | display, displayLg, displayMd, displaySm, heading, body, bodyLarge, caption, label, mono, tabular |
| List | default, bordered, divided, interactive |
| TabBar | default, pill, underline |
| HeroSurface | default, gradient, image |
| Feedback | Toast (default/success/warning/danger/info), InlineHint, ContextualBadge, BlockerTooltip |

All hardcoded color/spacing/radius/typography values replaced with semantic token references.

## Verification Results

| Check | Result |
|-------|--------|
| `node --check` all modified files | ✅ Pass |
| Node test suite (`node --test tests/*.test.js`) | ✅ 762 pass, 2 pre-existing fail |
| UI invariants (`tools/check_ui_invariants.sh`) | ✅ Clean |
| Design tokens structure | ✅ 8 categories exported |
| No hardcoded R.colors/R.spacing/R.radius/R.fonts in component logic | ✅ Verified |

## Deviations from Plan

### Auto-fixed Issues
1. **Test VM re-declaration conflicts** - Used getter function pattern for designTokens import instead of `const/var` destructuring to avoid "Identifier already declared" errors when multiple UI files load in same VM context.
2. **Flat fonts backward compatibility** - Created `R.fonts` flat object in renderer.js from typography.scale since legacy code expects `R.fonts.lg`, `R.fonts.md`, etc.
3. **Self-contained fallbacks** - Each UI component has complete fallback objects for test environments where R may not have all properties.
4. **Syntax errors in renderer.js** - Fixed trailing periods in `drawZoneBackground` function (legacy code issue).

## Threat Model Compliance
- T-141-01 (Tampering): Tokens frozen in production via `Object.freeze()`
- T-141-02 (Spoofing): globalThis.designTokens initialized early in main.js
- T-141-04 (DoS): Self-contained fallbacks in each component for graceful degradation

## Files Changed
- `src/ui/design-tokens.js` (created, 354 lines)
- `src/engine/renderer.js` (refactored, ~1200 lines)
- `src/ui/button.js` (refactored, ~1078 lines)
- `src/ui/card.js` (refactored, ~120 lines)
- `src/ui/modal.js` (refactored, ~375 lines)
- `src/ui/panel.js` (refactored, ~130 lines)
- `src/ui/text.js` (refactored, ~100 lines)
- `src/ui/list.js` (refactored, ~145 lines)
- `src/ui/tabbar.js` (refactored, ~120 lines)
- `src/ui/heroSurface.js` (refactored, ~230 lines)
- `src/ui/feedback.js` (refactored, ~560 lines)