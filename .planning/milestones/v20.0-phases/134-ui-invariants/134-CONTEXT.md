# Phase 134: UI Invariants - Context

**Gathered:** 2026-12-02
**Status:** Ready for planning
**Mode:** Autonomous

## Phase Boundary

Run tools/check_ui_invariants.sh — check JavaScript syntax, raw centered-scale back-translate patterns, system script loading.

## Implementation Decisions

- Run check_ui_invariants.sh and verify all checks pass
- Document any failures

## Existing Code Insights

- check_ui_invariants.sh checks 106 JS files for syntax
- Checks raw centered-scale back-translate patterns (all spring scaling must go through R.withCenteredScale)
- Checks system script loading (31 system scripts)

## Specific Ideas

- All checks should pass as no UI code was changed in this milestone

## Deferred Ideas

- None
