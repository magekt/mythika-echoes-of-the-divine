# Phase 100: Reduced-Motion Enhancements - Context

**Gathered:** 2026-10-28  
**Status:** Ready for planning

<domain>
## Phase Boundary

Add reduced-motion instant snap for all UI animations and a Settings toggle for reduced-motion that persists via SaveSystem. Closes UIX-07–08.

</domain>

<decisions>
## Implementation Decisions

### Area 1: Reduced-Motion Instant Snap
- All UI animations (spring physics, ease animations, fade transitions) snap instantly when R.reducedMotion() is true
- No intermediate animation states under reduced motion
- Already partially implemented in UI.Button._renderHook (lines 101-105)
- Need to audit all animation code paths for reduced-motion compliance

### Area 2: Settings Toggle for Reduced-Motion
- Settings UI needs a reduced-motion toggle
- Toggle state persists via SaveSystem (G.state.reducedMotion or similar)
- Hydrated on save load via SaveSystem.migrate()
- Toggles R.reducedMotion() globally

### OpenCode's Discretion
- Where to store the reduced-motion preference (G.state.reducedMotion vs G.settings.reducedMotion)
- Exact Settings UI layout for the toggle
- Whether to add a global reduced-motion listener for dynamic changes

</decisions>

<canonical_refs>
## Canonical References

### Phase Definition
- `.planning/ROADMAP.md` — Phase 100: Reduced-Motion Enhancements (Depends on: none) — UIX-07–08
- `.planning/REQUIREMENTS.md` — UIX-07–08

### Files Modified
- `src/engine/renderer.js` — R.reducedMotion() already exists, may need enhancement
- `src/ui/button.js` — Already has reduced-motion check in _renderHook and _updateHook
- `src/systems/save.js` — May need to persist reduced-motion preference
- `src/scenes/settings.js` — May need reduced-motion toggle UI

### Integration Points
- `src/engine/renderer.js` — R.reducedMotion() already exists
- `src/scenes/combatScene.js` — Uses R.reducedMotion() in _updateHook
- `src/scenes/zoneExploration.js` — May use R.reducedMotion()
- `src/systems/save.js` — Persistence of reduced-motion preference

### Contract Gates
- `node --test tests/*.test.js` — must remain green (763+ pass / 1 pre-existing fail)
- `tools/check_ui_invariants.sh` — clean
- `tools/verify_matrix.py --budget 6000` — 3 profiles clean

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `R.reducedMotion()` — Already exists in renderer.js, returns boolean
- `R.reducedMotion.watch()` — Already exists, registers change listener
- `UI.Button._renderHook` — Already checks R.reducedMotion() for instant snap
- `UI.Button._updateHook` — Already checks R.reducedMotion() for spring snap
- `SaveSystem.migrate()` — Already exists in save.js, heals legacy saves

### Established Patterns
- Systems use CommonJS module.exports + window.Global dual export
- SaveSystem.migrate() heals missing/corrupt state with defaults
- Scenes call SaveSystem.migrate() on enter

### Integration Points
- `src/engine/renderer.js` — R.reducedMotion() already exists
- `src/scenes/combatScene.js` — Uses R.reducedMotion() in _updateHook
- `src/scenes/settings.js` — Settings scene, may need reduced-motion toggle
- `src/systems/save.js` — Persistence of reduced-motion preference

</code_context>

<specifics>
## Specific Ideas

- Add reduced-motion toggle to Settings UI
- Store reduced-motion preference in G.state.reducedMotion
- Persist via SaveSystem.migrate()
- Audit all animation code paths for reduced-motion compliance
- Add R.reducedMotion.watch() listener for dynamic changes (optional)

</specifics>

<deferred>
## Deferred Ideas
- Per-system reduced-motion overrides
- Animation duration slider
- Motion intensity setting

</deferred>

---
*Phase: 100-Reduced-Motion-Enhancements*
*Context gathered: 2026-10-28*
