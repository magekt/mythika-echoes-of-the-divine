# Phase 116: Event Walkthrough — Context

**Gathered:** 2026-12-01  
**Status:** Ready for planning

<domain>
## Phase Boundary

Verify event system triggers and state changes on clean save fixture using walkthrough infrastructure. Closes WALK-11. Depends on Phase 107 (walkthrough infrastructure).

</domain>

<decisions>
## Implementation Decisions

### Area 1: Event Walkthrough
- Use walkthrough_inject.js to inject click at event area
- Verify event system triggers and state changes
- Capture screenshots and console per profile for evidence
- Depends on Phase 107 walkthrough infrastructure (verify_matrix.py + walkthrough_inject.js)

### OpenCode's Discretion
- Exact Canvas coordinates for event area
- Whether to simulate full event trigger or spot-check key events
- How to verify event triggers without DOM inspection

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 116: Event Walkthrough (Depends on: 107) — WALK-11
- `.planning/REQUIREMENTS.md` — WALK-11

### Files Modified
- `tools/walkthrough_inject.js` — Add event walkthrough interaction logic

### Integration Points
- `tools/walkthrough_inject.js` — Canvas coordinate injection for event area
- `tools/verify_matrix.py` — Walkthrough page serving

### Contract Gates
- `node --test tests/*.test.js` — must remain green (763+ pass / 1 pre-existing fail)
- `tools/check_ui_invariants.sh` — clean
- `python3 tools/verify_matrix.py` — 3 profiles clean

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `tools/verify_matrix.py` — Boots headless Chrome across 3 device profiles
- `tools/layout_harness/inject.js` — Reference pattern for script order injection

### Established Patterns
- Canvas coordinate injection for UI element interaction
- Script ORDER injection (before first `src="src/"` game script)
- Loopback-only serving at `/__walkthrough__.html`

</code_context>

<specifics>
## Specific Ideas

- Add WALK-11 walkthrough function to tools/walkthrough_inject.js
- Use Canvas coordinate injection for event area interaction
- Capture screenshots and console per profile for evidence

</specifics>

<deferred>
## Deferred Ideas
- Full event trigger automation (spot-check key events instead)
- Automated assertion of event state changes

</deferred>

---
*Phase: 116-Event-Walkthrough*
*Context gathered: 2026-12-01*
