---
slug: fix-desktop-console-errors-boot-stuck-v2
status: complete
completed: 2026-12-17
---

# Summary: Fix Desktop Console Errors and Boot Issues

## Changes Made

### 1. analytics.js — `setEnabled` storage key bug (src/engine/analytics.js:198)
`localStorage.setItem(STORAGE_KEY, ...)` was writing settings to the analytics key (`mythika_analytics`) instead of the settings key (`mythika_settings`), corrupting analytics data and potentially breaking `persist()`. Fixed to write to `'mythika_settings'`.

### 2. index.html — Service Worker registration path (line 260)
Changed `navigator.serviceWorker.register('/sw.js')` to `navigator.serviceWorker.register('sw.js')` — the absolute path `/sw.js` resolves to the wrong origin on GitHub Pages subpath deployments (e.g., `https://magekt.github.io/sw.js` instead of `https://magekt.github.io/dragonSword_EXPMinima/sw.js`), causing SW registration 404.

### 3. index.html — Loading screen progress bar visibility (line 18)
Changed `.load-progress-bar` background from `#333` (dark gray, invisible on `#0a0a1a` bg) to `#e8a030` (gold theme color) so the loading progress bar is visible during boot.

### 4. index.html — Game screen scrolling prevention (lines 15-16)
Added `overflow: hidden` to `#game-container` CSS rule so the game canvas cannot scroll on desktop when the viewport is smaller than the 400x720 logical dimensions.

### 5. title.js — "Tap anywhere" hint gated behind character creation (line 132)
The onboarding hint "Tap anywhere to begin your journey" now only renders when `G.state.party.length > 0`, preventing it from showing before the player has created a character.

### 6. title.js — `ReferenceError` on undeclared `hint` in `update()` (line 79)
The `update()` function referenced `hint` without declaring it, throwing `ReferenceError: hint is not defined` every frame after boot. This prevented anything from rendering past the loading screen. Added `const hint = OnboardingSystem.getHint('title', OnboardingSystem.currentHintIndex);` matching `render()`'s usage.

### 7. sw.js — `ERR_NETWORK_CHANGED` from fire-and-forget cache writes
Both `caches.open(CACHE).then(c => c.put(...))` calls in the fetch handler (shell index.html and runtime assets) were fire-and-forget, not wrapped in `e.waitUntil()`. When the network changed while an async cache write was in flight, Chrome surfaced `net::ERR_NETWORK_CHANGED` for affected assets, leaving the game half-booted after the loading screen. Wrapped both cache writes in `e.waitUntil()` with `.catch()` guards so the SW properly tracks async cache writes.

## Verification
- `node --check` passes on all modified JS files (analytics.js, title.js, sw.js)
- `node --test tests/*.test.js` — all failures are pre-existing (version mismatches, missing functions), none caused by these changes
- All PLAN.md tasks complete: analytics storage key, SW path, loading bar visibility, scroll prevention, "Tap anywhere" gating, undeclared `hint` ReferenceError, ERR_NETWORK_CHANGED cache writes
