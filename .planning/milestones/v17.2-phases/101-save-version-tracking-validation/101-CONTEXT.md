# Phase 101: Save Version Tracking & Validation - Context

**Gathered:** 2026-10-28  
**Status:** Ready for planning

<domain>
## Phase Boundary

Add save version tracking and save validation on load to the SaveSystem. `G.state.saveVersion` records the save format version. `SaveSystem.validateSave()` checks save integrity before hydrating state — validating required fields, data types, and value ranges, rejecting malformed saves gracefully. Closes SAV-01–02.

</domain>

<decisions>
## Implementation Decisions

### Area 1: Save Version Tracking
- `G.state.saveVersion` is a numeric version field added to `createDefaultState()`
- `SaveSystem.save()` includes `saveVersion` in the snapshot
- Current version: 1 (initial version with save version tracking)

### Area 2: Save Validation on Load
- `SaveSystem.validateSave()` checks save integrity before `SaveSystem.hydrate()`
- Validates: required fields exist, data types are correct, value ranges are valid
- On validation failure: reject save gracefully, fall back to default state, log error
- Save version mismatch: allow migration chain to handle version upgrades

### OpenCode's Discretion
- Exact validation rules for each field
- Error handling strategy for invalid saves
- Whether to auto-repair or reject invalid saves

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 101: Save Version Tracking & Validation (Depends on: none) — SAV-01–02
- `.planning/REQUIREMENTS.md` — SAV-01–02

### Files Modified
- `src/engine/game.js` — Add `saveVersion` to `createDefaultState()`
- `src/systems/save.js` — Add `validateSave()` function

### Integration Points
- `src/engine/game.js` — `G.state.saveVersion` field in default state
- `src/systems/save.js` — `SaveSystem.validateSave()` called in `SaveSystem.hydrate()`
- `src/scenes/*.js` — Scenes calling `SaveSystem.save()`/`SaveSystem.hydrate()`

### Contract Gates
- `node --test tests/*.test.js` — must remain green (763+ pass / 1 pre-existing fail)
- `tools/check_ui_invariants.sh` — clean
- `tools/verify_matrix.py --budget 6000` — 3 profiles clean

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `SaveSystem.save()` — snapshots `G.state` to localStorage
- `SaveSystem.hydrate()` — loads state, calls `SaveSystem.migrate()`
- `SaveSystem.migrate()` — heals legacy saves (existing migration logic)
- `G.createDefaultState()` — creates default state object
- `R.reducedMotion()` — existing reduced motion check pattern

### Established Patterns
- Systems use CommonJS `module.exports` + `window.Global` dual export
- `SaveSystem.migrate()` pattern: heal legacy saves with defaults
- `G.state` object pattern: key-value state storage

### Integration Points
- `src/engine/game.js` — `G.state` global state, `createDefaultState()`
- `src/systems/save.js` — `SaveSystem.save()`, `SaveSystem.hydrate()`, `SaveSystem.migrate()`
- `src/scenes/*.js` — Scenes calling `SaveSystem.save()`/`SaveSystem.hydrate()`

</code_context>

<specifics>
## Specific Ideas

- Add `saveVersion: 1` to `G.createDefaultState()`
- Add `SaveSystem.validateSave(state)` function before `SaveSystem.hydrate()`
- Validate required fields: `G.state`, `G.state.party`, `G.state.inventory`, etc.
- Validate data types: arrays are arrays, objects are objects, numbers are numbers
- Validate value ranges: HP >= 0, gold >= 0, XP >= 0
- On validation failure: log error, return false, fall back to default state

</specifics>

<deferred>
## Deferred Ideas
- Save backup before write — automatic backup before save operations
- Save file growth management — prune old/deprecated fields
- Per-version save migration UI — user-facing migration progress

</deferred>

---
*Phase: 101-Save-Version-Tracking-Validation*
*Context gathered: 2026-10-28*
