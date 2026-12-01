# Phase 104: Backup Restoration - Context

**Gathered:** 2026-12-01  
**Status:** Ready for planning

<domain>
## Phase Boundary

Add `SaveSystem.restoreFromBackup()` to restore from the `.bak` key when the main save is corrupt or the user wants to rollback. Validates with `validateSave()` before restoring, falls back to default state if invalid. Closes SAV-06.

</domain>

<decisions>
## Implementation Decisions

### Area 1: Restoration Flow
- `restoreFromBackup()` copies `SAVE_KEY + '.bak'` back to `SAVE_KEY`, then triggers reload via `load()`
- Validates backup with `validateSave()` before restoring
- If backup is invalid, falls back to `createDefaultState()` and logs warning
- Returns `true` on successful restore, `false` on failure

### Area 2: User Trigger
- Restoration can be triggered programmatically (after load failure) or via Settings UI
- No automatic restoration — user must explicitly request it
- Load path: if `hydrate()` fails, optionally offer backup restoration

### OpenCode's Discretion
- Whether to add a "Restore from backup" button in Settings
- Whether load failure auto-prompts backup restoration or just logs
- Whether to keep a timestamp of last backup for UI display

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 104: Backup Restoration (Depends on: 102) — SAV-06
- `.planning/REQUIREMENTS.md` — SAV-06

### Files Modified
- `src/systems/save.js` — Add `restoreFromBackup()`, optionally wire into `load()`

### Integration Points
- `src/systems/save.js` — `SaveSystem.backupSave()` already creates `.bak` (lines 30-42)
- `src/systems/save.js` — `SaveSystem.validateSave()` validates state (lines 216-219)
- `src/systems/save.js` — `SaveSystem.load()` loads and hydrates (lines 221-256)
- `src/scenes/settings.js` — optional UI trigger

### Contract Gates
- `node --test tests/*.test.js` — must remain green (763+ pass / 1 pre-existing fail)
- `tools/check_ui_invariants.sh` — clean
- `tools/verify_matrix.py --budget 6000` — 3 profiles clean

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `SaveSystem.backupSave()` — creates `.bak` copy before save (lines 30-42)
- `SaveSystem.validateSave()` — validates state is an object (lines 216-219)
- `SaveSystem.load()` — reads SAVE_KEY, parses JSON, calls hydrate() (lines 221-256)
- `SaveSystem.hydrate()` — validates then overlays onto default state (lines 44-61)

### Established Patterns
- Systems use CommonJS `module.exports` + `window.Global` dual export
- `save()`/`load()` wrap in try/catch, return boolean
- `G.state` object pattern: key-value state storage

</code_context>

<specifics>
## Specific Ideas

- Add `SaveSystem.restoreFromBackup()` — copies `.bak` to SAVE_KEY, validates, reloads
- Optionally wire into `load()` — if hydrate fails, try backup restoration
- Add Settings UI option "Restore from backup" if appropriate

</specifics>

<deferred>
## Deferred Ideas
- Timestamped backup history (multiple `.bak` files)
- Automatic backup restoration on load failure
- Backup age/display in getSaveInfo()

</deferred>

---
*Phase: 104-Backup-Restoration*
*Context gathered: 2026-12-01*
