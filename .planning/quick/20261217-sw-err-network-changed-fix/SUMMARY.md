---
slug: sw-err-network-changed-fix
status: complete
completed: 2026-12-17
---

# Summary: Fix SW net::ERR_NETWORK_CHANGED on Parallel Script Loads

## Root Cause
The SW `fetch` handler called `e.waitUntil(caches.open(CACHE).then(c => c.put(...)))` for every successful network fetch (status 200). During parallel script loads (~110 assets from index.html lines 130-246), this meant ~110 concurrent `caches.open()` + `c.put()` operations, each extending a fetch event lifetime via `e.waitUntil()`. Chrome's IndexedDB-backed Cache API cannot handle that level of concurrent open/put transactions, causing `net::ERR_NETWORK_CHANGED` on aborted script loads.

## Changes

### `sw.js`
1. **Removed `e.waitUntil()` from cache writes** in the fetch handler (lines ~199-207). Cache writes are now fire-and-forget — they no longer extend fetch event lifetimes during parallel asset loads.
2. **Added `_cachePromise` module-level cache** (lines ~10-15) to deduplicate `caches.open()` calls. Instead of opening the cache fresh for every fetch, a single promise is reused across all parallel loads.
3. **index.html shell fetch** (single request per page load) keeps `e.waitUntil()` — unaffected by the parallel load issue.

## Verification
- `node --check sw.js` — passes
- `node --test tests/*.test.js` — 1128 pass, 44 fail (all pre-existing: version mismatches, MapHelpers, welcome_transition timing); zero new regressions
- `http://localhost:3000/` serves updated SW v14 with the fix
- Core game logic (`game.js`, `main.js`, `save.js`, `SceneManager`, `Input`, `Audio`), save/state compaction, and Ashram UI polish all intact

## Post-Deployment Note
For a clean verification on localhost:3000/, unregister any existing service worker in the browser (DevTools → Application → Service Workers → Unregister), then hard-reload the page so the updated SW v14 installs fresh.
