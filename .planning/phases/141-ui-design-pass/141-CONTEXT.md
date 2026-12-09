# Phase 141: UI Design Pass - Context

**Phase:** 141 — UI Design Pass
**Milestone:** v22.0 — UI Polish & Frontend Refinement
**Gathered:** 2026-12-08
**Status:** Ready for planning
**Mode:** Manual execution (discuss skipped — context gathered from codebase exploration)

<domain>
## Phase Boundary

Establish design system tokens: color palette, typography scale, radius, spacing system, shadow levels, and component variants. All tokens must be additive (no removal of existing keys) to preserve backward compatibility with existing scenes and components.

## Implementation Decisions

### Colors
Existing `R.colors` is comprehensive — base colors, semantic tokens, element colors. No new color keys needed beyond shadow levels (Phase 144).

### Typography
Existing `R.fonts` covers display/displaySm/lg/md/sm/xs/mono with `applyFontScale()` accessibility support. No new font keys needed.

### Radius
Existing `R.radius` covers xs/s/m/l. No new radius keys needed.

### Spacing
**Gap identified:** No `R.spacing` object existed. Spacing was handled with ad-hoc hardcoded pixel values throughout scenes and components.

### Shadow
**Gap identified:** Only a single `shadow` token existed. No shadow level scale (sm/lg).

## Existing Code Insights

- `src/engine/renderer.js` defines all `R` tokens (colors, fonts, radius, springConfigs, responsiveScale)
- `src/ui/` contains 14+ component factories (Button, Panel, Card, Text, ProgressBar, ScrollList, Feedback, etc.)
- `src/engine/scene-helpers.js` defines `Scene.responsive()` returning layout boxes per viewport profile
- `src/main.js` calls `bootGame()` → `gInit()` → `fitGame()` → `initSceneManager()`
- All UI files access `R` as a global (classic script loading order in index.html)

## Specific Ideas

- Add `R.spacing` 8px grid scale (xs:4, s:8, m:16, l:24, xl:32)
- Refactor all UI components to use `R.spacing` tokens instead of hardcoded values
- Add tablet breakpoint detection to `Scene.responsive()`
- Add `R.applyFluidFontScale()` for viewport-relative font scaling
- Add shadow level tokens (`shadowSm`, `shadowLg`)
- Add `R.focusRing()` WCAG 2.2 compliant focus indicator

## Deferred Ideas

- CSS custom properties for theme values (game.css only defines container shell)
- Theme switching (light/dark mode)
- Centralized design token file (all tokens remain inline in renderer.js)
