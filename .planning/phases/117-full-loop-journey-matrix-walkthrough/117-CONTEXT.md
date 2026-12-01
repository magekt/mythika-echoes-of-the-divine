# Phase 117: Full-loop Journey Matrix Walkthrough — Context

**Gathered:** 2026-12-01  
**Status:** Ready for planning

<domain>
## Phase Boundary

Verify complete player journey through all 10 zone/encounter combinations on clean save fixture using walkthrough infrastructure. Closes WALK-12. Depends on Phase 107 (walkthrough infrastructure).

</domain>

<decisions>
## Implementation Decisions

### Area 1: Full-loop Journey Matrix Walkthrough
- Use walkthrough_inject.js to inject clicks at zone encounter combinations
- Verify complete player journey through all 10 zone/encounter combinations
- Capture screenshots and console per profile for evidence
- Depends on Phase 107 walkthrough infrastructure (verify_matrix.py + walkthrough_inject.js)

### OpenCode's Discretion
- Exact Canvas coordinates for zone encounter areas
- Whether to simulate full journey matrix or spot-check key combinations
- How to verify complete player journey without DOM inspection

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 117: Full-loop Journey Matrix Walkthrough (Depends on: 107) — WALK-12
- `.planning/REQUIREMENTS.md` — WALK-12

### Files Modified
- `tools/walkthrough_inject.js` — Add journey matrix walkthrough interaction logic

### Integration Points
- `tools/walkthrough_inject.js` — Canvas coordinate injection for zone encounter areas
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

- Add WALK-12 walkthrough function to tools/walkthrough_inject.js
- Use Canvas coordinate injection for zone encounter area interactions
- Capture screenshots and console per profile for evidence

</specifics>

<deferred>
## Deferred Ideas
- Full journey matrix automation (spot-check key combinations instead)
- Automated assertion of complete player journey state

</deferred>

---
*Phase: 117-Full-loop-Journey-Matrix-Walkthrough*
*Context gathered: 2026-12-01*
