# Spike Conventions

Patterns and stack choices established across spike sessions. New spikes follow these unless the question requires otherwise.

## Stack

- **Canvas 2D** (immediate-mode, same as Mythika game engine) — all spikes use vanilla Canvas 2D rendering via `<canvas>` + `getContext('2d')`
- **Vanilla JavaScript** (ES6+) — no frameworks, bundlers, or transpilers
- **HTML5** — interactive demos use plain HTML/CSS/JS
- **Node.js** — verification scripts use Node with `canvas` npm package for text measurement

## Structure

Each spike lives in `.planning/spikes/NNN-descriptive-name/`:
- `index.html` — interactive HTML canvas demo (user can see and interact with the spike)
- `verify.js` — Node.js verification script for automated assertions
- `README.md` — spike documentation with YAML frontmatter, investigation trail, and results

## Patterns

- **Font variant numeric**: `ctx.fontVariantNumeric = 'tabular-nums'` applied before `fillText()` for fixed-width digits — already used in `R.text()` (renderer.js:454)
- **Badge positioning**: Right-aligned at `x + cw - 8`, vertically at `y + 14` — hardcoded constants ensure identical placement across all tiles
- **Contrast**: Badge gold (#e8a030) on surface (#1a1a30) = 7.70:1 — exceeds WCAG AA 4.5:1
- **Crisp rendering**: Canvas scaled by DPR, all coordinates use `Math.floor()` for pixel alignment
- **Badge visibility**: Gated by `showBadge && timerSeconds !== null` — badge not rendered when no timer active

## Tools & Libraries

- `canvas` npm package (v3.2.5) — Node.js server-side Canvas for text measurement verification
- No build tools, bundlers, or transpilers used in spikes
