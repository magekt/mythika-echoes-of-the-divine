# Phase 94: Persist Enemy AI State to Save System - Context

**Gathered:** 2026-10-28  
**Status:** Ready for planning

<domain>
## Phase Boundary

Persist Enemy AI state through the SaveSystem — wire serialize()/deserialize() into combatScene lifecycle, add enemyAI initialization and validation in SaveSystem.migrate(), reset desperateUsed per battle, and add save/reload round-trip tests. Closes enemyAI.js → save.js persistence gap (AI state lost on save/reload).

</domain>

<decisions>
## Implementation Decisions

### Area 1: SaveSystem.migrate() Integration
- migrate() adds `if (!G.state.enemyAI || typeof G.state.enemyAI !== 'object') G.state.enemyAI = {}` for legacy saves
- migrate() validates enemyAI structure (per-enemy entries have state, targetId, lastKnownTargetPos, desperateUsed)
- enemyAI state persisted across zones (AI state carries over between zone changes)

### Area 2: Save/Load Timing & Battle State
- enemyAI state saved every AI update (already wired in Phase 92: combatScene.update() calls serialize())
- desperateUsed flag reset to false in combatScene.enter() for each new battle
- Rely on existing SaveSystem.autoSaveInterval (30s) — no additional save triggers

### Area 3: Testing & Verification
- tests/enemyAI-save.test.js covers: save/reload round-trip of desperateUsed, migrate() initialization for legacy saves, serialize/deserialize structure validation
- Tests verify enemyAI survives SaveSystem.hydrate() + migrate() cycle
- combatScene.enter() resets desperateUsed=false for all enemies at battle start

### OpenCode's Discretion
- Whether to add enemyAI to G.state.numericFields-style validation in migrate()
- Exact structure validation logic (which fields are required vs optional)
- Whether to log migration events for enemyAI initialization

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 94: Persist Enemy AI State to Save System (Depends on: 89, 91)
- `.planning/milestones/v17.0-REQUIREMENTS.md` — AI-01–05, INT-01–03

### Files Modified
- `src/systems/save.js` — SaveSystem.migrate() enemyAI initialization + validation
- `src/scenes/combatScene.js` — desperateUsed reset in enter() (Phase 92 already wired serialize/deserialize)
- `tests/enemyAI-save.test.js` — Save/reload round-trip tests

### Integration Points
- `src/systems/save.js` ↔ `src/systems/enemyAI.js` — migrate() initializes/validates G.state.enemyAI
- `src/scenes/combatScene.js` ↔ `src/systems/save.js` — enter() resets desperateUsed, update() persists via serialize()
- `src/systems/enemyAI.js` ↔ `src/systems/save.js` — serialize()/deserialize() read/write G.state.enemyAI

### Contract Gates
- `node --test tests/*.test.js` — must remain green (711+ pass / 1 pre-existing fail)
- `tools/check_ui_invariants.sh` — all checks passed
- `tools/verify_matrix.py --budget 6000` — 3 profiles clean

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `SaveSystem.migrate()` — heal legacy saves (save.js:42-80)
- `SaveSystem.hydrate()` — loads state, calls migrate() (save.js:29-40)
- `SaveSystem.save()` — snapshots G.state to localStorage (save.js:8-27)
- `SaveSystem.autoSaveInterval: 30000` — 30-second auto-save (save.js:4)
- `EnemyAI.serialize()` / `EnemyAI.deserialize()` — already include desperateUsed (enemyAI.js:876-904)
- `G.createDefaultState()` — includes `enemyAI: {}` (game.js:236)

### Established Patterns
- migrate() uses defensive checks: `if (!G.state.xxx || typeof G.state.xxx !== 'type') G.state.xxx = default`
- migrate() validates arrays: `if (!Array.isArray(G.state.inventory)) G.state.inventory = []`
- combatScene.enter() already calls EnemyAI.deserialize(G.state.enemyAI) (Phase 92)
- combatScene.update() already calls G.state.enemyAI = EnemyAI.serialize() (Phase 92)

### Integration Points
- combatScene.enter() — deserialize + reset desperateUsed per enemy
- combatScene.update() — serialize after EnemyAI.updateAll()
- SaveSystem.migrate() — initialize enemyAI for legacy saves, validate structure

</code_context>

<specifics>
## Specific Ideas

- Add `enemyAI` to SaveSystem.migrate() with defensive initialization
- Add per-enemy structure validation in migrate() (state, targetId, lastKnownTargetPos, desperateUsed)
- Reset `enemy.ai.desperateUsed = false` for all enemies in combatScene.enter()
- Add tests/enemyAI-save.test.js with hydrate+migrate round-trip tests
- Test that legacy saves without enemyAI get `G.state.enemyAI = {}` after migrate()

</specifics>

<deferred>
## Deferred Ideas

- Per-zone AI state isolation (separate enemyAI per zoneId)
- Save AI state immediately on desperateUsed change (instead of 30s auto-save)
- AI state migration versioning (if enemyAI structure changes in future)

</deferred>

---
*Phase: 94-Persist-Enemy-AI-Save-State*
*Context gathered: 2026-10-28*
