---
slug: fix-console-errors-boot-stuck
created: 2026-12-17
status: in-progress
description: Fix console errors on Desktop/Tablet: analytics.js 501 POST error, 98% loading boot stuck, Tap anywhere button showing before class selection, missing Info log messages
---

# Quick Task: Fix console errors and 98% loading boot

## Goal
Fix the console errors preventing the game from booting properly:
1. analytics.js sends POST to /api/analytics which returns 501 (local http.server doesn't support POST) — should handle gracefully
2. Game stuck at 98% Loading boot — likely because analytics beacon blocks boot
3. "Tap anywhere to begin your journey" button visible before class selection — should be after class selection
4. No Info messages from game.js, main.js in console

## Tasks
- [ ] Fix analytics.js beacon to not block boot on 501 error
- [ ] Fix "Tap anywhere" button visibility (should show after class selection)
- [ ] Add Info log messages to game.js and main.js
- [ ] Verify all fixes work at http://localhost:3000/
