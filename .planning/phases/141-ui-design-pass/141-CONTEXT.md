# Phase 141: UI Design Pass - Context

**Phase:** 141 — UI Design Pass
**Milestone:** v22.0 — UI Polish & Frontend Refinement
**Gathered:** 2026-12-10
**Status:** Ready for planning

<domain>
## Phase Boundary

Establish design system tokens: color palette, typography scale, radius, spacing system, shadow levels, and component variants. All tokens must be additive (no removal of existing keys) to preserve backward compatibility with existing scenes and components.
</domain>

<decisions>
## Implementation Decisions

### 1. Spacing Scale — 4px base, 7 levels, linear progression
- **D-01:** Base unit = 4px (finer granularity for dense mobile UI)
- **D-02:** 7 levels: xs:4, s:8, m:12, l:16, xl:20, xxl:28, xxxl:36 (linear +4 increments until xl, then +8)
- **D-03:** Migration via automated codemod replacing hardcoded px values with R.spacing_xs/R.spacing_s/etc.
- **D-04:** Visual regression tests (Playwright) for each component refactored
- **D-05:** One component per PR, ~2 weeks for all 14+ components

### 2. Shadow Tokens — 4-level elevation ladder, theme-aware
- **D-06:** 4 levels in R.colors: shadowXs, shadowSm, shadowMd, shadowLg (xs/sm/md/lg)
- **D-07:** Theme-aware elevation using rgba(0,0,0,alpha) — subtle on dark, visible on light
- **D-08:** Legacy R.colors.shadow ('rgba(0,0,0,0.40)') aliased to shadowMd
- **D-09:** Tokens added to R.colors (single token namespace, backward compatible)

### 3. Focus Ring — Double ring, theme-adaptive, mixin-integrated
- **D-10:** Double ring style: 1px inner + 1px outer, 2px offset from element (WCAG 2.2 compliant)
- **D-11:** Adaptive colors: inner = R.colors.focus (gold), outer = auto-switch (white on dark bg, black on light bg)
- **D-12:** Integrated via focusMixin on UI.Component — auto-renders when component._focused=true
- **D-13:** R.focusRing(ctx, x, y, w, h, opts) also available as standalone for custom components

### 4. Fluid Font Scale — Viewport-based, additive with accessibility scale
- **D-14:** Viewport-based (CSS) reference — scales from actual browser viewport width/height
- **D-15:** Clamp range [0.8, 1.3] (tighter than current [0.75, 1.5])
- **D-16:** Applies to ALL R.fonts (display, lg, md, sm, xs, mono) — entire type system scales
- **D-17:** Additive interaction with accessibility fontScale: finalScale = fontScale + fluidScale - 1

### 5. Tablet Breakpoints — Dual breakpoints (768/1024)
- **D-18:** Two breakpoints: 768px (portrait tablet) and 1024px (landscape tablet / small desktop)
- **D-19:** 768px: fluid typography active; 1024px: desktop HUD layout with centered frame
- **D-20:** Scene.responsive() return format: OpenCode discretion (recommend adding deviceType enum)

### 6. Component Refactoring — All 14+ components, incremental, automated
- **D-21:** All 14+ components refactored to use R.spacing tokens (Button, Panel, Card, Text, ProgressBar, ScrollList, Feedback, TabBar, Modal, HeroSurface, etc.)
- **D-22:** Automated codemod for hardcoded px → R.spacing_xs/R.spacing_s/etc. replacement
- **D-23:** Visual regression tests (Playwright) for each component
- **D-24:** One component per PR, ~2 weeks for all 14+ components

### 7. Shadow Token Organization — Covered in Shadow Tokens
- **D-25:** 4 levels (xs/sm/md/lg) added to R.colors as shadowXs/shadowSm/shadowMd/shadowLg
- **D-26:** Legacy R.colors.shadow aliased to shadowMd
- **D-27:** Theme-aware elevation approach (see D-06, D-07)

