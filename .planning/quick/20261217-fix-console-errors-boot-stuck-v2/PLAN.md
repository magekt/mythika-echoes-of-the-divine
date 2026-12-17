---
slug: fix-desktop-console-errors-boot-stuck-v2
created: 2026-12-17
status: in-progress
description: Fix desktop console errors and boot issues: SW registration 404, ERR_NETWORK_CHANGED for assets, AudioContext not allowed to start, 98% loading boot stuck, Tap anywhere button visible before class selection, UI/UX improvements, Travel button visual issues
---

# Quick Task: Fix Desktop Console Errors and Boot Issues

## Goal
Fix console errors and boot issues reported on Desktop view:

1. **98% Loading boot stuck** - Game loads over loading screen
2. **SW registration 404** - `sw.js` not found at `https://magekt.github.io/sw.js`
3. **ERR_NETWORK_CHANGED** for many assets (src/engine/*.js, src/data/*.js, src/scenes/*.js)
4. **AudioContext not allowed to start** - Needs user gesture
5. **Loading Screen White background** - Poor visibility
6. **Game screen scrolls** - Should not scroll
7. **UI/UX Improvements** - EXP Minima and Dragon Sword UI inspiration
8. **Travel button visual issues** - Line through middle, poor contrast, values not visible

## Tasks
- [ ] Fix analytics.js beacon to not block boot
- [ ] Fix Service Worker registration 404
- [ ] Fix ERR_NETWORK_CHANGED for asset loading
- [ ] Fix AudioContext not allowed to start
- [ ] Fix Loading screen visibility
- [ ] Fix game screen scrolling
- [ ] Fix "Tap anywhere" button visibility
- [ ] Improve UI/UX - EXP Minima and Dragon Sword inspiration
- [ ] Fix Travel button visibility/contrast
- [ ] Verify all fixes work at http://localhost:3000/
