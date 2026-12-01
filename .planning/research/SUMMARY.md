# Research Summary — Save/Load Enhancements (v17.3)

## Stack additions
No new libraries or dependencies required. All enhancements build on the existing SaveSystem singleton (`src/systems/save.js`), `G.state` global state, and localStorage persistence. The vanilla JS, Canvas 2D, localStorage, PWA architecture is preserved — no Firebase, no bundler, no ES modules.

## Feature table stakes
- Save backup before write — **already implemented** (v17.2 phase 102: `SaveSystem.backupSave()` called at start of `save()`)
- Save validation on load — **already implemented** (v17.2 phase 101: `SaveSystem.validateSave()` called in `hydrate()`)
- Version-aware migration — **already implemented** (v17.2: `SaveSystem.migrate()` checks `G.state.saveVersion`, runs v0→v1 healing idempotently, v1→v2 reserved)

## Watch Out For
- **localStorage quota (~5MB)** — save file growth over long sessions can exceed quota. Compaction must run *before* `localStorage.setItem()`, not after.
- **Single .bak only** — `backupSave()` overwrites previous backup each save. No backup history.
- **Corrupt .bak with no validation** — `restoreFromBackup()` must validate with `validateSave()` before restoring.
- **Pruning fields still referenced by gameplay** — `compactSave()` must only prune provably deprecated fields (empty objects, null arrays, undefined scalars).
- **Version drift** — `saveVersion` could be manually edited/corrupted. `validateSave()` should check it's a valid number. `migrate()` v0→v1 healing is idempotent and always runs.

## Recommended v17.3 scope
1. `SaveSystem.compactSave()` — prune deprecated/empty/null fields before save
2. `SaveSystem.restoreFromBackup()` — restore from `.bak` key with validation
3. Minimal Settings UI migration display — show `saveVersion`, last migration, re-run option
4. Optional: `G.state._migrationLog` array for UI migration progress display

## Integration points
- `src/systems/save.js` — extend `save()` to call `compactSave()`, add `restoreFromBackup()`, extend `migrate()` with optional `_migrationLog`
- `src/engine/game.js` — optional `_migrationLog` field in `createDefaultState()`
- `src/scenes/settings.js` — migration UI toggle/display (existing Settings patterns)
- `index.html` — no new script tags needed
