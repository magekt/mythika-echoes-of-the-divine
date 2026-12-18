---
slug: loader-dismiss-party-crash
status: complete
completed: 2026-12-18
---

# Summary: Loader Dismiss Retry + Party-Scene `global` Crash + Tooltip Guards

## Root Causes

1. **Stranded loading overlay.** `gInit` ends with a *synchronous* `gLoop(performance.now())` first frame (game.js:543). That runs inside `gInit` (called from main.js:194) **before** main.js sets `Input._ready = true` (main.js:199). The one-shot hide gate `if (G.frameCount === 1 && Input._ready)` (game.js:713) therefore saw `Input._ready === false` on frame 1, never fired, and `frameCount` advanced past 1 — so `LoadingOverlay.hide()` was never called again. The `Loading... 0%` ring stranded over later scenes (characterCreate, party).

2. **Party-scene `ReferenceError: global is not defined`.** `heroSurface.js` referenced bare `global` at 7 sites inside `getModel` (calcHeroStats, Progression, BondSystem, R). `global` exists in Node but **not** in the browser, so `party.js:221` → `HeroSurface.renderCompact` → `setHero` → `getModel` (heroSurface.js:118) threw. `tests/hero_surface.test.js` masked it with a `global: globalThis` VM-context shim (a VM context has no `global` by default, like a browser), which is why the suite and verify_matrix stayed green.

3. **Latent tooltip non-iterable risk.** `characterCreate._signalPreviewTooltips` is assigned only in the step-1 hover branches (140/143); the `for...of` loops at update (146) and render (212) were unguarded — the same class as the already-fixed `_skillCardTooltips` (50037cd).

## Changes

- `src/engine/game.js` — hide gate → `if (!G._loaderHideDone && Input._ready) { G._loaderHideDone = true; … }`: retries every frame until Input is ready, fires exactly once. **[a2fd31b]**
- `index.html` — boot tracker `updateOverlay()` now calls `LoadingOverlay.setProgress(pct)` (guarded by `typeof`). The ring shows real parse progress once visible (main.js loads between the tracker `step(6)` calls) instead of sticking at 0%. **Legacy parse bar KEPT** as the pre-mount placeholder: `loadingOverlay.js` is a ui-group script, so retiring the bar would leave 0–87% blank — not safe. **[a2fd31b]**
- `src/ui/heroSurface.js` — bare `global` → `globalThis` (all 7 sites). **[dcb3471]**
- `tests/hero_surface.test.js` — removed the `global: globalThis` masking shim so the existing `getModel` suite is browser-faithful regression coverage. **[dcb3471]**
- `src/scenes/characterCreate.js` — guarded `_signalPreviewTooltips` iteration at update (146) and render (212) with `|| []`. **[eac26ee]**

## Verification

- `node --check` game.js / heroSurface.js / characterCreate.js — pass.
- `node --test tests/*.test.js` — **1176 tests, 1170 pass / 5 fail / 1 skip**. The 5 failures are the unchanged deferred ones (beast_hearts reward-paths, character_create_preview PreviewTooltip, hero_affinity_display meter, travel_map_perf culling, welcome_transition Continue-tap). `hero_surface.test.js` now **passes browser-faithfully** (no `global` shim).
- Browser-faithful VM probe: `typeof global === 'undefined'` in a context without the shim; `getModel` returns correct values via `globalThis`.
- `http.server` (PID 80853) verified serving all four fixes from disk (curl: game.js `_loaderHideDone`, heroSurface 0 bare-`global`, index.html `setProgress`, characterCreate 2 guards).

## Post-Deployment Note

The service worker is **cache-first** for JS assets (`game.js`, `heroSurface.js`, `characterCreate.js` are precached under `mythika-v26`); `index.html` is network-first. To verify on localhost:3000, **unregister the service worker** (DevTools → Application → Service Workers → Unregister) or use an incognito window, then hard-reload — otherwise the browser serves the OLD cached JS and the fixes appear not to work. A `CACHE` bump (v26 → v27) for production is a recommended follow-up; per AGENTS.md it requires fresh-worker/browser validation, so it was intentionally not made blind here.