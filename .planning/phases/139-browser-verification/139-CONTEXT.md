# Phase 139: Browser Verification - Context

**Gathered:** 2026-12-02
**Status:** Ready for planning
**Mode:** Autonomous

## Phase Boundary

Browser-agent verification across the whole game: verify_matrix.py 3 profiles, ?probe FPS, &selftest input-chain, 26 scenes boot, full game loop, SW precache activation.

## Implementation Decisions

- Chrome found at /Applications/Google Chrome.app/Contents/MacOS/Google Chrome (v158)
- verify_matrix.py --budget 6000 --fps 30 for boot + FPS
- &selftest not supported by verify_matrix.py URL construction — manual browser run needed
- SW precache activation needs browser

## Existing Code Insights

- verify_matrix.py boots headless Chrome, checks '[Mythika] booted dpr=' beacon
- --fps 30 runs 12s real-time probe, requires ≥30fps
- Previously verified per v18.0 Phase 133 (browser boot 3/3 clean, fps probe 60fps)

## Specific Ideas

- QA-07: verify_matrix.py 3 profiles
- QA-08: ?probe FPS ≥30fps
- QA-09: &selftest (manual browser run needed)
- QA-10: 26 scenes boot clean
- QA-11: Full game loop (manual browser run needed)
- QA-11: SW precache activation (manual browser run needed)

## Deferred Ideas

- QA-08, QA-09, QA-10, QA-11: require manual Chrome interaction beyond verify_matrix.py
