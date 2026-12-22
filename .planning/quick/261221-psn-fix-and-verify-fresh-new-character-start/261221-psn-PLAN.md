---
quick_task: 261221-psn
title: Fix & verify fresh new-character startup — hide pre-game HUD, tighten intro spacing, route post-intro continue to gameplay; smoke grader model default + transient 503 skip; push + CI verify
mode: quick
status: planned
created: 2026-12-21
tasks: 3
wave: 1
depends_on: []
autonomous: true
phase: quick
plan: "01"
type: execute
files_modified:
  - src/engine/game.js
  - src/scenes/welcome.js
  - tools/smoke_visual_matrix.mjs
  - .planning/quick/261221-psn-fix-and-verify-fresh-new-character-start/261221-psn-SUMMARY.md
requirements:
  - QT-1  # hide top HUD during intro screen + tighten 'Tap to continue' spacing
  - QT-2  # tap 'Tap to continue' cleanly initializes fresh character (default state) and transitions into gameplay
  - QT-3  # smoke runner: default NIM_VISION_MODEL = nvidia/nemotron-3.5-super-vl-120b-a12b (NVIDIA/Qwen only); HTTP 503 content-safety = transient skipped/retryable grade, not a failure
  - QT-4  # ./tools/run_smoke.sh (no --grade) → 0 console/page errors, 0 scene misses
  - QT-5  # commit, push ALL unpushed master commits to origin/master, verify GitHub Actions CI status
must_haves:
  truths:
    - "Fresh boot (empty localStorage, dpr=2) shows NO top HUD bar (gold/prana/level/cultivation strip) on title, welcome (intro), or characterCreate scenes; HUD still renders in gameplay scenes (ashram etc.)"
    - "On the intro screen, 'Tap to continue' sits ~56px below the last line of 'You are the seeker. / Your journey begins.' (was ~320px), centered, pulsing, never off-screen"
    - "After character creation, tapping 'Tap to continue' (or the Continue button) lands in gameplay (ashram) with the initialized fresh character (party.length===1, gold===50) and 0 console/page errors"
    - "Locked-test contract preserved: with no character (party empty), welcome still calls gScene('characterCreate', false, { transitionEnter: true }) at transitionAlpha >= 0.5"
    - "tools/smoke_visual_matrix.mjs defaults to nvidia/nemotron-3.5-super-vl-120b-a12b; HTTP 503 grades are { skipped: true, retryable: true } and never count toward totalFailures; zero Gemma/OpenRouter references"
    - "./tools/run_smoke.sh (no --grade) exits 0 with SMOKE RESULT: PASS (0 failures)"
    - "All unpushed master commits (ceace68, fb514be, 4515da4, 05ae43d + this task's commits) are on origin/master; CI status for the pushed HEAD is reported (or the verification gap is documented explicitly)"
  artifacts:
    - path: "src/engine/game.js"
      provides: "PRE_GAME_SCENES gate on the global HUD render (line ~706)"
    - path: "src/scenes/welcome.js"
      provides: "text-anchored 'Tap to continue' position + post-intro destination decision (ashram when character exists)"
    - path: "tools/smoke_visual_matrix.mjs"
      provides: "new default vision model + transient 503 skip/retryable grade handling"
    - path: ".planning/quick/261221-psn-fix-and-verify-fresh-new-character-start/261221-psn-SUMMARY.md"
      provides: "task summary: changes, verification evidence, push + CI results"
  key_links:
    - from: "src/scenes/welcome.js"
      to: "gScene destination"
      via: "party.length > 0 ? 'ashram' : 'characterCreate' decision in _goPostIntro()"
      pattern: "_goPostIntro"
    - from: "src/engine/game.js"
      to: "UI.HUD().render(G.ctx)"
      via: "scene gate that PRESERVES the literal substring for tests/hud_alignment.test.js HUD-07 (line must stay after FX/notify/feedback lines)"
      pattern: "PRE_GAME_SCENES.includes(G.state.scene)"
    - from: "tools/smoke_visual_matrix.mjs"
      to: "failure accounting"
      via: "skipped grades excluded from gradeFails/totalFailures; gradeSkipped surfaced in report.summary"
      pattern: "grade.skipped"
---

# Quick Plan: 261221-psn — Fresh new-character startup fix + smoke grader hardening + push/CI

## Objective

Fix and verify the fresh new-character startup journey on the local server (empty localStorage, scene=title, dpr=2):

