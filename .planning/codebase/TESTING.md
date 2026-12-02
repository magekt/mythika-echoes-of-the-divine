# Testing

## Test Runner

- **Framework:** Native Node.js test runner (`node --test`)
- **No external dependencies** — no Jest, Mocha, or other test frameworks
- **Run all tests:** `node --test tests/*.test.js`
- **Run one file:** `node --test tests/world_state.test.js`
- **Run related files:** `node --test tests/travel_map_*.test.js` (explicit glob)
- **Do NOT** use `node --test tests/` — Node treats the directory form as a module path

## Test Counts

| Milestone | Tests | Status |
|-----------|-------|--------|
| v12.0 | ~474 | All pass |
| v13.0 | ~647 | All pass |
| v15.0 | ~692 | All pass |
| v17.0 | ~699 | All pass (1 pre-existing fail unrelated) |
| v19.0 (current) | 763 | All pass (1 pre-existing skip) |

## Test Organization

Tests are organized by system/feature:

- `tests/save_coherence.test.js` — Save hydration, migration, validation
- `tests/combat_balance.test.js` — Combat balance requirements (CBT-01–06)
- `tests/combat_bonds.test.js` — Combat bond passives and synergies
- `tests/combat_readability.test.js` — Combat readability bands
- `tests/combat_sim.test.js` / `tests/combat_sim_early.test.js` — Combat simulations
- `tests/bond_affinity.test.js` / `tests/bond_matrix.test.js` — Affinity system
- `tests/beast_hearts.test.js` / `tests/beast_power.test.js` / `tests/beast_power_evo.test.js` — Spirit beast systems
- `tests/stealth.test.js` / `tests/positioning.test.js` — v17.0 stealth & positioning
- `tests/enemyAI.test.js` / `tests/enemyAI-save.test.js` — Enemy AI
- `tests/raycaster.test.js` — 3D raycaster (init, setMap, setPlayer, render)
- `tests/renderer.test.js` / `tests/renderer_extended.test.js` — Renderer primitives
- `tests/backgrounds.test.js` / `tests/backgrounds_integration.test.js` — Backgrounds
- `tests/layout_harness.test.js` — Layout regression (pre-existing skip)
- `tests/responsive_screen_matrix.test.js` / `tests/responsive_landscape.test.js` — Viewport tests
- `tests/hud_alignment.test.js` — HUD alignment
- `tests/toast_lifecycle.test.js` / `tests/combat_toast_lane.test.js` — Toast system
- `tests/tutorial.test.js` — First-battle tutorial
- `tests/navigation.test.js` / `tests/navigation_flow.test.js` — Navigation
- `tests/input.test.js` — Input handling
- `tests/diagnostics.test.js` — Opt-in diagnostics
- `tests/performance_probe.test.js` — FPS probe
- `tests/xp_curve.test.js` — XP curve and leveling
- `tests/gold_economy.test.js` — Economy
- `tests/world_state.test.js` — World state
- `tests/living_zones.test.js` / `tests/living_zones_variants.test.js` / `tests/living_zones_oath.test.js` — Living zones
- `tests/affinity_persistence.test.js` — Affinity persistence
- `tests/hero_gifts.test.js` / `tests/hero_gifts_data.test.js` — Hero gifts
- `tests/signature_combos.test.js` — Signature combos
- `tests/character_party_integration.test.js` — Character/party integration
- `tests/character_surface_browser_matrix.test.js` — Character surface browser matrix
- `tests/combat_browser_matrix.test.js` — Combat browser matrix
- `tests/lifecycle_browser_matrix.test.js` — Lifecycle browser matrix
- `tests/navigation_browser_matrix.test.js` — Navigation browser matrix
- `tests/backgrounds_browser_matrix.test.js` — Backgrounds browser matrix
- `tests/travel_map_*.test.js` — Travel map tests (multiple)
- `tests/world_events.test.js` — World events
- `tests/feedback.test.js` / `tests/feedback_integration.test.js` — Feedback system
- `tests/panels.test.js` / `tests/button.test.js` — UI components
- `tests/hero_surface.test.js` / `tests/hero_affinity_display.test.js` — Hero surface
- `tests/questLog.test.js` — Quest log
- `tests/travel_map_landmarks.test.js` — Landmarks
- `tests/travel_map_perf.test.js` — Travel map performance
- `tests/tournament_viewport.test.js` — Tournament viewport
- `tests/party_recruit_view.test.js` — Party/recruit view
- `tests/deprecation.test.js` — Deprecation checks
- `tests/welcome_gold.test.js` — Welcome gold
- `tests/zone_rewards.test.js` — Zone rewards
- `tests/damage_fx.test.js` / `tests/damage_floater.test.js` / `tests/damage_burst.test.js` — Damage FX
- `tests/combat_layout_proof.test.js` / `tests/combat_layout_bands.test.js` — Combat layout
- `tests/layout_sweep_drift.test.js` — Layout sweep drift

## UI Invariants Gate

- **Command:** `tools/check_ui_invariants.sh`
- **Checks:** JavaScript syntax (106 files), raw centered-scale back-translate patterns, system script loading (31 scripts)
- **Result:** All checks pass — syntax, script loading, UI invariants clean
- **Must run before:** Browser matrix verification

## Browser Boot Matrix

- **Command:** `python3 tools/verify_matrix.py --budget 6000`
- **Profiles:** Desktop (1280×1400@1x), Phone (390×844@3x), Phone-Land (844×390@3x)
- **Checks:** Chrome boot, `[Mythika] booted dpr=` beacon, screenshot capture
- **Result:** All 3 profiles clean

## FPS Probe

- **Query param:** `?probe`
- **Measurement:** Boot-total profiling, FPS measured every 5 seconds
- **Requirement:** ≥30 FPS on phone profile
- **Current:** 60 FPS measured

## Input-Chain Self-Test

- **Query param:** `&selftest`
- **Purpose:** Synthetic taps through the real input pipeline onto a Forge button
- **Output:** Console log with stage information (scene, modal state, button count, queued clicks, etc.)

## Pre-Existing Skip

- `layout_harness.test.js` has 1 pre-existing skip — not counted as a failure

## Testing Philosophy

- **Contract-level testing** — Tests verify requirement contracts (REQ-IDs, CBT-IDs, etc.)
- **Save-compatible** — All tests preserve save-compatible state
- **No gameplay-rule changes in tests** — Tests verify existing behavior, don't introduce new rules
- **Reduced-motion respected** — All animation tests respect `R.reducedMotion()`
