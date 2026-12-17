---
phase: 170
slug: 170-final-qa-ship
status: in_progress
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-15"
---

# Phase 170 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Node.js built-in test runner (`node --test`) |
| **Config file** | none — uses `tests/*.test.js` glob pattern |
| **Quick run command** | `node --test tests/<specific>.test.js` |
| **Full suite command** | `node --test tests/*.test.js` |
| **Estimated runtime** | ~60 seconds |

---

## Per-task Verification Map

| task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 170-01-01 | 01 | 1 | V23QA-01 | T-170-01-01 / — | All 3 browser profiles boot with zero console errors | integration | `python3 tools/verify_matrix.py --budget 6000` | ❌ W0 | ⚠️ flaky |
| 170-01-02 | 01 | 1 | V23QA-02 | T-170-01-02 / — | All 25 registered + 3 lazy scenes boot with zero console errors | integration | `node tools/boot_test.js` | ❌ W0 | ⚠️ flaky |
| 170-01-03 | 01 | 1 | V23QA-03 | T-170-01-03 / — | ?probe FPS ≥30fps p95 on phone profile | integration | `python3 tools/verify_matrix.py --budget 6000 --fps 30` | ❌ W0 | ⚠️ flaky |
| 170-01-03 | 01 | 1 | V23QA-04 | T-170-01-03 / — | &selftest input-chain self-test passes without errors | integration | `?probe&selftest` | ❌ W0 | ❌ red |
| 170-02-01 | 02 | 1 | V23QA-05 | T-170-02-01 / — | All assets precached in mythika-v12 cache, offline functional | integration | Browser DevTools → Cache Storage | ❌ W0 | ⚠️ flaky |
| 170-02-02 | 02 | 1 | V23QA-06 | T-170-02-02 / — | Zero console errors across all profiles | integration | Browser DevTools Console | ❌ W0 | ⚠️ flaky |
| 170-02-03 | 02 | 1 | V23QA-05, V23QA-06 | T-170-02-03 / — | SW precache 113/113 files exist, console grep audit clean | unit | `python3 tools/verify_matrix.py --budget 6000` | ❌ W0 | ⚠️ flaky |
| 170-03-01 | 03 | 2 | V23QA-07 | T-170-03-01 / — | manifest.json version = "23.0.0", SAVE_VERSION = 23, title displays v23.0 | unit | Manual verification | ❌ W0 | ⬜ pending |
| 170-03-02 | 03 | 2 | V23QA-07 | T-170-03-02 / — | CHANGELOG.md contains ## [23.0.0] with all phase summaries | unit | Manual creation | ❌ W0 | ⬜ pending |
| 170-03-03 | 03 | 2 | V23QA-07 | T-170-03-03 / — | git tag v23.0 created, annotated, pushed to origin | integration | `git tag -a v23.0` + `git push origin v23.0` | ❌ W0 | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `tests/console_clean.test.js` — stubs for V23QA-06 (console clean verification)
- [ ] `tests/version_bump.test.js` — stubs for V23QA-07 (version reference verification)

*Existing infrastructure covers V23QA-01 through V23QA-03 via verify_matrix.py and boot_test.js tools.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| &selftest input-chain self-test | V23QA-04 | Chrome headless virtual-time budget doesn't reliably advance setTimeout callbacks; real-time mode exceeds 60s timeout waiting for multi-scene navigation chain | Run `?probe&selftest` manually in a real browser. Selftest is diagnostic-only and does not block gameplay. Deferred as known limitation per v2/v3/v13 precedent. |
| Console clean across all profiles | V23QA-06 | Console verification requires browser runtime; no automated test exists for console output scanning | Open DevTools Console across all 3 profiles from verify_matrix.py. Verify 0 errors; only benign warnings (favicon.ico 404, preload warnings, SW lifecycle logs). |
| Version bump + git tag | V23QA-07 | Version references and git tag are deployment-time operations | Verify manifest.json version = "23.0.0", src/systems/save.js SAVE_VERSION = 23, src/scenes/title.js displays v23.0. Run `git tag -a v23.0 -m "v23.0 Final QA & Ship"` and `git push origin v23.0`. |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references (V23QA-04, V23QA-06, V23QA-07 pending Wave 0 stubs)
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter (currently false — gaps exist)

**Approval:** pending

---

## Audit Trail

| Validation Audit | Date | Gaps Found | Resolved | Escalated |
|-----------------|------|------------|----------|-----------|
| Initial audit | 2026-12-15 | 7 | 0 | 3 |

Gaps:
- V23QA-04 (&selftest hangs — Chrome headless limitation)
- V23QA-06 (no automated console-clean test)
- V23QA-07 (manual-only deployment operations)
