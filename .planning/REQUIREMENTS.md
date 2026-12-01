# Requirements — Mythika v17.3 Save/Load Enhancements

**Version:** Milestone: v17.3 — Save/Load Enhancements  
**Status:** PLANNING

## Scope Summary
- Selected: SAV — Save file compaction + backup restoration (new), UIX — Migration UI + progress tracking (new)
- Deferred: none
- Out of Scope: new zones, new gameplay systems, backend changes, framework migration, cloud save

## Validated Requirements (carried forward, unchanged)
- All LOS / STL / POS / AI / MAP / INT / STK / REN / SAV / PERF / CBT / GLD / XP / ZPR / TUT / SCR / FBX / VFX / MAT / GATE / WALK / PERF / AUD / ART / ONB / LAY / SHP / AFF / BST / ZON / GFT / SAV requirements from v1–v17 remain validated and unchanged.
- **SAV-01 through SAV-04** — validated in v17.2 (save version tracking, validation, repair, migration chain)
- **UIX-01 through UIX-08** — validated in v17.1/v17.2 (UI/UX polish & responsiveness)

## Active Requirements

### SAV — Save/Load Enhancements (new for v17.3)
- [ ] **SAV-05**: Save file compaction — prune deprecated/empty/null fields before write to prevent localStorage bloat
- [ ] **SAV-06**: Backup restoration — restore from `.bak` key with `validateSave()` check, fall back to default state if invalid

### UIX — Migration UI (new for v17.3)
- [ ] **UIX-09**: Migration UI in Settings — display `saveVersion`, last migration version, re-run migration option
- [ ] **UIX-10**: Migration progress tracking — `G.state._migrationLog` array records migration entries for UI display

## Future Requirements (deferred)
- Timestamped backup history (multiple `.bak` files) — single `.bak` only in v17.3
- Automatic save compaction scheduling — manual compaction only in v17.3
- Cross-version save compatibility testing UI

## Out of Scope (explicit exclusions with reasoning)
- New zones or realm geography — out of scope for v17.3 (save/load enhancements only)
- Backend synchronization, multiplayer, cloud sync, server authority — offline/localStorage is canonical
- Framework, renderer, bundler, ES-module migration — breaks `index.html` script-order contract
- New gameplay systems or combat rules — v17.3 is save/load enhancement only
- Save file compression/encryption — not needed for localStorage scope

## Traceability
- (filled by roadmap — each REQ-ID mapped to exactly one phase)
