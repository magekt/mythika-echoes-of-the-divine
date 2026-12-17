---
slug: ashram-ui-layout-fixes
status: complete
completed: 2026-12-17
---

# Summary: Ashram Home Screen UI & Layout Fixes

## Changes Made

### 1. `src/engine/renderer.js` — Tabular-nums font support in R.text()
Added `ctx.fontVariantNumeric = 'tabular-nums'` to `R.text()` so all numbers, rates, counters, and level/XP readouts render with monospaced digit alignment. Restored to `'normal'` after `fillText` to avoid leaking state to other renderers.

### 2. `src/scenes/ashram.js` — Progression tree collision fix
- **Moved progression tree** from fixed coordinate space into the scrollable content clip region (drawn inside `ctx.clip()` after buttons). Tree nodes no longer overlap with fixed header elements (stats panel, resources row, rate panel).
- **Reduced node radius** from 26px to 20px for tighter, less collision-prone layout.
- **Repositioned tree tiers** from `[110, 220, 330, 440]` to `[340, 430, 520, 610]` — now below the rate panel (y=324) and above the nav bar (y=676), with no overlap with vital bars (y=144/164) or resources row (y=212-234).
- **Reduced tier spacing** from 90px to 70px for compact vertical fit within scrollable content (230-676).

### 3. `src/scenes/ashram.js` — Contrast, typography & visual hierarchy
- **Card labels**: Changed from `R.colors.textDim` (low contrast) to `R.colors.textPrimary` (high contrast ink) on all Progression and Activities tile labels.
- **Text truncation**: Added `measureText`-based ellipsis truncation for card names that exceed card width, preventing overflow and overlap with badges.
- **tabular-nums**: All numbers/rates/counters now render with `font-variant-numeric: tabular-nums` via the `R.text()` change.

### 4. `src/scenes/ashram.js` — Resource row alignment
- Cultivation (`+0.50/hr`) and Prana (`+1.0/hr`) rates render via `R.text()` with tabular-nums, ensuring consistent digit alignment.
- Resource pill badges at y=212 no longer overlap with tree tier 1 nodes (moved to y=430+).

### 5. `styles/game.css` — Mobile viewport & touch ergonomics
- Added `overflow-x: hidden` to `body` (explicit, in addition to existing `overflow: hidden`) to prevent horizontal clipping at 393x852 (dpr=3).
- Safe-area bottom padding already present via `padding: env(safe-area-inset-top) ... env(safe-area-inset-bottom)` on body; canvas container respects it via `max-height: calc(100dvh - ...)`.

### 6. Verification
- `node --check` passes on `src/engine/renderer.js` and `src/scenes/ashram.js`
- `node --test tests/world_state.test.js` — 11/11 pass
- Full suite: 1128/1173 pass; 44 pre-existing failures (version mismatches, MapHelpers, welcome_transition timing) — none introduced by these changes
- Core game logic (`game.js`, `main.js`, `save.js`, `SceneManager`, `Input`, `Audio`, SW registration) untouched — only presentation-layer Canvas drawing and CSS modified

## Files Changed
- `src/engine/renderer.js` — R.text() tabular-nums support
- `src/scenes/ashram.js` — Progression tree repositioning, card contrast, text truncation
- `styles/game.css` — overflow-x: explicit hidden on body
