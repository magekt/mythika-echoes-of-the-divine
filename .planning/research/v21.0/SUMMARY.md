# Research Summary: QA & Code Review (v21.0)

## Stack Additions
None required. All QA tooling already exists:
- `node --test` suite
- `tools/check_ui_invariants.sh`
- `tools/verify_matrix.py --budget 6000` (3 Chrome profiles)
- `?probe` / `&selftest` browser query params
- `git` for commit and push

## Feature Table Stakes
- Node suite green
- UI invariants: clean
- Browser boot matrix: 3/3 profiles clean
- FPS probe: ≥30fps
- Zero Firebase references in `src/`
- Zero stale version displays
- Git working tree clean
- Push to origin/master

## Differentiators (optional)
- Full 26-scene manual browser walkthrough
- All 5 viewport sizes tested
- Pace recommendation document
- Gap remediation plan with prioritization

## Watch Out For
- Unpublished commits — review before committing
- Push target is `master` (user-specified)
- Confirm browser boot passes before pushing
- Confirm FPS ≥30fps before pushing
- `git status` clean after ship
- Bug fixes don't introduce regressions (re-run tests)
- UI changes cover all previous updates (loading overlay, touch targets, reduced motion)

## Integration Points
- QA gates run before any commit
- Browser matrix is the final gate before ship
- All existing architecture constraints preserved (vanilla JS, Canvas 2D, localStorage)
- UI changes must be consistent with previous v18.0/v19.0/v20.0 updates
