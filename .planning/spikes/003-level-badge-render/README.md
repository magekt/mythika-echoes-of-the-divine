---
spike: 003
name: level-badge-render
type: standard
validates: "Given an Activity tile with a level number, when the level badge renders inside the tile, then it has consistent corner padding (8px right, 14px top), high contrast against the blue tile surface (7.70:1, WCAG AA), and consistent alignment across all 6 Activity tiles (Alchemy, Forge, Beasts, Farm, Fishing, Journeys) including locked vs. unlocked states."
verdict: VALIDATED
related: [001, 002]
tags: [ashram, activity-tile, badge, level, contrast, alignment]
---

# Spike 003: Level Badge Render

## What This Validates

Given an Activity tile with a level number, when the level badge renders inside the tile, then:
1. Corner padding is consistent (8px right, 14px top) across all 6 Activity tiles
2. Badge text (#e8a030 gold) contrasts against the blue tile surface (#1a1a30) at 7.70:1 — exceeds WCAG AA 4.5:1
3. Badge alignment is consistent across all 6 tiles (relative X = cw - 8 within each tile)
4. Locked vs. unlocked tiles use the same alignment

## Research

The Activity tile rendering code lives in `src/scenes/ashram.js` `buildMenu()` (lines ~655-740). Each card renders:

1. Left accent strip (5px wide, section color — blue #3080c8 for Activities)
2. Icon — top center, xl font
3. Name label — below icon, sm font
4. Progress bar — bottom of card
5. Progress label — small text above progress bar
6. Badge — top right, x+w-8, y+14, xs font (~12px), right-aligned

Badge text color: R.colors.gold (#e8a030)
Tile surface: R.colors.surface (#1a1a30)
Contrast ratio: 7.70:1 — exceeds WCAG AA 4.5:1 for normal text

Badge corner padding: 8px from right edge (x + cw - 8), 14px from top (y + 14) — hardcoded constants, identical across all tiles.

Locked tiles: icon and name use R.colors.textDim (dimmed), but badge still uses R.colors.gold. Alignment identical regardless of lock state.

No external dependencies — pure Canvas 2D text measurement. No context7 lookup needed.

## How to Run

Open `.planning/spikes/003-level-badge-render/index.html` in a browser. Select badge level (Lv.1 / Lv.99 / none), tile state (all unlocked / mixed / all locked), and DPR (1x/2x/3x). The canvas renders all 6 Activity tiles with badges and the results panel reports contrast ratio and alignment for each tile.

## What to Expect

- **Contrast**: Gold badge text (#e8a030) on blue surface (#1a1a30) = 7.70:1 — passes WCAG AA 4.5:1 with margin
- **Corner padding**: 8px right, 14px top — identical hardcoded values for all 6 tiles
- **Alignment**: Badge at x + cw - 8 within each tile — relative position identical across all tiles
- **Locked vs unlocked**: Same alignment, icon/name dimmed but badge stays gold
- **dpr=3**: Canvas scaled 3x, all coordinates use Math.floor() for pixel alignment

## Investigation Trail

1. Measured contrast ratio between #e8a030 (gold) and #1a1a30 (surface): 7.70:1
2. Verified corner padding constants (8px right, 14px top) are identical hardcoded values in ashram.js
3. Measured badge X position across all 6 tiles: relative X = cw - 8 = 108.3px for all tiles
4. Verified locked tiles use same badge position as unlocked tiles
5. Verified dpr=3 rendering uses integer coordinates

## Results

**VALIDATED** — All checks pass:

| Check | Result | Detail |
|-------|--------|--------|
| Contrast ratio >= 4.5:1 (WCAG AA normal text) | PASS | 7.70:1 (gold vs surface) |
| Corner padding consistent (8px right, 14px top) | PASS | Hardcoded identical values |
| Badge relative alignment consistent across all 6 tiles | PASS | cw - 8 = 108.3px for all tiles |
| Locked vs unlocked same alignment | PASS | Same position, icon/name dimmed |
| dpr=3 crisp rendering | PASS | Integer coordinates, Math.floor() alignment |

**Finding:** The badge uses R.colors.gold (#e8a030) which provides excellent contrast (7.70:1) against the blue Activities surface (#1a1a30). Even at xs font size (12px), the badge is highly legible.

**Finding:** Corner padding (8px right, 14px top) is hardcoded in ashram.js line 721-722, ensuring identical placement across all tiles regardless of content.

**Finding:** Locked tiles dim the icon and name (R.colors.textDim) but keep the badge at full gold opacity — this is a deliberate design choice that keeps the badge visible even on locked tiles.
