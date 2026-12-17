---
phase: 189-verification
verified: 2026-12-17T19:31:31Z
status: human_needed
score: 2/3 must-haves verified
overrides_applied: 0
re_verification: false
human_verification:
  - test: "Decide how v26.0 handles the 38 pre-existing test failures blocking VERIFY-01's literal 'all tests pass' criterion"
    expected: "Developer chooses one of: (a) ACCEPT — record an override in this file's frontmatter accepting the pre-existing debt as a documented Known Gap (all 38 failures proven pre-existing at baseline commit 07a2ede; zero v26 regressions), then re-run verification to apply; or (b) SCHEDULE — add a dedicated test-hardening phase before milestone close, since Phase 193's re-audit will re-evaluate VERIFY-01 literally."
    why_human: "The failures are deterministic and fully characterized by automated checks, but resolving them is a scope/acceptance decision, not a test. ROADMAP.md explicitly leaves this as 'a Known Gap unless a dedicated test-hardening phase is added' — that decision belongs to the developer, and no in-scope closure plan for phase 189 can fix pre-existing product/test drift."
---

# Phase 189: Verification — Verification Report

**Phase Goal:** Final milestone verification (v26.0)
**Verified:** 2026-12-17T19:31:31Z
**Status:** human_needed
**Re-verification:** No — initial verification (no prior VERIFICATION.md existed in the phase directory)

All checks below were executed against the **current codebase at HEAD (c4af14a)**, which includes the phase 190–192 gap-closure fixes — not against the state phase 189 originally ran against. SUMMARY.md claims were treated as hypotheses, not evidence.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | All Node tests pass (`node --test tests/*.test.js`) | ✗ FAILED (literal) — zero v26 regressions | 1176 tests: **1137 pass / 38 fail / 1 skip**, exit=1. All 38 failures empirically proven pre-existing at baseline `07a2ede` (see below); no failure attributable to v26 work |
| 2 | UI invariants pass (`tools/check_ui_invariants.sh`) | ✓ VERIFIED | Exit 0: 115 JS files syntax-checked clean, spring-scaling pattern check clean, 32 system scripts load-verified — "All checks passed." |
| 3 | Browser boot matrix passes (`python3 tools/verify_matrix.py --budget 6000`) | ✓ VERIFIED | Exit 0: "RESULT: all 3 profiles booted clean" — desktop 1280x1400@1x (8.8s), phone 390x844@3x (3.0s), phone-land 844x390@3x (3.7s), Chrome detected |

**Score:** 2/3 truths verified

### VERIFY-01 Detail — the 38 failures (honest report)

**Literal result:** `node --test tests/*.test.js` exits 1 with **38 failing tests**. VERIFY-01's literal "all tests pass" is **NOT met**.

**Per-file failure breakdown (HEAD) — 12 files, 38 failures:**

| Test file | Fails | Cluster |
|-----------|-------|---------|
| tests/save_migration.test.js | 6 | save-migration |
| tests/travel_map_perf.test.js | 6 | MapHelpers/getMapMetrics |
| tests/combat_sim.test.js | 5 | balance-sim (BAL-01/02 metrics, honesty guard, speed guard) |
| tests/save_migration_progress.test.js | 4 | save-migration |
| tests/saveLoad_migration.test.js | 4 | save-migration |
| tests/welcome_transition.test.js | 3 | welcome_transition |
| tests/version_bump.test.js | 3 | manifest/SAVE_VERSION pins (v23.0.0, "all version references consistent") |
| tests/travel_map_events.test.js | 3 | MapHelpers (event indicators, expiry labels) |
| tests/layout_harness.test.js | 1 | expected_pairs.json counts |
| tests/hero_affinity_display.test.js | 1 | hero affinity display |
| tests/character_create_preview.test.js | 1 | UI.PreviewTooltip positioning |
| tests/beast_hearts.test.js | 1 | reward paths (combat gold/hero-XP + save healing) |

