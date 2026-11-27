# Phase 95: Add Unit Tests for v17.0 Systems - Context

**Gathered:** 2026-10-28  
**Status:** Ready for planning

<domain>
## Phase Boundary

Add unit tests for v17.0 systems: tests/stealth.test.js and tests/positioning.test.js. tests/raycaster.test.js and tests/enemyAI.test.js already exist from prior phases. Closes the missing unit test gap for v17.0 gameplay systems.

</domain>

<decisions>
## Implementation Decisions

### Area 1: Test Coverage Scope
- tests/stealth.test.js: StealthSystem — hidden/visible state, detection radius, noise, sneak mode breaks on attack, backstab detection (150° angle), throwable distraction objects
- tests/positioning.test.js: PositioningSystem — cover detection (half/full), flanking bonus, zone control areas, height advantage, formation bonuses
- Mocked globals (Rasterizer, PositioningSystem, StealthSystem, Combat, G) — isolated unit tests, no canvas dependency

### Area 2: Test Structure & Patterns
- describe blocks per requirement (STL-01–05, POS-01–05) with it blocks per behavior
- Helper functions: makeEnemy(id, hp, maxHp, atk, isBoss), makeHero(id, hp, maxHp)
- State changes only (hp, stealth state, detection) — no console/renderer verification

### Area 3: Integration & Verification
- Stealth tests mock Rasterizer.hasLineOfSight for LOS-gated detection verification
- Positioning tests mock Rasterizer.raycaster.map for cover detection verification
- Both test files follow identical pattern as tests/enemyAI.test.js (createRequire + global mocks + require() import)

### OpenCode's Discretion
- Exact test case count per describe block
- Specific assertion values (damage numbers, detection radii)
- Whether to test edge cases (zero HP, max HP, boundary angles)

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 95: Add Unit Tests for v17.0 Systems (Depends on: 86, 87, 88, 89)
- `.planning/milestones/v17.0-REQUIREMENTS.md` — STL-01–05, POS-01–05

### Files Created
- `tests/stealth.test.js` — StealthSystem unit tests
- `tests/positioning.test.js` — PositioningSystem unit tests

### Files Referenced (existing)
- `src/systems/stealth.js` — StealthSystem module (STL-01–05)
- `src/systems/positioning.js` — PositioningSystem module (POS-01–05)
- `src/engine/raycaster.js` — Rasterizer adapter (mocked in tests)
- `tests/enemyAI.test.js` — Pattern reference (createRequire + global mocks)

### Integration Points
- `tests/stealth.test.js` ↔ `src/systems/stealth.js` — StealthSystem state, detection, sneak, backstab, distraction
- `tests/stealth.test.js` ↔ `src/engine/raycaster.js` — mocked Rasterizer.hasLineOfSight for LOS
- `tests/positioning.test.js` ↔ `src/systems/positioning.js` — PositioningSystem cover, flanking, zone control, height, formation
- `tests/positioning.test.js` ↔ `src/engine/raycaster.js` — mocked Rasterizer.raycaster.map for map data

### Contract Gates
- `node --test tests/*.test.js` — must remain green (723+ pass / 1 pre-existing fail)
- `tools/check_ui_invariants.sh` — all checks passed

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `tests/enemyAI.test.js` — Pattern reference: createRequire + global mocks + describe/it/assert
- `src/systems/stealth.js` — StealthSystem: initEntity, updateStealth, canBackstab, getBackstabMultiplier, throwDistraction
- `src/systems/positioning.js` — PositioningSystem: getCoverAt, getFlankingBonus, createZoneControl, getFormationBonus, getHeightAdvantage
- `src/engine/raycaster.js` — Rasterizer: hasLineOfSight, raycaster.map

### Established Patterns
- node:test with describe/it/assert pattern
- createRequire for CommonJS module imports
- Global mocks set before require()
- Helper functions for test entity creation

### Integration Points
- StealthSystem ↔ Rasterizer.hasLineOfSight() — LOS checks for detection
- StealthSystem ↔ PositioningSystem.getCoverAt() — cover affects detection
- PositioningSystem ↔ Rasterizer.raycaster.map — map data for cover/zone control
- Both systems → combatScene.js — called during enemy turns

</code_context>

<specifics>
## Specific Ideas

- Stealth tests: initEntity sets hidden state, updateStealth detects player, canBackstab checks angle, throwDistraction creates noise
- Positioning tests: getCoverAt returns half/full cover, getFlankingBonus calculates angle bonus, createZoneControl creates effect zone
- Test edge cases: zero HP enemy, max detection radius, 180° backstab angle, adjacent formation bonus

</specifics>

<deferred>
## Deferred Ideas

- Integration tests with combatScene (stealth + positioning + combat together)
- Browser-based tests for visual stealth indicators
- Performance tests for positioning calculations on large maps

</deferred>

---
*Phase: 95-Add-Unit-Tests-V17*
*Context gathered: 2026-10-28*
