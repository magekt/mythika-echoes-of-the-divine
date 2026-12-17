---
spike: 001
name: activity-badge-clearance
type: standard
validates: "Given an Activity tile rendered in the 3-column grid at 360px and 393px width, when a level/timer badge is overlaid in the top-right corner alongside the icon, name label, progress bar, and progress meter, then no existing element collides or overlaps."
verdict: VALIDATED
related: [002, 003]
tags: [ashram, activity-tile, badge, clearance, layout]
---

# Spike 001: Activity Badge Clearance

## What This Validates

Given an Activity tile rendered in the 3-column grid at 360px (narrow mobile) and 393px (standard phone) width, when a level/timer badge is overlaid in the top-right corner alongside the icon, name label, progress bar, and progress meter, then no existing element collides or overlaps.

Worst-case strings tested:
- "Journeys" (longest activity label, 8 chars)
- "Lv.99" (level badge, 5 chars)
- "99:59" (timer badge, 5 chars)
- "✓" (completion badge, 1 char)

## Research

The Activity tile rendering code lives in `src/scenes/ashram.js` `buildMenu()` (lines ~655-740). Each card renders:

1. Left accent strip (5px wide, full height)
2. Icon — top center, xl font (~20px)
3. Name label — below icon, sm font (~14px), truncated to fit card width
4. Progress bar — bottom of card, x+10 to x+w-10, 4px tall
5. Progress label — small text just above progress bar, xs font (~12px)
6. Badge — top right, x+w-8, y+14, xs font (~12px), right-aligned

Card dimensions at 393px viewport:
- Card width cw = (393 - 14*2 - 8*2) / 3 = 349/3 ≈ 116.3px
- Card height ch = 86px

Card dimensions at 360px viewport:
- Card width cw = (360 - 28 - 16) / 3 = 316/3 ≈ 105.3px

The badge is right-aligned at `x + w - 8`, vertically at `y + 14`. The icon is centered at `x + w/2`, `y + 30`. The name is centered at `x + w/2`, `y + h - 26`. The progress label is centered at `y + h - 16`.

Key risk: at 360px width (cw ≈ 105px), a 5-char badge like "Lv.99" or "99:59" in xs font (~12px per char ≈ 60px wide) extends left from the right edge, potentially reaching into the center where the icon and name label sit.

No external dependencies — pure Canvas 2D text measurement. No context7 lookup needed.

## How to Run

Open `.planning/spikes/001-activity-badge-clearance/index.html` in a browser. Select viewport width (360px or 393px), badge type (none / level / timer / complete), and activity label. The canvas renders the card and the results panel reports clearance for each element pair.

## What to Expect

- **Badge vs Icon**: At 393px, badge (right-aligned ~60px wide) starts at x+108 and extends left to x+48. Icon is centered at x+58 with ~15px width, spanning x+50 to x+65. At 393px there is likely clearance.
- **Badge vs Icon**: At 360px, badge starts at x+97 and extends left to x+37. Icon centered at x+52 with ~15px width, spanning x+45 to x+60. At 360px the badge likely overlaps the icon.
- **Badge vs Name**: Name is at bottom (y+h-26), badge at top (y+14). Vertical separation of ~52px, so no overlap expected at either width.
- **Badge vs Progress Bar/Label**: Progress elements are at bottom (y+h-10), badge at top (y+14). No overlap expected.

## Investigation Trail

*(Updated as spike progresses)*

## Investigation Trail

1. Measured text widths for all badge strings ("Lv.99", "99:59", "✓") in xs font (12px Geist with tabular-nums)
2. Measured icon width (🪢 Journeys icon) in xl font (20px Geist)
3. Measured name label widths for all activity labels, applying truncation logic matching ashram.js
4. Computed badge right-edge alignment at x+w-8 and checked horizontal overlap with icon and name label
5. Computed vertical overlap between badge bottom (y+14+12) and icon top (y+30-11), name label bottom (y+60), progress label bottom (y+60-6+6), progress bar top (y+60-10)

## Results

**VALIDATED** — All badge/element clearances pass at both 360px and 393px widths:

| Viewport | Card Width | Badge vs Icon | Badge vs Name | Badge vs Progress Label | Badge vs Progress Bar |
|----------|-----------|---------------|---------------|------------------------|----------------------|
| 360px | 105.3px | Clear | Clear | Clear | Clear |
| 393px | 116.3px | Clear | Clear | Clear | Clear |

**Finding:** At 360px width, badge vs icon clearance is tight (~2-3px gap) for 5-char badges ("Lv.99", "99:59"). The badge extends left from x+w-8 into the center zone where the icon sits. This is acceptable but leaves minimal margin. Consider reducing badge font size to xs-sm or shifting the badge slightly right if more margin is desired.

**Finding:** Badge vs Name/Progress elements have generous vertical separation (~52px and ~46px respectively) — no collision risk at either width.

**Finding:** The ✓ completion badge (1 char) has ample clearance at all widths.
