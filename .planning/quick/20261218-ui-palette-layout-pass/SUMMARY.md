---
status: incomplete
---

# Summary

UI color-scheme & layout-consistency pass implemented on `master` (base `288f9c2`) for 393x852 @ dpr=3. Status stays `incomplete` until the user visually verifies the SHA and the Fixer completes the deferred `sw.js` CACHE bump.

## Design changes
- `src/ui/design-tokens.js` + `src/engine/renderer.js`: obsidian/indigo surfaces (`surface #15182b`, `surfaceElevated #202541`); slate-indigo replaces cobalt blue; muted jade replaces green; `info` updated; added `surfaceObsidian` / `surfaceIndigo` / `activity` / `activityMuted` tokens.
- `src/ui/heroSurface.js`: resolved `designTokens` vs `R.colors` precedence — clears deferred `hero_affinity` #1 at the source (no assertion edited).
- `src/ui/hud.js`: prana color routed to the semantic activity token.
- `src/scenes/ashram.js`: separated resource / zone / journey / rate bands; moved the progression tree below the activity cards (paired `save`/`translate`/`restore` offset) to fix header + tile overlaps; repositioned activity-card text.
- `src/scenes/cultivationScene.js`: tightened hero-to-realm spacing.

## Test / fixture sync (stale snapshots from the intentional design changes; no assertion logic altered)
- `tests/renderer.test.js`, `tests/renderer_extended.test.js`: `surface` / `surfaceElevated` snapshots `#1a1a30`/`#222240` -> `#15182b`/`#202541`.
- `tools/layout_harness/expected_pairs.json`: `translate` count `42` -> `43` (ashram progression-tree offset).

## Verification
- `node --test tests/*.test.js`: 1176 tests — **1171 pass / 4 fail / 1 skip**. The 4 failures are the untouched deferred set (`beast_hearts`, `character_create_preview`, `travel_map_perf`, `welcome_transition`); `hero_affinity` #1 now passes. Zero new failures.
- `tools/check_ui_invariants.sh`: passed (115 JS files, 32 system scripts).
- `node --check`: all changed source files OK.

## Pending
- User visual verification at 393x852 (unregister the service worker / use incognito first — JS assets are cache-first under `mythika-v26`).
- `sw.js` CACHE bump `mythika-v26` -> `mythika-v27` deferred to the Fixer post-verification.