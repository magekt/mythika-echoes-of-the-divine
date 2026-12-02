# Research: QA & Code Review Stack (v20.0)

## Existing QA Tooling (no new dependencies)

| Tool | Purpose | Location |
|------|---------|----------|
| `node --test tests/*.test.js` | Full Node test suite | Root |
| `node --check <file>` | Syntax check individual JS files | Root |
| `tools/check_ui_invariants.sh` | UI/script-loading invariants gate | tools/ |
| `tools/verify_matrix.py --budget 6000` | Headless Chrome boot matrix (3 profiles) | tools/ |
| `?probe` query param | Boot-total profiling / FPS probe | index.html |
| `&selftest` query param | Input-chain self-test capture | index.html |
| `git` | Version control, commit, push | System |

## Git State (pre-milestone)

- Branch: `feat/v11-combat-damage-fx`
- Working tree: clean
- All 196 commits pushed to origin/master

## No New Stack Required

This milestone is QA + code review + gap analysis + UI sync. No npm packages, bundlers, frameworks, or new tooling needed. All verification uses existing tooling.
