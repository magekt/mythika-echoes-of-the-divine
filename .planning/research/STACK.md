# Research — Stack for Save/Load Enhancements (v17.3)

## Existing Stack (DO NOT re-research)
- Vanilla ES6 JavaScript, HTML5 Canvas 2D, Web Audio API, localStorage, PWA
- `index.html` loads scripts in dependency order (script order contract)
- `SaveSystem` singleton in `src/systems/save.js` with methods: save, hydrate, migrate, validateSave, backupSave, exportFile, importFile, delete, hasSave, startAutoSave, stopAutoSave, getSaveInfo, cloudSave, cloudLoad
- `G.state` global state object created by `createDefaultGameState()` in `src/engine/game.js`
- `G.state.saveVersion` already present (v17.2 phase 101)
- `SaveSystem.backupSave()` already implemented (v17.2 phase 102) — copies `SAVE_KEY` to `SAVE_KEY + '.bak'` before save
- No Firebase, no backend, no ES modules, no bundlers

## Stack Additions/Changes Needed for NEW capabilities
- **No new libraries or dependencies required** — all enhancements build on existing SaveSystem + localStorage
- **Save file growth management**: Extend `SaveSystem.migrate()` or add `SaveSystem.compactSave()` to prune deprecated/empty fields. Uses only existing JS object operations.
- **Per-version migration UI**: Add a Settings UI toggle or migration progress display. Uses existing `Settings` UI patterns and `R.reducedMotion()` conventions.
- **Backup restoration**: Add `SaveSystem.restoreFromBackup()` to restore from `.bak` key. Uses existing `localStorage` API only.

## Integration Points
- `src/systems/save.js` — extend `migrate()`, add `compactSave()`, add `restoreFromBackup()`
- `src/engine/game.js` — `createDefaultState()` may need new fields for migration tracking
- `src/scenes/settings.js` — add migration UI toggle/display if needed
- `index.html` — no new script tags needed (all in existing save.js)

## What NOT to add
- No Firebase, no cloud sync, no backend
- No framework, bundler, or ES-module migration
- No new storage mechanism beyond localStorage
