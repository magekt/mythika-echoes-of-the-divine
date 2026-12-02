# Research: QA & Code Review Architecture Integration (v20.0)

## Architecture Constraints (preserved)

- Vanilla JavaScript, immediate-mode Canvas 2D, no ES modules, no bundlers
- `index.html` is synchronous, dependency-ordered script entrypoint
- `src/engine/game.js` owns `G`, rAF loop, `gScene`, `Fade`, error recovery, timing
- Logical coordinates ~400×720 with DPR-aware scaling
- Scenes implement `enter`, `update`, `render`, `leave`
- `localStorage` is canonical persistence; Firebase fully removed
- Save persistence/migrations in `src/systems/save.js`

## QA Integration Points

| Layer | QA Method | Tool |
|-------|-----------|------|
| Syntax | `node --check` per changed file | CLI |
| Unit tests | `node --test tests/*.test.js` | Node test runner |
| UI invariants | `tools/check_ui_invariants.sh` | Shell script |
| Browser boot | `tools/verify_matrix.py --budget 6000` | Python + Chrome |
| Runtime perf | `?probe` FPS probe | Browser query param |
| Input chain | `&selftest` self-test | Browser query param |
| Save compat | Legacy save fixture hydration | Node tests |

## Shipping Architecture

- Single branch `feat/v11-combat-damage-fx` ahead of origin
- Conventional commit messages used throughout history
- Push target: origin master (user-specified)
