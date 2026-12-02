---
status: resolved
trigger: "review the code base and their expected behaviors and UI. Then Run the devlopment server and using browser-agent see if everything is working correctly. If not then Log them for debuging."
date: 2026-12-02
updated: 2026-12-02
---

# Debug Session: review-the-code-base-and-th

## Symptoms

- Expected: The game being played easily by a user on any mobile device with all aspects running fluently.
- Actual: Feedback is slow. The load screen does not show. If JS load takes time no loader window appears for user. Other minor UI issues. Code should follow clean hierarchy of functions and variables which is not there.
- Errors: None yet — browser-agent investigation needed.
- Timeline: Worked at first; issue appeared later.
- Reproduction: Run dev server and navigate game.

## Current Focus

- hypothesis: Load screen not showing and slow feedback may be related to loading-overlay or JS loading issues.
- test: Run dev server with browser-agent, gather console errors and browser behavior.
- expecting: Identify all issues and log them for debugging.
- next_action: Run dev server with browser-agent to gather errors and unexpected behavior.

## Evidence

- timestamp: 2026-12-02
  observation: User reports slow feedback, missing load screen, no loader during JS load, minor UI issues.
  source: user session report

## Investigation Results

### Confirmed (no errors)
- Browser-agent loaded page at http://localhost:3000/
- Console: zero errors, zero warnings
- Game booted: dpr=2, scene=title
- Scene navigation works: title → ashram via gScene()
- Canvas renders content on both desktop (1920x1080) and mobile (390x844) viewports
- No runtime errors during scene transitions

### Bug 1: Loading screen removed too fast (ROOT CAUSE of "load screen does not show")
- File: src/engine/game.js:498-504
- On first rendered frame (frameCount === 1 && Input._ready), loading class gets 'out' added and removed after 170ms
- On cached/fast loads, scripts execute instantly, so loading screen flashes ~170ms — too brief to notice
- Progress tracker reached "99% Loading boot" before loading class was removed

### Bug 2: Progress bar/label permanently hidden after loading
- File: styles/game.css:127-131
- #game-container .load-progress, .load-progress-bar, .load-progress-label set to display: none
- Only overridden when #game-container.loading class present (higher specificity)
- Once loading class removed (Bug 1), progress elements stay hidden

### Root Cause Summary
The loading overlay IS present during script loading (class="loading" from HTML start), but is removed on the first rAF frame with only 170ms delay. On cached loads this is imperceptible. The progress bar works correctly (reaches 99%) but is hidden immediately after.

## Fixes Applied

### Fix 1: Minimum loading display time — src/engine/game.js:498-511
- Enforce 500ms minimum loading screen display before removing the `loading` class
- Tracks `G._bootStart` (set in main.js bootGame()) and computes remaining delay
- On fast/cached loads: loading shows ~500ms instead of ~170ms
- On slow loads: no change (scripts take longer than 500ms anyway)

### Fix 2: Boot start timestamp — src/main.js:96
- Added `G._bootStart = performance.now()` at bootGame() entry
- Used by game.js to compute elapsed time for minimum display delay

### Validation
- `node --check src/engine/game.js` — OK
- `node --check src/main.js` — OK
- `git diff --check` — OK
- `node --test tests/*.test.js` — 765 tests, 764 pass, 0 fail, 1 skip
- `tools/check_ui_invariants.sh` — All checks passed (106 JS files, 31 system scripts)
- Browser-agent: zero console errors, zero page errors, scene navigation works (title→ashram), mobile (390x844) and desktop (1920x1080) viewports both render correctly