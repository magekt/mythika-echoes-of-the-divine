# Phase 96: Add VERIFICATION.md for All v17.0 Phases - Context

**Gathered:** 2026-10-28  
**Status:** Ready for planning

<domain>
## Phase Boundary

Create VERIFICATION.md for all 6 v17.0 phases (086–091) documenting test results, contract gates met, evidence links, and known gaps. Closes the missing VERIFICATION.md blocker flagged by the v17.0 audit. Verification documents current state — created before PLAN.md for phases 090/091 (Phase 97).

</domain>

<decisions>
## Implementation Decisions

### Area 1: VERIFICATION.md Content
- Test results: node --check, node --test tests/*.test.js, check_ui_invariants.sh
- Contract gates met: Node suite 723+ pass / 1 pre-existing fail, UI invariants clean, browser matrix 3/3 clean, FPS probe 60fps
- Evidence links: links to specific test files, SUMMARY.md, audit file, browser matrix results
- Known gaps/deferred items: listed from each phase SUMMARY.md

### Area 2: Format and Consistency
- All 6 VERIFICATION.md files follow identical template with phase-specific values
- VERIFICATION.md created before PLAN.md for phases 090/091
- Deferred gaps from each phase SUMMARY.md included in each VERIFICATION.md

### OpenCode's Discretion
- Exact wording of verification status descriptions
- Whether to include per-requirement verification status
- How to format evidence links

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 96: Add VERIFICATION.md for All v17.0 Phases (Depends on: 86, 87, 88, 89, 90, 91)
- `.planning/v17.0-MILESTONE-AUDIT.md` — audit flagging missing VERIFICATION.md as blocker

### Files Created
- `.planning/phases/086-line-of-sight-visibility/086-VERIFICATION.md`
- `.planning/phases/087-stealth-detection/087-VERIFICATION.md`
- `.planning/phases/088-tactical-positioning-cover/088-VERIFICATION.md`
- `.planning/phases/089-enemy-ai-3d-awareness/089-VERIFICATION.md`
- `.planning/phases/090-enhanced-zone-maps/090-VERIFICATION.md`
- `.planning/phases/091-integration-polish/091-VERIFICATION.md`

### Files Referenced
- `.planning/phases/086-line-of-sight-visibility/086-001-SUMMARY.md` — phase 86 known gaps
- `.planning/phases/087-stealth-detection/087-001-SUMMARY.md` — phase 87 known gaps
- `.planning/phases/088-tactical-positioning-cover/088-001-SUMMARY.md` — phase 88 known gaps
- `.planning/phases/089-enemy-ai-3d-awareness/089-001-SUMMARY.md` — phase 89 known gaps
- `.planning/phases/090-enhanced-zone-maps/090-001-SUMMARY.md` — phase 90 known gaps
- `.planning/phases/091-integration-polish/091-001-SUMMARY.md` — phase 91 known gaps
- `.planning/v17.0-MILESTONE-AUDIT.md` — audit context

### Contract Gates
- `node --test tests/*.test.js` — 723+ pass / 1 pre-existing fail
- `tools/check_ui_invariants.sh` — clean
- `tools/verify_matrix.py --budget 6000` — 3 profiles clean
- `?probe` FPS probe — 60fps (≥30)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Phase SUMMARY.md files (086–091) — contain known gaps/deferred items to include in VERIFICATION.md
- v17.0-MILESTONE-AUDIT.md — audit context and gap details
- Existing VERIFICATION.md patterns from other milestones (if any exist)

### Established Patterns
- VERIFICATION.md follows a consistent template across phases
- Each phase directory contains SUMMARY.md with known gaps listed

### Integration Points
- VERIFICATION.md references SUMMARY.md for gap details
- VERIFICATION.md references test files for verification evidence
- VERIFICATION.md references audit file for overall milestone context

</code_context>

<specifics>
## Specific Ideas

- Use a consistent template across all 6 VERIFICATION.md files
- Include contract gate results (test counts, UI invariants, browser matrix, FPS)
- List known gaps from each phase SUMMARY.md under "Known Gaps" section
- Link to specific test files and audit evidence
- Mark verification status as "pass" since all contract gates are met

</specifics>

<deferred>
## Deferred Ideas

- Per-requirement verification status (LOS-01–05, STL-01–05, etc.)
- Browser-specific verification evidence (screenshots, video)
- Performance benchmarks beyond FPS probe

</deferred>

---
*Phase: 96-Add-Verification-MD-V17*
*Context gathered: 2026-10-28*
