# Research — Architecture for Save/Load Enhancements (v17.3)

## Existing Architecture (DO NOT re-research)
- `SaveSystem` is a plain object with method properties (not a class, no constructor)
- `G.state` is the single source of truth for all gameplay state
- `SaveSystem.hydrate(state)` → validates → creates default state → overlays loaded keys → runs `migrate()` → assigns to `G.state`
- `SaveSystem.migrate()` — version-aware healing chain, idempotent, sets `G.state.saveVersion = 1` at end
- `SaveSystem.save()` — calls `backupSave()`, snapshots `G.state`, strips `diagnostics`, writes to `localStorage`
- All systems use CommonJS `module.exports` + `window.Global` dual export
- Settings UI toggle persists via `SaveSystem` (existing pattern from v17.1)

## Integration Points for NEW components
- **`SaveSystem.compactSave()`** — new method to prune deprecated/empty/null fields from `G.state` before save. Called within `save()` after snapshot, before `localStorage.setItem()`.
- **`SaveSystem.restoreFromBackup()`** — new method to copy `SAVE_KEY + '.bak'` back to `SAVE_KEY`, then trigger reload. User-facing action in Settings or load failure path.
- **Migration UI** — minimal Settings addition showing current `saveVersion`, last migration version, and a "Re-run migration" button. Reuses existing Settings UI patterns.
- **`G.state._migrationLog`** (optional) — array of migration entries for UI display. Appended during `migrate()`.

## Data Flow Changes
1. `save()` → `backupSave()` → `compactSave()` (new) → snapshot → `localStorage.setItem()`
2. `hydrate()` → `validateSave()` → overlay → `migrate()` (version-aware, may append to `_migrationLog`) → `G.state`
3. Settings → display `saveVersion` + migration log → user triggers `restoreFromBackup()` or re-run migration

## Build Order Considerations
1. Add `compactSave()` to `save.js` (lowest risk, pure function)
2. Add `restoreFromBackup()` to `save.js` (depends on existing `backupSave()`)
3. Add migration UI to Settings (depends on `#1` and `#2` being stable)
4. Optional: `_migrationLog` field in `createDefaultState()` (depends on `#3`)
