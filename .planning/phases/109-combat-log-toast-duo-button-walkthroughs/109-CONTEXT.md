# Phase 109: Combat log/Toast & Duo button Walkthroughs - Context

**Gathered:** 2026-12-01  
**Status:** Ready for planning

<domain>
## Phase Boundary

Verify combat log/Toast walkthrough and Duo button walkthrough on clean save fixture. Closes WALK-03–04. Depends on Phase 107 (walkthrough infrastructure).

</domain>

<decisions>
## Implementation Decisions

### Area 1: Combat log/Toast Walkthrough (WALK-03)
- Trigger combat toast event
- Verify toast lifecycle (scene-tagged cleared on transition, achievement banners exempt)
- Use Canvas coordinate injection for combat interaction

### Area 2: Duo button Walkthrough (WALK-04)
- Trigger signature duo skill button
- Verify duo skill cooldown
- Verify duo skill effects

### OpenCode's Discretion
- Exact Canvas coordinates for combat toast and duo button elements
- Whether to simulate full combat sequence or spot-check toast lifecycle
- How to verify duo skill cooldown without DOM inspection

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 109: Combat log/Toast & Duo button Walkthroughs (Depends on: 107) — WALK-03–04
- `.planning/REQUIREMENTS.md` — WALK-03–04

### Files Modified
- `tools/walkthrough_inject.js` — Add combat toast and duo button interaction logic

### Integration Points
- `tools/walkthrough_inject.js` — Canvas coordinate injection for combat toast and duo button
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

- Add WALK-03 walkthrough: trigger combat toast, verify lifecycle, verify achievement banner exemption
- Add WALK-04 walkthrough: trigger duo skill button, verify cooldown, verify effects
- Use Canvas coordinate injection for all UI interactions
- Capture screenshots and console per profile for evidence

</specifics>

<deferred>
## Deferred Ideas
- Full combat sequence automation (spot-check key events instead)
- Automated assertion of duo skill cooldown

</deferred>

---
*Phase: 109-Combat-Log-Toast-Duo-Button-Walkthroughs*
*Context gathered: 2026-12-01*
