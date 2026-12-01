# Research Summary — v17.2 Save/Load Persistence Hardening

**Research Date:** 2026-10-28
**Milestone:** v17.2 Save/Load Persistence Hardening

## Stack Additions

### Existing Stack (Preserved)
- Vanilla ES6 JavaScript, HTML5 Canvas 2D immediate-mode rendering
- `SaveSystem` with `save()`, `hydrate()`, `migrate()` in `src/systems/save.js`
- `G.state` as single source of truth in `src/engine/game.js`
- `localStorage` as canonical persistence via `SaveSystem.save()`
- `G.createDefaultState()` for defaults

### New Stack Additions
| Addition | Purpose | Files |
|----------|---------|-------|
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

## Feature Table — Table Stakes vs Differentiators

| Feature | Table Stakes / Differentiator | Complexity | Dependencies |
|---------|------------------------------|------------|--------------|
| Save version tracking | Table stakes | Low | `SaveVersion` enum |
| Save validation on load | Table stakes | Medium | `SaveSystem.validateSave()` |
| Save repair on corruption | Differentiator | High | `SaveSystem.repairSave()` |
| Migration chain | Differentiator | High | Version-aware migration |
| Save backup before write | Differentiator | Medium | Backup utility |

### Feature Details

**Save Version Tracking**
- Track save version in `G.state.saveVersion`
- Allow migration logic to know what version a save is from

**Save Validation on Load**
- Validate save integrity before hydrating state
- Check required fields, data types, value ranges
- Reject malformed saves gracefully

**Save Repair**
- Auto-repair common corruption (missing fields, wrong types)
- Fall back to default state if repair fails
- Log repair actions for debugging

**Save Migration Chain**
- Version-aware migration from old save formats
- Transform old save data to new format
- Chain migrations for multiple version jumps


---

## Architecture Integration

### Existing Architecture (DO NOT CHANGE)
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

## Pitfalls & Prevention

| Pitfall | Prevention | Phase |
|----------|------------|-------|
| Corrupted save crashes game | Validate before hydrate, catch errors gracefully | Wave 1 |
| Version mismatch breaks load | Migration chain handles version upgrades | Wave 1 |
| Partial save write loses data | Write to temp, then atomic replace | Wave 1 |
| Save file grows unbounded | Prune old/deprecated fields | Wave 2 |
| Save lock during write | Atomic write prevents corruption | Wave 1 |

### Prevention Strategy

**Save Version Tracking**
- Track save version in `G.state.saveVersion`
- Allow migration logic to know what version a save is from

**Save Validation on Load**
- Validate save integrity before hydrating state
- Check required fields, data types, value ranges
- Reject malformed saves gracefully

**Save Repair**
- Auto-repair common corruption (missing fields, wrong types)
- Fall back to default state if repair fails
- Log repair actions for debugging

**Save Migration Chain**
- Version-aware migration from old save formats
- Transform old save data to new format
- Chain migrations for multiple version jumps

---

**File: .planning/research/SUMMARY.md**
