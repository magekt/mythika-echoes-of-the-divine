# Research: STACK — v17.2 Save/Load Persistence Hardening

**Research Type:** Stack additions/changes needed for save/load persistence hardening.

## Existing Stack (Preserved)
- Vanilla ES6 JavaScript, HTML5 Canvas 2D immediate-mode rendering
- `SaveSystem` with `save()`, `hydrate()`, `migrate()` in `src/systems/save.js`
- `G.state` as single source of truth in `src/engine/game.js`
- `localStorage` as canonical persistence via `SaveSystem.save()`
- `G.createDefaultState()` for defaults

## New Stack Additions Needed for v17.2

| Addition | Purpose | Files Affected |
|----------|---------|----------------|
| `SaveSystem.validateSave()` | Validate save integrity on load | `src/systems/save.js` |
| `SaveSystem.repairSave()` | Repair corrupted saves | `src/systems/save.js` |
| `SaveVersion` enum | Track save format version | `src/engine/game.js` |
| Save migration pipeline | Version-aware save migration | `src/systems/save.js` |

### Integration Points
- `src/engine/game.js` — rAF loop, save/load triggers
- `src/scenes/*.js` — Scenes calling SaveSystem
- `sw.js` — Service worker precache for save.js

### Contract Gates
- Versions current
- Rationale explains WHY each addition is needed
- Integration considered — all additions use existing global patterns (`R`, `UI`, `G`)

---

*File: .planning/research/STACK.md*
