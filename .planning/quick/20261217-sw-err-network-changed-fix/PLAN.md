---
slug: sw-err-network-changed-fix
created: 2026-12-17
status: in-progress
description: Fix net::ERR_NETWORK_CHANGED during parallel script loads by removing e.waitUntil() from SW fetch handler cache writes and deduplicating caches.open() calls.
---

# Quick Task: Fix SW net::ERR_NETWORK_CHANGED on Parallel Script Loads

## Goal
Fix `net::ERR_NETWORK_CHANGED` errors during bursts of parallel script loads (index.html lines 130-246, ~110 assets) on http://localhost:3000/.

## Root Cause
The SW `fetch` handler called `e.waitUntil(caches.open(CACHE).then(c => c.put(...)))` for every successful network fetch (status 200). During parallel script loads, ~110 concurrent `caches.open()` + `c.put()` calls extended too many fetch event lifetimes via `waitUntil`. Chrome's IndexedDB-backed Cache API chokes on this concurrency, surfacing `net::ERR_NETWORK_CHANGED`.

## Fix
- `sw.js`: Removed `e.waitUntil()` from cache writes in the `fetch` handler — cache writes are now fire-and-forget.
- `sw.js`: Added module-level `_cachePromise` to deduplicate `caches.open()` calls (avoids repeated IndexedDB open transactions).
- `index.html` shell fetch (single request per page load) keeps `e.waitUntil()` — unaffected by parallel load issue.

## Files Modified
- `sw.js` — Fire-and-forget cache writes, `_cachePromise` deduplication

## Verification
- `node --check sw.js` passes
- `node --test tests/*.test.js`: 1128 pass, 44 fail (all pre-existing, no new regressions)
- `http://localhost:3000/` serves updated SW v14
- All game logic, save/compaction, audio, input, boot, and Ashram UI polish intact
