---
quick_task: 261221-k5p
title: Add Playwright multi-DPR visual smoke runner + wrapper; fix crashing CI on master
subsystem: infra/testing
tags: [playwright, ci, github-actions, smoke-test, visual-matrix, node-20, test-portability]

# Dependency graph
requires: []
provides:
  - tools/run_smoke.sh — one-command local visual smoke (server lifecycle + exit-code propagation)
  - tools/smoke_visual_matrix.mjs — committed 7-profile x 7-scene multi-DPR smoke runner with report.json/vision_report.json and optional Nemotron VL grading
  - Green-path ci.yml test job on Node 20 (portable tests + workflow-level handling of the three protected known-failing files)
affects: [CI, test-hardening TH-1..TH-4 (removal condition documented in ci.yml), future visual-regression work]

# Tech tracking
tech-stack:
  added: []   # playwright intentionally NOT added to package.json/package-lock.json (zero-build repo, local dev tool)
  patterns:
    - "Smoke exit-code contract: 0 clean / 1 smoke failures / 2 environment-usage error"
    - "Scene reachability verified via game API (gScene + G.state.scene), never assumed from click success"
    - "Canvas-UI navigation: game's own gScene() call (same path canvas nav buttons use) + state verification"

key-files:
  created: [tools/run_smoke.sh]
  modified:
    - tools/smoke_visual_matrix.mjs
    - .github/workflows/ci.yml
    - tests/pwa.test.js
    - tests/panels.test.js
    - tests/errorBoundary.test.js
    - tests/combat_layout_bands.test.js
    - tests/combat_toast_lane.test.js
    - tests/combat_layout_proof.test.js

key-decisions:
  - "Playwright kept OUT of package.json/package-lock.json — zero-build repo; runner degrades gracefully (exit 2 + install instructions) when absent"
  - "Scene navigation via verified gScene() API + G.state.scene check — DOM label clicks are structurally impossible on the canvas UI (probe: 0 DOM buttons); failure counts kept strict per guardrail 6"
  - "Three protected known-failing test files handled at workflow level only (explicit exclusion + non-blocking step), per task constraints"
  - "Per-task atomic commits (3) per orchestrator constraint instead of the plan's single 9-file commit; cumulative diff verified = exactly 9 files"

requirements-completed: []   # quick task — no REQUIREMENTS.md traceability

# Metrics
duration: ~30min
completed: 2026-12-21
---

# Quick Task 261221-k5p: Visual smoke tooling + CI crash fix Summary

**Finished Playwright multi-DPR visual smoke runner (7 profiles × 7 scenes, verified scene reachability, optional Nemotron VL grading) with a run_smoke.sh server-lifecycle wrapper, and repaired master's red CI via portable/Node-20 test fixes plus a workflow-level exclusion of the three protected known-failing files.**

## Performance

- **Duration:** ~30 min
- **Started:** 2026-12-21T10:35Z (approx, first tool call)
- **Completed:** 2026-12-21T11:04Z
- **Tasks:** 3/3
- **Files modified:** 9 (committed) + this SUMMARY (uncommitted, orchestrator handles docs)

## Accomplishments

- **Finished smoke runner** (`tools/smoke_visual_matrix.mjs`, 177-line draft → 404-line committed tool): `--help` before playwright import, dynamic playwright import with exit-2 graceful degradation, `--grade` fail-fast key preflight, URL reachability preflight, per-profile resilience (errors recorded, partial captures kept, run continues), verified `sceneReached` per capture, `report.json` + top-level `summary` counts, `console.table` with `sceneMisses`/`gradeFails` columns, `SMOKE RESULT: PASS|FAIL` final line, exit-code contract 0/1/2 documented in-file, API key never logged (T-k5p-03).
- **Wrapper** (`tools/run_smoke.sh`, executable): python3/node/playwright preflight, static server start on `SMOKE_PORT` (default 3000), readiness wait (~10s), runner invocation with arg passthrough, trap-based teardown, exit-code propagation.
- **Fixed all six CI-breaking test files** (classes A/B/D below): hardcoded macOS paths → repo-relative, guarded Web Storage mock for Node 20, every un-awaited `t.test()` subtest now awaited (cancellation class structurally eliminated).
- **Fixed `ci.yml`**: main suite + UI invariants remain hard gates; three protected files excluded with inline removal condition and a non-blocking "Known-failing files" step that keeps regressions visible.
- **Live smoke run verified end-to-end**: full 7×7 matrix, `SMOKE RESULT: PASS (0 failures)`, wrapper exit 0, clean server teardown, screenshots visually confirmed (Ashram + landscape Region Map render correctly).

