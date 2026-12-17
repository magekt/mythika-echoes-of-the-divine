---
slug: fix-desktop-console-errors-boot-stuck-v2
created: 2026-12-17
status: in-progress
description: Fix desktop issues: SW registration 404, ERR_NETWORK_CHANGED for assets, AudioContext not allowed, 98% loading boot stuck, Loading screen white background, Game screen scrolling, Tap anywhere button visible before class selection, UI/UX improvements, Travel button visual issues
---

# Quick Task: Fix Desktop Console Errors and Boot Issues (v2)

## Goal
Fix all console errors and boot issues reported on Desktop:

1. **SW registration 404** - sw.js not found at root
2. **ERR_NETWORK_CHANGED** for multiple assets
3. **AudioContext not allowed to start** - needs user gesture
4. **98% Loading boot stuck** - LoadingOverlay.hide() not called or fails
5. **Loading screen white background** - poor visibility
6. **Game screen scrolls** - should not scroll
7. **"Tap anywhere" button visible before class selection**
8. **UI/UX improvements** - EXP Minima and Dragon Sword inspiration
9. **Travel button visual issues** - line through middle, poor contrast

## Tasks
- [ ] Fix analytics.js beacon resilience
- [ ] Fix sw.js registration and caching
- [ ] Fix LoadingOverlay.hide() to always complete
- [ ] Add loading overlay visibility improvements
- [ ] Prevent body scrolling during game
- [ ] Add Info log messages to game.js and main.js
- [ ] Fix Travel button visual contrast
- [ ] Verify all fixes work at http://localhost:3000/
