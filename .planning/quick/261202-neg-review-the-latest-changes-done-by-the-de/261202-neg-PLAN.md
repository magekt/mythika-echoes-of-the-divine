---
quick_id: 261202-neg
slug: review-the-latest-changes-done-by-the-de
description: review the latest changes done by the debugger
date: 2026-12-02
status: in-progress
---

# Quick Task: review the latest changes done by the debugger

## Tasks

| # | Files | Action | Verify | Done |
|---|-------|--------|--------|------|
| 1 | `src/engine/game.js` | Review the 500ms minimum loading display time change | Loading overlay shows for ≥500ms on fast loads | |
| 2 | `src/main.js` | Review the `G._bootStart` timestamp recording | Boot start time recorded at bootGame() entry | |

## Verification

- `node --check src/engine/game.js src/main.js` — syntax check
- `git diff --check` — whitespace/check
- `node --test tests/*.test.js` — full test suite passes
- `tools/check_ui_invariants.sh` — UI invariants clean
- Browser boot: verify_matrix.py 3 profiles clean

## Context

The debugger fixed an issue where the loading overlay was removed on the first rendered frame after only a 170ms delay. On fast/cached loads, users never saw the loading screen. The fix:
1. Adds `G._bootStart = performance.now()` in `bootGame()` in `src/main.js`
2. Computes elapsed time since boot start and enforces a minimum 500ms display before removing the `loading` class in `src/engine/game.js`
