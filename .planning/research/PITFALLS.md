# Research — Pitfalls for Save/Load Enhancements (v17.3)

## Common Mistakes When Adding These Features

### 1. localStorage quota exhaustion (~5MB)
Save file growth over long play sessions can exceed localStorage quota. Compaction must run before save, not after, to prevent write failures.
**Prevention:** `compactSave()` runs within `save()` before `localStorage.setItem()`. Monitor save size in `getSaveInfo()`.

### 2. Backup overwrites previous backup (single .bak only)
`backupSave()` copies current save to `.bak`, but each save overwrites the previous `.bak`. No backup history.
**Prevention:** Document this limitation clearly. Consider timestamped backups only if user requests.

### 3. Migration runs on every load even when not needed
`migrate()` is idempotent but still iterates all healing logic on every hydrate(). Minor performance cost on large saves.
**Prevention:** `migrate()` is already idempotent and fast (simple object checks). Only optimize if profiling shows issues.

### 4. Corrupt .bak file with no validation
If `.bak` is corrupt, `restoreFromBackup()` could make things worse.
**Prevention:** `restoreFromBackup()` should validate the backup with `validateSave()` before restoring, and fall back to default state if invalid.

### 5. Migration UI blocking the main thread
If migration logic grows complex, UI could freeze during hydrate.
**Prevention:** Keep migration logic synchronous and lightweight (existing pattern). Defer complex structural changes to background or user-initiated actions.

### 6. Pruning fields that are still referenced by gameplay systems
`compactSave()` might remove a field that a system expects to exist, causing `undefined` errors.
**Prevention:** Only prune fields that are provably deprecated (empty objects, null arrays, undefined scalars). Never prune fields with gameplay meaning.

### 7. Version drift between saveVersion and actual migration state
If `saveVersion` is manually edited or corrupted, migration chain could skip needed healing.
**Prevention:** `validateSave()` should check `saveVersion` is a valid number. `migrate()` should always run v0→v1 healing (idempotent) regardless of version.

## Integration Pitfalls
- Pitfalls specific to adding save/load enhancements to existing system: covered above
- Integration pitfalls covered: backup before save, compaction before write, validation before restore
