# Conventions

## Coding Style

- **Vanilla JavaScript (ES6+)** — no TypeScript, no build step, no bundler, no package manager
- **Classic `<script>` tags** — synchronous, dependency-ordered loading in `index.html`
- **No ES modules** — no `import`/`export`, no `type="module"`
- **No frameworks** — no React, Vue, etc.; pure DOM/Canvas + custom systems
- **Global namespace** — shared globals (`G`, `R`, `UI`, `Scene`, `Input`, `Audio`, `Notify`, `Fade`, `Combat`, `Progression`, `SaveSystem`) are runtime contracts

## Naming & Organization

- **`G`** — Game state and engine (in `src/engine/game.js`)
- **`R`** — Renderer utilities (in `src/engine/renderer.js`)
- **`UI`** — UI component factories (in `src/ui/`)
- **`Scene`** — Scene management helpers (in `src/engine/scene.js`)
- File names are lowercase with no separators (e.g., `combatScene.js`, `zoneExploration.js`)
- Directory names are lowercase: `src/engine/`, `src/systems/`, `src/scenes/`, `src/ui/`, `src/data/`

## UI Component Conventions

UI factories return an object with `render`, `update`, `click`, and `contains` methods:

```javascript
UI.Button = function(opts) {
  return {
    render: function(ctx) { ... },
    update: function(dt) { ... },
    click: function(x, y) { ... },
    contains: function(x, y) { ... }
  };
};
```

- Use `R.colors`, `R.fonts`, and `R.radius` — avoid raw component colors and ad-hoc hit testing
- Button press feedback: `0.97x` scale with spring back; instant snap under reduced motion
- Hit areas may exceed visual bounds (`hitAreaPadding` support)
- All buttons show consistent press feedback

## Animation Conventions

- **`R.reducedMotion()`** — Check before any animation; instant snap path when enabled
- **Spring physics** — Pre-allocated spring state per element (zero per-frame allocation)
- **Eased reveals** — `easePremium` bezier-equivalent, clamped, pure
- **Cascaded entrance** — Staggered button appearance (40ms stagger)
- **Scene reveals** — 0.4s easePremium fade-up + blur (replaced `setTimeout` delays with elapsed-time state)
- **Construct-once CTAs** — Hero moment buttons constructed once, not per-frame

## Renderer Conventions

- Use `R.colors`, `R.fonts`, `R.radius` — avoid raw component colors
- `R.strokeRoundRect` — lineWidth clamping, 0.5px hairline crisp
- `R.doubleBezel` — nested enclosures (outer shell + inset core + 1px top highlight)
- `R.easePremium` / `R.easePremiumInv` — bezier-equivalent easing, binary search
- `R.spring` — critically-damped spring factory; `R.spring.step` alias
- `R.reducedMotion.watch` — reactive listener for reduced motion changes
- `R.touchTarget()` / `R.touchHit()` — touch target helpers (≥48px)

## Save System Conventions

- All save persistence, migrations, and legacy normalization belong in `src/systems/save.js`
- **Never** overwrite existing inventory, party, or world branches during hydration
- Preserve unrelated save state when adding defaults or fields
- Route rewards, influence, quests, achievements, and events through canonical systems
- Preserve exactly-once behavior where existing APIs provide it

## Scene Conventions

- Scenes implement `enter`, `update`, `render`, and `leave`
- Route scene changes through `gScene`/`Fade`
- Use `R.reducedMotion()` for new animation
- UI factories return render/update/click/contains objects

## Code Quality

- **Zero per-frame allocation** — Critical performance constraint; no `new` in the rAF loop
- **Try/catch everywhere** — `gLoopFrame` watchdog catches exceptions, logs, shows toast, never kills the rAF chain
- **`safeEnter()`** — Wraps `scene.enter()` in try/catch; dead enters never leave a screen with zero buttons
- **Input guarding** — All `Input` accessors are guarded against race conditions
- **Lifecycle guards** — Leak prevention and failure recovery on all scene transitions
- **Evidence-led cleanup** — Deprecated code removed only with runtime call-site proof + save-fixture hydration
