---
name: sw-cache-bust-verify
description: Remind/verify service-worker update + hard reload before judging live builds.
---

# Service Worker Cache Bust Verify

Verify that service workers are updated and the browser performs a hard reload before judging live builds. Stale service workers can serve cached versions of canvas scenes, masking visual defects.

## Usage

Invoke as `sw-cache-bust-verify`. This skill reminds you to verify service worker state before visual QA.

## Service Worker Check

Before judging live builds at 393x852 DPR=3:

1. **Check service worker registration**
   - Open DevTools → Application → Service Workers
   - Verify the active service worker matches the current build
   - Look for "activating" or "redundant" workers that may serve stale code

2. **Unregister stale service workers**
   ```javascript
   // In DevTools console:
   navigator.serviceWorker.getRegistrations().then(regs => {
     regs.forEach(reg => reg.unregister());
   });
   ```

3. **Hard reload**
   - Chrome/Edge: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
   - Firefox: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
   - Or: Hold Ctrl/Cmd and click the reload button

4. **Verify clean state**
   - Confirm no console errors related to service worker
   - Confirm canvas scenes render current code (not cached)
   - Confirm version number in footer matches expected build

## When to Run

Run `sw-cache-bust-verify` before:
- Visual QA at any DPR/viewport
- Comparing before/after screenshots
- Signing off on UI defect fixes
- Declaring a build "ready for production"

## Integration

Run after `safe-canvas-scene-patch` and before final visual sign-off.
