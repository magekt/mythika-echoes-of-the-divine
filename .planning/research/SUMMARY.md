# Research Summary: QA & Ship (v18.0)

## Stack Additions
None required. All QA tooling already exists:
- `node --test` suite (763 tests)
- `tools/check_ui_invariants.sh`
- `tools/verify_matrix.py --budget 6000` (3 Chrome profiles)
- `?probe` / `&selftest` browser query params
- `git` for commit and push

## Feature Table Stakes
- Node suite green: 763/0 pass
- UI invariants: clean
- Browser boot matrix: 3/3 profiles clean
- FPS probe: ≥30fps (baseline 60fps)
- Zero Firebase references in `src/`
- Zero stale `v1.0` version displays
- Git working tree clean
- Push to origin/master

## Differentiators (optional)
- Full 26-scene manual browser walkthrough
- All 5 viewport sizes tested
- Reduced-motion on/off comparison
- Dense-map performance profiling

## Watch Out For
- 162 unpublished commits on `feat/v11-combat-damage-fx` — review before committing
- Push target is `master` (user-specified), not the feature branch
- Confirm browser boot passes before pushing
- Confirm FPS ≥30fps before pushing
- `git status` clean after ship

## Integration Points
- QA gates run before any commit
- Browser matrix is the final gate before ship
- All existing architecture constraints preserved (vanilla JS, Canvas 2D, localStorage)