### 8. Backward Compatibility — Runtime guard, suffix naming, version token
- **D-28:** Additive-only enforced via runtime guard: Object.freeze(R) + Proxy trap on deleteProperty (throws in dev, logs in prod)
- **D-29:** Naming conflicts resolved via suffix: R.spacing_xs, R.spacing_s, R.spacing_m, R.spacing_l, R.spacing_xl, R.spacing_xxl, R.spacing_xxxl
- **D-30:** R.version token added to renderer.js — bumped on each token change
- **D-31:** Additive-only policy applies to ALL R.* namespaces (colors, fonts, radius, springConfigs, spacing, shadows)

### OpenCode's Discretion
- Scene.responsive() tablet return format (deviceType enum recommended)
- Exact shadow values for 4-level elevation ladder (following Material Design elevation principles)
- Component refactoring order (Button → Panel → Card → Modal → ProgressBar → ScrollList → Feedback → TabBar → Modal → HeroSurface → etc.)
- Scene.responsive() return structure for tablet state

### Folded Todos
None — no todos matched this phase's scope.

</decisions>

<canonical_refs>
## Canonical References

### Design System
- `.planning/ROADMAP.md` — Phase 141 definition and dependencies
- `.planning/PROJECT.md` — Project constraints, architecture, key decisions
- `.planning/STATE.md` — Current project state and metrics
- `.planning/REQUIREMENTS.md` — v21.0 QA requirements (UI-01 through UI-13)

### Existing Code
- `src/engine/renderer.js` — Defines all R tokens (colors, fonts, radius, springConfigs, responsiveScale)
- `src/ui/button.js` — UI.Button with spring-scaled press feedback, hitAreaPadding
- `src/ui/panel.js` — Panel with doubleBezel, easePremium
- `src/ui/card.js` — Card component with stats
- `src/ui/text.js` — Text component with font/color/align
- `src/ui/progressBar.js` — ProgressBar with hp/mp/xp variants
- `src/ui/list.js` — ScrollList with culling
- `src/ui/tabbar.js` — TabBar with active indicator
- `src/ui/modal.js` — Modal with doubleBezel, stagger cascade
- `src/ui/heroSurface.js` — HeroSurface with affinity/bond rendering
- `src/ui/feedback.js` — Toast, InlineHint, ContextualBadge, BlockerTooltip
- `src/ui/component.js` — UI.Component base + mixins (render, update, spring, ease, contains)
- `src/engine/scene-helpers.js` — Scene.responsive() returning layout boxes per viewport profile
- `src/main.js` — Boot sequence, fitGame(), initSceneManager()

### Prior Phase Context
- Phase 98 (Touch Targets): R.touchTarget()/R.touchHit(), hitAreaPadding on UI.Button
- Phase 99 (Responsive): Scene.responsive() layout boxes per viewport
- Phase 100 (Reduced Motion): R.reducedMotion() gates all animation paths
- Phase 9 (Premium UI/UX): R.doubleBezel, R.easePremium, R.spring primitives
- Phase 10 (Shared Library): UI.Component factory + 5 mixins

### External References
- WCAG 2.2 Focus Appearance (Minimum) — ≥2px thick, contrasting color, ≥1px offset
- Material Design Elevation — Shadow levels for elevation ladder
- CSS Fluid Typography — clamp(), viewport units, accessibility considerations

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `R.doubleBezel(ctx, x, y, w, h, opts)` — Nested shell + inset core with top highlight
- `R.easePremium(t)` — Cubic-bezier(0.32,0.72,0,1) approximation, clamps [0,1]
- `R.spring(config)` — Critically-damped spring factory (stiffness/damping/target)
- `R.springConfigs` — 7 named configs (buttonPress, iconPress, panelEnter, modalOverlay, modalButton, revealStagger, sceneEnter)
- `R.touchTarget(x, y, w, h, padding)` — ≥48px accessible touch targets
- `R.touchHit(target, px, py)` — Hit-test against expanded bounds
- `R.responsiveScale(baseSize, minSize, maxSize)` — Viewport-relative scaling
- `R.reducedMotion()` — Media query + G.state.reduceMotion check
- `R.focusRing(ctx, x, y, w, h, opts)` — WCAG 2.2 focus indicator primitive