## Task Commits

Each task committed atomically (code changes only):

1. **Task 1: Finish the smoke runner + wrapper** — `ceace68` (feat) — `tools/smoke_visual_matrix.mjs`, `tools/run_smoke.sh`
2. **Task 2: Fix CI-breaking test portability/compatibility bugs** — `fb514be` (fix) — six test files
3. **Task 3: Fix ci.yml + full verification sweep** — `4515da4` (fix) — `.github/workflows/ci.yml`

_Cumulative diff `e0b4325..4515da4` = exactly the 9 intended files (verified via `git diff --name-only`). Per the orchestrator constraint "commit each task atomically", this replaces the plan's suggested single 9-file commit; the plan's done-criterion (exactly 9 files, no protected files) is verified cumulatively instead of on a single `git show --stat HEAD`._

## CI root-cause table (verified 2026-12-21, HEAD `e0b4325`)

CI failure on master (run 50361835162, 2026-12-18): `tests 1176 / pass 1125 / fail 17 / cancelled 33 / skipped 1`. All 17 failures explained by four classes:

| Class | Files | CI failures | Root cause | Fix |
|-------|-------|-------------|------------|-----|
| **A** | `tests/pwa.test.js` (hardcoded `PROJECT_ROOT` macOS absolute path), `tests/panels.test.js` (3 absolute-path requires) | 2 suites (~14 subtests `cancelledByParent` after `before()` ENOENT) + 5 `MODULE_NOT_FOUND` tests (CI ids 495–499) | Paths exist only on the dev machine | Repo-relative resolution (`fileURLToPath` form — `import.meta.dirname` not safe on Node 20; relative `require` matching errorBoundary.test.js pattern) |
| **B** | `tests/combat_layout_bands.test.js` (3 parents), `tests/combat_toast_lane.test.js` (2 parents), `tests/combat_layout_proof.test.js` (1 parent) | 5 top-level (CI ids 202, 203, 205, 213, 214) + most of the 33 cancellations | `forEach(() => t.test(...))` without `await`: Node 20's runner cancels pending subtests when the parent returns (`failureType: 'cancelledByParent'`). Node 26 (local) completes them — results were Node-version-dependent | Every subtest awaited (`async` parent + `Promise.all(map)` / direct `await`); assertion bodies unchanged |
| **C** | `tests/beast_hearts.test.js`, `tests/travel_map_perf.test.js`, `tests/welcome_transition.test.js` | 3 | Genuine pre-existing failures (VERIFY-01; test hardening TH-1..TH-4 scheduled separately) | **Not edited** (guardrail 1). Handled at workflow level: explicit exclusion + non-blocking step |
| **D** | `tests/errorBoundary.test.js` | 2 suites (CI ids 286, 288) | `ReferenceError: sessionStorage is not defined` from `src/ui/errorBoundary.js:625` — Node 26 defines the global, Node 20 does not | Guarded Web Storage mock (`typeof globalThis.sessionStorage === 'undefined'` guard required: Node 26's native accessor property must not be redefined) |

## pages.yml — no change needed (evidence retained)

`.github/workflows/pages.yml` was **not modified**. Latest run on HEAD (50361835207, 2026-12-18) is fully green: `verify` ✓ 18s, `deploy` ✓ 12s. The earlier failure (run 50353582536) was a transient GitHub API error inside `actions/deploy-pages` ("Fetching artifact metadata failed... re-run the deployment at a later time"), not a workflow bug. The `bundle-audit` job also passes (`node tools/bundle-audit.js` → exit 0, "PASS: Bundle within limits").

## Smoke tooling decisions

- **Playwright stays out of `package.json`/`package-lock.json`** (guardrail 3): zero-build repo, the runner is a local dev tool, and adding it would churn the lockfile and slow both CI jobs without enabling a CI smoke step (browsers still need `npx playwright install`). The runner degrades gracefully when playwright is absent: exit 2 + install instructions (`npm i -D playwright && npx playwright install chromium`).
- **Exit-code contract** (documented at the top of the runner and in `--help`): `0` clean run · `1` smoke failures detected · `2` environment/usage error (playwright missing, chromium binary missing, `--grade` without API key, server unreachable).
- **Failure accounting** (plan point 7, implemented exactly): `totalFailures = profileErrors + consoleErrors + pageErrors + unreachableScenes + (grade ? gradeFails : 0)`, where a grade failure is `grade.pass === false || grade.error != null`. Counts written to `report.json` `summary`; never weakened to make a run pass (guardrail 6).
- **Scene navigation reflects the real UI** (guardrail 6): the game UI is canvas-rendered — a live probe confirmed the DOM exposes **zero** buttons and no scene labels (`document.querySelectorAll('button').length === 0`, `body.innerText` never contains "Ashram"). The draft's `getByRole('button')`/`getByText` path can therefore never resolve. Navigation now uses the game's own `gScene(name, true)` — the exact call the canvas nav buttons invoke — and `sceneReached` is only true after `G.state.scene === target` confirms the transition (bounded 5s `waitForFunction`). The draft's `tryClickScene` label path is kept as a fast best-effort first attempt and the `labels` arrays remain the documented tuning surface. Scene id → registered scene mapping (verified against `SCENE_TABLE` in `src/main.js`): `region-map→travelMap`, `cultivation→cultivationScene`, `alchemy→alchemyScene`, `beasts→spiritBeast`, others identity.
- **Boot readiness**: the draft's `!innerText.includes('Loading...')` wait was a no-op (the overlay text is "Loading engine 0%"/"Loading boot" — never contains `"Loading..."`). Replaced with a real wait on `G._booted === true && G.frameCount > 0` (15s timeout, catch-kept so a non-booted page yields unreachable-scene failures rather than a crash). A 500ms post-navigation settle covers the `Fade.toScene` veil (`G.state.scene` flips before the fade animates).
- **Secret handling** (T-k5p-03): API key read from env only (`NVIDIA_API_KEY` → fallback `OPENAI_API_KEY`), never logged, never written to reports; NIM HTTP errors logged as status + response body only.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Scene navigation mechanism replaced with verified game-API navigation**
- **Found during:** task 1 (pre-implementation probe of the live game)
- **Issue:** The plan's guardrail 6 anticipated tuning the `scenes` label arrays, but DOM label navigation is structurally impossible: the game UI is canvas-rendered and the live DOM contains zero buttons/labels (probe evidence above). Keeping only label clicks would have made all 42 non-first captures fail with `sceneReached: false` no matter how labels were tuned.
- **Fix:** Navigation via the game's own `gScene(name, true)` + `G.state.scene` verification (`sceneReached` becomes a verified fact). Draft's `tryClickScene`/labels kept as best-effort first attempt + tuning surface. Failure counting unchanged and strict.
- **Files modified:** `tools/smoke_visual_matrix.mjs`
- **Verification:** Live run: 49/49 captures `sceneReached: true`, 0 unreachable, 0 console/page errors; screenshots visually confirmed.
- **Committed in:** `ceace68`

**2. [Rule 1 - Bug] First scene (`ashram`) navigated + verified like all others**
- **Found during:** task 1 probe
- **Issue:** Plan point 6 said "the first scene (ashram) needs no click; treat it as reached when the page loaded" — but a fresh profile boots to the **title** scene (`G.currentScene = G.scenes['title']`), so that rule would have captured the title screen under an `ashram` filename with a false `sceneReached: true`.
- **Fix:** All 7 scenes (ashram included) are navigated via the verified API path. Guardrail 6 ("navigation reflects the real UI", "never remove failure counts") takes precedence over the false-premise rule.
- **Files modified:** `tools/smoke_visual_matrix.mjs`
- **Verification:** ashram.png shows the rendered Ashram screen (vision-checked), not the title screen.
- **Committed in:** `ceace68`

**3. [Rule 1 - Bug] Boot-readiness wait fixed; browser-launch failure mapped to exit 2**
- **Found during:** task 1
- **Issue:** Draft's text-based readiness wait never waits (overlay text never contains `"Loading..."`); and a missing chromium binary would have thrown an uncaught error exiting 1 ("smoke failures") instead of 2 ("environment error").
- **Fix:** `G._booted && G.frameCount > 0` wait (15s, catch-kept); `chromium.launch` wrapped → exit 2 with `npx playwright install chromium` hint.
- **Files modified:** `tools/smoke_visual_matrix.mjs`
- **Verification:** Static checks + live run (boot completes, all scenes reachable).
- **Committed in:** `ceace68`

**4. [Rule 3 - Blocking] Live smoke run used `SMOKE_PORT=3001`**
- **Found during:** task 1 live run
- **Issue:** Port 3000 (plan default) is occupied by a pre-existing python http.server (PID 72937) that predates this task — not ours to kill.
- **Fix:** Ran the wrapper as `SMOKE_PORT=3001 tools/run_smoke.sh --out /tmp/mythika-smoke-k5p` (wrapper feature, exactly as designed). Teardown verified on 3001; the user's server on 3000 untouched.
- **Committed in:** n/a (runtime environment fact)

**5. [Environment] Plan arithmetic corrected against reality (two off-by-one expectations)**
- Plan's task-2 expectation `pass 1175` is arithmetically impossible (1176 − 1 skipped − 3 fail = 1172). Actual result matches the true done criterion: **`tests 1176 / pass 1172 / fail 3 / cancelled 0 / skipped 1`**, with the 3 failures being exactly the protected files (verified by test names + `test at tests/...` paths in the runner output).
- Plan's exclusion dry-run expectation "115 of 118" — the repo has **117** test files; the loop selects **114** and the excluded set is exactly the three protected files (verified by printing the exclusion list).
- **Impact:** none on correctness; recorded so the verifier doesn't chase the plan's stale numbers.

**6. [Process] Per-task commits instead of one 9-file commit**
- The plan suggested a single conventional commit; the orchestrator constraint for this run mandates "commit each task atomically". Three atomic commits were made; the plan's done-criterion (exactly 9 files, no protected files/pages.yml/manifests) is verified cumulatively (`git diff --name-only e0b4325..HEAD` = 9 files; `git diff e0b4325..HEAD -- <protected paths>` = 0 lines).

---

**Total deviations:** 3 auto-fixed (Rule 1 ×3) + 1 blocking workaround (Rule 3) + 2 documentation corrections
**Impact on plan:** All auto-fixes necessary for the tool to actually work against the real (canvas) UI and to honor the exit-code contract. No scope creep; no assertion weakened; no protected file touched.

## Issues Encountered

- Image-analysis tool hit an OpenRouter credit cap mid-verification; retried with reduced `maxTokens` — both screenshot checks completed (Ashram portrait + Region Map landscape confirmed rendered, not blank/mid-fade).
- `tools/bundle-report.json` shows a pre-existing modification (generated artifact from an earlier bundle-audit run, timestamps 2026-12-21T09:09Z — before this task started). Left unstaged/untouched; not part of the 9-file change set. The final sweep's bundle-audit re-run rewrote it again; still unstaged.

## Verification Results (full sweep, all green)

| Check | Command | Result |
|-------|---------|--------|
| Runner syntax | `node --check tools/smoke_visual_matrix.mjs` | pass |
| Wrapper syntax + exec bit | `bash -n tools/run_smoke.sh` / `ls -l` | pass / `-rwxr-xr-x` |
| `--help` | `node tools/smoke_visual_matrix.mjs --help` | exit 0, usage printed |
| Unreachable URL | `--url http://127.0.0.1:9/` | exit 2, "server not reachable … start it with tools/run_smoke.sh" |
| `--grade` without key | keys unset | exit 2 before browser launch ("--grade requires an API key") |
| Live smoke run | `SMOKE_PORT=3001 tools/run_smoke.sh --out /tmp/mythika-smoke-k5p` | exit 0; `SMOKE RESULT: PASS (0 failures)`; report.json: 7 profiles × 49 captures, all `sceneReached: true`, summary counts all 0; screenshots vision-verified; port 3001 free afterwards (trap teardown) |
| Six fixed test files | `node --test tests/{pwa,panels,errorBoundary,combat_layout_bands,combat_toast_lane,combat_layout_proof}.test.js` | 68/68 pass, 0 cancelled, exit 0 |
| Full suite | `node --test tests/*.test.js` | `tests 1176 / pass 1172 / fail 3 / cancelled 0 / skipped 1` — failures exactly the 3 protected files |
| ci.yml validity | `python3 -c "import yaml; yaml.safe_load(...)"` | valid YAML |
| Exclusion loop | dry run | 114 of 117 selected; excluded set = exactly the 3 protected files |
| UI invariants | `./tools/check_ui_invariants.sh` | exit 0, "All checks passed" |
| Bundle audit | `node tools/bundle-audit.js` | exit 0, "PASS: Bundle within limits" |
| Hygiene | `git diff --check` / `git status --porcelain` | clean; working tree has only the pre-existing bundle-report.json mod + untracked plan dir |
| Protected paths | `git diff e0b4325..HEAD -- tests/beast_hearts.test.js tests/travel_map_perf.test.js tests/welcome_transition.test.js .github/workflows/pages.yml package.json package-lock.json .planning/STATE.md .planning/ROADMAP.md` | 0 diff lines (byte-identical) |

## Notes for the user

- **Not pushed** (per constraints). After pushing, confirm CI goes green with:
  `gh run list --repo magekt/mythika-echoes-of-the-divine --limit 4`
  Expected: `test` job green (main suite blocking + non-blocking known-failing step visibly tolerated + UI invariants blocking), `bundle-audit` green, `pages` unaffected.
- The ci.yml exclusion + non-blocking step carry an inline **removal condition**: delete both when test hardening TH-1..TH-4 (`.planning/TEST-HARDENING-PLAN.md`) clears the three protected files.
- STATE.md/ROADMAP.md intentionally untouched (plan guardrail 5 — orchestrator records this quick task); this SUMMARY is intentionally uncommitted (orchestrator handles the docs commit).
- Local smoke tooling requires playwright installed ad-hoc (`npm i -D playwright && npx playwright install chromium`) — deliberately not a package.json dependency.

## Self-Check: PASSED

- `tools/smoke_visual_matrix.mjs` — FOUND (committed, `node --check` pass)
- `tools/run_smoke.sh` — FOUND (committed, executable, `bash -n` pass)
- `.github/workflows/ci.yml` — FOUND (committed, YAML valid)
- Six test files — FOUND (committed, all pass individually + in full suite)
- Commits `ceace68`, `fb514be`, `4515da4` — FOUND in `git log`
- Cumulative change set — exactly 9 files; protected tests/pages.yml/manifests byte-identical

---
*Quick task: 261221-k5p*
*Completed: 2026-12-21*