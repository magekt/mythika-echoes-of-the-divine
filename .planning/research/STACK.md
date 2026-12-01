# Research: STACK — v17.1 UI/UX Polish & Responsiveness

**Research Type:** Stack additions/changes needed for UI/UX polish features in existing vanilla JS Canvas architecture.

## Stack Additions (New Capabilities)

### Existing Stack (DO NOT RE-RESEARCH)
- Vanilla ES6 JavaScript, HTML5 Canvas 2D immediate-mode rendering
- Web Audio API, localStorage, PWA
- `index.html` loads scripts in dependency order (no bundler, no ES modules)
- `R` renderer global: `R.colors`, `R.fonts`, `R.radius`, `R.spring`, `R.reducedMotion()`, `R.strokeRoundRect`, `R.doubleBezel`, `R.easePremium`, `R.easePremiumInv`
- `UI` global: `UI.Component` factory with mixins (`mixinRender`, `mixinUpdate`, `mixinSpring`, `mixinEase`, `mixinContains`)
- `UI.Button`, `UI.Panel`, `UI.Modal`, `UI.Feedback` (toast, hint, badge, blocker), `UI.HeroSurface`
- `G` global state container, `gScene` scene manager, `Fade` scene transitions
- `Input`, `Audio`, `Notify`, `Combat`, `Progression`, `SaveSystem` globals

### New Stack Additions Needed for v17.1

| Addition | Purpose | Files Affected |
|----------|---------|----------------|
| `R.touchTarget(size)` | Helper for ≥48px touch targets on buttons/controls | `src/engine/renderer.js` |
| `R.responsiveScale(baseSize)` | Viewport-aware scaling for responsive sizing | `src/engine/renderer.js` |
| `UI.TouchButton` | Button subclass with touch-optimized hit areas | `src/ui/button.js` |
| `UI.ResponsivePanel` | Panel that adapts to viewport dimensions | `src/ui/panel.js` |
| `R.motionSafe(fn, fallback)` | Wrapper for reduced-motion-safe animations | `src/engine/renderer.js` |
| `UI.LayoutGrid` | Grid-based layout system for responsive screens | `src/ui/layout.js` (new) |

### Integration Points
- `index.html` — may need new script tags for new UI modules
- `src/engine/game.js` — rAF loop may need reduced-motion guards for UI animations
- `src/scenes/*.js` — scenes may need to use new responsive components
- `sw.js` — precache may need new UI module files

### Contract Gates
- Versions current — verify with Context7 for any external libs (none expected, vanilla JS only)
- Rationale explains WHY each addition is needed (touch targets, responsiveness, reduced motion)
- Integration considered — all additions use existing global patterns (`R`, `UI`, `G`)

---

*File: .planning/research/STACK.md*