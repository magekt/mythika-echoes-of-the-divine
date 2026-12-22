---
phase: quick
plan: 01
type: execute
wave: 1
depends_on: []
autonomous: true
files_modified:
  - src/scenes/characterCreate.js
  - src/scenes/ashram.js
  - src/scenes/title.js
  - src/scenes/welcome.js
  - .planning/quick/261221-psn-fix-and-verify-fresh-new-character-start/261221-psn-SUMMARY.md
requirements:
  - UI-01  # Character Selection — Path screen: pill/stat/ability layout, bottom action CTA
  - UI-02  # Character Selection — Hero screen: stat-string overflow, header copy, back/confirm at 360px
  - UI-03  # Ashram — toast/HUD decoupling, HUD gold/level state sync, bar labels, card spacing, node/connector collisions
  - UI-04  # Title/Welcome — Skip Chapter right-edge clipping, wordmark/Mount Meru spacing, New Game flow preservation
  - DOC-01  # Replace CI placeholder conclusion line in 261221-psn SUMMARY.md
  - VER-01  # Full verification gate: node --check, full suite, check_ui_invariants.sh, smoke run, --grade if NIM 503 cleared
user_setup: []
must_haves:
  truths:
    - "Path screen (step 0): role/stat pills (Tank/DPS/Control etc.) never overlap class description or stat string; ability preview boxes/icons/badges sit inside card bounds with consistent padding; bottom action card is a clearly labeled confirm/continue CTA"
    - "Hero screen (step 1): STR/AGI/MAG/DEF stat string never overflows the right edge of the hero card at 360px width; header/subtitle copy ('path selected', 'Choose your hero') is clean and untruncated; back/confirm controls remain fully accessible and unclipped at 360px"
    - "Ashram: 'Auto-saved just now' toasts never overlap the top HUD bar; HUD gold/prana/level/cultivation readouts reflect live G.state (e.g. 50g / Lv1 after confirmCreate) not stale DEFAULT_DATA 0g/Lv1 0/1; HP/MP bar labels and right-aligned Prana rate have contrast and do not clip; journey cards (e.g. Karna's Armor) have clean spacing; building node labels/connectors (Shrine, Garden, Workshop, Library, Meditation Hall) do not collide with each other, the welcome toast, or bottom dock controls"
    - "Title/Welcome: 'Skip Chapter' button does not clip at the right edge; wordmark ('MYTHIKA') and 'Mount Meru' subtitle have tight, clean spacing; fresh-save New Game flow (title → characterCreate → welcome → ashram) remains intact and verified"
    - "Docs: the placeholder CI conclusion line '[conclusions filled in after gh run view output]' in 261221-psn SUMMARY.md is replaced with actual CI conclusions (or a cleanly documented follow-up) via a normal, non-amend, non-force-push commit"
    - "Verification: node --check passes on all changed JS/MJS; bash -n / zsh -n passes on any shell script; git diff --check is clean; full Node suite runs at known 1172/3 baseline (exactly the 3 protected failures); check_ui_invariants.sh exits 0; SMOKE_PORT=3001 ./tools/run_smoke.sh (no --grade) → PASS with 0 console/page errors and 0 scene misses; a --grade run is performed and reported if NIM 503 has cleared"
  artifacts:
    - path: "src/scenes/characterCreate.js"
      provides: "Path screen (step 0) class pill/stat/ability layout + Hero screen (step 1) stat string/header/back-confirm layout + step 2 confirm CTA"
    - path: "src/scenes/ashram.js"
      provides: "HUD state sync (gold/prana/level/cultivation from G.state), toast position decoupled from HUD, bar labels/clipping, journey-card spacing, progression node/line collision fixes"
    - path: "src/scenes/title.js"
      provides: "Wordmark/Mount Meru spacing, New Game → characterCreate flow (unchanged)"
    - path: "src/scenes/welcome.js"
      provides: "Skip Chapter right-edge clipping fix"
    - path: ".planning/quick/261221-psn-fix-and-verify-fresh-new-character-start/261221-psn-SUMMARY.md"
      provides: "CI placeholder conclusion line replaced with actual conclusions or documented follow-up"
  key_links:
    - from: "src/scenes/characterCreate.js"
      to: "class description + playstyle pill row"
      via: "pill Y-offset below description, stat string below pill row, skill cards centered within card bounds"
      pattern: "cls.playstyle.*tagW|bonusStr|skillY"
    - from: "src/scenes/characterCreate.js"
      to: "hero card stat string + right edge"
      via: "measureText-truncated stat string at card right edge minus padding"
      pattern: "HP:.*MP:.*STR:.*AGI:.*MAG:.*DEF:"
    - from: "src/scenes/ashram.js"
      to: "UI.HUD().render(G.ctx) in game.js"
      via "pass live G.state data (gold, prana, party, cultivationProgress) instead of no-arg DEFAULT_DATA call"
      pattern: "UI.HUD().render"
    - from: "src/scenes/ashram.js"
      to: "UI.Feedback.renderToasts / Notify.render"
      via "toast Y offseted below HUD height so auto-save toasts never overlap the top HUD bar"
      pattern: "renderToasts|Notify.show"
    - from: "src/scenes/welcome.js"
      to: "Skip Chapter button right edge"
      via "button x = G.W - 70 (was G.W - 60) so right edge clears the screen edge at 360px"
      pattern: "Skip Chapter"
