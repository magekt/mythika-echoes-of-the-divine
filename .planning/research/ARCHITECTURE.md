# Research: ARCHITECTURE — v17.2 Save/Load Persistence Hardening

**Research Type:** How save/load persistence hardening integrates with existing Canvas architecture.

## Existing Architecture (DO NOT CHANGE)
- `SaveSystem` with `save()`, `hydrate()`, `migrate()`
- `G.state` as single source of truth
- `G.createDefaultState()` for defaults
- `G.state` serialized to localStorage via `SaveSystem.save()`

### Integration Points for Save/Load Persistence

| Feature | Integration Point | Files Modified |
|----------|-----------------|----------------|
| Save version tracking | `G.state.saveVersion` field | `src/engine/game.js` |
| Save validation | `SaveSystem.validateSave()` | `src/systems/save.js` |
| Save repair | `SaveSystem.repairSave()` | `src/systems/save.js` |
| Migration chain | Version-aware migration | `src/systems/save.js` |

### Data Flow
1. `SaveSystem.save()` snapshots `G.state` with version
2. `SaveSystem.hydrate()` loads, validates, migrates, then applies
3. `SaveSystem.migrate()` runs version-aware migration chain
4. Invalid saves trigger repair or fallback to default

### Contract Gates
- Integration points identified
- New vs modified explicit
- Build order considered: save.js first, then scenes


---

*File: .planning/research/ARCHITECTURE.md*
