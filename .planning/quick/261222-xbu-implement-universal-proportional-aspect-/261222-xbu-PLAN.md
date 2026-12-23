---
phase: 261222-xbu-implement-universal-proportional-aspect
plan: 01
type: execute
wave: 1
depends_on: []
files_modified: [index.html, styles/game.css, src/engine/game.js, src/engine/viewport.js]
autonomous: true
requirements: []
user_setup: []

must_haves:
  truths:
    - "Game displays at locked 400:800 aspect ratio on all viewports (portrait, landscape, ultra-wide)"
    - "Canvas container scales proportionally via CSS min(100vw, calc(100vh * (400/800))) — never clips or distorts"
    - "Logical coordinate space is fixed at G.W=400, G.H=800 regardless of display size"
    - "Pointer/touch input normalizes against canvas.getBoundingClientRect() into (400, 800) logical space"
    - "Canvas backing store scales by devicePixelRatio via ctx.setTransform(scaleX, scaleY) for crisp rendering"
    - "No regression: travel_map_perf.test.js, welcome_transition.test.js, beast_hearts.test.js untouched; all existing guardrails intact"
  artifacts:
    - path: "index.html"
      provides: "Inline CSS: body flexbox centering, #game-container aspect-ratio + proportional width"
      contains: "aspect-ratio: 400 / 800"
    - path: "styles/game.css"
      provides: "External CSS matching inline container styling (consistency, not loaded at runtime)"
      contains: "aspect-ratio: 400 / 800"
    - path: "src/engine/game.js"
      provides: "Fixed DESIGN_W=400/DESIGN_H=800 constants, rewritten fitGame() keeping logical space fixed"
      contains: "DESIGN_W"
    - path: "src/engine/viewport.js"
      provides: "initDprBacking() used by fitGame() for DPR backing store allocation"
      contains: "initDprBacking"
  key_links:
    - from: "index.html inline <style> #game-container"
      to: "src/engine/game.js fitGame()"
      via: "CSS handles proportional display sizing; JS handles DPR backing store only"
      pattern: "aspect-ratio.*400 / 800"
    - from: "src/engine/input.js pointer handlers"
      to: "src/engine/game.js G.W/G.H"
      via: "(clientX - r.left) * (G.W / r.width) normalizes to logical 400x800"
      pattern: "G\.W / r\.width"
    - from: "src/engine/viewport.js initDprBacking"
      to: "src/engine/game.js G.ctx"
      via: "ctx.setTransform(dpr, 0, 0, dpr, 0, 0) maps logical to device pixels"
      pattern: "setTransform"
---

<objective>
Implement universal proportional aspect-ratio and DPR canvas scaling with zero regression to existing guardrails.

Layer A (CSS): Lock outer canvas container to aspect-ratio 400/800 with width: min(100vw, calc(100vh * (400/800))), centered in overflow-hidden body wrapper.

Layer B (JS): Fix G.W=400, G.H=800 as single logical coordinate space; DPR backing store via ctx.setTransform(scaleX, scaleY); input normalization already correct in input.js.

Purpose: Ensure the game renders at consistent 400:800 logical coordinates on every device, with CSS handling proportional display scaling and JS handling DPR backing resolution.
Output: Updated index.html, styles/game.css, src/engine/game.js, src/engine/viewport.js.
</objective>

<execution_context>
@$HOME/.config/opencode/get-shit-done/workflows/execute-plan.md
@$HOME/.config/opencode/get-shit-done/templates/summary.md
</execution_context>

<context>
@/Users/admin/Documents/Deepankar Project/dragonSword_EXPMinima/index.html
@/Users/admin/Documents/Deepankar Project/dragonSword_EXPMinima/styles/game.css
@/Users/admin/Documents/Deepankar Project/dragonSword_EXPMinima/src/engine/game.js
@/Users/admin/Documents/Deepankar Project/dragonSword_EXPMinima/src/engine/viewport.js
@/Users/admin/Documents/Deepankar Project/dragonSword_EXPMinima/src/engine/input.js
@/Users/admin/Documents/Deepankar Project/dragonSword_EXPMinima/tests/travel_map_perf.test.js
@/Users/admin/Documents/Deepankar Project/dragonSword_EXPMinima/AGENTS.md
</context>

<tasks>

<task type="auto">
  <name>task 1: Layer A — CSS container proportional scaling (index.html + styles/game.css)</name>
  <files>index.html, styles/game.css</files>
  <action>
    In index.html inline <style> block (lines 14-21):
    1. Update body rule: add `display: flex; justify-content: center; align-items: center; min-height: 100vh; min-height: 100dvh;` so the body is an overflow-hidden flex wrapper centering the container.
    2. Replace #game-container rule: change `width: 100%; max-width: 400px;` to `width: min(100vw, calc(100vh * (400 / 800))); aspect-ratio: 400 / 800;`. Add `background: #15152a; border: 3px solid #e8a030; border-radius: 8px; box-shadow: 0 0 40px rgba(232, 160, 48, 0.3); box-sizing: border-box;` to match the visual card styling from game.css.
    3. Keep #game-canvas rule unchanged (`width: 100%; height: 100%; display: block;`).

    In styles/game.css:
    4. Replace #game-container rule: change `width: 400px; height: 720px;` to `width: min(100vw, calc(100vh * (400 / 800))); aspect-ratio: 400 / 800;`. Remove `max-width`/`max-height` constraints that conflict with proportional sizing.
    5. Keep #game-canvas rule unchanged. Keep `.fill` class and `@media` rules for backward compatibility (no longer toggled by JS).

    Do NOT modify any JS files in this task. Do NOT touch test files (beast_hearts, travel_map_perf, welcome_transition).
  </task>
  <verify>
    grep -c "aspect-ratio: 400 / 800" index.html styles/game.css && grep -c "min(100vw, calc(100vh" index.html styles/game.css && grep -c "display: flex" index.html
  </verify>
  <done>
    Both index.html inline style and styles/game.css contain aspect-ratio: 400 / 800 and width: min(100vw, calc(100vh * (400 / 800))) in #game-container rules; body has flexbox centering in index.html inline style; no JS or test files modified
  </done>
