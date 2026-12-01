# Research — Features for Save/Load Enhancements (v17.3)

## Table Stakes (must-haves)
- **Save backup before write** — already implemented in v17.2 (`SaveSystem.backupSave()` called at start of `save()`). Creates `.bak` copy of previous save before overwriting.
- **Save validation on load** — already implemented in v17.2 (`SaveSystem.validateSave()` called in `hydrate()`). Rejects malformed saves gracefully.
- **Version-aware migration** — already implemented in v17.2 (`SaveSystem.migrate()` checks `G.state.saveVersion`, runs v0→v1 healing idempotently, v1→v2 reserved).

## Differentiators (new for v17.3)
- **Save file growth management / compaction**: `SaveSystem.compactSave()` or pruning within `migrate()` to remove deprecated, null, or empty fields from the saved state. Prevents localStorage bloat over long play sessions.
- **Per-version migration UI**: User-facing display showing migration progress, version transitions (v0→v1, v1→v2, etc.), and optional confirmation before applying structural changes.
- **Backup restoration**: `SaveSystem.restoreFromBackup()` to restore from the `.bak` key when the main save is corrupt or the user wants to rollback.

## Anti-features (do not add)
- Cloud save / Firebase (removed in v13.0, offline/localStorage is canonical)
- Save file compression/encryption (not needed for localStorage scope)
- Automatic save rotation beyond single `.bak` (adds complexity without clear benefit)

## Dependencies on Existing
- `G.state.saveVersion` (v17.2) — drives version-aware migration decisions
- `SaveSystem.migrate()` (v17.2) — existing healing chain to extend with compaction
- `SaveSystem.backupSave()` (v17.2) — existing backup mechanism to potentially extend with restoration
