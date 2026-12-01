# Phase 115: Legacy-save Boot Walkthrough — Context

**Gathered:** 2026-12-01  
**Status:** Ready for planning

<domain>
## Phase Boundary

Verify legacy saves boot without error on clean save fixture using walkthrough infrastructure. Closes WALK-10. Depends on Phase 107 (walkthrough infrastructure).

</domain>

<decisions>
## Implementation Decisions

### Area 1: Legacy-save Boot Walkthrough
- Use walkthrough_inject.js to inject click at legacy save area
- Verify save loads without error via G.state
- Capture screenshots and console per profile for evidence
- Depends on Phase 107 walkthrough infrastructure (verify_matrix.py + walkthrough_inject.js)

### OpenCode's Discretion
- Exact Canvas coordinates for legacy save area
- Whether to simulate full legacy save boot or spot-check key events
- How to verify save loads without error without DOM inspection

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 115: Legacy-save Boot Walkthrough (Depends on: 107) — WALK-10
- `.planning/REQUIREMENTS.md` — WALK-10

### Files Modified
- `tools/walkthrough_inject.js` — Add legacy-save boot interaction logic

### Integration Points
- `tools/walkthrough_inject.js` — Canvas coordinate injection for legacy save area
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

- Add WALK-10 walkthrough function to tools/walkthrough_inject.js
- Use Canvas coordinate injection for legacy save area interaction
- Capture screenshots and console per profile for evidence

</specifics>

<deferred>
## Deferred Ideas
- Full legacy save boot automation (spot-check key events instead)
- Automated assertion of legacy save boot state

</deferred>

---
*Phase: 115-Legacy-save-Boot-Walkthrough*
*Context gathered: 2026-12-01*
