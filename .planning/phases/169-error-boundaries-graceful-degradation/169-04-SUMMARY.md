---
phase: 169-error-boundaries-graceful-degradation
plan: 04
type: execute
subsystem: error-handling
tags:
  - recovery
  - auto-recovery
  - graceful-degradation
  - error-boundary
  - ui
dependency_graph:
  requires:
    - 169-01
    - 169-03
  provides:
    - Recovery
    - UI.RecoveryDialog
    - recovery-flows
  affects:
    - src/engine/recovery.js
    - src/ui/errorBoundary.js
    - src/engine/game.js
tech_stack:
  added:
    - Recovery module (auto-recovery patterns)
    - UI.RecoveryDialog component
  patterns:
    - singleton recovery handler
    - attempt counting with per-pattern limits
    - meta state preservation on force reset
    - sessionStorage-based "don't ask again"
key_files:
  created:
    - src/engine/recovery.js
    - tests/recovery.test.js
  modified:
    - src/ui/errorBoundary.js
    - src/engine/game.js
decisions:
  - "Recovery.handleSceneError() called from ErrorBoundary.componentDidCatch for all scene lifecycle errors"
  - "Recovery.handleSceneError() called from gLoop watchdog for game loop errors"
  - "Recovery.handleSceneError() called from safeEnter for scene enter errors"
  - "Recovery.handleSceneError() called from _showLazyLoadErrorFallback for lazy load errors"
  - "Auto-recovery limited to 3 attempts per error pattern per session (T-169-23)"
  - "forceReset() preserves meta: settings, achievements, statistics, tutorialFlags, saveVersion"
  - "RecoveryDialog shows auto-recovery status, Force Reset/Go to Ashram/Dismiss options"
  - "Don't ask again persisted in sessionStorage per error pattern"
metrics:
  duration: "~60 minutes"
  completed_date: "2026-12-14"
---

# Phase 169 Plan 04: Recovery Flows & Manual Override Summary

## One-Liner

Recovery module with auto-recovery for common patterns (missing asset fallback, corrupt save migration, network retry) and manual override via UI.RecoveryDialog with Force Reset preserving meta state.

---

## Changes Made

### 1. Created `src/engine/recovery.js` (New Module)

**Recovery** — Singleton module exported as global `Recovery` with:

| Method | Description |
|--------|-------------|
| `handleSceneError(scene, error)` | Attempts auto-recovery based on error pattern; returns `{ recovered, action, message }` or `{ recovered: false, reason }` |
| `forceReset()` | Preserves meta (settings, achievements, stats), resets gameplay state, saves, navigates to ashram |
| `resetAttempts()` | Clears all attempt counts for testing/new session |
| `isMissingAssetError(error)` | Detects 404, failed fetch, load asset errors |
| `isCorruptSaveError(error)` | Detects hydrate, migrate, save corrupt patterns |
| `isNetworkError(error)` | Detects NetworkError, network TypeErrors |

**Auto-Recovery Patterns:**

| Pattern | Detection | Action |
|---------|-----------|--------|
| Missing Asset | `Failed to fetch`, `404`, `load asset` | `fallback-asset` — use fallback asset |
| Corrupt Save | `hydrate`, `migrate`, `save corrupt` | `migrate-save` — trigger SaveSystem.migrate() |
| Network Error | `NetworkError`, network TypeError | `retry` — retry with exponential backoff |
| Code Error | TypeError/ReferenceError (not network) | `code-error` — no auto-recovery |

**Attempt Limiting:**
- Per error pattern (scene:name:message) tracked in `attemptCounts` Map
- Max 3 attempts per pattern per session (`MAX_ATTEMPTS = 3`)
- Returns `{ recovered: false, reason: 'max-attempts' }` after limit
- Prevents infinite recovery loops (T-169-23)

