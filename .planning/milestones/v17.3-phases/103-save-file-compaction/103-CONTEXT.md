# Phase 103: Save File Compaction - Context

**Gathered:** 2026-12-01  
**Status:** Ready for planning

<domain>
## Phase Boundary

Add `SaveSystem.compactSave()` to prune deprecated, empty, or null fields from the saved state before write. Prevents localStorage bloat over long play sessions. Runs within `save()` after snapshot, before `localStorage.setItem()`. Closes SAV-05.

</domain>

<decisions>
## Implementation Decisions

### Area 1: Compaction Logic
- `compactSave()` iterates `G.state` and removes fields that are null, undefined, empty objects `{}`, or empty arrays `[]`
- Preserves fields with gameplay meaning (numbers, strings, booleans, non-empty objects/arrays)
- Runs after snapshot (`JSON.parse(JSON.stringify(G.state))`), before `localStorage.setItem()`
- Safe to call on every save — idempotent, zero-cost when nothing to prune

### Area 2: Field Protection
- Never prune `saveVersion`, `party`, `inventory`, `gold`, `karma`, `divineFragments`, `prana`, `cultivationBase` — core gameplay fields
- Never prune `camera`, `fogOfWar`, `stealth`, `enemyAI`, `mapElements` — systems may expect these
- Only prune provably deprecated fields: diagnostics buffers (already removed), legacy empty containers

### OpenCode's Discretion
- Exact list of fields to protect vs prune
- Whether to log compaction actions for debugging
- Whether compaction should also run during migrate()

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 103: Save File Compaction (Depends on: 101, 102) — SAV-05
- `.planning/REQUIREMENTS.md` — SAV-05

### Files Modified
- `src/systems/save.js` — Add `compactSave()`, wire into `save()`

### Integration Points
- `src/systems/save.js` — `SaveSystem.save()` calls `compactSave()` before write
- `src/systems/save.js` — `SaveSystem.backupSave()` already called at start of `save()`

### Contract Gates
- `node --test tests/*.test.js` — must remain green (763+ pass / 1 pre-existing fail)
- `tools/check_ui_invariants.sh` — clean
- `tools/verify_matrix.py --budget 6000` — 3 profiles clean

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `SaveSystem.save()` — snapshots G.state, strips diagnostics, writes to localStorage (lines 8-27)
- `SaveSystem.backupSave()` — copies SAVE_KEY to SAVE_KEY + '.bak' before save (lines 30-42)
- `G.createDefaultState()` — creates default state object (src/engine/game.js)
- `SaveSystem.migrate()` — version-aware healing chain (lines 63-214)

### Established Patterns
- Systems use CommonJS `module.exports` + `window.Global` dual export
- `save()` wraps in try/catch, returns boolean
- `G.state` object pattern: key-value state storage

</code_context>

<specifics>
## Specific Ideas

- Add `SaveSystem.compactSave(state)` — iterates state keys, removes null/undefined/empty values
- Wire `compactSave()` into `save()` after snapshot, before `localStorage.setItem()`
- Protect core gameplay fields from pruning
- Log compaction actions via `console.debug` when fields are pruned

</specifics>

<deferred>
## Deferred Ideas
- Automatic compaction scheduling (run periodically, not just before save)
- Compaction size reporting in getSaveInfo()
- Per-field pruning rules configurable via Settings

</deferred>

---
*Phase: 103-Save-File-Compaction*
*Context gathered: 2026-12-01*
