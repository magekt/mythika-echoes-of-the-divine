# Phase 122: Ship & Push - Context

**Gathered:** 2026-12-01
**Status:** Ready for planning
**Mode:** Autonomous

## Phase Boundary

Ship the latest version to git and push to master. Review 162 unpublished commits, commit changes, push to origin master.

## Implementation Decisions

- SHIP-01: Review git diff --stat for 162 unpublished commits; stage only intended files
- SHIP-02: Commit all changes with conventional commit message
- SHIP-03: Push branch feat/v11-combat-damage-fx to origin master (user decision required)

## Existing Code Insights

- Branch: feat/v11-combat-damage-fx, ahead of origin by 162 commits
- Last commit: 7defd1e feat(v17.5): archive milestone v17.5 Deferred Evidence Walkthroughs
- Working tree clean after all phase commits

## Specific Ideas

- SHIP-01: Review diff stat before committing
- SHIP-02: Commit with conventional message
- SHIP-03: Push to origin master — requires user confirmation

## Deferred Ideas

- None