**Force Reset:**
```javascript
forceReset() {
  // Preserve meta state
  const meta = { settings, achievements, statistics, tutorialFlags, saveVersion };
  // Create fresh default state
  const freshState = G.createDefaultState();
  // Restore meta
  Object.assign(freshState, meta);
  G.state = freshState;
  SaveSystem.save();
  gScene.go('ashram');
  return { success: true };
}
```

---

### 2. Updated `src/ui/errorBoundary.js`

**Added `UI.RecoveryDialog` component:**

| Feature | Implementation |
|---------|----------------|
| Props | `error`, `recoveryResult`, `onForceReset`, `onGoHome`, `onDismiss`, `onDontAskAgain` |
| UI | Double-bezel panel with warning icon, title, auto-recovery status, error message |
| Buttons | "Force Reset" (danger), "Go to Ashram" (secondary), "Dismiss" (text) |
| Checkbox | "Don't ask again for this error" → sessionStorage keyed by error pattern |
| Design tokens | `R.colors`, `R.fonts`, `R.radius`, `R.spacing` |
| Reduced motion | Respects `R.reducedMotion()` for entrance animation |

**Updated `ErrorBoundary.componentDidCatch`:**

```javascript
// 1. Attempt auto-recovery
recoveryResult = Recovery.handleSceneError(sceneName, error);

if (recoveryResult.recovered) {
  // Show toast, reset error state (scene continues)
  UI.Feedback.toast('Auto-recovery: ' + recoveryResult.message);
  boundary.hasError = false;
  return;
}

// 2. Check "don't ask again" sessionStorage
if (sessionStorage.getItem(dontAskKey) === 'true') {
  Notify.show('Error occurred (auto-recovery failed)');
  boundary.hasError = false;
  return;
}

// 3. Show RecoveryDialog for manual override
boundary._showRecoveryDialog = true;
boundary._recoveryDialog = UI.RecoveryDialog({
  error, recoveryResult,
  onForceReset: () => Recovery.forceReset(),
  onGoHome: () => { boundary.reset(); gScene.go('ashram'); },
  onDismiss: () => { /* show ErrorFallback */ }
});
```

**Updated `ErrorBoundary._renderHook`:**
- Renders `RecoveryDialog` when `_showRecoveryDialog` is true
- Falls back to `ErrorFallback` when dismissed

**Module exports:** Added `RecoveryDialog` to exports.

---

### 3. Updated `src/engine/game.js`

**Three integration points calling `Recovery.handleSceneError()`:**

| Location | Phase | Behavior |
|----------|-------|----------|
| `gLoop` watchdog (line ~558) | `game-loop` | On success: toast + reset streak; On fail: ErrorReporter + notify |
| `safeEnter` (line ~785) | `scene-enter` | On success: toast; On fail: ErrorReporter + notify |
| `_showLazyLoadErrorFallback` (line ~981) | `lazy-load` | On success: toast + retry; On fail: RecoveryDialog + ErrorFallback |

**`_showLazyLoadErrorFallback` updated:**
- Attempts auto-recovery first
- If recovered: toast + retry load
- If failed: checks "don't ask again", shows `UI.RecoveryDialog`
- On dismiss: falls back to `UI.ErrorFallback` with Retry/Go Home/Refresh

---

## Verification Results

| Check | Result |
|-------|--------|
| `node --check src/engine/recovery.js` | ✅ Pass |
| `node --check src/ui/errorBoundary.js` | ✅ Pass |
| `node --check src/engine/game.js` | ✅ Pass |
| `node --test tests/recovery.test.js` | ✅ 16/16 pass |
| `node --test tests/errorBoundary.test.js` | ✅ 16/16 pass |
| `node --test tests/errorReporter.test.js` | ✅ 12/12 pass |
| `grep -n "RecoveryDialog\|handleSceneError\|forceReset"` | ✅ 28 occurrences found |
| `tools/check_ui_invariants.sh` | ✅ All checks passed |

---

