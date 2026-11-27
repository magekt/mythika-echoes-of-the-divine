# Phase 97: Add PLAN.md for Phases 090 and 091 - Context

**Gathered:** 2026-10-28  
**Status:** Ready for planning

<domain>
## Phase Boundary

Create PLAN.md for phases 090 and 091 — the last two v17.0 phases missing plan documentation. Both phases have SUMMARY.md and VERIFICATION.md (created in Phase 96) but lack PLAN.md. This is the final gap closure phase for milestone v17.0.

</domain>

<decisions>
## Implementation Decisions

### Area 1: PLAN.md Content
- Phase 090 PLAN.md: wave-based tasks for zone map systems (MapGenerator procedural generation, boss arena maps, zone themes, interactive elements, minimap)
- Phase 091 PLAN.md: wave-based tasks for integration polish (combatScene wiring, zoneExploration wiring, performance verification, browser matrix verification)
- Both PLAN.md files follow identical template with phase-specific values

### Area 2: Format and Relationship
- Both PLAN.md files cross-reference existing SUMMARY.md and VERIFICATION.md
- Both use standard GSD PLAN.md frontmatter (wave, depends_on, files_modified, autonomous)
- Tasks include `<read_first>`, `<action>`, `<acceptance_criteria>` fields for execute-phase compatibility

### OpenCode's Discretion
- Exact wave breakdown and task count per phase
- Specific task descriptions and acceptance criteria values
- Whether to include dependencies between tasks

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 97: Add PLAN.md for Phases 090 and 091 (Depends on: 90, 91)
- `.planning/v17.0-MILESTONE-AUDIT.md` — audit context

### Files Created
- `.planning/phases/090-enhanced-zone-maps/090-001-PLAN.md`
- `.planning/phases/091-integration-polish/091-001-PLAN.md`

### Files Referenced
- `.planning/phases/090-enhanced-zone-maps/090-001-SUMMARY.md` — phase 90 context
- `.planning/phases/090-enhanced-zone-maps/090-VERIFICATION.md` — phase 90 verification
- `.planning/phases/091-integration-polish/091-001-SUMMARY.md` — phase 91 context
- `.planning/phases/091-integration-polish/091-VERIFICATION.md` — phase 91 verification
- `.planning/phases/92-complete-boss-ai-desperate-phase/92-001-PLAN.md` — PLAN.md format reference
- `.planning/phases/93-sync-enemy-visual-positions/93-001-PLAN.md` — PLAN.md format reference

### Contract Gates
- `node --test tests/*.test.js` — 723+ pass / 1 pre-existing fail
- `tools/check_ui_invariants.sh` — clean

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Phase 92 PLAN.md — format reference (frontmatter + task XML format)
- Phase 93 PLAN.md — format reference
- Phase SUMMARY.md files (090, 091) — phase context and known gaps
- Phase VERIFICATION.md files (090, 091) — verification results

### Established Patterns
- PLAN.md uses YAML frontmatter: wave, depends_on, files_modified, autonomous
- Tasks use XML format: `<read_first>`, `<action>`, `<acceptance_criteria>`
- Tasks organized in waves for parallel execution

### Integration Points
- PLAN.md references SUMMARY.md for phase context
- PLAN.md references VERIFICATION.md for verification results
- PLAN.md tasks reference source files for implementation

</code_context>

<specifics>
## Specific Ideas

- Phase 090 tasks: MapGenerator procedural generation, boss arena map creation, zone theme implementation, interactive elements (doors, destructible walls, teleporters), minimap rendering
- Phase 091 tasks: combatScene system wiring, zoneExploration system wiring, performance verification, browser matrix verification
- Use wave-based organization: Wave 1 (core systems), Wave 2 (integration), Wave 3 (verification)

</specifics>

<deferred>
## Deferred Ideas

- None — Phase 97 is the final gap closure phase for v17.0

</deferred>

---
*Phase: 97-Add-Plan-MD-090-091*
*Context gathered: 2026-10-28*
