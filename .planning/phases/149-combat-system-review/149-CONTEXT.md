# Phase 149: Combat System Review - Context

**Phase:** 149 — Combat System Review
**Milestone:** v23.0 — Browser Audit & Roadmap
**Depends on:** Phase 148 (Scene-by-Scene Audit)
**Gathered:** 2026-12-09 via browser audit
**Status:** Ready for planning

<domain>
## Phase Boundary

Review combatScene.js logic, damage calculation, win/loss states, affinity gains, and combat math for off-by-one errors.

## Implementation Decisions

### Systems to Review
- combatScene.js — main combat loop, damage calculation, win/loss
- src/systems/combat.js — combat math systems
- src/systems/duel.js — duel-specific combat
- src/systems/combatFx.js — combat visual effects

## Implementation Decisions

### Audit Areas
- Damage calculation clamping (Math.max/Math.min with floor)
- Affinity gains clamped to 0-100 range
- Beast XP clamped to 0-9999 range
- Heart thresholds derived, not stored (no drift possible)
- Exactly-once bond affinity/combo/gift triggers
