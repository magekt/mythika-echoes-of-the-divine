# Research: PITFALLS — v17.2 Save/Load Persistence Hardening

**Research Type:** Common mistakes when adding save/load persistence hardening to existing Canvas game.

## Common Pitfalls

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

*File: .planning/research/PITFALLS.md*
