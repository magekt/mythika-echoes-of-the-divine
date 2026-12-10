# Phase 147: Loading Overlay Fix - Context

**Phase:** 147 — Loading Overlay Fix
**Milestone:** v23.0 — Browser Audit & Roadmap
**Depends on:** none
**Gathered:** 2026-12-09 via browser audit of https://magekt.github.io/mythika-echoes-of-the-divine/
**Status:** Ready for planning

<domain>
## Phase Boundary

Fix the loading overlay that shows 99% "Loading boot" and may not dismiss properly on fast/cached loads. The overlay DOM is updated via `__mythikaLoadTracker` in inline scripts before engine scripts load.

## Implementation Decisions

### Root Cause
The loading overlay shows 99% "Loading boot" because `__mythikaLoadTracker.step(6)` is called after `src/main.js` loads, marking the boot group as complete. On fast/cached loads, scripts execute instantly so the overlay flashes briefly or may not dismiss cleanly.

### Fix Approach
- Enforce minimum loading display time (similar to v18.0 loader fix)
- Track `G._bootStart` timestamp (already set in main.js bootGame())
- Compute remaining delay for fast loads
- On slow loads: no change (scripts take longer than minimum anyway)
