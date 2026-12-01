# Phase 114: Worker/cache Activation Walkthrough — Context

**Gathered:** 2026-12-01  
**Status:** Ready for planning

<domain>
## Phase Boundary

Verify service worker precache activation on clean save fixture using walkthrough infrastructure (verify_matrix.py + walkthrough_inject.js). Closes WALK-09. Depends on Phase 107 (walkthrough infrastructure).

</domain>

<decisions>
## Implementation Decisions

### Area 1: Service Worker Precache Walkthrough
- Use walkthrough_inject.js to inject click at service worker toggle area
- Verify service worker registration via serviceWorker registration state
- Capture screenshots and console per profile for evidence
- Depends on Phase 107 walkthrough infrastructure (verify_matrix.py + walkthrough_inject.js)

### OpenCode's Discretion
- Exact Canvas coordinates for service worker toggle
- Whether to simulate full registration or spot-check key events
- How to verify service worker precache activation without DOM inspection

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 114: Worker/cache Activation Walkthrough (Depends on: 107) — WALK-09
- `.planning/REQUIREMENTS.md` — WALK-09

### Files Modified
- `tools/walkthrough_inject.js` — Add worker/cache activation interaction logic

### Integration Points
- `tools/walkthrough_inject.js` — Canvas coordinate injection for service worker toggle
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

- Add WALK-09 walkthrough function to tools/walkthrough_inject.js
- Use Canvas coordinate injection for service worker toggle interaction
- Capture screenshots and console per profile for evidence

</specifics>

<deferred>
## Deferred Ideas
- Full service worker lifecycle automation (spot-check key events instead)
- Automated assertion of service worker activation state

</deferred>

---
*Phase: 114-Worker-cache-Activation-Walkthrough*
*Context gathered: 2026-12-01*
