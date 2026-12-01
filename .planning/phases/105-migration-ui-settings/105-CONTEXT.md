# Phase 105: Migration UI in Settings - Context

**Gathered:** 2026-12-01  
**Status:** Ready for planning

<domain>
## Phase Boundary

Add a minimal Settings UI display showing `G.state.saveVersion`, last migration version, and a re-run migration option. Reuses existing Settings UI patterns. No new script tags needed. Closes UIX-09.

</domain>

<decisions>
## Implementation Decisions

### Area 1: UI Placement
- Add migration status section to existing Settings scene
- Display: current `saveVersion`, whether migration is needed, "Re-run migration" button
- Reuses existing Settings UI component patterns (UI.Button, UI.Panel, etc.)

### Area 2: Migration Re-run
- "Re-run migration" button calls `SaveSystem.migrate()` again
- Since migrate() is idempotent, re-running is safe
- After re-run, `saveVersion` is set to 1 and `_migrationLog` (if present) is updated

### OpenCode's Discretion
- Exact UI layout and wording
- Whether to show migration log entries
- Whether migration UI is behind a debug toggle or in main Settings

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 105: Migration UI in Settings (Depends on: 101) — UIX-09
- `.planning/REQUIREMENTS.md` — UIX-09

### Files Modified
- `src/scenes/settings.js` — Add migration status UI
- `src/systems/save.js` — optional: expose migration status

### Integration Points
- `src/systems/save.js` — `G.state.saveVersion` (v17.2 phase 101)
- `src/systems/save.js` — `SaveSystem.migrate()` (v17.2 phase 102)
- `src/scenes/settings.js` — existing Settings UI

### Contract Gates
- `node --test tests/*.test.js` — must remain green (763+ pass / 1 pre-existing fail)
- `tools/check_ui_invariants.sh` — clean
- `tools/verify_matrix.py --budget 6000` — 3 profiles clean

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Settings scene (`src/scenes/settings.js`) — existing UI with toggles, buttons, panels
- `SaveSystem.migrate()` — version-aware healing chain (src/systems/save.js)
- `G.state.saveVersion` — save format version (src/engine/game.js)
- `UI.Button`, `UI.Panel` — existing UI component factories

### Established Patterns
- Settings UI uses `UI.Component` factory pattern (v10.0)
- Settings persist via `SaveSystem` (v17.1)
- `R.reducedMotion()` gating for animations

</code_context>

<specifics>
## Specific Ideas

- Add migration status section to Settings: show `G.state.saveVersion`
- Add "Re-run migration" button that calls `SaveSystem.migrate()`
- Show message when migration is up-to-date vs needs attention

</specifics>

<deferred>
## Deferred Ideas
- Migration log display (requires `_migrationLog` field, phase 106)
- Per-version migration history
- Migration preview before applying

</deferred>

---
*Phase: 105-Migration-UI-in-Settings*
*Context gathered: 2026-12-01*