1. **QT-1a — Hide the top HUD bar during the intro screen.** The global HUD strip (💰 0g / 🔮 0 / ⚔️ Lv1 / 0/1) is rendered unconditionally by the game loop and currently overlays the pre-game scenes. Gate it off for pre-game/intro scenes.
2. **QT-1b — Tighten vertical spacing** between the seeker line ("You are the seeker. / Your journey begins.") and "Tap to continue" on the intro screen (currently ~320px apart; anchor it just below the text block).
3. **QT-2 — Make "Tap to continue" enter gameplay with a cleanly initialized fresh character.** Today the post-intro tap routes back to `characterCreate`, which resets to class selection even though `confirmCreate()` already initialized the character — a loop. Route the post-intro continue to gameplay (`ashram`) when a character exists, keeping the characterCreate fallback + slide contract for the character-less case (locked-test requirement).
4. **QT-3 — Smoke runner grader hardening:** default `NIM_VISION_MODEL` → `nvidia/nemotron-3.5-super-vl-120b-a12b` (strictly NVIDIA/Qwen — no Gemma, no OpenRouter), and treat upstream HTTP 503 ("content safety screening is temporarily unavailable") as a transient skipped/retryable grade instead of a run failure.
5. **QT-4 — Live verification:** `./tools/run_smoke.sh` (no `--grade`) must show 0 console/page errors and 0 scene misses, plus the targeted intro-screen check below.
6. **QT-5 — Ship:** commit, push ALL unpushed master commits to origin/master (explicitly authorized), verify GitHub Actions CI for the pushed HEAD.

**Purpose:** the fresh-start journey (title → character creation → intro → gameplay) is the first-run experience; it currently shows a stale HUD over the intro, has a ~320px dead gap before the continue prompt, and loops the player back into class creation after the intro. The grader change keeps `--grade` runs resilient to NVIDIA's transient content-safety 503s.

**Output:** committed changes to 3 source files + `261221-psn-SUMMARY.md` in this directory; master pushed; CI status reported.

## Verified context (diagnostics already performed — do not re-investigate)

All findings verified 2026-12-21 against HEAD `05ae43d` (clean tree). Treat as ground truth.

### The fresh-start flow (exact code paths)

1. Boot with empty localStorage → `title` scene (`src/scenes/title.js`). "New Game" (line 37) → `gScene('characterCreate', true)`.
2. `characterCreate`: class → hero → "Begin Journey" → `confirmCreate()` (`src/scenes/characterCreate.js:637`). confirmCreate fully initializes the fresh character: `createHeroState(heroId)` + class startBonus, `G.state.party = [hero]` (line 654), `G.state.player = hero`, `G.state.gold = 50` (656), starter inventory + 2 HP potions (658-671), `G.state.ashramLevel = 1`, `G.state.alchemyRecipes = ['xpPill']`, starter wolf beast — then `gScene('welcome')` (line 682). **Initialization already happens BEFORE the intro; it is complete — the bug is only the routing after it.**
3. `welcome` (`src/scenes/welcome.js`): 3 chapters type out; chapter 3 = "You are the seeker.\nYour journey begins." (line 9). At `introDone`, "Tap to continue" pulses. Tap handler (lines 202-215): sets `G.state.onboarding.welcomeSeen = true`, `OnboardingSystem.advance('welcome')`, then `startTransition()`. The "Continue" skip button (line 113) also calls `startTransition()`.
4. **The bug:** all three `gScene` call sites in welcome.js (lines 126, 144, 155) target `'characterCreate'` with `{ transitionEnter: true }`. `characterCreate.enter()` (lines 17-30) unconditionally resets to step 0 (class selection) — so after the intro the player is dumped back into character creation despite already having a character. `welcome` is ONLY reachable via `confirmCreate()` (the sole `gScene('welcome')` call in the codebase; `navigation.js:24` is just a route-table entry), so in practice a character ALWAYS exists when welcome plays.

### Locked-test contract (CRITICAL — tests/welcome_transition.test.js must stay byte-identical)

