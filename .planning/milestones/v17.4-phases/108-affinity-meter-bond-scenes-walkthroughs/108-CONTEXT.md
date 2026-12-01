# Phase 108: Affinity Meter & Bond Scenes Walkthroughs - Context

**Gathered:** 2026-12-01  
**Status:** Ready for planning

<domain>
## Phase Boundary

Verify affinity meter displays and 15-event bond dialogue arc on clean save fixture using walkthrough infrastructure. Closes WALK-01–02. Depends on Phase 107 (walkthrough infrastructure).

</domain>

<decisions>
## Implementation Decisions

### Area 1: Affinity Meter Walkthrough (WALK-01)
- Navigate to hero/affinity surface
- Verify affinity meter displays current affinity level
- Verify affinity tier changes respond to affinity gains
- Use Canvas coordinate injection for hero surface interactions

### Area 2: Bond Scenes Walkthrough (WALK-02)
- Trigger bond dialogue events
- Verify 15-event dialogue arc progression
- Verify bond tier changes reflect dialogue choices

### OpenCode's Discretion
- Exact Canvas coordinates for hero surface and bond dialogue elements
- Whether to simulate full dialogue progression or spot-check key events
- How to verify affinity tier changes without DOM inspection

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 108: Affinity Meter & Bond Scenes Walkthroughs (Depends on: 107) — WALK-01–02
- `.planning/REQUIREMENTS.md` — WALK-01–02

### Files Modified
- `tools/walkthrough_inject.js` — Add affinity meter and bond scene interaction logic

### Integration Points
- `tools/walkthrough_inject.js` — Canvas coordinate injection for hero surface and bond dialogue
- `tools/verify_matrix.py` — Walkthrough page serving
- `src/engine/game.js` — G.state.affinity for affinity level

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
- `src/engine/game.js` — G.state.affinity for affinity level

### Established Patterns
- Canvas coordinate injection for UI element interaction
- Script ORDER injection (before first `src="src/"` game script)
- Loopback-only serving at /__walkthrough__.html

</code_context>

<specifics>
## Specific Ideas

- Add WALK-01 walkthrough: navigate to hero surface, verify affinity meter, verify tier changes
- Add WALK-02 walkthrough: trigger bond dialogue, verify 15-event arc, verify tier changes
- Use Canvas coordinate injection for all UI interactions
- Capture screenshots and console per profile for evidence

</specifics>

<deferred>
## Deferred Ideas
- Full dialogue progression automation (spot-check key events instead)
- Automated assertion of affinity tier changes

</deferred>

---
*Phase: 108-Affinity-Meter-Bond-Scenes-Walkthroughs*
*Context gathered: 2026-12-01*
