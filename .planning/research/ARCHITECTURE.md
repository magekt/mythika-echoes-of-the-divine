# Research: ARCHITECTURE — v17.1 UI/UX Polish & Responsiveness

**Research Type:** How UI/UX features integrate with existing Canvas architecture.

## Architecture Integration

### Existing Architecture (DO NOT CHANGE)
- Immediate-mode Canvas 2D, single rAF loop in `src/engine/game.js`
- Global `G` state container, `gScene` scene manager
- Scenes implement `enter/update/render/leave` lifecycle
- `R` renderer global for drawing primitives
- `UI` global for component factories
- Script order dependency in `index.html` (no bundler, no ES modules)

### Integration Points for UI/UX Polish

| Feature | Integration Point | Files Modified |
|---------|-------------------|----------------|
| Touch targets (≥48px) | `UI.Button.render()` — expand hit area beyond visual bounds | `src/ui/button.js` |
| Responsive scaling | `src/engine/game.js` rAF loop — viewport change detection | `src/engine/game.js`, `src/engine/renderer.js` |
| Reduced-motion guard | `R.motionSafe()` wrapper around all UI animations | `src/engine/renderer.js` |
| HUD improvements | Scene render methods — reposition HUD elements per viewport | `src/scenes/*.js` |
| Touch-optimized buttons | `UI.TouchButton` subclass — larger hit areas | `src/ui/button.js` (new) |
| Responsive panels | `UI.ResponsivePanel` — adaptive panel sizing | `src/ui/panel.js` (modify) |

### New Components

#### UI.TouchButton
Extends `UI.Button` with:
- `hitArea` property — touch target rect (may be larger than visual bounds)
- `isTouched(x, y)` — hit test against hitArea
- Constructor accepts `hitAreaPadding` option (default: 4px → 48px total)

#### UI.ResponsivePanel
Extends `UI.Panel` with:
- `viewportSize` — current logical viewport dimensions
- `responsiveLayout()` — reposition elements based on viewport
- Auto-repositions on viewport change

### Data Flow
1. rAF loop detects viewport change → updates `G.state.viewport`
2. Scene `update()` calls `UI.ResponsivePanel.responsiveLayout()` for panels
3. Scene `render()` draws components at responsive positions
4. Touch input uses `UI.TouchButton.hitArea` for hit testing

### Contract Gates
- Integration points identified — new vs modified explicit
- Build order considers dependencies — renderer first, then UI, then scenes
- No circular dependencies — UI components don't import scenes

---

*File: .planning/research/ARCHITECTURE.md*