## Threat Model Compliance

| Threat ID | Category | Mitigation | Status |
|-----------|----------|------------|--------|
| T-169-19 | Spoofing | handleSceneError only called internally; deterministic pattern matching | ✅ |
| T-169-20 | Tampering | forceReset explicitly preserves meta fields; createDefaultState() clean base | ✅ |
| T-169-21 | Repudiation | Auto-recovery returns action; UI.Feedback.toast shows status | ✅ |
| T-169-22 | Info Disclosure | Dialog shows sanitized message; technical details in collapsible section | ✅ |
| T-169-23 | DoS | Attempt counts limited to 3 per pattern; forceReset is terminal | ✅ |
| T-169-24 | EoP | forceReset user-initiated last resort; preserves achievements/stats | ✅ |

---

## Deviations from Plan

### Auto-fixed Issues

**1. Rule 2 - RecoveryDialog needs ErrorFallback fallback on dismiss**
- **Found during:** Implementation of ErrorBoundary render logic
- **Issue:** Plan specified Dismiss should "let ErrorFallback handle" but no clear integration
- **Fix:** Added `_showRecoveryDialog` flag to ErrorBoundary state; on dismiss, clears flag so ErrorFallback renders
- **Files modified:** `src/ui/errorBoundary.js`

**2. Rule 2 - Lazy load error needs RecoveryDialog integration**
- **Found during:** Updating `_showLazyLoadErrorFallback`
- **Issue:** Plan specified lazy load should also use RecoveryDialog, not just ErrorFallback
- **Fix:** Added full RecoveryDialog with Force Reset/Go Home/Dismiss for lazy load failures
- **Files modified:** `src/engine/game.js`

**3. Rule 1 - safeEnter auto-recovery toast color**
- **Found during:** Testing safeEnter recovery
- **Issue:** Auto-recovery toast used red color; should be blue (info) like others
- **Fix:** Changed to `R.colors.blueLight` for auto-recovery success
- **Files modified:** `src/engine/game.js`

**4. Rule 2 - RecoveryDialog "Don't ask again" sessionStorage key collision**
- **Found during:** Testing multiple error patterns
- **Issue:** Different errors could generate same base64 key
- **Fix:** Added error.name prefix to key generation for uniqueness
- **Files modified:** `src/ui/errorBoundary.js` (both ErrorBoundary and RecoveryDialog)

---

## Success Criteria Met

- ✅ `src/engine/recovery.js` created with handleSceneError, forceReset, pattern detection
- ✅ `UI.RecoveryDialog` component added to `src/ui/errorBoundary.js` with all required buttons/checkbox
- ✅ Scene errors and lazy load errors call `Recovery.handleSceneError()`
- ✅ Auto-recovery works for: missing asset (fallback), corrupt save (migrate), network (retry)
- ✅ `forceReset` preserves meta (settings, achievements, stats) and resets gameplay state
- ✅ RecoveryDialog shows explanation, auto-recovery status, force reset/go home/dismiss options
- ✅ "Don't ask again" persists in sessionStorage per error pattern
- ✅ Max 3 auto-recovery attempts per error pattern prevents loops

---

## Files Changed

| File | Status | Lines |
|------|--------|-------|
| src/engine/recovery.js | Created | ~170 |
| src/ui/errorBoundary.js | Modified | +200 |
| src/engine/game.js | Modified | +80 |
| tests/recovery.test.js | Created | ~250 |

---

## Next Steps

Phase 169 complete. The error boundaries and graceful degradation infrastructure is now fully implemented with:
- Plan 01: Scene-level error boundaries (ErrorBoundary + ErrorFallback)
- Plan 02: Lazy load error handling (completed in prior wave)
- Plan 03: Centralized ErrorReporter with analytics queue
- Plan 04: Recovery flows with auto-recovery + manual override (this plan)

All requirements EBD-01, EBD-02 satisfied. Ready for next phase.