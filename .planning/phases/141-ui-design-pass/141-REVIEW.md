---
phase: 141-ui-design-pass
reviewed: 2026-12-10T14:30:00Z
depth: standard
files_reviewed: 11
files_reviewed_list:
  - src/engine/renderer.js
  - src/ui/design-tokens.js
  - src/ui/button.js
  - src/ui/card.js
  - src/ui/modal.js
  - src/ui/panel.js
  - src/ui/text.js
  - src/ui/list.js
  - src/ui/tabbar.js
  - src/ui/heroSurface.js
  - src/ui/feedback.js
findings:
  critical: 3
  warning: 8
  info: 12
  total: 23
status: issues_found
---

# Phase 141: Code Review Report

**Reviewed:** 2026-12-10T14:30:00Z
**Depth:** standard
**Files Reviewed:** 11
**Status:** issues_found

## Summary

Phase 141 introduces a centralized design token system (`design-tokens.js`) and refactors all UI components to consume tokens from this single source. The implementation achieves the goal of eliminating ad-hoc hardcoded values, but several critical bugs and quality issues were found:

- **Critical**: Typography token access is broken in production (browser) due to structure mismatch between design-tokens.js exports and component expectations
- **Critical**: Token freezing for tampering protection (T-141-01) only works in Node production, not browser
- **Critical**: Modal render hook has unsafe `ctx.restore()` in finally block without guaranteed `ctx.save()`
- **Warning**: Multiple silent try-catch blocks mask failures in heroSurface and modal
- **Warning**: Code duplication between `UI.Modal._renderHook` and `UI.Modal._paint`
- **Warning**: Inconsistent fallback patterns across components create maintenance burden
- **Info**: Dead code in button.js (prototype patch that never executes), magic numbers, trailing decimal syntax

---

## Critical Issues

### CR-01: Typography Token Access Broken in Production Browser

**File:** `src/ui/design-tokens.js` (structure) / `src/ui/button.js:27` / `src/ui/card.js:20` / `src/ui/modal.js:28` / `src/ui/panel.js:25` / `src/ui/text.js:18` / `src/ui/list.js:25` / `src/ui/tabbar.js:24` / `src/ui/heroSurface.js:24` / `src/ui/feedback.js:28`

**Issue:** 
`design-tokens.js` exports `typography` as a structured object with `families` and `scale` sub-objects:
```javascript
typography: {
  families: { display: '...', sans: '...', mono: '...' },
  scale: { display: 36, lg: 16, md: 14, ... },
  ...
}
```

But all UI components destructure `typography` and use it directly as `ty` expecting flat font strings like `ty.lg`, `ty.md`, etc. (e.g., `button.js:192` uses `ty.lg` in `R.textCenter`).

