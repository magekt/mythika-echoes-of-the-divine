# Phase 111: Variant tease & Gift picker Walkthroughs - Context

**Gathered:** 2026-12-01  
**Status:** Ready for planning

<domain>
## Phase Boundary

Verify companion-gated variant encounters and gift picker on clean save fixture using walkthrough infrastructure. Closes WALK-07–08. Depends on Phase 107 (walkthrough infrastructure).

</domain>

<decisions>
## Implementation Decisions

### Area 1: Variant tease Walkthrough (WALK-07)
- Verify companion-gated variant encounters
- Use Canvas coordinate injection for variant encounter interactions

### Area 2: Gift picker Walkthrough (WALK-08)
- Verify gift picker UI with diminishing returns
- Verify hero gifts with diminishing returns and caps
- Use Canvas coordinate injection for gift picker interactions

### OpenCode's Discretion
- Exact Canvas coordinates for variant encounter and gift picker elements
- Whether to simulate full gift sequence or spot-check key events
- How to verify gift picker diminishing returns without DOM inspection

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 111: Variant tease & Gift picker Walkthroughs (Depends on: 107) — WALK-07–08
- `.planning/REQUIREMENTS.md` — WALK-07–08

### Files Modified
- `tools/walkthrough_inject.js` — Add variant tease and gift picker interaction logic

### Integration Points
- `tools/walkthrough_inject.js` — Canvas coordinate injection for variant encounters and gift picker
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
- Loopback-only serving at /__walkthrough__.html

</code_context>

<specifics>
## Specific Ideas

- Add WALK-07 walkthrough: verify companion-gated variant encounters
- Add WALK-08 walkthrough: verify gift picker UI with diminishing returns
- Use Canvas coordinate injection for all UI interactions
- Capture screenshots and console per profile for evidence

</specifics>

<deferred>
## Deferred Ideas
- Full gift sequence automation (spot-check key events instead)
- Automated assertion of diminishing returns

</deferred>

---
*Phase: 111-Variant-Tease-Gift-Picker-Walkthroughs*
*Context gathered: 2026-12-01*
