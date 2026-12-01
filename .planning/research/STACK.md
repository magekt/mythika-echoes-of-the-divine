# Research: QA & Ship Stack (v18.0)

## Existing QA Tooling (do not add new dependencies)

| Tool | Purpose | Location |
|------|---------|----------|
| `node --test tests/*.test.js` | Full Node test suite (763 tests, 0 fail) | Root |
| `node --check <file>` | Syntax check individual JS files | Root |
| `tools/check_ui_invariants.sh` | UI/script-loading invariants gate | tools/ |
| `tools/verify_matrix.py --budget 6000` | Headless Chrome boot matrix (3 profiles: desktop, phone, phone-land) | tools/ |
| `?probe` query param | Boot-total profiling / FPS probe | index.html |
| `&selftest` query param | Input-chain self-test | index.html |
| `git` | Version control, commit, push | System |

## Git State (pre-milestone)

- Branch: `feat/v11-combat-damage-fx`
- Ahead of origin by 162 commits (unpublished)
- Working tree: clean
- Last commit: `7defd1e feat(v17.5): archive milestone v17.5 Deferred Evidence Walkthroughs`

## No New Stack Required

This milestone is QA + ship, not feature development. No npm packages, bundlers, frameworks, or new tooling needed. All verification uses existing tooling.
