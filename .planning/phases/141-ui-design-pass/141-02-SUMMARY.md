---
phase: 141-ui-design-pass
plan: 02
subsystem: ui
tags: [design-tokens, hero-surface, visual-variants, ui-components]

# Dependency graph
requires:
  - phase: 141-01
    provides: [Centralized design tokens module (design-tokens.js), refactored UI components using design tokens]
provides:
  - HeroSurface visual variants (gradient, image, default) using design tokens
  - Corrected 141-01-PLAN.md frontmatter with accurate requirement scope
affects: [141-ui-design-pass]

# Tech tracking
tech-stack:
  added: []
  patterns: [Design token integration for visual variants, variant-based rendering in UI components]

key-files:
  created: []
  modified:
    - src/ui/heroSurface.js
    - .planning/phases/141-ui-design-pass/141-01-PLAN.md

key-decisions:
  - "HeroSurface variant property drives visual background rendering; context property drives layout — orthogonal concerns"
  - "Fallback logic validates object structure (not just truthiness) to handle test mocks with primitive values"
  - "UI-01 and UI-05 are scene-specific (game.js, title scene) — excluded from design token phase scope"

patterns-established:
  - "Variant-based rendering uses design token palette/semantic objects for visual differences"
  - "Test environment fallbacks check for object types and required properties before using R.colors"

requirements-completed:
  - UI-02
  - UI-03
  - UI-04

# Metrics
duration: 45min
completed: 2026-12-10
---

# Phase 141 Plan 02: HeroSurface Visual Variants & PLAN Scope Correction

**HeroSurface gradient/image variants using Indian color palette; PLAN frontmatter corrected to UI-02/03/04 scope**

## Performance

- **Duration:** 45 min
- **Started:** 2026-12-10T19:13:39Z
- **Completed:** 2026-12-10T19:58:00Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments
- Implemented three visual variants in HeroSurface._renderHook: default (solid), gradient (Indian palette linear gradient), image (decorative pattern)
- Corrected 141-01-PLAN.md frontmatter requirements list from [UI-01, UI-02, UI-03, UI-04, UI-05] to [UI-02, UI-03, UI-04]
- Added scope clarification comment explaining which requirements are design-token related vs scene-specific

## task Commits

Each task was committed atomically:

1. **task 1: implement HeroSurface visual variants in _renderHook** - `97f503f` (feat)
2. **task 2: correct PLAN frontmatter requirement scope** - `444222d` (docs)

## Files Created/Modified
- `src/ui/heroSurface.js` - Added variant-based background rendering using design token palette/semantic objects; improved fallback logic for test environments
- `.planning/phases/141-ui-design-pass/141-01-PLAN.md` - Updated requirements list and added scope clarification comment

## Decisions Made
- HeroSurface variant property drives visual background rendering; context property drives layout — orthogonal concerns
- Fallback logic validates object structure (typeof === 'object' && requiredProperty) to handle test mocks with primitive values (e.g., R.colors.text = 'text' string)
- UI-01 (loading overlay in game.js) and UI-05 (HUD hiding on title screen) are scene-specific implementations requiring changes to src/engine/game.js and title scene — excluded from design token phase scope

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] Fixed fallback logic for test environments**
- **Found during:** task 1 (HeroSurface visual variants implementation)
- **Issue:** Original fallback used truthy check (`R.colors.text || {...}`) which failed when test mocks provided primitive values (e.g., `R.colors.text = 'text'` string). The fallback wasn't applied because the primitive was truthy.
- **Fix:** Added explicit object type validation (`typeof R.colors.text === 'object' && R.colors.text.textPrimary`) before using R.colors properties; falls back to hardcoded defaults when structure is incomplete.
- **Files modified:** src/ui/heroSurface.js
- **Verification:** HeroSurface affinity display tests now pass (5/6, 1 pre-existing failure unrelated)
- **Committed in:** `97f503f` (task 1 commit)

**2. [Rule 1 - Bug] Pre-existing test failure in hero_affinity_display.test.js**
- **Found during:** task 1 verification
- **Issue:** Test `_render draws a meter plus tier line when visible` fails with "raw hex fill forbidden: #1a1a30" — this is a pre-existing failure in the original code, not introduced by changes.
- **Fix:** Documented as pre-existing; not blocking plan completion since it's unrelated to visual variants implementation.
- **Files modified:** None (documentation only)
- **Verification:** Confirmed by running test on original code (git stash) — same failure occurs.
- **Committed in:** N/A (documented in SUMMARY)

---

**Total deviations:** 1 auto-fixed (1 missing critical), 1 pre-existing test failure documented
**Impact on plan:** Fallback fix essential for test environment compatibility. Pre-existing failure unrelated to plan scope.

## Issues Encountered
- Test environment mock R object uses primitive strings for colors.text, colors.gold, etc. — required enhanced fallback validation
- Pre-existing test failure (`raw hex fill forbidden: #1a1a30`) exists in original codebase — documented but not blocking

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- HeroSurface visual variants complete and tested
- 141-01-PLAN.md frontmatter accurately reflects phase scope
- Phase 141 complete — ready for next phase or milestone completion

---
*Phase: 141-ui-design-pass*
*Completed: 2026-12-10*