# Phase 102: Save Repair & Migration - Context

**Gathered:** 2026-12-01  
**Status:** Ready for planning

<domain>
## Phase Boundary

Extend SaveSystem with save repair and version-aware migration chain. `SaveSystem.migrate()` becomes version-aware, checking `G.state.saveVersion` and applying different migration logic per version transition. `SaveSystem.save()` creates a `.bak` backup before writing. `migrate()` handles both structural issues (missing fields, wrong types) and value-range issues (clamping negative values, capping XP, etc.). Closes SAV-03–04.

</domain>

<decisions>
## Implementation Decisions

### Area 1: Version-Aware Migration
- `SaveSystem.migrate()` checks `G.state.saveVersion` and applies version-specific migration logic
- v0 (no saveVersion) → v1: adds missing fields, heals types
- v1 → v2: any future field renames or structural changes
- Each migration step is idempotent and safe to re-run

### Area 2: Auto-Backup Before Repair
- `SaveSystem.save()` writes a `.bak` copy of the previous save before overwriting
- Backup key: `this.SAVE_KEY + '.bak'`
- Backup is created only when a previous save exists

### Area 3: Migration Scope (Structure + Values)
- `migrate()` repairs missing fields (adds defaults)
- `migrate()` fixes wrong types (coerces strings to numbers, null to arrays)
- `migrate()` clamps value ranges (negative → 0, XP → max, etc.)
- `migrate()` is called after `validateSave()` in `hydrate()`

### OpenCode's Discretion
- Exact version transition logic for v0→v1 and v1→v2
- Which specific fields to clamp and to what ranges
- Whether backup should also be created on migration-only (no save) operations

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 102: Save Repair & Migration (Depends on: none) — SAV-03–04
- `.planning/REQUIREMENTS.md` — SAV-03–04

### Files Modified
- `src/systems/save.js` — Add version-aware migrate(), backup before save, value clamping

### Integration Points
- `src/systems/save.js` — `SaveSystem.migrate()`, `SaveSystem.save()`, `SaveSystem.hydrate()`
- `src/engine/game.js` — `G.state.saveVersion` (already added in phase 101)

### Contract Gates
- `node --test tests/*.test.js` — must remain green (763+ pass / 1 pre-existing fail)
- `tools/check_ui_invariants.sh` — clean
- `tools/verify_matrix.py --budget 6000` — 3 profiles clean

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `SaveSystem.migrate()` — existing heal logic (inventory, party, flags, perks, encounters, numeric fields, challenge, welcome gift)
- `SaveSystem.validateSave()` — basic structure validation (added in phase 101)
- `SaveSystem.save()` — snapshots G.state to localStorage
- `SaveSystem.hydrate()` — loads state, calls validateSave() then migrate()
- `G.state.saveVersion` — added in phase 101

### Established Patterns
- Systems use CommonJS `module.exports` + `window.Global` dual export
- `SaveSystem.migrate()` pattern: heal legacy saves with defaults
- `G.state` object pattern: key-value state storage

</code_context>

<specifics>
## Specific Ideas

- Add `SaveSystem.backupSave()` — copies current save to `.bak` key
- Modify `SaveSystem.save()` — calls `backupSave()` before writing if previous save exists
- Extend `SaveSystem.migrate()` — version-switch on `G.state.saveVersion`, apply v0→v1 and v1→v2 migrations
- Add value clamping: `Math.max(0, value)` for negative numbers, `Math.min(value, max)` for capped values
- Add type coercion: `parseFloat()` for string numbers, `Array.isArray()` check for arrays

</specifics>

<deferred>
## Deferred Ideas
- Per-version save migration UI — user-facing migration progress
- Automatic save compaction — remove deprecated fields after migration
- Cross-version save compatibility testing — test old save files against new code

</deferred>

---
*Phase: 102-Save-Repair-Migration*
*Context gathered: 2026-12-01*
