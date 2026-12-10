# Phase 141: UI Design Pass — Discussion Log

**Date:** 2026-12-10
**Mode:** Default (interactive)
**Areas Discussed:** 8/8

---

## Area 1: Spacing Scale Design

**Q1: Base unit**
- **Selected:** 4px base
- **Reasoning:** Finer granularity for dense mobile UI

**Q2: Extended levels beyond xl (32px)**
- **Selected:** Yes, add xxl/xxxl
- **Reasoning:** Need page margins, section separation, hero spacing

**Q3: Progression**
- **Selected:** Linear (4, 8, 12, 16, 20, 28, 36)
- **Values:** xs:4, s:8, m:12, l:16, xl:20, xxl:28, xxxl:36
- **Note:** +4 increments until xl, then +8 for xxl/xxxl

---

## Area 2: Shadow Token Design

**Q1: Base color**
- **Selected:** Theme-aware (elevation)
- **Reasoning:** Subtle on dark, visible on light backgrounds

**Q2: Shadow levels**
- **Selected:** 4 levels (xs/sm/md/lg)
- **Reasoning:** Full elevation ladder — xs for chips, sm for cards, md for modals, lg for overlays

**Q3: Organization**
- **Selected:** Extend R.colors
- **Reasoning:** Single token namespace, backward compatible

**Q4: Legacy R.colors.shadow handling**
- **Selected:** Alias to shadowMd
- **Reasoning:** Single source of truth, legacy code gets updated values

---

## Area 3: Focus Ring Design

**Q1: Ring style**
- **Selected:** Double ring (inner/outer)
- **Reasoning:** Maximum contrast on any background

**Q2: Colors**
- **Selected:** Adaptive (theme-aware)
- **Inner:** R.colors.focus (gold)
- **Outer:** Auto-switch — white on dark backgrounds, black on light backgrounds

**Q3: Dimensions**
- **Selected:** 1px inner + 1px outer, 2px offset
- **Total width:** 4px
- **WCAG 2.2 compliant:** Yes (≥2px thick, ≥1px offset)

**Q4: Integration**
- **Selected:** Integrated via mixin (focusMixin on UI.Component)
- **Auto-renders** when component._focused=true
- **Standalone function** also available for custom components

---

## Area 4: Fluid Font Scale

**Q1: Base reference**
- **Selected:** Viewport-based (CSS)
- **Reasoning:** Responsive to browser window, not game canvas

**Q2: Clamp range**
- **Selected:** [0.8, 1.3]
- **Reasoning:** Tighter range — less extreme scaling, more consistent

**Q3: Scope**
- **Selected:** All fonts (current)
- **Reasoning:** Entire type system scales (display, lg, md, sm, xs, mono)

**Q4: Interaction with accessibility fontScale**
- **Selected:** Additive
- **Formula:** finalScale = fontScale + fluidScale - 1
- **Example:** fontScale=1.15 + fluidScale=1.2 → finalScale=1.35

---

## Area 5: Tablet Breakpoint

**Q1: Breakpoints**
- **Selected:** Both 768px and 1024px
- **768px:** Portrait tablet (iPad portrait)
- **1024px:** Landscape tablet / small desktop

**Q2: Layout changes**
- **768px:** Fluid typography active
- **1024px:** Desktop HUD layout with centered frame

**Q2: Scene.responsive() return format**
- **Selected:** OpenCode discretion (deviceType enum recommended)

---

## Area 6: Component Refactoring Scope

**Q1: Components to refactor**
- **Selected:** All 14+ components (incremental)
- **List:** Button, Panel, Card, Text, ProgressBar, ScrollList, Feedback, TabBar, Modal, HeroSurface, etc.

**Q2: Migration strategy**
- **Selected:** Automated codemod
- **Reasoning:** Fast, consistent, catches all hardcoded px values

**Q3: Verification**
- **Selected:** Visual regression tests (Playwright)
- **Reasoning:** Automated, catches visual regressions per component

**Q4: Timeline**
- **Selected:** One component per PR
- **Estimate:** ~2 weeks for all 14+ components

---

## Area 7: Shadow Token Organization

*Covered in Area 2 (Shadow Token Design)*

- Organization: Extend R.colors
- Legacy R.colors.shadow → Alias to shadowMd
- 4 levels: xs/sm/md/lg

---

## Area 8: Backward Compatibility Strategy

**Q1: Additive-only enforcement**
- **Selected:** Runtime guard
- **Implementation:** Object.freeze(R) + Proxy trap on deleteProperty
- **Behavior:** Throws in dev, logs in prod

**Q2: Naming conflicts**
- **Selected:** Suffix new tokens (R.spacing_xs, R.spacing_s, etc.)
- **Reasoning:** Flat with underscore — no nesting, clear ownership

**Q3: Versioning**
- **Selected:** R.version token
- **Implementation:** Bumped on each token change; components can check version

**Q4: Policy scope**
- **Selected:** All R.* namespaces
- **Covered:** colors, fonts, radius, springConfigs, spacing, shadows

---

## Deferred Ideas Captured

1. CSS custom properties for theme values (future phase)
2. Theme switching — light/dark mode (future phase)
3. Centralized design token file (future phase)
4. Scene.responsive() tablet return format — OpenCode discretion

---

## Summary

**Decisions Captured:** 31 (D-01 through D-31)
**Areas Discussed:** 8/8
**Total Questions Asked:** 28
**Mode:** Default (4 questions per area)
**Status:** Ready for planning