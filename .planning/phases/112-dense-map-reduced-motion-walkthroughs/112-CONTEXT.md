# Phase 112: Dense-map & Reduced-motion Walkthroughs - Context

**Gathered:** 2026-12-01  
**Status:** Ready for planning

<domain>
## Phase Boundary

Verify dense map performance with ?probe and reduced-motion on/off toggle on clean save fixture using walkthrough infrastructure. Closes PERF-02–03. Depends on Phase 107 (walkthrough infrastructure).

</domain>

<decisions>
## Implementation Decisions

### Area 1: Dense-map Walkthrough (PERF-02)
- Verify dense map rendering performance with ?probe
- Measure FPS probe numbers on dense map scenes
- Use Canvas coordinate injection for map navigation

### Area 2: Reduced-motion Walkthrough (PERF-03)
- Toggle R.reducedMotion() on/off
- Verify reduced-motion behavior changes correctly
- Use Canvas coordinate injection for settings toggle

### OpenCode's Discretion
- Exact Canvas coordinates for map navigation and settings toggle
- Whether to measure FPS probe numbers or verify visual changes
- How to verify reduced-motion behavior without DOM inspection

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 112: Dense-map & Reduced-motion Walkthroughs (Depends on: 107) — PERF-02–03
- `.planning/REQUIREMENTS.md` — PERF-02–03

### Files Modified
- `tools/walkthrough_inject.js` — Add dense map and reduced-motion interaction logic

### Integration Points
- `tools/walkthrough_inject.js` — Canvas coordinate injection for map navigation and settings
- `tools/verify_matrix.py` — Walkthrough page serving with ?probe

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
- `?probe` — Existing performance probe timing gate

### Established Patterns
- Canvas coordinate injection for UI element interaction
- Script ORDER injection (before first `src="src/"` game script)
- Loopback-only serving at /__walkthrough__.html

</code_context>

<specifics>
## Specific Ideas

- Add PERF-02 walkthrough: navigate dense map, measure FPS with ?probe
- Add PERF-03 walkthrough: toggle R.reducedMotion(), verify on/off behavior
- Use Canvas coordinate injection for all UI interactions
- Capture screenshots and console per profile for evidence

</specifics>

<deferred>
## Deferred Ideas
- Full map navigation automation (spot-check key events instead)
- Automated FPS measurement with ?probe

</deferred>

---
*Phase: 112-Dense-Map-Reduced-Motion-Walkthroughs*
*Context gathered: 2026-12-01*
