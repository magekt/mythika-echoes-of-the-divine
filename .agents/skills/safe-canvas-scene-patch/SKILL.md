---
name: safe-canvas-scene-patch
description: Enforce node --check, git diff --check, check_ui_invariants.sh, SMOKE_PORT=3001 smoke test (no --grade), protected-test byte-identity checks, and .planning/intel/ refresh when APIs/roles shift.
---

# Safe Canvas Scene Patch

Apply safe patching workflow for canvas scene changes. Every patch must pass verification before commit.

## Usage

Invoke as `safe-canvas-scene-patch`. This skill enforces a verification loop for canvas scene modifications.

## Verification Steps

Run the following checks in order:

### 1. Syntax Check
```bash
node --check <changed-file.js>
```
All modified JS files must pass syntax check.

### 2. Git Diff Check
```bash
git diff --check
```
Must pass with no whitespace errors.

### 3. UI Invariants
```bash
./tools/check_ui_invariants.sh
```
Must pass all 116 file checks:
- JavaScript syntax
- Raw centered-scale back-translate patterns
- System script loading

### 4. Smoke Test
```bash
SMOKE_PORT=3001 ./tools/run_smoke.sh
```
Must pass with:
- 0 consoleErrors across all 7 DPR/viewport profiles
- 0 pageErrors
- 0 sceneMisses
- 0 gradeFails

### 5. Protected Test Byte-Identity
Protected tests must remain byte-identical:
```bash
git diff origin/master -- tests/beast_hearts.test.js tests/travel_map_perf.test.js tests/welcome_transition.test.js
```
Must produce empty output.

## Intel Refresh

When APIs, roles, or scene structure shift:
```bash
gsd-sdk query intel.refresh
```
Wait for intel-updater agent to complete, then run:
```bash
gsd-sdk query intel.status
```

## Commit Rules

Only commit when ALL checks pass. Non-force push only to origin/master.
