# Phase 113: Worker/cache & &selftest Walkthroughs - Context

**Gathered:** 2026-12-01  
**Status:** Ready for planning

<domain>
## Phase Boundary

Verify service worker precache activation and input-chain self-test on clean save fixture using walkthrough infrastructure. Closes PERF-04–05. Depends on Phase 107 (walkthrough infrastructure).

</domain>

<decisions>
## Implementation Decisions

### Area 1: Worker/cache Walkthrough (PERF-04)
- Verify service worker precache activation
- Use &selftest or canvas interaction for service worker verification

### Area 2: &selftest Walkthrough (PERF-05)
- Verify &selftest input-chain self-test captures events
- Use Canvas coordinate injection for input-chain interaction

### OpenCode's Discretion
- How to verify service worker precache activation without browser devtools
- Exact Canvas coordinates for input-chain interaction
- Whether to simulate full input chain or spot-check key events

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 113: Worker/cache & &selftest Walkthroughs (Depends on: 107) — PERF-04–05
- `.planning/REQUIREMENTS.md` — PERF-04–05

### Files Modified
- `tools/walkthrough_inject.js` — Add worker/cache and input-chain interaction logic

### Integration Points
- `tools/walkthrough_inject.js` — Canvas coordinate injection for input-chain and service worker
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

- Add PERF-04 walkthrough: verify service worker precache activation
- Add PERF-05 walkthrough: verify input-chain self-test captures events
- Use Canvas coordinate injection for all UI interactions
- Capture screenshots and console per profile for evidence

</specifics>

<deferred>
## Deferred Ideas
- Full input chain automation (spot-check key events instead)
- Automated service worker verification

</deferred>

---
*Phase: 113-Worker-Cache-Selftest-Walkthroughs*
*Context gathered: 2026-12-01*
