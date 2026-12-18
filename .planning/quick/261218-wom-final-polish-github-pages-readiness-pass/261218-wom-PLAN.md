---
status: planning
---

# Quick 261218-wom: Final polish & GitHub Pages readiness pass (393x852 @ dpr=3)

## Description

Final polish and GitHub Pages readiness pass on `master` (base `2b55643`, one commit after `02358bb` second UI pass) at `393×852` (`dpr=3`). Deploy target: `https://magekt.github.io/mythika-echoes-of-the-divine/`. Preserve what already works in the latest captures (return-to-Ashram `Alchemy`/`Forge`/`Beasts` cards, Cultivation's `Attempt Breakthrough` state, Forge's `NPC Smith`/gear summary) and fix only the remaining defects.

### Fix areas

1. **Token & surface consistency (source-level):** Unify `src/ui/design-tokens.js`, `R.colors` (`src/engine/renderer.js`), `src/ui/heroSurface.js`, `src/ui/hud.js`, and `src/ui/feedback.js` (`UI.PreviewTooltip` vs `BlockerTooltip`) so secondary/disabled slots never fall back to blank cream blocks and `hero_affinity` #1 stays green (affinity tier bar fill in `heroSurface.js` tierFills — keep the `success` green).
2. **Ashram:** Separate `Upgrade Ashram Lv.1 → 2` from its sub-line; keep `Shrine/Garden/Workshop` off `PROGRESSION` tiles; clamp/offset `Library Lv.1` & `Meditation Hall Lv.2` tooltips away from lower nodes; tighten top resource/toast clearance on return.
3. **Region Map:** Route/stop the center line outside realm cards; improve top pill contrast; prevent requirement-text clipping.
4. **Party:** Fix the washed-out hero card & right-edge text clipping.
5. **Cultivation:** Give all lower action slots explicit dark-mode labels/states (not blank cream bars).
6. **Alchemy & Forge:** Balance/align Alchemy's recipe card layout; replace Forge's blank bottom CTA with a labeled, high-contrast action state.
7. **Cache bump, verification & GitHub Pages push (orchestrator/Fixer):** After designer fixes verified locally (SW unregistered / incognito), bump `sw.js` `CACHE` `mythika-v26` → `mythika-v27`; run full suite + `git diff --check`; commit docs; push `origin/master`; confirm Pages serves the updated `sw.js`; leave the port-3000 server running.

### STRICT STOP constraints

- Do NOT run `/gsd-audit-milestone` or `/gsd-complete-milestone v26.0`.
- Do NOT mutate unrelated test assertions; keep the 4 deferred Node failures untouched (`beast_hearts`, `character_create_preview`, `travel_map_perf`, `welcome_transition`).
- Designer does NOT bump `sw.js` (CACHE stays `mythika-v26` during design work) and does NOT push — orchestrator handles the bump, docs commit, and push.

## Tasks

### Task 1: Token & surface unification (designer)
- **files:** `src/ui/design-tokens.js`, `src/engine/renderer.js`, `src/ui/heroSurface.js`, `src/ui/hud.js`, `src/ui/feedback.js`
- **action:** Audit disabled/secondary slot fills across the five files; replace cream fallbacks (`surface`/`panel`/`btnGold`/`btn` in disabled branches) with dark semantic tokens; unify `UI.PreviewTooltip` and `UI.BlockerTooltip` surfaces; preserve the affinity green tier fill.
- **verify:** `node --check`; no cream fills left in disabled/secondary branches; tierFills green intact.
- **done:** No blank cream blocks in secondary/disabled slots; tooltip surfaces consistent.

### Task 2: Targeted screen fixes (designer)
- **files:** `src/scenes/ashram.js`, `src/scenes/travelMap.js` (+ `map_helpers.js`), `src/scenes/party.js`, `src/scenes/cultivationScene.js`, `src/scenes/alchemyScene.js`, `src/scenes/forge.js`
- **action:** Implement fix areas 2–6, preserving the working elements listed above.
- **verify:** Browser check at 393×852 dpr=3 (agent-browser, SW unregistered / incognito) + geometry review of layout bands.
- **done:** All listed defects resolved; preserved elements intact.

### Task 3: Verification (designer)
- **files:** none (test-only)
- **action:** Run `node --test tests/*.test.js`, `tools/check_ui_invariants.sh`, `node --check` on every changed file, `git diff --check`.
- **verify:** Baseline 1176 tests → 1171 pass / 4 fail / 1 skip; the 4 deferred failures are the only failures.
- **done:** Counts recorded in SUMMARY.md.

### Task 4: Cache bump + docs + push (orchestrator/Fixer)
- **files:** `sw.js`, `.planning/STATE.md`, task docs
- **action:** Bump `sw.js` CACHE `mythika-v26` → `mythika-v27`; update STATE.md "Quick Tasks Completed" + Last activity; commit docs; push `origin/master`; verify GitHub Pages serves the updated `sw.js`; confirm port-3000 PID alive.
- **verify:** Pages `sw.js` contains `mythika-v27`; suite re-run matches baseline.
- **done:** Final SHA + test counts reported.

## Must-haves

- No blank cream blocks in secondary/disabled slots across design-tokens/R.colors/heroSurface/hud/feedback; `hero_affinity` #1 green preserved.
- Ashram: upgrade label separated from sub-line; no Shrine/Garden/Workshop on PROGRESSION tiles; Library/Meditation Hall tooltips clamped away from lower nodes; top resource/toast clearance on return.
- Region Map: center line not through realm cards; top pill legible; no requirement-text clipping.
- Party: hero card contrast restored; no right-edge clipping.
- Cultivation: every lower action slot has an explicit dark-mode label/state.
- Alchemy: recipe cards balanced/aligned. Forge: bottom CTA labeled + high-contrast.
- Preserved: return-to-Ashram Alchemy/Forge/Beasts cards; Cultivation Attempt Breakthrough state; Forge NPC Smith/gear summary.
- `sw.js` CACHE bumped to `mythika-v27` only after fixes verified; 4 deferred failures untouched; port 3000 left running.

## Deferred (explicitly out of scope)

- The 4 deferred Node test failures (`beast_hearts`, `character_create_preview`, `travel_map_perf`, `welcome_transition`).
- `/gsd-audit-milestone`, `/gsd-complete-milestone v26.0`.