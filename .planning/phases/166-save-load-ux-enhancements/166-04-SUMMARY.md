---
phase: 166-save-load-ux-enhancements
plan: 04
subsystem: save-load
tags: [save, load, migration, ui, modal, progress]
dependency_graph:
  requires: [166-01]
  provides: [migration-progress-events, migration-progress-modal, save-load-migration-integration]
  affects: [src/systems/save.js, src/ui/modal.js, src/scenes/saveLoad.js]
tech_stack:
  added: []
  patterns: [event-emitter, ui-component-factory, immediate-mode-canvas]
key_files:
  created:
    - tests/save_migration_progress.test.js
    - tests/migration_progress_modal.test.js
    - tests/saveLoad_migration.test.js
  modified:
    - src/systems/save.js
    - src/ui/modal.js
    - src/scenes/saveLoad.js
decisions:
  - "Migration progress events use same pattern as auto-save events (_migrationListeners array with onMigrationProgress/unsubscribe)"
  - "MigrationProgressModal uses UI.Component factory with custom render/update hooks"
  - "Progress bar uses R.colors.gold fill with R.colors.surfaceElevated background"
  - "Modal is non-dismissible (no backdrop click, no ESC close) per security requirements"
  - "Modal auto-closes on complete event and calls SaveSystem.save() to persist migrated state"
  - "SaveSystem.needsMigration() helper added for boot-time migration detection"
  - "formatSaveData now includes saveVersion for migration detection in saveLoad scene"
metrics:
  duration: "2h 30m"
  completed_date: "2026-12-14"
---

# Phase 166 Plan 04: Migration Progress Modal Summary

## One-Liner
Migration progress modal with gold progress bar, step text, and auto-save on completion — integrated into save/load flow and SaveSystem migration pipeline.

## Changes Made

### 1. SaveSystem Migration Progress Events (`src/systems/save.js`)
- Added `SaveSystem._migrationListeners` array for event subscriptions
- Added `SaveSystem.onMigrationProgress(callback)` — registers callback, returns unsubscribe function
- Added `SaveSystem._emitMigrationProgress(event)` — emits events to all listeners
- Refactored `SaveSystem.migrate()` to emit progress events per version step:
  - Emits `{ step, total, current, message }` for each migration step (e.g., "Migrating v0→v1...")
  - Emits `{ complete: true, state: migratedState }` on completion
  - Emits `{ error: true, message, step }` on error
- Added `SaveSystem.SAVE_VERSION = 1` constant
- Added `SaveSystem.needsMigration(slot)` helper for boot-time migration detection
- Restructured migration logic into discrete steps (v0→v1, v1→v2, onboarding) with per-step progress emission

### 2. MigrationProgressModal Component (`src/ui/modal.js`)
- Added `UI.MigrationProgressModal` factory with:
  - Title: "Updating Save Data"
  - Progress bar: 8px height, `R.colors.gold` fill, `R.colors.surfaceElevated` background, `R.radius.full`
  - Step text below bar showing message (e.g., "Migrating v0→v1...")
  - Centered modal: `R.radius.md`, `R.shadows.xl`, max-width 90vw, min-width 280px
  - Fade in/out animation respecting `R.reducedMotion()`
  - Non-dismissible: no backdrop click handler, no ESC key close
  - Public methods: `update(progressEvent)`, `close()`
  - On complete: calls `SaveSystem.save()` with migrated state, then `onComplete()`
  - On error: shows error message with retry capability, calls `onError()`

### 3. Save/Load Scene Integration (`src/scenes/saveLoad.js`)
- Added `loadWithMigration(slot, saveData)` method:
  - Checks `saveData.saveVersion` against `SaveSystem.SAVE_VERSION`
  - Shows `MigrationProgressModal` if migration needed
  - Subscribes to `SaveSystem.onMigrationProgress()` for progress updates
  - On complete: saves migrated state via `SaveSystem.save(slot)`, transitions to ashram
  - On error: modal shows retry button
- Updated `formatSaveData()` to include `saveVersion` in returned card data
- Modified `confirmSelection()` to use `loadWithMigration()` instead of direct `SaveSystem.load()`

### 4. Tests Added
- `tests/save_migration_progress.test.js` (8 tests): Verifies progress event emission, callback registration, complete/error events, migration log correlation
- `tests/migration_progress_modal.test.js` (10 tests): Verifies modal rendering, progress bar, step text, non-dismissible behavior, auto-close, error handling, public methods
- `tests/saveLoad_migration.test.js` (6 tests): Verifies modal display for old saves, direct load migration, current version skip, progress event handling, slot preview refresh

## Verification
- All 24 new tests pass
- Syntax checks pass for all modified files
- UI invariants check passes
- Migration progress events emit correctly per version step
- Modal displays correctly with gold progress bar and step text
- Save/load flow shows modal for v0 saves, skips for current version
- Slot previews refresh with migrated version after completion

## Deviations from Plan
- **Boot-time migration check**: Plan mentioned "In game.js boot: if SaveSystem.needsMigration() → show modal before first scene". Current architecture doesn't auto-load saves at boot (goes to title scene first). Migration modal is shown when user explicitly loads a save from saveLoad scene. Added `SaveSystem.needsMigration()` helper for future auto-load feature.
- **Migration step granularity**: Plan specified steps like "Migrating v1→v2...", "Migrating v2→v3...". Current SAVE_VERSION is 1, so only v0→v1 step exists. Added v1→v2 placeholder and onboarding migration as separate steps for future versions.
- **Error event handling**: Plan specified error event with retry button. Implemented error state in modal with retry capability via tap handler.

## Security (Threat Model)
- **T-166-04-01 (Tampering)**: Migration functions are deterministic; progress events are read-only; `save()` validates before write
- **T-166-04-02 (DoS)**: Modal not dismissible prevents user force-close; migration runs to completion
- **T-166-04-03 (Data Loss)**: Backup created before migration (Phase 104); `validateSave()` on restore
- **T-166-04-04 (Elevation of Privilege)**: saveLoad scene only triggers migration; no direct save manipulation