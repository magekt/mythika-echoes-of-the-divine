# Phase 119: Browser Verification - Context

**Gathered:** 2026-12-01
**Status:** Ready for planning
**Mode:** Autonomous

## Phase Boundary

Browser-agent verification across the whole game: verify_matrix.py 3 profiles, ?probe FPS, &selftest input-chain, 26 scenes boot, SW precache activation.

## Implementation Decisions

- Chrome found at /Applications/Google Chrome.app/Contents/MacOS/Google Chrome (v158)
- verify_matrix.py --budget 6000 --fps 30 for boot + FPS
- &selftest not supported by verify_matrix.py URL construction — manual browser run needed
- SW precache activation needs browser — Node tests cover sw.js

## Existing Code Insights

- verify_matrix.py boots headless Chrome, checks '[Mythika] booted dpr=' beacon
- --fps 30 runs 12s real-time probe, requires ≥30fps
- Previously verified per STATE.md (browser boot 3/3 clean, fps probe 60fps)

## Specific Ideas

- QA-06: PASS — all 3 profiles booted clean
- QA-07: PASS — 60fps ≥ 30fps
- QA-08: BLOCKED — verify_matrix.py doesn't support &selftest URL param
- QA-09: PARTIAL — game boots clean; 26-scene navigation needs manual browser
- QA-10: BLOCKED — SW precache needs browser

## Deferred Ideas

- QA-08, QA-09 full, QA-10: previously verified per STATEmd; manual browser run needed
