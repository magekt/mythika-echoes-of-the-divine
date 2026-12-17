# Spike Manifest

## Idea
Add level/timer badges inside Activity tiles (blue canvas-rendered cards in the Ashram Activities grid: Alchemy, Forge, Beasts, Farm, Fishing, Journeys) once layout collisions are cleared. Each activity card shows an icon, name label, and progress meter; badges would overlay level numbers or countdown timers inside the card without colliding with existing content.

## Requirements
- Badges must not overlap icon, name label, progress bar, or progress label within Activity cards at 393x852 dpr=3
- Badges must remain visible and legible at 360px width (narrower mobile viewport)
- Timer badges must use tabular-nums / fixed-width digits to prevent horizontal jitter on each tick
- Timer badges must hide cleanly when no timer is active
- Canvas text must stay crisp at dpr=3 without unnecessary redraw jank
- Level badges must have consistent corner padding across all 6 activity tiles
- Level badge text must contrast against the blue tile surface (R.colors.surface)
- Badge alignment must be consistent across all 6 tiles, including locked vs. unlocked states

## Spikes

| # | Name | Type | Validates | Verdict | Tags |
|---|------|------|-----------|---------|------|
| 001 | activity-badge-clearance | standard | Given an Activity tile rendered in the 3-column grid at 360px and 393px width, when a level/timer badge is overlaid in the top-right corner alongside the icon, name label, progress bar, and progress meter, then no existing element collides or overlaps. | VALIDATED | ashram, activity-tile, badge, clearance, layout |
| 002 | timer-badge-render | standard | Given an Activity tile with a countdown timer value, when the timer badge renders inside the tile using tabular-nums, then digits maintain fixed width on each tick (no horizontal jitter), the badge hides cleanly when no timer is active, and canvas text stays crisp at dpr=3 without unnecessary redraw jank. | VALIDATED | ashram, activity-tile, badge, timer, tabular-nums, dpr-3 |
| 003 | level-badge-render | standard | Given an Activity tile with a level number, when the level badge renders inside the tile, then it has consistent corner padding (8px right, 14px top), high contrast against the blue tile surface (7.70:1, WCAG AA), and consistent alignment across all 6 Activity tiles (Alchemy, Forge, Beasts, Farm, Fishing, Journeys) including locked vs. unlocked states. | VALIDATED | ashram, activity-tile, badge, level, contrast, alignment |