**Pre-existing proof (baseline run at commit `07a2ede`, pre-v26, via `git archive` — repo untouched):** each of the 12 failing test files was run individually at the baseline commit. Per-file failure counts are **identical** to HEAD: 6+6+5+4+4+3+3+3+1+1+1+1 = **38 at baseline, 38 at HEAD**. Every failure predates the milestone.

**Zero-v26-regression proof:**
- `git diff 07a2ede HEAD -- src/` contains only: `src/engine/game.js`, `src/engine/navigation.js` (phase 190 one-line lazy-scene guards: `&& !LAZY_SCENE_NAMES.has(name)`), and 3 `codemap.md` docs. **Note:** the prompt/ROADMAP claim that the milestone diff is "docs/test only" is inaccurate — phase 190 intentionally changed 2 src code files; ROADMAP.md's note "git diff 07a2ede..HEAD -- src/ tests/ is empty" is stale.
- The phase 190 changes touch only lazy-scene routing. The 4 failing test files that mention `gScene`/`Navigation` (saveLoad_migration, travel_map_events, travel_map_perf, welcome_transition) all **mock** `gScene` in their test harnesses, so the changed real functions never execute in those tests.
- The phase 190 fix's own tests pass: `tests/lazy_scene_navigation.test.js` 3/3 pass; `navigation_integration.test.js` and `save_coherence.test.js` (both modified by phase 190) are not in the failing set.

**SUMMARY.md discrepancy (INFO):** 189-01-SUMMARY.md reports "1128 pass, 44 fail" — that was the state when phase 189 executed, *before* phase 190 landed. Current HEAD is 1137 pass / 38 fail / 1 skip: phase 190 fixed 6 failures and added passing tests. Consistent with the roadmap timeline, but the SUMMARY numbers are stale relative to the codebase this verification ran against.

**Status rationale:** The decision tree's rule 1 would route a failed truth to `gaps_found`, but the gap is not closable by any in-scope plan for phase 189 — the 38 failures are pre-existing product/test drift that ROADMAP.md explicitly places out of scope for phases 190–193 ("remain a Known Gap unless a dedicated test-hardening phase is added"). Marking `passed` would rubber-stamp a literally-unmet criterion; marking `gaps_found` would loop a closure plan that cannot fix out-of-scope debt. This is an **Escalation Gate**: the developer must decide (accept via override, or schedule test-hardening). Phase 193's re-audit depends on that decision.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `tools/check_ui_invariants.sh` | executable invariant checker | ✓ VERIFIED | Exists, ran clean (exit 0) |
| `tools/verify_matrix.py` | browser boot matrix runner | ✓ VERIFIED | Exists, ran clean (exit 0), 3 profiles |
| `tests/*.test.js` | Node test suite | ✓ VERIFIED (exists & runs) | 117 test files at HEAD; suite executes end-to-end |
| `.planning/phases/189-verification/189-VERIFICATION.md` | this report | ✓ VERIFIED | Created by this verification pass |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| 189-01-01 task | test suite execution | `node --test tests/*.test.js` | ✓ WIRED | Executed; results documented above |
| 189-01-02 task | UI invariant script | `bash tools/check_ui_invariants.sh` | ✓ WIRED | Executed; exit 0 |
| 189-01-03 task | boot matrix tool | `python3 tools/verify_matrix.py --budget 6000` | ✓ WIRED | Executed; exit 0 |

### Data-Flow Trace (Level 4)

