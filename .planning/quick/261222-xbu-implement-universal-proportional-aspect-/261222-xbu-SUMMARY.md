---
phase: 261222-xbu-implement-universal-proportional-aspect
plan: 01
subsystem: ui
tags: [css, dpr, canvas, aspect-ratio, viewport, game-loop]

# Dependency graph
requires:
  - phase: master (current)
    provides: index.html, styles/game.css, src/engine/game.js, src/engine/viewport.js, src/engine/input.js
provides:
  - CSS #game-container locked to aspect-ratio 400/800 with width min(100vw, calc(100vh * 400/800))
  - Fixed logical coordinate space G.W=400, G.H=800 (was H:720)
  - DESIGN_W/DESIGN_H constants (400/800) in game.js
  - fitGame() rewritten: CSS owns proportional display sizing, JS owns DPR backing store only
  - DPR backing store via initDprBacking(DESIGN_W, DESIGN_H, dpr) capped at dpr 3
affects:
  - src/engine/input.js (pointer normalization into 400x800 logical space — unchanged, already correct)
  - All scenes rendering with G.W/G.H logical coordinates
  - src/engine/viewport.js computeViewportDims (kept for backward compatibility, now unused by fitGame)

# Tech tracking
tech-stack:
  added: []
  patterns: ["CSS aspect-ratio + min() proportional container sizing", "Fixed logical canvas space with DPR backing store via ctx.setTransform(dpr, ...)"]

key-files:
  created: []
  modified:
    - index.html - inline <style>: body flexbox centering; #game-container aspect-ratio 400/800 + proportional width + card styling
    - styles/game.css - #game-container width min(100vw, calc(100vh * 400/800)) + aspect-ratio 400/800; removed max-width/max-height
    - src/engine/game.js - DESIGN_W/DESIGN_H constants; G.H 720->800; fitGame() rewritten (no adaptive viewport, fixed logical space, DPR backing guarded by G._lastFit)
    - src/engine/viewport.js - unchanged (initDprBacking already accepts W/H/dpr)
    - src/engine/input.js - unchanged (pointer normalization already correct into 400x800 logical space)

key-decisions:
  - "CSS owns proportional display sizing (#game-container aspect-ratio 400/800); JS owns only DPR backing store — clean separation per plan key_links pattern"
  - "G.H changed 720 -> 800 to lock universal 400:800 logical coordinate space on all viewports"
  - "viewport.js left unchanged — initDprBacking(canvas, W, H, dpr) already parameterized; computeViewportDims kept for backward compatibility"
  - "input.js left unchanged — (clientX - r.left) * (G.W / r.width) already normalizes into fixed 400x800 logical space"

patterns-established:
  - "fitGame() never modifies G.W/G.H; they are hard-fixed to DESIGN_W/DESIGN_H"
  - "Canvas realloc only when dpr changes (guarded by G._lastFit), preventing per-event realloc on resize bursts"
  - "DPR capped at 3; backing store = DESIGN_W*dpr x DESIGN_H*dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)"

requirements-completed: []  # plan frontmatter requirements: []

# Metrics
duration: ~35min
completed: 2026-12-23

---

# Phase 261222-xbu-implement-universal-proportional-aspect Plan 01 Summary

**Universal 400:800 logical canvas with CSS proportional display scaling and DPR backing store — zero regression across all 7 smoke profiles.**

## Performance

- **Duration:** ~35 min
- **Started:** 2026-12-23T00:00:00Z
- **Completed:** 2026-12-23
- **Tasks:** 2/2 complete
- **Files modified:** 3 (index.html, styles/game.css, src/engine/game.js)

## Accomplishments

- Layer A: index.html inline <style> body flexbox centering (min-height 100vh/100dvh); #game-container aspect-ratio 400/800 with width min(100vw, calc(100vh * 400/800)) plus card styling (border/shadow/background/border-radius/box-sizing)
- Layer A: styles/game.css #game-container width min(100vw, calc(100vh * 400/800)) + aspect-ratio 400/800; removed conflicting max-width/max-height constraints
- Layer B: DESIGN_W=400/DESIGN_H=800 constants; G.W=400, G.H=800 fixed (never changed by fitGame)
- Layer B: fitGame() rewritten — removed computeViewportDims call, phone/desktop split, CSS transform scaling, fill-class toggling; DPR backing via initDprBacking(DESIGN_W, DESIGN_H, dpr) guarded by G._lastFit
- input.js confirmed unchanged — pointer normalization into (400, 800) logical space already correct

## task Commits

Each task was committed atomically:

1. **task 1: Layer A — CSS container proportional scaling (index.html + styles/game.css)** - `418d93a` (feat)
2. **task 2: Layer B — Fixed logical canvas + DPR backing (game.js + viewport.js)** - `63923aa` (feat)

## Files Created/Modified

- `index.html` - inline CSS body flexbox centering + #game-container aspect-ratio/proportional width/card styling
- `styles/game.css` - external CSS #game-container matching inline styling (consistency, not loaded at runtime)
- `src/engine/game.js` - DESIGN_W/DESIGN_H constants, G.H 720->800, fitGame() rewrite
- `src/engine/viewport.js` - unchanged (initDprBacking already parameterized)
- `src/engine/input.js` - unchanged (pointer normalization already correct)

## Decisions Made

None - followed plan as specified.

## Deviations from Plan

None - plan executed exactly as written.

## Stub Tracking

None - no stubs introduced; all rendering flows through the fixed 400x800 logical coordinate space.

## Threat Flags

None - no new network endpoints, auth paths, file access patterns, or schema changes introduced; CSS container ↔ canvas backing store trust boundary handled by fixed aspect-ratio + DPR setTransform.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

All verification green:
- node --check src/engine/game.js and viewport.js: pass
- git diff --check: pass (no whitespace errors)
- ./tools/check_ui_invariants.sh: all checks passed (115 files, 32 system scripts)
- SMOKE_PORT=3001 ./tools/run_smoke.sh: PASS — 0 console errors, 0 page errors, 0 scene misses across 7 DPR/viewport profiles (desktop-1x/2x, phone-sm/md/pro-lg-2x/3x, phone-land-3x)
- Protected tests untouched (byte-identical): beast_hearts.test.js, travel_map_perf.test.js, welcome_transition.test.js

Both commits pushed non-force to origin/master (418d93a, 63923aa).

---

## Self-Check: PASSED

- Created files exist: 261222-xbu-SUMMARY.md (FOUND)
- Commits exist: 418d93a (FOUND), 63923aa (FOUND)
- All commits pushed non-force to origin/master (master == origin/master == 63923aa)

*Phase: 261222-xbu-implement-universal-proportional-aspect*
*Completed: 2026-12-23*
