# Research: FEATURES — v17.2 Save/Load Persistence Hardening

**Research Type:** Feature table stakes vs differentiators for save/load persistence hardening.

## Feature Table

| Feature | Table Stakes / Differentiator | Complexity | Dependencies |
|---------|------------------------------|------------|--------------|
| Save version tracking | Table stakes | Low | `SaveVersion` enum |
| Save validation on load | Table stakes | Medium | `SaveSystem.validateSave()` |
| Save repair on corruption | Differentiator | High | `SaveSystem.repairSave()` |
| Migration chain | Differentiator | High | Version-aware migration |
| Save backup before write | Differentiator | Medium | Backup utility |

### Feature Details

**Save Version Tracking**
- Track save format version in `G.state.saveVersion`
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

*File: .planning/research/FEATURES.md*