In production browser, `globalThis.designTokens` is set by both `design-tokens.js:349` and `renderer.js:1222`, so components get the structured object. `ty.lg` → `undefined` (since `typography.lg` doesn't exist), causing text rendering to fail or fall back to default font.

In tests, `globalThis.designTokens` is not set, so fallback `R.fonts` (flat object with font strings) is used — tests pass but production breaks.

**Fix:**
Either flatten typography in design-tokens.js, or update all components to use `typography.scale.lg` + `typography.families.sans`. Recommended: add a computed `fonts` flat object to design-tokens.js (like renderer.js does) and have components use that.

```javascript
// In design-tokens.js, add after typography definition:
fonts: Object.fromEntries(
  Object.entries(typography.scale).map(([k, v]) => [k, `${v}px ${typography.families.sans}`])
),
// Also add display fonts:
display: `${typography.scale.display}px ${typography.families.display}`,
displayLg: `${typography.scale.displayLg}px ${typography.families.display}`,
// ...
```

Then components use `fonts.lg`, `fonts.md`, etc. Update fallback to match.

---

### CR-02: Token Freezing (T-141-01) Only Works in Node, Not Browser

**File:** `src/ui/design-tokens.js:336-346`

**Issue:**
```javascript
if (typeof process !== 'undefined' && process.env && process.env.NODE_ENV === 'production') {
  Object.freeze(designTokens.colors);
  // ... freezes all token categories
  Object.freeze(designTokens);
}
```

This check requires `process.env.NODE_ENV` which is **never defined in browser environments**. The threat model T-141-01 (Tampering mitigation) is not enforced in the actual runtime (browser game).

**Fix:**
Use a build-time flag or check for production differently. Since this is a vanilla JS project without bundler, either:
1. Set a global flag at build time: `globalThis.__PRODUCTION__ = true` and check that
2. Freeze unconditionally (tokens are constants, freezing has no runtime cost)
3. Use `Object.freeze` in an IIFE that runs in both environments

```javascript
// Simple fix: freeze unconditionally since tokens are immutable constants
Object.freeze(designTokens.colors);
Object.freeze(designTokens.spacing);
// ... etc
Object.freeze(designTokens);
```

---

### CR-03: Unsafe `ctx.restore()` in Modal Render Hook Finally Block

**File:** `src/ui/modal.js:223`

**Issue:**
```javascript
} finally { 
  if (typeof window !== 'undefined' && window.__layoutHarness) window.__layoutHarness.overlay = false; 
}
```

The `finally` block runs regardless of whether `ctx.save()` (line 189) succeeded. If an error occurs before `ctx.save()` (e.g., `ctx` is null, or `Rsafe.doubleBezel` throws), `ctx.restore()` will throw "InvalidStateError: Failed to execute 'restore' on 'CanvasRenderingContext2D': cannot restore without a prior save".

**Fix:**
Track save state explicitly:
```javascript
let saved = false;
try {
  ctx.save();
  saved = true;
  // ... render logic
} finally {
  if (saved) ctx.restore();
  if (typeof window !== 'undefined' && window.__layoutHarness) window.__layoutHarness.overlay = false;
}
```

---

## Warnings

### WR-01: Silent Try-Catch Blocks Mask Failures in heroSurface.js

**File:** `src/ui/heroSurface.js:70-78`, `86-98`, `101-117`

**Issue:**
Three separate try-catch blocks silently swallow all errors when accessing global systems:
```javascript
try { stats = Object.assign(stats, global.calcHeroStats(h) || {}); } catch (e) {}
try { const lookup = Bond.get(heroId) || {}; ... } catch (e) {}
try { const passive = Bond.passiveFor(heroId); ... } catch (e) {}
```

If `BondSystem` is not initialized, or `calcHeroStats` throws, the hero surface renders with default/zero values **without any indication**. This makes debugging affinity/bond display issues extremely difficult.

**Fix:**
At minimum, log warnings in development:
```javascript
try { ... } catch (e) { 
  if (typeof console !== 'undefined') console.warn('[HeroSurface] BondSystem unavailable:', e); 
}
```
Or better: validate dependencies at component creation and fail fast with clear error.

---

### WR-02: Code Duplication Between `UI.Modal._renderHook` and `UI.Modal._paint`

**File:** `src/ui/modal.js:149-224` and `299-349`

**Issue:**
`_paint` (used for ghost modal fade-out) duplicates ~90% of `_renderHook` logic including the entire `Rsafe` fallback construction, double-bezel rendering, text layout, and button stagger animation. Any bug fix or style change must be applied in two places.

**Fix:**
Extract shared rendering logic to a private function:
```javascript
function renderModalContent(ctx, m, Rsafe, alpha, scale) {
  // shared rendering logic
}

UI.Modal._renderHook = function(ctx, m) {
  const Rsafe = buildRsafe(m);
  const alpha = ...; const scale = ...;
  ctx.save(); ... renderModalContent(ctx, m, Rsafe, alpha, scale); ctx.restore();
};

UI.Modal._paint = function(ctx, m) {
  const Rsafe = buildRsafe(m);
  const alpha = m._alpha * Rsafe.easePremium(...);
  const scale = m._scale;
  ctx.save(); ... renderModalContent(ctx, m, Rsafe, alpha, scale); ctx.restore();
};
```

---

### WR-03: Inconsistent Fallback Patterns Across Components

**File:** All UI component files (`button.js`, `card.js`, `modal.js`, `panel.js`, `text.js`, `list.js`, `tabbar.js`, `heroSurface.js`, `feedback.js`)

**Issue:**
Each component has its own fallback object with different subsets of colors/spacing/radius. Examples:
- `button.js:18-24`: 15 color fallbacks
- `card.js:14-17`: 6 color fallbacks  
- `modal.js:18-25`: 12 color fallbacks (includes `danger` which others lack)
- `feedback.js:19-25`: 13 color fallbacks with variant-specific colors

Maintenance burden: adding a new semantic token requires updating 9+ fallback objects. Inconsistencies cause subtle test vs production differences.

**Fix:**
Create a shared fallback module: `src/ui/token-fallbacks.js` exporting a single `fallbackTokens` object (similar to `renderer.js:12-78`). All components import from it:
```javascript
import { fallbackTokens } from './token-fallbacks.js';
const c = colors || fallbackTokens.colors;
const sp = spacing || fallbackTokens.spacing;
// etc.
```

---

### WR-04: `UI.Input` Mixes DOM and Canvas Without Cleanup Guarantees

**File:** `src/ui/button.js:236-390`

**Issue:**
`UI.Input` creates a native `<input>` DOM element appended to `#game-container`. The `destroy()` method (line 330-341) removes event listeners and DOM node, but:
1. No automatic cleanup if component is abandoned without calling `destroy()`
2. `field._syncDom` (line 291-310) reads `document.getElementById('game-container')` every render — fails silently if container missing
3. Coordinate sync uses `this.y - this.scrollY` but `scrollY` may be stale

**Fix:**
1. Register cleanup with scene lifecycle (if available) or use `FinalizationRegistry` as safety net
2. Cache container reference at creation
3. Validate DOM operations with explicit checks

---

### WR-05: Spring Function Recreation on Every Press/Release Cycle

**File:** `src/ui/button.js:138-141`, `src/ui/button.js:536-543`

**Issue:**
When button press target changes, a new spring function is created:
```javascript
if (b._pressSpringStep._target !== pressTarget) {
  b._pressSpringStep = R.spring({ ...R.springConfigs.buttonPress, target: pressTarget });
  b._pressSpringStep._target = pressTarget;
}
```

This allocates a new function object on every press and release. With frequent taps, this creates GC pressure. The spring config is static — only `target` changes.

**Fix:**
Modify `R.spring` to accept dynamic target, or reuse spring function with mutable target:
```javascript
// In R.spring factory, allow target to be read from state object
R.spring = function(config) {
  var stiffness = config.stiffness || 170;
  var damping = config.damping || 26;
  return function(state, dt) {
    var target = state._target !== undefined ? state._target : (config.target || 1);
    var force = stiffness * (target - state.value) - damping * state.velocity;
    state.velocity += force * dt;
    state.value += state.velocity * dt;
    return state;
  };
};

// Usage: state = { value: 1, velocity: 0, _target: 1 }
// Change target: state._target = 0.97
```

---

### WR-06: `reduceMotion` Helper Duplicates `R.reducedMotion()` Logic

**File:** `src/ui/feedback.js:39-41`

**Issue:**
```javascript
function reduceMotion() {
  return !!(G.state && G.state.reduceMotion) || (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}
```

This duplicates `R.reducedMotion()` (renderer.js:123-136) exactly. If the logic changes in one place but not the other, reduced-motion behavior diverges between Feedback and other UI.

**Fix:**
Use `R.reducedMotion()` directly (available globally via renderer.js). If `R` might not be loaded, add a safe accessor:
```javascript
function reduceMotion() {
  return (typeof R !== 'undefined' && R.reducedMotion) ? R.reducedMotion() : 
    (!!(G.state && G.state.reduceMotion) || (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches));
}
```

---

### WR-07: `ctx.measureText` Mock in BlockerTooltip is Inaccurate

**File:** `src/ui/feedback.js:427-436`

**Issue:**
```javascript
tooltip.getMaxLineWidth = function(lines) {
  if (typeof R === 'undefined' || !R.fonts) return maxWidth;
  let max = 0;
  const ctx = { measureText: function(s) { return { width: s.length * 6 }; } };
  // ...
}
```

The mock assumes 6px per character (monospace approximation). Actual font (`Geist` at 14px) has variable widths. Tooltip width calculation will be wrong, causing overflow or excessive padding.

**Fix:**
Use real canvas context for measurement. Since this runs in render hook, `ctx` is available:
```javascript
tooltip.getMaxLineWidth = function(ctx, lines) {
  if (!ctx || !ctx.measureText) return maxWidth;
  let max = 0;
  ctx.font = ty.md; // or appropriate font
  for (const line of lines) {
    const mw = ctx.measureText(line).width;
    if (mw > max) max = mw;
  }
  return Math.min(max + pad * 2, maxWidth);
};
```

---

### WR-08: BlockerTooltip `contains` Uses Uninitialized Computed Values

**File:** `src/ui/feedback.js:516-520`

**Issue:**
```javascript
tooltip.contains = function(px, py) {
  if (!this.visible) return false;
  return px >= this._computedX && px <= this._computedX + this._computedW &&
         py >= this._computedY && py <= this._computedY + this._computedH;
};
```

`_computedX`, `_computedY`, `_computedW`, `_computedH` are only set in `_renderHook` (lines 476-480). If `contains` is called before first render (e.g., immediate tap), all values are `0`/`undefined`, causing false negatives.

**Fix:**
Initialize with safe defaults or compute on-demand:
```javascript
tooltip.contains = function(px, py) {
  if (!this.visible) return false;
  const x = this._computedX || this.x;
  const y = this._computedY || this.y;
  const w = this._computedW || this.w;
  const h = this._computedH || this.h;
  return px >= x && px <= x + w && py >= y && py <= y + h;
};
```

---

## Info

### IN-01: Dead Code — Button Prototype Patch Never Executes

**File:** `src/ui/button.js:1066-1078`

**Issue:**
```javascript
const originalBtnRender = UI.Button.prototype && UI.Button.prototype.render;
if (originalBtnRender) {
  UI.Button.prototype.render = function(ctx) { ... }
}
```

`UI.Button` is a factory function returning an object with `_renderHook`, not a class. `UI.Button.prototype.render` is `undefined`. This code block never executes.

**Fix:** Remove or refactor to patch the actual render path (the `_renderHook` pattern).

---

### IN-02: Trailing Decimal Points in Numeric Literals

**File:** `src/ui/renderer.js:926`, `946`, `999`, `1099`

**Issue:**
```javascript
ctx.lineWidth = 1.;  // line 926
ctx.globalAlpha = 1.; // line 946, 999, 1099
```

Valid JavaScript but unusual style. Inconsistent with `ctx.globalAlpha = 1` (line 1100, no trailing dot).

**Fix:** Use consistent `1` without trailing decimal.

---

### IN-03: Magic Numbers in `UI.Input` Minimum Dimensions

**File:** `src/ui/button.js:238`

**Issue:**
```javascript
const field = UI.Component(x, y, Math.max(44, w || 200), Math.max(44, h || 44), {
```

`44` appears to be minimum touch target size (44×44px iOS guideline). Should be a named constant or use `R.touchTarget` logic.

**Fix:**
```javascript
const MIN_TOUCH_TARGET = 44;
const field = UI.Component(x, y, Math.max(MIN_TOUCH_TARGET, w || 200), Math.max(MIN_TOUCH_TARGET, h || 44), {
```

---

### IN-04: `UI.Input` Uses `document.getElementById` Every Render Frame

**File:** `src/ui/button.js:294`

**Issue:**
```javascript
field._syncDom = function() {
  const container = document.getElementById('game-container');
  // ...
}
```

Called every render frame via `_renderHook`. DOM query should be cached at creation.

**Fix:** Cache container reference in factory:
```javascript
const container = document.getElementById('game-container');
if (container) { /* create input, store container ref */ }
field._syncDom = function() {
  if (!this._container) return;
  // use this._container
};
```

---

### IN-05: Redundant `globalThis.UI` Assignment in Every File

**File:** All UI component files (button.js, modal.js, panel.js, tabbar.js, heroSurface.js, feedback.js, list.js)

**Issue:**
```javascript
globalThis.UI = globalThis.UI || {};
```

Repeated in 7 files. Harmless but noisy. Since `index.html` loads scripts in order, the first UI file (likely `button.js` or `renderer.js`) establishes the namespace.

**Fix:** Remove from all but the first-loaded UI file, or add a comment explaining why it's repeated (defensive against load order changes).

---

### IN-06: `heroSurface.js` Helper Functions Recreated Per Instance

**File:** `src/ui/heroSurface.js:26-37`

**Issue:**
`finite`, `nonNegative`, `clamp`, `text`, `itemLabel` are defined inside the factory function, so new function objects are created for every `HeroSurface` instance. These are pure utilities that could be module-level.

**Fix:** Move to module scope (top of file, outside factory).

---

### IN-07: `heroSurface.js` Backwards Compat Static Methods Create Throwaway Instances

**File:** `src/ui/heroSurface.js:214-241`

**Issue:**
```javascript
globalThis.UI.HeroSurface.getModel = function(hero, context) {
  const temp = globalThis.UI.HeroSurface(0, 0, 1, 1);
  return temp.getModel(hero, context);
};
```

Each call creates a temporary component instance. Acceptable for infrequent use but wasteful.

**Fix:** Extract `getModel` logic to a pure function that doesn't require component instance.

---

### IN-08: `variantStyles` Objects Recreated on Every Component Creation

**File:** `src/ui/card.js:27-33`, `src/ui/list.js:44-50`, `src/ui/tabbar.js:43-47`, `src/ui/panel.js:43-48`

**Issue:**
Variant style objects are created fresh each time the factory runs. They're constant data.

**Fix:** Move to module-level constants:
```javascript
const CARD_VARIANT_STYLES = {
  default: { bg: 'surface', border: 'hairline', shadow: null },
  // ... reference token names, resolve at render time
};
```

---

### IN-09: `UI.ScrollList` Item Rendering Uses `R.textCenter` With Hardcoded Offset

**File:** `src/ui/list.js:142`

**Issue:**
```javascript
R.textCenter(ctx, item.label || item.name || String(item), l.x + l.w / 2, itemY + itemH / 2 + 3, c.textPrimary, ty.md);
```

`+ 3` vertical offset is a magic number for vertical centering. Should use font metrics or be a named constant.

**Fix:** Calculate baseline offset from font size or use `R.textCenter` which handles vertical alignment.

---

### IN-10: `UI.TabBar` Default Variant Active Tab Background Uses `rad.s` But Others Use `v.pillRadius`

**File:** `src/ui/tabbar.js:110`, `101`

**Issue:**
```javascript
// Pill variant (line 101):
R.roundRect(ctx, tx + 2, tb.y + 2, tabW - 4, tb.h - 4, v.pillRadius, v.activeBg);
// Default variant (line 110):
R.roundRect(ctx, tx + 2, tb.y, tabW - 4, tb.h, rad.s, v.activeBg);
```

Inconsistent radius handling. Pill uses `v.pillRadius` (from `rad.l`), default uses `rad.s`. Should be consistent or intentional with comment.

---

### IN-11: `UI.Modal._updateHook` Uses `performance.now()` for Animation Timing

**File:** `src/ui/modal.js:126`, `132`, `138`

**Issue:**
```javascript
m._created = performance.now();
// ...
m._overlayProgress = Math.min(1, (performance.now() - m._created) / 250);
```

`performance.now()` is not available in all test environments (Node < 16). The fallback `R` in `_renderHook` handles this but `_updateHook` doesn't.

**Fix:** Use a safe time source:
```javascript
const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
```

---

### IN-12: `design-tokens.js` Color Duplication Across Categories

**File:** `src/ui/design-tokens.js`

**Issue:**
Same color values appear in multiple categories:
- `#e8a030` appears as `palette.orange`, `palette.gold`, `palette.indian.saffron`, `palette.indian.gold`, `semantic.accent`, `semantic.focus`, `state.hover` (alpha), `state.pressed` (alpha), `element.default.primary`, `legacy.gold`, `legacy.orange`, `legacy.highlight`, `legacy.btnGold`, `legacy.focus`, `legacy.success` (different alpha)
- `#c83030` appears as `palette.red`, `palette.hp`, `palette.indian.crimson`, `semantic.danger`, `state.error`, `element.fire.primary`, `legacy.red`, `legacy.hp`, `legacy.btnRed`, `legacy.danger`

Single source of truth violated. Changing "gold" requires updating 15+ entries.

**Fix:** Define base palette once, reference by name in semantic categories:
```javascript
const base = {
  orange: '#e8a030',
  red: '#c83030',
  // ...
};
colors: {
  palette: base,
  semantic: {
    accent: base.orange,
    focus: base.orange,
    danger: base.red,
    // ...
  },
  // ...
}
```

---

_Reviewed: 2026-12-10T14:30:00Z_
_Reviewer: OpenCode (gsd-code-reviewer)_
_Depth: standard_