</task>

<task type="auto">
  <name>task 2: Layer B — Fixed logical canvas + DPR backing (game.js + viewport.js)</name>
  <files>src/engine/game.js, src/engine/viewport.js</files>
  <action>
    In src/engine/game.js:
    1. Add DESIGN_W = 400 and DESIGN_H = 800 constants near the G declaration (after line 294, before G object).
    2. Change G declaration line 279: `G.W: 400, H: 720` → `G.W: 400, H: 800`.
    3. Rewrite fitGame() (lines 409-450):
       - Remove adaptive viewport logic (computeViewportDims call, phone/desktop split, CSS transform scaling, fill class toggling).
       - Keep G.W = DESIGN_W, G.H = DESIGN_H fixed (never changed by fitGame).
       - Compute dpr from window.devicePixelRatio || 1, cap at 3.
       - Set G.viewportProfile based on window orientation.
       - Reallocate canvas backing via initDprBacking(G.canvas, DESIGN_W, DESIGN_H, dpr) only when dpr changes (guarded by G._lastFit).
       - Keep landscape phone Hints.nudge.
       - Keep resize/orientation event handlers calling scheduleRefit → fitGame.
    4. Update the comment at line 456 to reflect fixed logical space + DPR backing.

    In src/engine/viewport.js:
    5. No changes needed — initDprBacking(canvas, W, H, dpr) already accepts W, H, dpr parameters and does canvas.width = W * dpr, canvas.height = H * dpr, ctx.setTransform(dpr, 0, 0, dpr, 0, 0). computeViewportDims becomes unused but is kept for backward compatibility.

    Input.js verification (no changes expected):
    6. Confirm input.js pointer handlers already normalize via `(clientX - r.left) * (G.W / r.width)` and `(clientY - r.top) * (G.H / r.height)` into (400, 800) logical space — no edits needed.

    Do NOT touch test files. Do NOT add Playwright to package.json. Do NOT use force push.
  </task>
  <verify>
    node --check src/engine/game.js && node --check src/engine/viewport.js && git diff --check && grep -c "DESIGN_W" src/engine/game.js && grep -c "H: 800" src/engine/game.js | head -1
  </verify>
  <done>
    G.W=400 and G.H=800 fixed in game.js; DESIGN_W/DESIGN_H constants defined; fitGame() no longer modifies G.W/G.H; initDprBacking allocates 400*dpr x 800*dpr backing store; input.js normalization unchanged (already correct); node --check and git diff --check pass
  </done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| CSS container → Canvas backing store | CSS display size vs backing store resolution — mismatch causes blurry rendering or coordinate drift |
| Pointer input → Logical coordinates | getBoundingClientRect() denominator must match CSS container size for correct hit-testing |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-B-01 | Denial of Service | #game-container CSS | mitigate | aspect-ratio + min() width ensures container always fits within viewport bounds; no overflow or clipping possible |
| T-B-02 | Elevation of Privilege | Input coordinate mapping | mitigate | Normalization uses G.W/G.H (fixed 400/800) against getBoundingClientRect() — hitboxes stay exact regardless of display scale |
| T-B-03 | Information Disclosure | Canvas backing store | accept | No sensitive data rendered to canvas; DPR scaling only affects visual sharpness |
</threat_model>

<verification>
- node --check src/engine/game.js passes
- node --check src/engine/viewport.js passes
- git diff --check passes (no whitespace errors)
- ./tools/check_ui_invariants.sh passes (all-source syntax and UI/script-loading invariants)
- SMOKE_PORT=3001 ./tools/run_smoke.sh passes (no --grade flag)
- travel_map_perf.test.js, welcome_transition.test.js, beast_hearts.test.js remain byte-identical
</verification>

<success_criteria>
- index.html #game-container: aspect-ratio 400/800, width: min(100vw, calc(100vh * (400/800))), centered in flex body
- styles/game.css matches inline CSS for container
- game.js: G.W=400, G.H=800 fixed; DESIGN_W/DESIGN_H constants; fitGame() preserves fixed logical space
- viewport.js: initDprBacking unchanged, allocates 400*dpr x 800*dpr backing store
- input.js: pointer normalization into (400, 800) logical space (unchanged, already correct)
- All three protected test files untouched
- No Playwright added to package.json
- Non-force push to origin/master only
</success_criteria>

<output>
After completion, create .planning/quick/261222-xbu-implement-universal-proportional-aspect-/261222-01-SUMMARY.md
</output>