---

# Quick Plan: 261222-ixu — Focused UI/layout pass + smoke verification

## Objective

Execute a focused UI/layout and smoke-grading pass on Mythika: Echoes of the Divine (master, on top of pushed HEAD 2c24b30). Fix six requirement areas:

1. **Character Selection — Path Screen** (step 0 in characterCreate.js): pill/stat/ability layout, bottom action CTA
2. **Character Selection — Hero Screen** (step 1 in characterCreate.js): stat-string overflow, header copy, back/confirm at 360px
3. **Ashram Screen & State Sync** (ashram.js + hud.js data flow): toast/HUD decoupling, HUD gold/level state sync, bar labels, card spacing, node/connector collisions
4. **Title, Mount Menu & Intro Transitions** (title.js, welcome.js): Skip Chapter clipping, wordmark/Mount Meru spacing, New Game flow preservation
5. **Docs** (261221-psn SUMMARY.md): replace CI placeholder conclusion line
6. **Verification** (per AGENTS.md + task constraints): all checks, smoke run, --grade if NIM 503 cleared

**Purpose:** The v26.0 milestone is LOCKED — no milestone commands, no ROADMAP edits, no protected-test-file changes. This is a quick, self-contained UI polish + verification task. All six areas are atomic and self-contained.

**Output:** committed changes to 4 source files + SUMMARY.md placeholder replacement; normal (non-amend, non-force-push) commit; verification evidence recorded.

## Execution Context

@$HOME/.config/opencode/get-shit-done/workflows/execute-plan.md
@$HOME/.config/opencode/get-shit-done/templates/summary.md

## Context

@.planning/STATE.md
@.planning/ROADMAP.md
@AGENTS.md
@src/scenes/characterCreate.js
@src/scenes/ashram.js
@src/scenes/title.js
@src/scenes/welcome.js
@src/ui/hud.js
@src/engine/game.js (HUD render site line 712, PRE_GAME_SCENES gate)
@src/ui/feedback.js (toast rendering)

### Key interfaces (extracted from codebase — executors use these directly, no exploration needed)

