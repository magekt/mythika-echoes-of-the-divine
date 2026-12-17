# Roadmap: Mythika: Echoes of the Divine

## Milestones

- ✅ **v22.0 UI Polish & Frontend Refinement** — Phases 141–170 (shipped 2026-12-15)
- ✅ **v23.0 Final QA & Ship** — Phase 170 (shipped 2026-12-15) — [archive](milestones/v23.0-ROADMAP.md)
- ✅ **v24.0 Platform & Deployment** — Phases 171–174 (shipped 2026-12-17) — [archive](milestones/v24.0-ROADMAP.md)
- 🚧 **v25.0 Bug Fixes** — Phases 181–184 (planning)

- [ ] Phase 181: PWA Fix (Depends on: 170) — PWA-05, PWA-06: SW registration 404 fix, cache version bump
- [ ] Phase 182: Mobile/Tablet Fix (Depends on: 170) — MOB-05: Tablet viewport 98% loading boot fix
- [ ] Phase 183: Analytics Fix (Depends on: 170) — ANL-07–09: persist variable defined, error beacon, analytics opt-in

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|

## Requirement Traceability

| REQ-ID | Phase | Requirement |
|--------|-------|-------------|
| PWA-05 | 181 | sw.js exists at repository root, registered at `/sw.js` scope — fixes SW registration 404 |
| PWA-06 | 181 | Cache version bumped on each deployment — `CACHE` constant updated in `sw.js` |
| MOB-05 | 182 | Tablet viewport 98% loading boot fixed — game boots to title screen on tablet profile |
| ANL-07 | 183 | `persist` variable defined in `analytics.js` `startSession` — fixes `ReferenceError: persist is not defined` |
| ANL-08 | 183 | Error beacon via `navigator.sendBeacon('/api/errors')` — errorReporter.flush() sends errors via beacon |
| ANL-09 | 183 | Analytics opt-in via Settings diagnostics toggle (opt-out by default) — `Analytics.setEnabled()` and `ErrorReporter.setAnalyticsEnabled()` wired |

**Coverage:** 3 phases | 6 requirements mapped | All covered ✓
