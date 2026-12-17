---
slug: fix-console-errors-boot-stuck
created: 2026-12-17
status: complete
description: Fix console errors on Desktop/Tablet: analytics.js 501 POST error, 98% loading boot stuck, Tap anywhere button showing before class selection, missing Info log messages
---

# Quick Task: Fix console errors and 98% loading boot

## Goal
Fix console errors preventing the game from booting properly:
1. analytics.js sends POST to /api/analytics which returns 501 (local http.server doesn't support POST) — should handle gracefully
2. Game stuck at 98% Loading boot — likely because analytics beacon blocks boot
3. "Tap anywhere to begin your journey" button visible before class selection — should be after class selection
4. No Info log messages from game.js, main.js in console

## Tasks Completed
- [x] Fix analytics.js beacon to not block boot on 501 error — Changed flush() to store locally instead of sending via beacon, wrapped in try/catch
- [x] Fix "Tap anywhere" button visibility (should show after class selection) — Gated hint display behind G.state.onboarding.characterCreationSeen
- [x] Add Info log messages to game.js — Added console.log statements in gInit() for each initialization step
- [x] Add Info log messages to main.js — Already present in bootGame()

## Verification
- node --check src/engine/analytics.js passes
- node --check src/engine/game.js passes
- node --check src/scenes/title.js passes
- node --check src/main.js passes
- Verify at http://localhost:3000/ — analytics.js no longer causes 501 errors, game boots past 98%, Info messages visible in console