From src/scenes/characterCreate.js:
- `buildClassButtons()` (line 223): step 0 Path screen. Class button at `UI.Button(20, y, G.W - 40, 80, ...)`. Playstyle tags rendered at `by + 54`, stat string at `by + 76`, gloss text at `by + 88`. Skill cards at `skillY = y + 88`, width 100, gap 8, `skillsStartX = 20`. Bottom: `UI.Button(60, y, 280, 36, '←  Back to Title')` at line 372.
- `buildHeroButtons()` (line 379): step 1 Hero screen. Hero card at `UI.Button(15, y, G.W - 30, 74, ...)`. Stat string `HP:XX MP:XX STR:XX AGI:XX MAG:XX DEF:XX` at `by + 58` (line 436). Preview button `👁` at `btn.x + btn.w - 50`. Bottom: `UI.Button(60, y, 280, 36, '←  Back')` at line 504.
- `buildConfirmButtons()` (line 514): step 2. `UI.BtnGold(60, y, 280, 44, 'Begin Journey')` at line 522 + `UI.Button(60, y, 280, 36, '←  Back')` at line 529.
- `confirmCreate()` (line 637): sets `G.state.party = [hero]`, `G.state.gold = 50`, `G.state.ashramLevel = 1` — the state-sync source of truth.

From src/scenes/ashram.js:
- `render()` (line 888): header bands at y 24-92, stats panel 100-212, resources row at y 220, zone at 260, journey at 274-296, rate panel at y 280/312.
- HP bar label at `content.y + 58` (line 930), MP bar label at `content.y + 76` (line 936).
- Prana rate right-aligned at `panelX + panelW - pranaTextWidth - 16` (line 1028).
- Progression tree nodes at tierY [340, 460, 580, 700], radius 20, labels at `node.y + 4` (line 434).
- Bottom dock: `navBarHeight: 44` at `G.H - this.navBarHeight` (line 482).
- Journey cards: 3-column grid, `ch = 86` (line 645), `gridGap = 8`.

From src/scenes/title.js:
- Wordmark 'MYTHIKA' sprite at `G.W / 2 - 104`, width 208 (line 115). 'Mount Meru' subtitle at `ty + 155` (line 126). 'New Game' → `gScene('characterCreate', true)` (line 37).
- Version text 'v24.0 - A Mythic Idle RPG' at `G.H - 20` (line 145).

From src/scenes/welcome.js:
- Skip Chapter button: `UI.Button(G.W - 60, 20, 50, 30, 'Skip Chapter', ...)` at line 48. Right edge at G.W - 10.
- Intro done anchor already fixed by previous task (continueY at line 272).

From src/ui/hud.js:
- HUD renders DEFAULT_DATA (gold:0, prana:0, party:[], cultivation 0/1) when called with no args. `hudHeight = R.responsiveScale(R.spacing.xxl)` = 48px base (line 36).
- Called from game.js line 712 with no data → stale 0g/Lv1/0/1.

### Constraints (hard locks — DO NOT VIOLATE)

1. v26.0 locked: no /gsd-audit-milestone, no /gsd-complete-milestone, no ROADMAP.md or milestone-state edits.
2. tests/beast_hearts.test.js, tests/travel_map_perf.test.js, tests/welcome_transition.test.js — byte-identical, not one byte changed.
3. Do NOT add Playwright to package.json / package-lock.json.
4. Do NOT force-push. Normal commit only (explicitly authorized for SUMMARY.md placeholder replacement).
5. Script order and classic globals in index.html are runtime contracts — no defer/async/modules/reordering.
6. Preserve R.reducedMotion() behavior everywhere.
7. The literal `UI.HUD().render(G.ctx)` substring must stay on its line in game.js (HUD-07 test guard).

## Tasks

