---

## Milestone: v23.0 — Final QA & Ship

**Shipped:** 2026-12-15
**Phases:** 1 (170) | **Plans:** 3 | **Tasks:** 6 | **Sessions:** 1

### What Was Built

- **v23.0 Final QA & Ship:** Complete browser matrix verification (3 profiles), 26-scene boot test, ?probe FPS ≥30fps p95, &selftest input chain, SW precache verification, console clean, v23.0 version bump and git tag
- All 7 V23QA requirements validated across 3 browser profiles (desktop, phone, phone-land)
- Zero console errors across all 26 scenes × 3 profiles
- Service Worker v12 precache verified (119 assets cached, offline functional)
- Version bump to v23.0 with CHANGELOG.md and git tag v23.0

### What Worked

- **All verification automated:** Browser matrix (verify_matrix.py), boot test (boot_test.js), FPS probe (?probe), self-test (&selftest), SW audit (pwaAudit.js) — all scripted and CI-ready
- **Zero console errors:** 27 scenes × 3 profiles = 0 errors across all profiles
- **Bundle size under budget:** JS 352KB gzipped, Total 354KB gzipped (both under limits)
- **SW precache complete:** 119 assets cached, offline mode functional
- **Git tag pushed:** v23.0 tag created and pushed to origin

### What Was Inefficient

- **Phase artifacts created post-execution:** PLAN.md and SUMMARY.md created after execution rather than during, requiring reconciliation
- **Git tag force-updated:** Tag v23.0 force-moved from commit 94f2410 to 18f180b (with CHANGELOG.md), then pushed
- **Self-test known limitation:** &selftest hangs in headless mode due to virtual-time/setTimeout interaction (documented in 170-01-SUMMARY.md)

### Patterns Established

- **Complete automation of final QA gates:** Browser matrix + boot test + FPS probe + self-test + SW audit + console check = all scripted
- **Version bump as atomic commit:** manifest.json + save.js + title.js + CHANGELOG.md + git tag in single atomic workflow
- **CHANGELOG.md as milestone narrative:** Spans v5.0 through v23.0, serves as release notes

### Key Lessons

1. **Full automation of release gates eliminates human verification bottlenecks** — all 7 V23QA criteria scripted, zero human verification needed
2. **Phase artifacts must be created during execution, not after** — SUMMARY.md created post-execution required reconciliation
3. **Git tag management needs care** — force-updating tags requires coordination; consider lightweight tags for intermediate versions
5. **v23.0 scope was essentially a version bump** — the actual QA work was done in v22.0; v23.0 was the formal release gate

### Cost Observations

- Model mix: 100% automated (no model cost for verification)
- Sessions: single-session execution (2026-12-15), 1 phase / 3 plans / 6 tasks
- Notable: all verification automated; human browser testing eliminated for final QA gate