- Test at lines 124-132: `welcomeScene.startTransition(); welcomeScene.update(0.2);` then asserts `getGSceneCall().name === 'characterCreate'` AND `getGSceneCall().enterOptions.transitionEnter === true`.
- The test loads the REAL `game.js` and uses its actual `G` (test lines 58-61 comment). `game.js:202` defines default `party: []` — so in the test sandbox `G.state.party` is `[]` (length 0).
- **Consequence:** a destination decision of `(G.state.party && G.state.party.length > 0) ? 'ashram' : 'characterCreate'` passes the locked test (party empty → characterCreate + transitionEnter preserved) while routing the real post-`confirmCreate` flow (party = [hero]) to `ashram`. Do NOT change the `gScene('characterCreate', false, { transitionEnter: true })` call shape for the character-less branch — the locked test pins it.
- `tests/welcome_transition.test.js` already has **1 known pre-existing failure**: "Continue tap triggers transitioning state" (documented in STATE.md VERIFY-01 / TH-hardening; root cause is the chapter state machine's `chapterJustCompleted` frame dropping the completion dt — NOT related to this task). When you run this file, expect exactly that 1 failure; every other test in it must pass. Do not edit the file. Do not try to fix that test.
- `tests/welcome_chapters.test.js` exercises chapter typing/skip/introDone/Continue-button-text only — no transition-destination assertions; its mock G has no `party` (undefined → falsy → characterCreate branch; it never calls startTransition anyway).
- `tests/lifecycle_browser_matrix.test.js` `UNTOUCHED` list is an existence check only (scene files present) — NOT a byte guard. Editing `welcome.js` is safe against it.

### HUD rendering (QT-1a)

- The visible HUD is `UI.HUD` from `src/ui/hud.js` (index.html loads `src/ui/button.js` at line 207, then `src/ui/hud.js` at line 218 — hud.js reuses `globalThis.UI` and its later definition wins). It renders 💰 gold / 🔮 prana / ⚔️ Lv / cultivation `0/1` from DEFAULT_DATA because `game.js` calls `UI.HUD().render(G.ctx)` with no data — exactly the "0g … Lv1 0/1" bar the user reported. (`src/ui/button.js:412` also defines a `UI.HUD`, but it is shadowed — leave it alone.)
- Render site: `src/engine/game.js:706` — `if (typeof UI !== 'undefined' && UI.HUD) UI.HUD().render(G.ctx);` — unconditional, drawn last (after FX/fade/notify/toasts/QuickSaveFAB).
- **Test guard:** `tests/hud_alignment.test.js` HUD-07 (lines 193-219) greps `game.js` for a line containing the literal substring `UI.HUD().render(G.ctx)` and asserts it comes AFTER the `R.renderEffects` / `R.renderClickFx` / `Notify.render` / `UI.Feedback.renderToasts` lines. Your gate must keep that substring on that same line in place. HUD-01..06 replicate layout math inside the test file and are unaffected by loop-level gating. Other tests (backgrounds_integration, navigation, save_slot_card) mock `UI.HUD` as a no-op — unaffected.
- Precedent for scene-gating in the loop: `GAMEPLAY_SCENES` (`game.js:270`) already gates QuickSaveFAB (line 378) and the auto-save indicator (line 708). `title.js:129-130` documents the intent "Title is pre-game — HUD (gold/level) belongs to in-game scenes only."
- `G.state.party` defaults to `[]` at `game.js:202` — reliable "character initialized?" signal (`confirmCreate` sets `[hero]`).

### Intro spacing (QT-1b)

- `welcome.js renderContent` (lines 234-284): chapter text block is computed at lines 246-249 — `lines` (split on `\n`), `startY` = `G.H/2 - 20` when `showingChapterTitle && !chapterDone`, else `(G.H - blockH)/2` with `blockH = lines.length * 24`. Lines render at `startY + i*24` (line 253).
- "Tap to continue" is hardcoded at `G.H - 40` in BOTH branches: the `introDone` pulse (translate to `(G.W/2, G.H-40)`, scale, `textCenter(0,0)` — lines 269-275) and the `progress >= 0.8 && !introDone` blink (lines 276-279). With G.H=720 the text block ends near y≈360 and the prompt sits at y=680 → ~320px gap.
- Fix: anchor the prompt below the last text line — `lastLineY = startY + (lines.length - 1) * 24`, `continueY = Math.min(lastLineY + 56, G.H - 40)` — and use `continueY` in both branches. 56px is the recommended gap (tune within 40-72 after visual check if needed). The `G.H - 40` floor keeps it on-screen in short/landscape logical canvases. Do not touch the progress bar (`G.H - 18`, lines 262-267) or the pulse/blink mechanics.

### Smoke runner (QT-3) — `tools/smoke_visual_matrix.mjs` (404 lines, committed)

- Model default: line 209 `const model = process.env.NIM_VISION_MODEL || 'nvidia/nemotron-nano-12b-v2-vl';` → change the fallback to `nvidia/nemotron-3.5-super-vl-120b-a12b`. Doc-comment mentions of the old default: header lines 31-32 and the `--help` text lines 70-71 — update both so docs match code. (Header lines 5-7 say "Nemotron VL model through the NVIDIA NIM OpenAI-compatible API" — no model name there, fine as-is.)
- Error path: line 242 `if (!res.ok) return { pass: false, error: \`HTTP ${res.status}: ${await res.text()}\` };`. Change to: read the body once; **if `res.status === 503`** return `{ skipped: true, retryable: true, reason: ... }` (include the body text in the reason for diagnostics — the observed body is "content safety screening is temporarily unavailable"; treat ANY 503 as transient since Service Unavailable is transient by HTTP semantics); otherwise keep the existing `{ pass: false, error }` shape. Preserve the existing comment about never logging the Authorization header (T-k5p-03).
- Failure accounting (lines 343-366): `gradeFails` currently counts `v.grade.pass === false || v.grade.error != null`. A skipped grade has neither property so it already doesn't count — but make it explicit and future-proof: count `v.grade.skipped` into a separate `gradeSkipped` counter, add `gradeSkipped` to `report.summary` (line 368-378), and add `!v.grade.skipped` to the per-profile `gradeFails` filter in `console.table` (lines 392-396). Optionally append ", N grades skipped (transient)" to the final `SMOKE RESULT` log line when `gradeSkipped > 0`. Exit-code contract (0/1/2) is unchanged; update the comment block at lines 343-345 to note skipped/retryable grades never count.
- The pre-existing missing-key skip at line 210 (`{ skipped: true, reason: 'missing NVIDIA_API_KEY' }`) is unreachable under `--grade` (preflight at lines 97-100 requires a key) — leave it; it will simply fold into `gradeSkipped` if ever hit.
- **Strictly NVIDIA/Qwen constraint:** after edits run `grep -in 'gemma\|openrouter' tools/smoke_visual_matrix.mjs` → must be 0 matches. Note: `OPENAI_API_KEY` fallback and "OpenAI-compatible" refer to the NVIDIA NIM API protocol/key name, NOT OpenRouter — these are pre-existing and must stay.
- Fresh-storage confirmation (QT-4 prerequisite): each profile uses `browser.newContext({...})` (lines 285-290) with no `storageState` → empty localStorage per capture. The runner navigates scenes via `gScene()` and its scene list does NOT include title/welcome/characterCreate — hence the targeted browser check in Task 1.
- `tools/run_smoke.sh`: default port 3000 (`SMOKE_PORT` override, line 18); preflights python3/node/playwright; starts its own `python3 -m http.server`, waits via curl, propagates the runner exit code. **Port 3000 is currently occupied by the user's dev server (verified HTTP 200).** If the wrapper's own server can't bind, its readiness curl may still succeed against the user's server (which serves this repo root, i.e., live files) — but for a deterministic run prefer `SMOKE_PORT=3001 tools/run_smoke.sh` when 3000 is busy (precedent: quick task 261221-k5p used 3001).

### Environment (verified)

- `gh` CLI: `/usr/local/bin/gh`, authenticated as `magekt` (keyring). CI verification via `gh run list` will work.
- Remote: `origin` → `https://github.com/magekt/mythika-echoes-of-the-divine`. Push over HTTPS works in this environment (precedent: quick task 261217-update-master-github).
- Unpushed commits on master (verified `git rev-list --count origin/master..master` = 4): `ceace68` (smoke runner + wrapper), `fb514be` (CI test portability), `4515da4` (CI crash fix), `05ae43d` (k5p docs). HEAD = `05ae43d`, tree clean.
- Playwright resolves from the repo (`node -e "require.resolve('playwright')"` OK); Chromium installed.
- Test baselines: full local suite = 1172 pass / 3 fail, the 3 being exactly the protected files (`tests/beast_hearts.test.js`, `tests/travel_map_perf.test.js`, `tests/welcome_transition.test.js`). CI (`.github/workflows/ci.yml`, fixed in 4515da4) excludes the protected files at workflow level and should be green on push.
- v26.0 milestone is LOCKED/halted — do NOT run /gsd-audit-milestone or /gsd-complete-milestone; no ROADMAP.md or milestone-state changes. STATE.md quick-task row is handled by the orchestrator, not by this task.

## Guardrails (hard constraints)

1. **DO NOT modify** `tests/beast_hearts.test.js`, `tests/travel_map_perf.test.js`, `tests/welcome_transition.test.js` — not a single byte. Verify at the end: `git diff --stat -- tests/beast_hearts.test.js tests/travel_map_perf.test.js tests/welcome_transition.test.js` must be empty.
2. **DO NOT** change the character-less welcome transition shape `gScene('characterCreate', false, { transitionEnter: true })` — pinned by the locked test.
3. **DO NOT** remove or move the `UI.HUD().render(G.ctx)` substring from its line in `game.js` (HUD-07 greps for it after the FX lines).
4. **DO NOT** add Gemma or OpenRouter references anywhere; grader stays NVIDIA NIM only.
5. **DO NOT** touch `.github/workflows/*`, `sw.js`, `package.json`/`package-lock.json`, or any milestone/ROADMAP state.
6. Script order and classic globals in `index.html` are runtime contracts — no new script tags, no reordering, no modules/defer/async.
7. Preserve `R.reducedMotion()` behavior in everything you touch (welcome transitions already branch on it — keep both branches working).
8. `git push` to origin/master is explicitly authorized by the user (instruction 5) — push normal (never force), only after local gates pass.

## Tasks

<task type="auto" id="task-1">
  <name>Task 1: Intro-screen UI fixes + fresh-character routing (game.js HUD gate, welcome.js spacing + destination)</name>
  <files>src/engine/game.js, src/scenes/welcome.js</files>
  <action>
    **(a) HUD gate — src/engine/game.js:**
    - After line 270 (`const GAMEPLAY_SCENES = [...]`), add:
      `const PRE_GAME_SCENES = ['title', 'welcome', 'characterCreate'];`
      with a short comment: pre-game/intro scenes render no top HUD (per title.js:129-130 intent); gameplay and mid-game scenes keep it.
    - Change line 706 from
      `if (typeof UI !== 'undefined' && UI.HUD) UI.HUD().render(G.ctx);`
      to
      `if (typeof UI !== 'undefined' && UI.HUD && !PRE_GAME_SCENES.includes(G.state.scene)) UI.HUD().render(G.ctx);`
      Keep the line in place (same position after QuickSaveFAB/FX/Notify/Feedback) and keep the literal `UI.HUD().render(G.ctx)` substring (HUD-07 test guard). Rationale for including title + characterCreate, not just welcome: all three are the pre-game journey and the title scene's own comment documents that the HUD doesn't belong there; hiding only welcome would leave an inconsistent HUD flickering across the fresh-start flow.

    **(b) Spacing — src/scenes/welcome.js renderContent:**
    - After the `startY` computation (line 249), add:
      `const lastLineY = startY + (lines.length - 1) * 24;`
      `const continueY = Math.min(lastLineY + 56, G.H - 40);`
    - introDone pulse branch (lines 269-275): change `ctx.translate(G.W / 2, G.H - 40);` → `ctx.translate(G.W / 2, continueY);` (keep scale + textCenter(0,0) + pulse mechanics).
    - Blink branch (lines 276-279): change `R.textCenter(ctx, 'Tap to continue', G.W / 2, G.H - 40, ...)` → `R.textCenter(ctx, 'Tap to continue', G.W / 2, continueY, ...)` (keep the alpha blink).
    - Result: at G.H=720 the prompt moves from y=680 to y≈416, i.e. ~56px under the last seeker line instead of ~320px. Leave the progress bar and everything else untouched.

    **(c) Post-intro destination — src/scenes/welcome.js:**
    - Add two scene methods (near startTransition):
      ```js
      // Post-intro destination: confirmCreate() initializes the fresh character
      // (party, gold, starter kit) BEFORE this intro plays, so continuing proceeds
      // to gameplay (ashram). Only a character-less arrival falls back to character
      // creation — that branch keeps the { transitionEnter: true } slide contract
      // consumed by characterCreate.enter() (and pinned by welcome_transition.test.js).
      _goPostIntro: function() {
        if (G.state.party && G.state.party.length > 0) {
          gScene('ashram', true);
        } else {
          gScene('characterCreate', false, { transitionEnter: true });
        }
      },
      ```
    - Replace all three `gScene('characterCreate', false, { transitionEnter: true });` call sites (lines 126 in startTransition's reducedMotion branch, 144 in update()'s reducedMotion branch, 155 in update()'s normal branch — each guarded by `_sceneSwitched`) with `this._goPostIntro();`.
    - Do NOT change the tap handler (lines 202-215: welcomeSeen/OnboardingSystem.advance/startTransition), updateSkipButton, chapter state machine, or transition animation math. `gScene('ashram', true)` uses the proven Fade.toScene path (same as title's Continue button).
  </action>
  <verify>
    <automated>
      node --check src/engine/game.js && node --check src/scenes/welcome.js && \
      node --test tests/welcome_transition.test.js tests/welcome_chapters.test.js tests/hud_alignment.test.js
      # EXPECTED: welcome_transition → exactly 1 failure ("Continue tap triggers transitioning state" — KNOWN PRE-EXISTING, protected); all other tests in all 3 files pass.
      # If welcome_transition shows ANY failure other than that one, or welcome_chapters/hud_alignment show any failure: STOP, your change broke a contract — fix before proceeding.
      grep -c "UI.HUD().render(G.ctx)" src/engine/game.js   # must be 1
    </automated>
    Then the targeted fresh-flow browser check (dpr=2, empty storage):
    1. Start a dedicated static server for the check: `python3 -m http.server 3002 --bind 127.0.0.1` from repo root (background; port 3000 is the user's server — don't depend on it). Kill it when done.
    2. Write a THROWAWAY script `/tmp/psn_welcome_flow_check.mjs` (do NOT commit it) using the repo's playwright, modeled on tools/smoke_visual_matrix.mjs:
       - `chromium.launch({ headless: true })`; `browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, serviceWorkers: 'block' })` (fresh context = empty localStorage; collect console 'error' + pageerror into arrays).
       - goto `http://127.0.0.1:3002/`, wait for `G._booted === true && G.frameCount > 0`, then +800ms.
       - Assert `G.state.scene === 'title'`. Screenshot → `/tmp/psn-title.png` (HUD must be ABSENT: no top strip).
       - `page.evaluate`: `gScene('characterCreate', true)`; wait for scene === 'characterCreate'; then `characterCreateScene.data.selectedClass = 'kshatriya'; characterCreateScene.data.selectedHero = 'arjuna'; characterCreateScene.confirmCreate();`
       - Wait for `G.state.scene === 'welcome'`; assert `G.state.party.length === 1`, `G.state.gold === 50`, `G.state.player` truthy (fresh-char default state initialized).
       - Deterministically reach the intro-done state: `page.evaluate`: set `welcomeScene.data.chapterIndex = 2; welcomeScene.data.chapterChars = welcomeScene.getCurrentChapterText().length; welcomeScene.data.chapterDone = true; welcomeScene.data.interChapterPause = 0; welcomeScene.data.introDone = true; welcomeScene.updateSkipButton();` then wait ~500ms for the pulse frame. Screenshot → `/tmp/psn-welcome.png` (HUD ABSENT; 'Tap to continue' directly under the seeker text, ~56px gap — NOT at the bottom of the screen).
       - Real tap: `page.mouse.click(195, 500)` (canvas accepts taps anywhere; welcome's tap branch is position-independent). Wait (poll ≤5s) for `G.state.scene === 'ashram'`.
       - Screenshot → `/tmp/psn-ashram.png` (HUD PRESENT in gameplay).
       - Assert 0 console errors, 0 page errors. Print `FLOW CHECK: PASS/FAIL` with the collected errors.
    3. Run: `node /tmp/psn_welcome_flow_check.mjs` → expect PASS.
    4. Visually inspect the three PNGs (the read tool renders images): confirm no HUD bar on title/welcome, HUD present on ashram, and the tightened spacing on the intro screen. If the 56px gap looks wrong, adjust the constant within 40-72 and re-run.
  </verify>
  <done>
    - HUD absent on title/welcome/characterCreate, present in gameplay (ashram verified), 0 console/page errors in the fresh-flow check.
    - 'Tap to continue' anchored ~56px below the last intro line (visually confirmed at dpr=2, empty localStorage).
    - Tap/Continue after intro lands in ashram with party.length===1, gold===50; locked welcome_transition tests still pass (except the 1 known pre-existing failure); characterCreate fallback branch untouched for party-empty case.
  </done>
</task>

<task type="auto" id="task-2">
  <name>Task 2: Smoke runner — NVIDIA model default + transient 503 skip/retryable grade</name>
  <files>tools/smoke_visual_matrix.mjs</files>
  <action>
    **(a) Model default (QT-3):**
    - Line 209: `const model = process.env.NIM_VISION_MODEL || 'nvidia/nemotron-3.5-super-vl-120b-a12b';`
    - Update the two doc mentions of the old default so docs match code: header comment lines 31-32 and the `--help` string lines 70-71 (`nvidia/nemotron-nano-12b-v2-vl` → `nvidia/nemotron-3.5-super-vl-120b-a12b`).
    - Constraint: strictly NVIDIA/Qwen. Do not introduce Gemma or OpenRouter anywhere. (`OPENAI_API_KEY` fallback / "OpenAI-compatible" are NVIDIA NIM protocol terms — pre-existing, keep.)

    **(b) Transient 503 handling (QT-3):** replace the line-242 error path:
    ```js
    // Log status + body text only — never the Authorization header (T-k5p-03).
    if (!res.ok) {
      const body = await res.text();
      // HTTP 503 is a transient upstream condition (e.g. 'content safety
      // screening is temporarily unavailable'): grade it as skipped/retryable
      // so a flaky grading backend never fails the capture run. Any other
      // non-OK status remains a grade failure.
      if (res.status === 503) {
        return { skipped: true, retryable: true, reason: 'HTTP 503 (transient, retryable): ' + body };
      }
      return { pass: false, error: 'HTTP ' + res.status + ': ' + body };
    }
    ```

    **(c) Failure accounting — make skips explicit and visible:**
    - Lines 358-363: count skips separately:
      ```js
      let gradeFails = 0;
      let gradeSkipped = 0;
      if (enableGrade) {
        for (const v of visionEntries) {
          if (v.grade && v.grade.skipped) gradeSkipped++;
          else if (v.grade && (v.grade.pass === false || v.grade.error != null)) gradeFails++;
        }
      }
      ```
    - `report.summary` (lines 368-378): add `gradeSkipped: enableGrade ? gradeSkipped : 0,`.
    - `console.table` per-profile gradeFails filter (lines 392-396): add `!v.grade.skipped &&` to the predicate.
    - Update the accounting comment block (lines 343-345) to note: skipped/retryable grades (e.g. transient HTTP 503) never count toward totalFailures.
    - Optional nicety: when `enableGrade && gradeSkipped > 0`, append `, ${gradeSkipped} grades skipped (transient)` to the final SMOKE RESULT log line.
    - Exit codes unchanged: 0 clean / 1 smoke failures / 2 environment error.
  </action>
  <verify>
    <automated>
      node --check tools/smoke_visual_matrix.mjs && \
      grep -in 'gemma\|openrouter' tools/smoke_visual_matrix.mjs; test $? -eq 1 && \
      grep -c "nvidia/nemotron-3.5-super-vl-120b-a12b" tools/smoke_visual_matrix.mjs   # must be 3 (code + header doc + help text)
      # grep exits 1 when no matches → the `test $? -eq 1` confirms zero Gemma/OpenRouter references.
      node tools/smoke_visual_matrix.mjs --help | head -30   # help text renders, shows new default
    </automated>
    Manual code inspection: the 503 branch returns before the pass:false path; skipped objects carry no `pass`/`error` keys; gradeFails predicate excludes skipped.
  </verify>
  <done>
    - Default model is nvidia/nemotron-3.5-super-vl-120b-a12b in code AND both doc locations; zero Gemma/OpenRouter references.
    - HTTP 503 → { skipped: true, retryable: true, reason } which is excluded from gradeFails/totalFailures and surfaced as gradeSkipped in report.summary.
    - node --check passes; --help renders.
  </done>
</task>

<task type="auto" id="task-3">
  <name>Task 3: Full verification gate → commit → push all unpushed master commits → CI status</name>
  <files>.planning/quick/261221-psn-fix-and-verify-fresh-new-character-start/261221-psn-SUMMARY.md</files>
  <action>
    **(a) Verification gate (ALL must pass before any commit/push):**
    1. `node --test tests/*.test.js` (full suite, explicit glob per AGENTS.md — never the directory form). EXPECTED: exactly 3 failures, all in the protected files (beast_hearts, travel_map_perf, welcome_transition "Continue tap triggers transitioning state"); everything else passes (baseline 1172/3). Any failure beyond those 3 → STOP, do not commit/push, diagnose.
    2. `tools/check_ui_invariants.sh` → must exit 0.
    3. `./tools/run_smoke.sh` (NO --grade) — QT-4. Port 3000 is occupied by the user's dev server; if the wrapper reports a port problem or you want a deterministic run against the current tree, use `SMOKE_PORT=3001 tools/run_smoke.sh`. EXPECTED: `SMOKE RESULT: PASS (0 failures ...)`, consoleErrors 0, pageErrors 0, sceneMisses 0 for all 7 profiles (check the console.table + report.json summary in /tmp/mythika-smoke/). Non-zero → diagnose and fix (within this task's scope) before proceeding.
    4. Protected-files guard: `git diff --stat -- tests/beast_hearts.test.js tests/travel_map_perf.test.js tests/welcome_transition.test.js` → MUST be empty (byte-identical).
    5. `git diff --check` (whitespace errors) clean.

    **(b) Commit (2 logical commits + docs, matching repo conventional-commit style; stage ONLY the intended files — never `git add -A`):**
    1. `git add src/engine/game.js src/scenes/welcome.js && git commit -m "fix(welcome): hide pre-game HUD, tighten intro spacing, route post-intro continue to gameplay"`
    2. `git add tools/smoke_visual_matrix.mjs && git commit -m "fix(tools): smoke grader default model nemotron-3.5-super-vl-120b-a12b + transient 503 skip"`
    3. Write `261221-psn-SUMMARY.md` in this directory (follow the format of `.planning/quick/261221-k5p-add-playwright-multi-dpr-visual-smoke-ru/261221-k5p-SUMMARY.md`): changes made, verification evidence (test counts, smoke result, targeted flow-check outcome, screenshots location), push result, CI statuses. Then `git add .planning/quick/261221-psn-fix-and-verify-fresh-new-character-start/261221-psn-SUMMARY.md .planning/quick/261221-psn-fix-and-verify-fresh-new-character-start/261221-psn-PLAN.md && git commit -m "docs(quick-261221-psn): fresh-character startup fix + smoke grader hardening"`.
    Do NOT touch STATE.md / ROADMAP.md (orchestrator handles the quick-task row; v26.0 stays locked).

    **(c) Push (QT-5 — explicitly authorized by user instruction 5):**
    1. `git fetch origin && git rev-list --count origin/master..master` → confirms the set to push (should be 4 pre-existing: ceace68, fb514be, 4515da4, 05ae43d — plus this task's 3 new commits = 7).
    2. `git push origin master` (normal push, NEVER force). If push auth fails, report the failure in the SUMMARY and stop (do not retry endlessly, do not alter credentials).
    3. Verify: `git fetch origin && [ "$(git rev-parse master)" = "$(git rev-parse origin/master)" ] && echo PUSH_VERIFIED`.

    **(d) CI verification (QT-5):**
    1. Capture the pushed HEAD: `NEW_HEAD=$(git rev-parse master)`.
    2. `gh run list --branch master --limit 6 --json databaseId,name,workflowName,headSha,status,conclusion` → find runs whose headSha === NEW_HEAD (expect ci.yml test job and pages.yml deploy).
    3. Poll until completed: `gh run view <id> --json status,conclusion` every ~30s (max ~15 min; `gh run watch <id> --exit-status` also acceptable per run). Report each workflow's conclusion.
    4. If a run FAILS and the failure is attributable to this task's changes → fix, re-run the local gate, re-push, re-verify (bounded: one fix cycle). If it fails for unrelated/pre-existing reasons → document in SUMMARY and report; do not expand scope.
    5. If `gh` becomes unavailable/unauthenticated → fall back to reporting the push result and document the CI-verification gap explicitly in the SUMMARY and in your final report.
  </action>
  <verify>
    <automated>
      # Gate (all before commit):
      node --test tests/*.test.js            # exactly 3 known failures (protected files), rest pass
      tools/check_ui_invariants.sh           # exit 0
      SMOKE_PORT=3001 tools/run_smoke.sh     # or ./tools/run_smoke.sh if 3000 free → "SMOKE RESULT: PASS (0 failures", 0 console/page errors, 0 scene misses
      git diff --stat -- tests/beast_hearts.test.js tests/travel_map_perf.test.js tests/welcome_transition.test.js   # empty
      # After push:
      git fetch origin && [ "$(git rev-parse master)" = "$(git rev-parse origin/master)" ] && echo PUSH_VERIFIED
      gh run list --branch master --limit 6 --json databaseId,workflowName,headSha,status,conclusion   # runs exist for NEW_HEAD; report conclusions
    </automated>
  </verify>
  <done>
    - Full suite at known baseline (only the 3 protected failures); UI invariants clean; smoke run PASS with 0 console/page errors and 0 scene misses; protected test files byte-identical.
    - 3 new commits on master; origin/master === local master (all 7 unpushed commits shipped); CI runs for the pushed HEAD reported with conclusions (or the gap explicitly documented).
    - SUMMARY.md written and committed.
  </done>
</task>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| grading API ← smoke runner | Untrusted upstream HTTP responses (status + body) cross into local report files |
| local master → origin/master | Push ships 4 pre-existing unpushed commits + new ones to a public repo |
| game loop ← scene state | Shared render-loop change (HUD gate) affects every scene |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-psn-01 | S (spoofing/secrets) | smoke_visual_matrix.mjs 503 reason embeds upstream response body into /tmp/mythika-smoke/vision_report.json | mitigate | Body-only text, no Authorization header (preserve T-k5p-03 handling); reports stay in /tmp and are never committed; no API key in any log path |
| T-psn-02 | T (tampering) | git push origin master (4 pre-existing unpushed commits ride along) | mitigate | User instruction (5) explicitly authorizes the push; verify remote state with fetch + rev-list before pushing; normal push only, never force; push only after local gates pass |
| T-psn-03 | D (denial/regression) | game.js HUD gate + welcome.js routing touch the shared loop and first-run flow | mitigate | Negative-list gate (3 pre-game scenes only, gameplay untouched); locked-test contract preserved (party-empty branch unchanged); full-suite gate at known 1172/3 baseline + targeted dpr=2 fresh-flow browser check before commit |
| T-psn-04 | I (information disclosure) | no new network surfaces or data exposure introduced by UI fixes | accept | Changes are client-side rendering/routing only; grading API call is pre-existing with unchanged secret handling |
</threat_model>

## Verification

Overall phase checks (all automated):
1. `node --check` on all three changed files.
2. Targeted Node tests: welcome_transition (1 known pre-existing failure only), welcome_chapters, hud_alignment — green otherwise.
3. Targeted fresh-flow browser check (Task 1): title → characterCreate → confirmCreate → welcome → tap → ashram at dpr=2, empty storage, 0 console/page errors, HUD absent on pre-game scenes / present on ashram, tightened spacing visually confirmed.
4. Full Node suite at known baseline (exactly 3 protected failures) + `tools/check_ui_invariants.sh` exit 0.
5. `SMOKE_PORT=3001 tools/run_smoke.sh` (no --grade): `SMOKE RESULT: PASS (0 failures)`, 0 console errors, 0 page errors, 0 scene misses across 7 profiles.
6. Protected test files byte-identical (`git diff --stat` empty).
7. `origin/master` === local `master` after push (7 commits: ceace68, fb514be, 4515da4, 05ae43d + 3 new).
8. CI runs for the pushed HEAD reported via `gh run list`/`gh run view` with conclusions (or gap documented).

## Success Criteria

- Fresh new-character startup on localhost works end-to-end: no HUD over the intro, "Tap to continue" visually attached to the seeker text, and the tap lands the player in gameplay (ashram) with a cleanly initialized default character (party=1, gold=50, starter kit) and zero console/page errors.
- Smoke grader defaults to the NVIDIA nemotron-3.5-super-vl-120b-a12b model; transient 503s degrade to skipped/retryable grades without failing runs; no Gemma/OpenRouter references.
- `./tools/run_smoke.sh` (no --grade) is green: 0 failures, 0 console/page errors, 0 scene misses.
- Everything committed and pushed to origin/master; CI status for the pushed HEAD verified and reported (or the gap explicitly documented).
- Locked constraints honored: v26.0 stays locked (no milestone commands, no ROADMAP changes); the three protected test files untouched; no dependency or workflow changes.

## Output

After completion, create `.planning/quick/261221-psn-fix-and-verify-fresh-new-character-start/261221-psn-SUMMARY.md` (format precedent: `261221-k5p-SUMMARY.md`), including: per-task changes, verification evidence (test counts, smoke output summary, flow-check result, screenshot paths), commit SHAs, push verification, and CI run conclusions.