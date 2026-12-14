---
phase: 169-error-boundaries-graceful-degradation
plan: 03
type: execute
subsystem: error-handling
tags:
  - error-boundary
  - error-reporter
  - analytics
  - console-formatting
  - graceful-degradation
dependency_graph:
  requires:
    - 169-01
    - 169-02
  provides:
    - ErrorReporter
    - centralized-error-capture
  affects:
    - src/engine/errorReporter.js
    - src/ui/errorBoundary.js
    - src/engine/game.js
tech_stack:
  added:
    - ErrorReporter module (new)
  patterns:
    - singleton error capture
    - structured console logging
    - analytics queue with batch flush
    - state sanitization
key_files:
  created:
    - src/engine/errorReporter.js
  modified:
    - src/ui/errorBoundary.js
    - src/engine/game.js
    - index.html
decisions:
  - "ErrorReporter.capture() called from ErrorBoundary.componentDidCatch for scene lifecycle errors"
  - "ErrorReporter.capture() called from gLoop watchdog for game loop errors"
  - "ErrorReporter.capture() called from safeEnter for scene enter errors"
  - "ErrorReporter.capture() called from _showLazyLoadErrorFallback for lazy load errors"
  - "Queue capped at 100 entries to prevent memory exhaustion (T-169-17)"
  - "sanitizeState() strips functions, circular refs, and large objects from gameState (T-169-16)"
  - "Analytics disabled by default; endpoint not configured in this phase (T-169-18)"
metrics:
  duration: "~45 minutes"
  completed_date: "2026-12-14"
---

# Phase 169 Plan 03: Error Reporter & Integration Summary

## One-Liner
Centralized ErrorReporter with structured capture, color-coded console groups, analytics queue, and integration into ErrorBoundary (Plan 01) and lazy load handler (Plan 02).

---

## Changes Made

### 1. Created `src/engine/errorReporter.js` (New Module)

**ErrorReporter** — Singleton module exported as global `ErrorReporter` with:

| Method | Description |
|--------|-------------|
| `capture(error, context)` | Central error capture returning structured report with timestamp, error, stack, context, userAgent, URL |
| `logToConsole(report)` | Color-coded grouped console output using `console.group` |
| `sanitizeState(state)` | Removes circular refs, functions, large objects; filters to gameplay-relevant fields |
| `flush()` | Sends queued errors to analytics endpoint (placeholder), clears queue on success |
| `setAnalyticsEnabled(bool)` | Toggles queue behavior; doesn't clear existing queue |
| `clearQueue()` | Clears the internal queue |
| `getQueue()` / `getQueueLength()` | Inspect queue for testing |

**Structured Report Format:**
```javascript
{
  timestamp: Date.now(),
  isoTime: new Date().toISOString(),
  error: error.message,
  stack: error.stack,
  name: error.name,
  context: { scene, userAction, gameState, phase },
  userAgent: navigator.userAgent,
  url: window.location.href
}
```

**Console Output:** Grouped, color-coded (error=red, info=blue, dim=gray) with collapsible stack traces.

**Queue:** Capped at 100 entries (oldest dropped when full) per threat model T-169-17.

---

### 2. Updated `src/ui/errorBoundary.js`

**`componentDidCatch` now calls `ErrorReporter.capture()`:**
```javascript
ErrorReporter.capture(error, {
  scene: sceneName,
  userAction: 'scene-lifecycle',
  gameState: G.state,
  phase: 'scene-render'
});
```

This ensures all scene lifecycle errors (enter, update, render, leave) flow through centralized capture with consistent structure.

---

### 3. Updated `src/engine/game.js`

**Three integration points:**

1. **`gLoop` watchdog** (line ~557): Game loop errors reported with phase `'game-loop'`
2. **`safeEnter` function** (line ~767): Scene enter errors reported with phase `'scene-enter'`
3. **`_showLazyLoadErrorFallback`** (line ~953): Lazy load errors reported with phase `'lazy-load'`

All use defensive `typeof ErrorReporter !== 'undefined'` checks.

---

### 4. Updated `index.html`

Added `<script src="src/engine/errorReporter.js"></script>` before `game.js` in the engine group.
Updated load tracker: TOTAL=113, engine cumDone=17.

---

## Verification Results

| Check | Result |
|-------|--------|
| `node --check src/engine/errorReporter.js` | ✅ Pass |
| `node --check src/ui/errorBoundary.js` | ✅ Pass |
| `node --check src/engine/game.js` | ✅ Pass |
| `node --test tests/errorReporter.test.js` | ✅ 12/12 pass |
| `node --test tests/errorBoundary.test.js` | ✅ 16/16 pass |
| `grep -n "ErrorReporter.capture"` | ✅ 6 calls found |
| `tools/check_ui_invariants.sh` | ✅ All checks passed |

---

## Threat Model Compliance

| Threat ID | Mitigation | Status |
|-----------|------------|--------|
| T-169-13 (Spoofing) | `capture()` only called from internal code paths | ✅ |
| T-169-14 (Tampering) | Queue internal; `flush()` validates before send | ✅ |
| T-169-15 (Repudiation) | All known error paths wired; console.group ensures visibility | ✅ |
| T-169-16 (Info Disclosure) | `sanitizeState()` strips sensitive data | ✅ |
| T-169-17 (DoS) | Queue capped at 100 entries | ✅ |
| T-169-18 (EoP) | Analytics disabled by default | ✅ |

---

## Deviations from Plan

### Auto-fixed Issues

**1. Rule 2 - Missing `clearQueue()` method**
- **Found during:** Test execution (TDD cycle)
- **Issue:** Tests needed to clear queue between test cases but no public method existed
- **Fix:** Added `clearQueue()` method to ErrorReporter
- **Files modified:** `src/engine/errorReporter.js`
- **Commit:** Included in ErrorReporter creation

**2. Rule 2 - `setAnalyticsEnabled(false)` clearing queue**
- **Found during:** Test execution
- **Issue:** Original implementation cleared queue when disabling analytics, but tests expected queue to persist
- **Fix:** Changed to only stop adding new entries, preserving existing queue
- **Files modified:** `src/engine/errorReporter.js`

**3. Rule 1 - Integration test mock scope**
- **Found during:** Test execution
- **Issue:** Integration test describe block didn't inherit console mocks from parent
- **Fix:** Added dedicated mock setup in integration test `before()` hook
- **Files modified:** `tests/errorReporter.test.js`

---

## Success Criteria Met

- ✅ `src/engine/errorReporter.js` created with capture, logToConsole, flush, setAnalyticsEnabled
- ✅ ErrorBoundary.componentDidCatch calls ErrorReporter.capture with scene context
- ✅ Lazy load error handler calls ErrorReporter.capture with phase: 'lazy-load'
- ✅ Console output is grouped, color-coded, includes timestamp, error, stack, context, userAgent
- ✅ Queue accumulates errors when analyticsEnabled=true; flush() sends and clears
- ✅ No PII in logged gameState (sanitized via sanitizeState)

---

## Files Changed

| File | Status | Lines |
|------|--------|-------|
| src/engine/errorReporter.js | Created | ~180 |
| src/ui/errorBoundary.js | Modified | +15 |
| src/engine/game.js | Modified | +25 |
| index.html | Modified | +2 |
| tests/errorReporter.test.js | Created | ~300 |

---

## Next Steps

Plan 04 (Recovery Flows) will:
1. Create `src/engine/recovery.js` with auto-recovery patterns
2. Add `UI.RecoveryDialog` to `src/ui/errorBoundary.js`
3. Wire `Recovery.handleSceneError()` into error paths
4. Implement `Recovery.forceReset()` preserving meta state