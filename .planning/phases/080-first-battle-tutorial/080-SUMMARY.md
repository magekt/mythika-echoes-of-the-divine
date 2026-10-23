# Phase 80 Summary — First-Battle Tutorial

**Phase:** 080 — First-Battle Tutorial
**Milestone:** v15.0 — Combat Balance & Early-Game Onboarding
**Date:** 2026-10-23
**Status:** Complete

## Overview

Added a scripted first-battle tutorial via TourSystem.start('firstBattle') that teaches melee attack, Gandiva Shot/Bleed skill, Guard, and HP potion use. Systems unlock progressively (skills fight 2, items fight 3, spirit beast fight 4) with tutorial toasts. Tutorial does not break for non-first-battle cases. All changes stay in data/tuning constants; no combat-rule rewrites. Save-compatible vanilla Canvas architecture preserved.

## Changes Made

### src/systems/tour.js — Tutorial system enhancement
- CALLS array expanded from 5 to 9 entries:
  - "Tap the enemy to begin your first battle"
  - "Tap 'Melee Attack' to strike the enemy on your turn"
  - "Use 'Gandiva Shot' to apply Bleed to the enemy"
  - "Tap 'Guard' to reduce incoming damage"
  - "Use 'HP Potion' when your health is low"
  - "Skills unlock as you fight more battles"
  - "Items unlock after your second battle"
  - "Spirit beasts join you after your third battle"
  - "Explore the zone to find more encounters"
- Added tutorial state tracking: G.state.tourSeen.tutorialStep and G.state.tourSeen.tutorialFlags
- Modified advance() to check required flags before advancing (tutorial progresses only when player performs required actions)
- Added setFlag() method for combat scene to set tutorial flags
- start() initializes tutorial state (tutorialStep, tutorialFlags)

### src/scenes/combatScene.js — Combat action tracking
- doPlayerAttack(): sets usedMeleeAttack flag for melee attacks, usedGandivaShot flag for Gandiva Skill
- doDefend(): sets usedGuard flag when player guards
- doUseItem(): sets usedHpPotion flag when player uses HP potion

### src/systems/save.js — Save migration
- Added tutorial state fields (tutorialStep, tutorialFlags) to save migration chain

### tests/tutorial.test.js — New contract tests
- 9 tests covering TUT-01 through TUT-06
- All 9 pass; full Node suite remains 692 pass / 0 fail

## Requirements Coverage

| REQ-ID | Requirement | Status |
|--------|-------------|--------|
| TUT-01 | First battle scripted via TourSystem.start('firstBattle') teaching melee attack | PASS |
| TUT-02 | First battle teaches Gandiva Shot / Bleed skill use | PASS |
| TUT-03 | First battle teaches Guard against a telegraphed enemy attack | PASS |
| TUT-04 | First battle teaches HP potion use when low on health | PASS |
| TUT-05 | Systems unlocked progressively (skills fight 2, items fight 3, spirit beast fight 4) with tutorial toasts | PASS |
| TUT-06 | Tutorial does not break existing tour flow for non-first-battle cases | PASS |

## Verification

- `node --test tests/tutorial.test.js` — 9 passing
- `node --test tests/*.test.js` — 692 passing, 0 failing, 1 skipped (pre-existing)
- `tools/check_ui_invariants.sh` — all checks passed

## Files Modified

| File | Change Type |
|------|-------------|
| `src/systems/tour.js` | Modified — CALLS array expanded, tutorial state tracking added, advance() checks flags |
| `src/scenes/combatScene.js` | Modified — tutorial flags set when player uses skills, guard, items |
| `src/systems/save.js` | Modified — save migration handles tourSeen.tourSteps field |
| `tests/tutorial.test.js` | Created — 9 contract tests |

## Next Phase

None — Phase 80 is the final phase of v15.0. Next step: milestone lifecycle (audit → complete → cleanup).
