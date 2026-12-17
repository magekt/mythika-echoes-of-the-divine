---
slug: fix-analytics-boot-block
created: 2026-12-17
status: in-progress
description: Fix analytics.js beacon causing 98% loading boot, ERR_NETWORK_CHANGED errors, and missing Info messages
---

# Quick Task: Fix console errors and 98% loading boot (v2)

## Goal
Fix remaining console errors and boot issue:
1. analytics.js beacon causes 98% loading boot - make flush() non-blocking
2. ERR_NETWORK_CHANGED errors for many assets - server may be overwhelmed
3. "Tap anywhere to begin" button visible before class selection
4. No Info messages from game.js/main.js

## Tasks
- [ ] Make analytics.js flush() non-blocking and resilient to network errors
- [ ] Ensure Analytics.init() doesn't block game boot
- [ ] Fix "Tap anywhere" button visibility timing
- [ ] Add Info log messages to game.js and main.js
- [ ] Verify all fixes work at http://localhost:3000/