<task type="auto">
  <name>Task 1: Character Selection Layout — Path screen (step 0) + Hero screen (step 1) in characterCreate.js</name>
  <files>src/scenes/characterCreate.js</files>
  <action>
    Implement all Path-screen and Hero-screen layout fixes in src/scenes/characterCreate.js:

    **(a) Path screen (step 0) — pill/stat/ability layout (UI-01):**
    - In `buildClassButtons()` render closure (lines 240-291): reorder vertical stacking so nothing overlaps:
      1. Class name/icon at by + 20 (existing, keep).
      2. Description `cls.desc + ' — ' + cls.focus` at by + 40 (existing, keep).
      3. Playstyle pill tags: move from `by + 54` to `by + 62` (8px below description baseline) so long descriptions never collide with the first pill. Cap total pill width: if `tx + tagW > bx + bw - 14`, stop rendering further pills (no overflow past card right edge).
      4. Stat string `bonusStr` at by + 76 (existing, keep) — ensure it starts below the pill row: if any pills rendered, move stat string to `by + 76` only if pill row bottom (by + 62 + 18 + 4) < by + 76, else `by + 84`.
      5. Gloss labels at by + 88 (existing) — keep below stat string.
    - Skill cards below class button (lines 306-367): center skill cards horizontally within the button width instead of left-aligning at skillsStartX=20. Compute `skillsStartX = bx + (bw - (skillCardW * n + skillGap * (n-1))) / 2` clamped to `[bx + 10, bx + bw - 10 - totalW]`. Ensure the rightmost card never exceeds `bx + bw - 10`.
    - Bottom action card (step 0, line 372): keep '←  Back to Title' — it is already a clearly labeled action. Ensure it fits at 360px: x=60, w=280 → right edge 340 < 360 OK; no change needed unless overlapping content above.

    **(b) Hero screen (step 1) — stat overflow, header copy, back/confirm (UI-02):**
    - Stat string line 436: `HP:XX MP:XX STR:XX AGI:XX MAG:XX DEF:XX`. Measure width with `ctx.measureText()`. If width > `bw - 36` (card width minus left/right padding), truncate to `HP:XX MP:XX STR:XX AGI:XX` then `HP:XX MP:XX STR:XX` then `HP:XX MP:XX` with ellipsis, each checked against `bw - 36`. Draw truncated string at `bx + 18, by + 58`.
    - Header copy (lines 196-199): keep 'path selected' at y=80 and 'Choose your hero' at y=98. Verify vertical gap (18px) is sufficient at R.fonts.sm — if overlapping, increase second line to y=102.
    - Preview button `👁` (line 444): at `btn.x + btn.w - 50`. At G.W=360, card w = 330, preview right edge = btn.x + 330 - 10 = right edge - 10. Ensure preview button stays inside card: clamp `previewBtn.x` to `Math.min(previewBtn.x, btn.x + btn.w - 48)`.
    - Back button (step 1, line 504): x=60, w=280 → right edge 340 < 360 OK. Center it: x = (G.W - 280) / 2 instead of hardcoded 60, so it's accessible at any width including 360px.
    - Step 2 confirm buttons (buildConfirmButtons): 'Begin Journey' at x=60, w=280 (line 522) — center both buttons at x = (G.W - 280) / 2. 'Begin Journey' is already a clearly labeled confirm CTA — keep the label, ensure it's visually prominent (BtnGold already used).
  </action>
  <verify>
    <automated>
      node --check src/scenes/characterCreate.js && \
      node --test tests/*.test.js 2>&1 | tail -5
      # EXPECTED: exactly 3 failures (protected files only), rest pass — baseline 1172/3.
    </automated>
  </verify>
  <done>
    - Path screen: pills below description with 8px gap, stat string below pills, gloss below stat, skill cards centered and inside card bounds, no pill overflow past right edge.
    - Hero screen: stat string truncated to fit card width at 360px, header/subtitle untruncated with 18px gap, preview button clamped inside card, back/confirm buttons centered and accessible at 360px.
  </done>
</task>

<task type="auto">
  <name>Task 2: Ashram State Sync + Title/Welcome Layout in ashram.js, title.js, welcome.js</name>
  <files>src/scenes/ashram.js, src/scenes/title.js, src/scenes/welcome.js</files>
  <action>
    Implement all Ashram, Title, and Welcome layout fixes:

    **(a) Ashram — HUD state sync + toast decoupling (UI-03, part 1) — src/scenes/ashram.js:**
    - HUD data sync: In `render()` (line 888), before any HUD-dependent read, capture live state into a `hudData` object:
      ```js
      const p = G.state.player;
      const hudData = {
        gold: G.state.gold || 0,
        prana: G.state.prana || 0,
        party: G.state.party || [],
        cultivationProgress: { current: G.state.cultivationCurrent || 0, needed: G.state.cultivationNeeded || 1 }
      };
      ```
      (Fields that don't exist on G.state yet: use `|| 0` / `|| []` defaults so no crash.)
    - The HUD itself is rendered by `UI.HUD().render(G.ctx)` in game.js (line 712) with NO args → DEFAULT_DATA (0g/Lv1/0/1). Change game.js call to pass live data:
      `UI.HUD().render(G.ctx, { gold: G.state.gold || 0, prana: G.state.prana || 0, party: G.state.party || [], cultivationProgress: { current: G.state.cultivationCurrent || 0, needed: G.state.cultivationNeeded || 1 } })`
      Keep the literal `UI.HUD().render(G.ctx` substring on the same line (HUD-07 guard) — add the data argument after it: `UI.HUD().render(G.ctx, { ... })` — wait, HUD-07 greps for the literal `UI.HUD().render(G.ctx)` substring. If I add args, the substring `UI.HUD().render(G.ctx)` still exists as a prefix. Actually `UI.HUD().render(G.ctx, {...})` contains `UI.HUD().render(G.ctx` as a prefix — the grep for `UI.HUD().render(G.ctx)` (with closing paren) would NOT match. I must keep `UI.HUD().render(G.ctx)` intact. So instead: pass data via a global that HUD reads, OR keep the no-arg call and have HUD read G.state directly. Simplest safe approach: modify `UI.HUD().render` in hud.js to read G.state when no data passed, OR set a module-level `UI.HUD._lastData`. Cleanest: in hud.js `render()`, if `data` is undefined/null, read from `G.state` directly. That keeps game.js line 712 byte-identical (`UI.HUD().render(G.ctx)`) and fixes the stale data. Do that.
      - In src/ui/hud.js render(): at the top, `if (!data && typeof G !== 'undefined' && G.state) data = { gold: G.state.gold, prana: G.state.prana, party: G.state.party, cultivationProgress: { current: G.state.cultivationCurrent || 0, needed: G.state.cultivationNeeded || 1 } };`
    - Toast/HUD decoupling: toasts render via `UI.Feedback.renderToasts(G.ctx)` at game.js line 703, before HUD at 712. Toasts position themselves at top (y offset small). HUD occupies 0-48px. Fix: in feedback.js toast render, offset toast Y by HUD height when HUD is visible on the current scene. Simplest: in feedback.js `renderToasts()`, compute `const hudY = (G.state.scene && ['title','welcome','characterCreate'].includes(G.state.scene)) ? 0 : R.responsiveScale(R.spacing.xxl);` and start toast rendering at `y = hudY + 8` instead of `y = 8`. This pushes toasts below the HUD on gameplay scenes (ashram) while keeping them at top on pre-game scenes (where HUD is hidden).
    - Bar labels / clipping: HP label at `content.y + 58`, MP label at `content.y + 76` — ensure text fits within bar width; if `ctx.measureText(label).width > content.w - 24`, right-align or truncate. Prana rate at line 1028 right-aligned `panelX + panelW - pranaTextWidth - 16` — ensure `pranaTextWidth + 32 <= panelW` else left-align within panel.
    - Card spacing (journey items incl. Karna's Armor): 3-column grid ch=86, gridGap=8 — keep, but ensure journey section header and cards have 10px bottom margin (already `+ 10` at line 764). No change needed unless collision observed.
    - Progression node/connector collisions: nodes at tierY [340, 460, 580, 700], radius 20, labels at `node.y + 4`. Connectors from `from.y + 20` to `to.y - 20`. Bottom dock at G.H - 44. At G.H=720, bottom dock = 676. Tier 3 nodes at y=700 + radius 20 = 720 — touches bottom edge. Fix: shift tierY up by 24 → [316, 436, 556, 676], and clamp lowest tier so `node.y + radius + labelHeight <= G.H - navBarHeight - 12`. Also ensure node labels don't collide with welcome toast (toast now offset below HUD at y ~56+, nodes start at 316+ so no collision).
    - Welcome toast: already offset below HUD by the feedback.js change — no ashram-specific change needed.

    **(b) Title — wordmark/Mount Meru spacing + New Game flow (UI-04) — src/scenes/title.js:**
    - Wordmark 'MYTHIKA' sprite at G.W/2 - 104, width 208. At G.W=360, right edge = 284 < 360 OK. But clamp: `const spriteX = Math.max(12, G.W / 2 - 104);` and `const spriteW = Math.min(208, G.W - 24);` draw with `Math.min(208, spriteW)` width. Keep New Game → `gScene('characterCreate', true)` unchanged (verified fresh-save flow).
    - 'Mount Meru' subtitle at ty + 155 (line 126). Wordmark bottom at ty + 54 (ty + 72/2 + 18). Gap = 155 - 54 = 101px. Tighten to ty + 140 (86px gap) — clean but not cramped. Verify no overlap with 'Echoes of the Divine' at ty + 50 (that's above the wordmark, fine).
    - Do NOT change New Game routing — keep intact per requirement.

    **(c) Welcome — Skip Chapter right-edge clipping (UI-04) — src/scenes/welcome.js:**
    - Skip Chapter button line 48: `UI.Button(G.W - 60, 20, 50, 30, ...)`. At G.W=360, right edge = 350 — 10px from edge, risk of clipping. Change x to `G.W - 70` → right edge = 340, 20px margin. Width stays 50.
    - Also apply same clamp in `updateSkipButton` if it repositions the button (it doesn't — only text changes). No further change.
  </action>
  <verify>
    <automated>
      node --check src/scenes/ashram.js && \
      node --check src/scenes/title.js && \
      node --check src/scenes/welcome.js && \
      node --check src/ui/hud.js && \
      node --check src/ui/feedback.js && \
      node --test tests/*.test.js 2>&1 | tail -5
      # EXPECTED: exactly 3 failures (protected files only), rest pass — baseline 1172/3.
    </automated>
  </verify>
  <done>
    - Ashram: HUD reads live G.state (gold/prana/level/cultivation) instead of stale DEFAULT_DATA; toasts offset below HUD height on gameplay scenes; HP/MP labels fit, Prana rate doesn't clip; progression tiers shifted up so lowest node clears bottom dock; journey cards retain clean spacing.
    - Title: wordmark clamped inside screen at 360px, 'Mount Meru' subtitle tightened spacing, New Game flow unchanged.
    - Welcome: Skip Chapter button right edge has 20px margin at 360px.
  </done>
</task>

<task type="auto">
  <name>Task 3: Docs placeholder replacement + full verification gate + commit</name>
  <files>.planning/quick/261221-psn-fix-and-verify-fresh-new-character-start/261221-psn-SUMMARY.md, src/scenes/characterCreate.js, src/scenes/ashram.js, src/scenes/title.js, src/scenes/welcome.js, src/ui/hud.js, src/ui/feedback.js</files>
  <action>
    **(a) Replace CI placeholder line (DOC-01):**
    - In .planning/quick/261221-psn-fix-and-verify-fresh-new-character-start/261221-psn-SUMMARY.md, line 130: replace
      `CI ran on the pushed HEAD: \`ci.yml\` test job + \`bundle-audit\` + \`pages.yml\`. [conclusions filled in after gh run view output]`
      with actual conclusions. First attempt to fetch real CI: `gh run list --branch master --limit 6 --json databaseId,workflowName,headSha,status,conclusion` and `gh run view <id>` for runs matching the pushed HEAD. If `gh` is available and runs are found, write conclusions (e.g. "ci.yml test: success; pages.yml: success"). If `gh` is unavailable or no runs found, document the follow-up cleanly: "CI verification deferred — `gh` runs for pushed HEAD not yet observed; re-run `gh run list --branch master` to confirm." Do NOT amend or force-push; this is a normal commit.

    **(b) Full verification gate (VER-01) — all must pass before commit:**
    1. `node --check` on every changed JS/MJS file: src/scenes/characterCreate.js, src/scenes/ashram.js, src/scenes/title.js, src/scenes/welcome.js, src/ui/hud.js, src/ui/feedback.js → all pass.
    2. `bash -n` / `zsh -n` on any changed shell script (none expected — if any shell script changed, run it).
    3. Full Node suite: `node --test tests/*.test.js` → exactly 3 failures (protected files: beast_hearts, travel_map_perf, welcome_transition), everything else passes (baseline 1172/3). Any additional failure → STOP, do not commit, diagnose.
    4. `tools/check_ui_invariants.sh` → exit 0.
    5. `SMOKE_PORT=3001 ./tools/run_smoke.sh` (NO --grade) → `SMOKE RESULT: PASS (0 failures ...)`, consoleErrors 0, pageErrors 0, sceneMisses 0 across all profiles.
    6. `--grade` check: run `SMOKE_PORT=3001 ./tools/run_smoke.sh --grade` and report whether NIM 503 has cleared (if 503 still returns skipped/retryable grades, note it; if cleared, report pass). Include result in commit message/SUMMARY.
    7. Protected-files guard: `git diff --stat -- tests/beast_hearts.test.js tests/travel_map_perf.test.js tests/welcome_transition.test.js` → MUST be empty (byte-identical).
    8. `git diff --check` → clean.
    9. No changes to package.json / package-lock.json.
    10. No /gsd-audit-milestone, /gsd-complete-milestone, ROADMAP.md, or milestone-state edits.

    **(c) Commit (normal, non-amend, non-force-push — explicitly authorized for DOC-01):**
    - Stage ONLY intended files: `git add src/scenes/characterCreate.js src/scenes/ashram.js src/scenes/title.js src/scenes/welcome.js src/ui/hud.js src/ui/feedback.js .planning/quick/261221-psn-fix-and-verify-fresh-new-character-start/261221-psn-SUMMARY.md`
    - Commit: `git commit -m "fix(ui): focused layout pass — character select pills/stat overflow, ashram HUD sync + toast decoupling, title/Welcome spacing; docs: CI placeholder replaced"`
    - Do NOT push (push not required for this quick task; only commit). Do NOT force-push.
    - Do NOT touch STATE.md / ROADMAP.md (orchestrator handles quick-task row; v26.0 stays locked).
  </action>
  <verify>
    <automated>
      # Pre-commit gate:
      node --check src/scenes/characterCreate.js src/scenes/ashram.js src/scenes/title.js src/scenes/welcome.js src/ui/hud.js src/ui/feedback.js
      node --test tests/*.test.js   # exactly 3 protected failures, rest pass
      tools/check_ui_invariants.sh  # exit 0
      SMOKE_PORT=3001 ./tools/run_smoke.sh   # "SMOKE RESULT: PASS (0 failures", 0 console/page errors, 0 scene misses
      git diff --stat -- tests/beast_hearts.test.js tests/travel_map_perf.test.js tests/welcome_transition.test.js   # empty
      git diff --check   # clean
      git diff --stat -- package.json package-lock.json   # empty (no dep changes)
      # Post-commit:
      git log --oneline -1   # confirms commit created
    </automated>
  </verify>
  <done>
    - CI placeholder line replaced with actual conclusions or documented follow-up.
    - All verification checks green: node --check pass, full suite at 1172/3 baseline, UI invariants exit 0, smoke PASS with 0 errors/misses, --grade reported.
    - Protected test files byte-identical; no package.json changes; no milestone/ROADMAP edits.
    - Normal commit created (no amend, no force-push).
  </done>
</task>

## Threat Model

## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| game loop ← scene state | HUD reads G.state directly; shared render-loop change affects every scene |
| canvas rendering ← layout constants | Hardcoded x/y/w/h in scene renders can clip at 360px logical width |
| git commit | Normal commit of source + docs; no push, no force-push |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-ixu-01 | D (denial/regression) | src/scenes/characterCreate.js — pill/stat/ability layout changes | mitigate | Negative-list gating (only Path/Hero step renders changed); full-suite gate at 1172/3 baseline + UI invariants before commit |
| T-ixu-02 | D (denial/regression) | src/ui/hud.js — HUD reads G.state when no data passed | mitigate | Backward-compatible: no-arg call still works; DEFAULT_DATA fallback preserved; HUD-07 literal substring untouched in game.js |
| T-ixu-03 | D (denial/regression) | src/ui/feedback.js — toast Y offset below HUD | mitigate | Only offsets on gameplay scenes (HUD visible); pre-game scenes unchanged; toasts still render |
| T-ixu-04 | I (information disclosure) | CI placeholder replacement writes run conclusions to SUMMARY.md | mitigate | No secrets in CI conclusions; only workflow names + statuses (public info) |
| T-ixu-05 | E (elevation) | git commit of source files | mitigate | Normal commit only (no push, no force); gate passes before commit; protected files byte-identical |

## Verification

Overall phase checks (all automated):
1. `node --check` on all 6 changed JS files → pass.
2. `bash -n` / `zsh -n` on any changed shell script → pass (or N/A).
3. Full Node suite `node --test tests/*.test.js` → exactly 3 protected failures, rest pass (1172/3 baseline).
4. `tools/check_ui_invariants.sh` → exit 0.
5. `SMOKE_PORT=3001 ./tools/run_smoke.sh` (no --grade) → `SMOKE RESULT: PASS (0 failures)`, 0 console/page errors, 0 scene misses.
6. `SMOKE_PORT=3001 ./tools/run_smoke.sh --grade` → report NIM 503 status (skipped/retryable if still transient, pass if cleared).
7. Protected test files byte-identical (`git diff --stat` empty).
8. `git diff --check` clean; no package.json/lock changes.
9. Normal commit created (no amend, no force-push).

## Success Criteria

- Path screen: pills never overlap description/stat string; ability cards centered inside bounds; bottom CTA clearly labeled.
- Hero screen: stat string fits at 360px; header/subtitle untruncated; back/confirm accessible.
- Ashram: toasts never overlap HUD; HUD shows live state (50g/Lv1 after confirmCreate); bar labels and Prana rate unclipped; progression nodes clear bottom dock; journey cards spaced.
- Title/Welcome: Skip Chapter unclipped at 360px; wordmark/Mount Meru spacing clean; New Game flow intact.
- Docs: CI placeholder replaced (or follow-up documented) via normal commit.
- Verification: all checks green per AGENTS.md + task constraints; --grade reported if NIM 503 cleared.
- Hard locks honored: v26.0 locked, protected tests byte-identical, no Playwright in package.json, no force-push, no ROADMAP/milestone edits.

## Output

After completion, the executor should have:
- Modified 6 source files (characterCreate.js, ashram.js, title.js, welcome.js, hud.js, feedback.js).
- Replaced the CI placeholder line in 261221-psn SUMMARY.md.
- Created one normal commit (no amend, no force-push).
- Recorded verification evidence (test counts, smoke output, --grade result).