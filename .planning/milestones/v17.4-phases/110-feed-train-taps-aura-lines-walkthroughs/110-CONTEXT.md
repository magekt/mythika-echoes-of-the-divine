# Phase 110: Feed/train taps & Aura lines Walkthroughs - Context

**Gathered:** 2026-12-01  
**Status:** Ready for planning

<domain>
## Phase Boundary

Verify beast care actions with caps and aura lines rendering on clean save fixture using walkthrough infrastructure. Closes WALK-05–06. Depends on Phase 107 (walkthrough infrastructure).

</domain>

<decisions>
## Implementation Decisions

### Area 1: Feed/train taps Walkthrough (WALK-05)
- Trigger beast care actions (feed/train)
- Verify care action caps and explained denials
- Use Canvas coordinate injection for beast care interactions

### Area 2: Aura lines Walkthrough (WALK-06)
- Verify aura line rendering in zone exploration
- Use Canvas coordinate injection for zone exploration interactions

### OpenCode's Discretion
- Exact Canvas coordinates for beast care and aura line elements
- Whether to simulate full care sequence or spot-check key events
- How to verify aura lines rendering without DOM inspection

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 110: Feed/train taps & Aura lines Walkthroughs (Depends on: 107) — WALK-05–06
- `.planning/REQUIREMENTS.md` — WALK-05–06

### Files Modified
- `tools/walkthrough_inject.js` — Add beast care and aura lines interaction logic

### Integration Points
- `tools/walkthrough_inject.js` — Canvas coordinate injection for beast care and aura lines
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

- Add WALK-05 walkthrough: trigger beast care actions, verify caps, verify denials
- Add WALK-06 walkthrough: verify aura line rendering in zone exploration
- Use Canvas coordinate injection for all UI interactions
- Capture screenshots and console per profile for evidence

</specifics>

<deferred>
## Deferred Ideas
- Full care sequence automation (spot-check key events instead)
- Automated assertion of aura line rendering

</deferred>

---
*Phase: 110-Feed-Train-Taps-Aura-Lines-Walkthroughs*
*Context gathered: 2026-12-01*
