# Phase 195: MapHelpers / Travel-Map Fixes (TH-2) - Context

**Gathered:** 2026-12-22
**Status:** Ready for planning

<domain>
## Phase Boundary

Resolve MapHelpers.getWorldEvents + travel-map caching/culling failures (classify real bug vs stale first). Gap closure: TH-2 (~6 failures). Success Criteria: MapHelpers/travel-map tests pass.
</domain>

<decisions>
## Implementation Decisions

### Smoke test viewport culling (Q1)
- Keep realm progress panel as-is — do not remove its roundRect border
- Do NOT edit tests/travel_map_perf.test.js (protected test lock)
- The test expectation of ≤2 roundRects doesn't account for the realm progress panel's roundRect at bottom of screen; this remains a known pre-existing failure

### MapHelpers.getWorldEvents hasFlag check (Q2)
- Keep the `if (!MapHelpers.getWorldEvents) return [];` check as defensive programming
- It's not dead code worth removing — serves as a safety guard

### Connector line culling (Q3)
- Add culling for connector lines only when BOTH endpoints are outside the expanded viewport margin (viewport + padding/stroke radius), never using raw tight bounds
</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- tools/smoke_visual_matrix.mjs — Playwright multi-DPR smoke runner with report.json/vision_report.json and optional Nemotron VL grading
- tools/run_smoke.sh — Wrapper script for server lifecycle + exit-code propagation
- tools/check_ui_invariants.sh — UI invariant checks

### Established Patterns
- Vanilla JavaScript, immediate-mode Canvas 2D, no frameworks/bundlers
- Global namespace conventions, script-order dependencies
- Scene.create pattern for scene definitions
- UI.HUD, UI.Feedback, UI.Button, UI.Modal component patterns
- R.colors, R.fonts, R.radius design tokens
- R.roundRect, R.textCenter rendering primitives

### Integration Points
- src/scenes/travelMap.js — Main travel map scene (1574 lines), uses MapHelpers and WorldEvents
- src/scenes/map_helpers.js — MapHelpers utility module (getStatus, getLockReason, getCompletion, getStatusColor, hasInfluence, getControlState, getNarrativeEchoes, getNarrativeEchoColor, getWorldEvents)
- src/systems/world_events.js — WorldEvents system (generate, tick, resolve, getForZone, getActive, pruneHistory)
- src/data/map_layout.js — MapLayout with zones and LC_RPATH-style resolution
- src/data/zones.js — Zone definitions
- src/data/zone_variants.js — Zone variant definitions
- src/data/world_events.js — World event definitions
- src/systems/world_state.js — World state management
- src/engine/game.js — Game loop, G global, gScene navigation
- src/engine/navigation.js — Navigation helpers
- src/engine/rendero.js — Renderer
</code_context>

<specifics>
## Specific Ideas

No specific requirements — open to standard approaches
</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope
</deferred>
