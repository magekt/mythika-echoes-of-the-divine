# Phase 107: Walkthrough Infrastructure - Context

**Gathered:** 2026-12-01  
**Status:** Ready for planning

<domain>
## Phase Boundary

Extend verify_matrix.py for walkthrough page serving and create Canvas coordinate injection script for walkthroughs. Closes WALK-01: build the infrastructure that all walkthrough phases depend on.

</domain>

<decisions>
## Implementation Decisions

### Area 1: Walkthrough Page Serving
- Extend verify_matrix.py to serve walkthrough pages (index.html with injected walkthrough scripts)
- Walkthrough pages served loopback-only at /__walkthrough__.html (never committed)
- Use script ORDER injection (inject.js + driver.js pattern from layout_harness)

### Area 2: Canvas Coordinate Injection
- Canvas game has no DOM buttons - simulate input via Canvas coordinate injection
- Inject walkthrough script via script ORDER before first `src="src/"` game script
- Synthetic MouseEvent at Canvas coordinates for button clicks

### OpenCode's Discretion
- Exact Canvas coordinate mapping for each UI element
- Whether to use synthetic events or direct state manipulation for certain interactions
- How to handle Canvas DPR scaling for click coordinates

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 107: Walkthrough Infrastructure (Depends on: none) — WALK-01
- `.planning/REQUIREMENTS.md` — WALK-01

### Files Modified
- `tools/verify_matrix.py` — Extend for walkthrough page serving
- New: `tools/walkthrough_inject.js` — Canvas coordinate injection script

### Integration Points
- `tools/verify_matrix.py` — Existing browser matrix harness to extend
- `index.html` — Script loading order for injected walkthrough scripts
- `tools/layout_harness/inject.js` — Reference pattern for script order injection

### Contract Gates
- `node --test tests/*.test.js` — must remain green (763+ pass / 1 pre-existing fail)
- `tools/check_ui_invariants.sh` — clean
- `python3 tools/verify_matrix.py` — 3 profiles clean

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `tools/verify_matrix.py` — Boots headless Chrome across 3 device profiles, greps for `[Mythika] booted dpr=` beacon
- `tools/layout_harness/inject.js` — Reference pattern for script order injection
- `tools/layout_harness/driver.js` — Reference pattern for walkthrough driver
- `index.html` — Script loading order contract

### Established Patterns
- Script ORDER injection (inject before first `src="src/"` game script)
- Loopback-only serving (never committed)
- Console capture per profile
- Screenshot capture per profile

</code_context>

<specifics>
## Specific Ideas

- Add walkthrough mode to verify_matrix.py (similar to --layout flag)
- Create tools/walkthrough_inject.js following inject.js pattern
- Create tools/walkthrough_driver.js following driver.js pattern
- Wire walkthrough page into index.html script order before first game script
- Implement Canvas coordinate injection for WALK-01–08 interactions

</specifics>

<deferred>
## Deferred Ideas
- Multiple walkthrough pages for different scenarios
- Automated assertion of expected state changes per walkthrough
- Screenshot diffing against expected UI states

</deferred>

---
*Phase: 107-Walkthrough-Infrastructure*
*Context gathered: 2026-12-01*
