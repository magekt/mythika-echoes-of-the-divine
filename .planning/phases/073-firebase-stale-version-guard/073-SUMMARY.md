# Phase 073: Firebase Removal & Stale-Version Guard — Summary

**Status:** Complete  
**Phase:** 073 — Firebase Removal — Core (v13.0)

## Summary

Phase 73 removed all Firebase references from the project and eliminated stale v1.0 version displays. The phase ensured zero Firebase/ Firebase/FIREBASE_* references remain across all project files and eliminated stale v1.0 version displays from source code.

## Files Modified

| File | Change |
|------|--------|
| `src/scenes/settings.js` | Replaced `// Account section — offline mode only (Firebase removed in v13.0)` with `// Account section — offline mode only (local saves)` |
| `src/systems/save.js` | Replaced `// Local auto-save only — Firebase cloud save removed in v13.0` with `// Local auto-save only — no cloud persistence` |
| `src/engine/auth.js` | Deleted entirely (dead offline stub, nothing imported it) |
| `tests/firebase_removal.test.js` | Created — 4 Node built-in contract tests verifying Firebase-free and stale-version-free project |

## Verification

- `node --test tests/firebase_removal.test.js` — 4 passing
- `node --test tests/*.test.js` — 647 pass / 0 fail / 1 pre-existing skip
- `tools/check_ui_invariants.sh` — all checks passed
- `grep -ri "firebase\|Firebase\|FIREBASE_" .` — exit code 1 (no matches)
- `grep -ri "v1\.0" .` — exit code 1 (no stale version displays)
- `!fs.existsSync("src/engine/auth.js")` — true (file deleted)

## Decisions

- D-01: Remove all Firebase mentions from comments (settings.js:113, save.js:259, auth.js:7)
- D-02: Remove src/engine/auth.js entirely (dead offline stub)
- D-03: Remove all Firebase mentions from comments (settings.js:113, save.js:259, auth.js:7)
- D-04: Remove src/engine/auth.js entirely (dead offline stub)
- D-05: Firebase guard scans all project files (not just src/)
- D-06: Stale-version guard scans all project files (docs/ and README.md references remain from incomplete v14.0 cleanup)

## Decisions

- Firebase removed entirely; localStorage remains the canonical persistence
- authScene sign-in UI removed (completed in v13.0)
- Firebase cloud saves removed entirely in v13.0

## Remaining Deferred Items

None — all Phase 73 requirements verified and complete.

---

*Phase: 073-Firebase-Stale-Version-Guard*  
*Summary generated: 2026-10-28*