Not applicable — phase 189 is a verification phase (`files_modified: []`); it produces evidence, not data-rendering artifacts. The "data" here is check output, captured verbatim above.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Test suite executes & reports counts | `node --test tests/*.test.js` | 1137 pass / 38 fail / 1 skip (exit 1) | ✓ PASS (ran); literal all-pass ✗ FAIL |
| Failures are pre-existing | run 12 failing files at `07a2ede` via `git archive` | identical per-file fail counts (38 total) | ✓ PASS |
| Lazy-scene fix works | `node --test tests/lazy_scene_navigation.test.js` | 3/3 pass | ✓ PASS |
| UI invariants | `bash tools/check_ui_invariants.sh` | "All checks passed." (exit 0) | ✓ PASS |
| Boot matrix | `python3 tools/verify_matrix.py --budget 6000` | all 3 profiles booted clean (exit 0) | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| VERIFY-01 | 189-01 (task 189-01-01) | All Node tests pass | ✗ FAILED (literal) / escalated | 1137/1176 pass; 38 failures all proven pre-existing at baseline `07a2ede`; zero v26 regressions. Literal "all pass" unmet due to pre-existing debt — human decision required |
| VERIFY-02 | 189-01 (task 189-01-02) | UI invariants pass | ✓ SATISFIED | `check_ui_invariants.sh` exit 0 — 115 files, spring scaling + system script loading clean |
| VERIFY-03 | 189-01 (task 189-01-03) | Browser boot matrix passes | ✓ SATISFIED | `verify_matrix.py --budget 6000` exit 0 — all 3 profiles booted clean |

No orphaned requirements: REQUIREMENTS.md maps exactly VERIFY-01/02/03 to this phase; all three were verified. (Milestone-level note: ORG-01 and CLEAN-02 were reset to pending for phases 191/192 — outside this phase's scope.)

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (none in phase code) | — | Phase 189 modifies no code (`files_modified: []`) | — | N/A |
| `.planning/ROADMAP.md` | ~129 | Stale claim: "git diff 07a2ede..HEAD -- src/ tests/ is empty" — diff actually includes phase 190's `game.js`/`navigation.js` changes, `index.html`, `sw.js`, `package.json` | ℹ️ Info | Documentation drift only; the zero-regression conclusion still holds empirically |
| `189-01-SUMMARY.md` | 8, 13 | Counts (1128/44) reflect pre-phase-190 state; current is 1137/38/1-skip | ℹ️ Info | Stale but internally consistent; not a false claim about its execution time |
| `tests/welcome_transition.test.js` etc. | — | 38 pre-existing failing tests (clusters documented above) | ⚠️ Warning (pre-existing, not v26) | Blocks VERIFY-01 literal pass; escalated as human decision |

### Human Verification Required

### 1. Decision: accept pre-existing test debt vs. schedule test-hardening

**Test:** Review the 38 pre-existing failures (clusters: save-migration 17, MapHelpers 9, balance-sim 5, welcome_transition 3, version pins 3, PreviewTooltip 1, expected_pairs 1, affinity 1, reward-paths 1 — all proven identical at baseline `07a2ede`). Then choose:
- **(a) ACCEPT:** add an `overrides:` entry to this file's frontmatter (`must_have: "All Node tests pass"`, reason, `accepted_by`, `accepted_at`) and re-run verification — status becomes `passed` with the override documented.
- **(b) SCHEDULE:** add a dedicated test-hardening phase before milestone close, because phase 193's re-audit re-evaluates VERIFY-01 literally.

**Expected:** A recorded decision in this file's frontmatter (option a) or a new phase in ROADMAP.md (option b), unblocking phase 193.
**Why human:** Both options are scope/acceptance decisions. The checks themselves are deterministic and already executed; no automated check can decide whether pre-existing debt is acceptable for milestone close. ROADMAP.md itself leaves this open ("Known Gap unless a dedicated test-hardening phase is added").

### Gaps Summary

Phase 189's verification deliverable — executing and honestly documenting the three milestone checks — is **achieved and reproducible**. VERIFY-02 and VERIFY-03 pass cleanly on current HEAD. VERIFY-01's literal "all tests pass" is **unmet**: 38 tests fail. This verification proved by baseline execution (commit `07a2ede`) that **all 38 failures predate v26.0** and that **zero failures are attributable to milestone work** (the only src code changes, phase 190's lazy-scene guards, are unexecuted by the failing tests, whose own lazy-scene counterparts pass). The residual issue is not a phase-189 execution gap but an unmade milestone decision about pre-existing debt, escalated here per the Escalation Gate pattern.

---

_Verified: 2026-12-17T19:31:31Z_
_Verifier: OpenCode (gsd-verifier)_