### Established Patterns
- All R tokens defined inline in renderer.js (no separate token file)
- UI components use UI.Component factory + mixins (zero per-frame allocation)
- Classic script loading order in index.html — R available globally
- Spring configs centralized in R.springConfigs registry
- Scene.responsive() returns layout boxes per viewport profile (phone/phone-land/desktop)
- Immediate-mode Canvas 2D with DPR-aware scaling (400×720 logical)

### Integration Points
- New R.spacing tokens consumed by all UI component refactors
- R.applyFluidFontScale() called from fitGame() or boot sequence
- Scene.responsive() extended with tablet breakpoints
- R.focusRing() called from focusMixin in UI.Component render hooks
- R.spacing tokens replace hardcoded px values via codemod

</code_context>

<specifics>
## Specific Ideas

### Spacing Token Values (R.spacing)
```javascript
R.spacing = {
  xs: 4,    // chips, ticks, tight internal gaps
  s: 8,     // button padding, small component gaps
  m: 12,    // standard section gap, card padding
  l: 16,    // large section gap, modal padding
  xl: 20,   // page margins, major section separation
  xxl: 28,  // hero sections, full-screen overlays
  xxxl: 36  // page-level rhythm, section separation
};
```

### Shadow Token Values (R.colors)
```javascript
R.colors = {
  // ... existing colors ...
  shadowXs: '0 1px 2px rgba(0,0,0,0.04), 0 2px 4px rgba(0,0,0,0.06)',  // chips, ticks
  shadowSm: '0 1px 3px rgba(0,0,0,0.06), 0 4px 8px rgba(0,0,0,0.08)',   // cards, buttons
  shadowMd: '0 4px 6px rgba(0,0,0,0.07), 0 10px 15px rgba(0,0,0,0.10)', // modals, panels
  shadowLg: '0 10px 15px rgba(0,0,0,0.10), 0 25px 50px rgba(0,0,0,0.15)', // overlays, dropdowns
  // legacy alias
  get shadow() { return this.shadowMd; },
};
```

### Focus Ring (R.focusRing)
```javascript
R.focusRing = function(ctx, x, y, w, h, opts) {
  const r = opts.radius || R.radius.s;
  const offset = opts.offset || 2;
  const thickness = opts.thickness || 1; // 1px per ring
  // Double ring: inner (theme) + outer (adaptive)
  // Inner ring
  ctx.strokeStyle = opts.innerColor || R.colors.focus;
  ctx.lineWidth = 1;
  // Outer ring (adaptive color based on background luminance)
  ctx.strokeStyle = opts.outerColor || adaptiveOuterColor(ctx, x, y, w, h);
  ctx.lineWidth = 1;
};
```

### Scene.responsive() Extension
```javascript
Scene.responsive = function() {
  // ... existing logic ...
  return {
    // ... existing layout boxes ...
    deviceType: 'phone' | 'tablet-portrait' | 'tablet-landscape' | 'desktop',
    tabletMode: 'portrait' | 'landscape' | null,
    // tablet-specific layout boxes
    tablet: {
      portrait: { /* layout boxes for 768px */ },
      landscape: { /* layout boxes for 1024px */ }
    }
  };
};
```

### Fluid Font Scale
```javascript
R.applyFluidFontScale = function() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const baseDim = Math.min(w, h);
  const baseRef = (w > h) ? 720 : 400; // viewport-based
  const fluidScale = Math.max(0.8, Math.min(1.3, baseDim / baseRef));
  this.fluidFontScale = fluidScale;
  // Additive with accessibility scale: final = fontScale + fluidScale - 1
  this.applyFontScale(this.fontScale + fluidScale - 1);
};
```

</specifics>

<deferred>
## Deferred Ideas

- **CSS custom properties for theme values** — game.css only defines container shell; future phase
- **Theme switching (light/dark mode)** — future phase, requires design system overhaul
- **Centralized design token file** — all tokens remain inline in renderer.js; future phase
- **Scene.responsive() tablet return format** — OpenCode discretion (deviceType enum recommended)

### Reviewed Todos (not folded)
None — no todos matched this phase's scope.
</deferred>