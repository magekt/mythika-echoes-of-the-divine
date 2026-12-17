# Roadmap: Mythika: Echoes of the Divine

## Milestones

- ✅ **v22.0 UI Polish & Frontend Refinement** — Phases 141–170 (shipped 2026-12-15)
- ✅ **v23.0 Final QA & Ship** — Phase 170 (shipped 2026-12-15) — [archive](milestones/v23.0-ROADMAP.md)
- 🚧 **v24.0 Platform & Deployment** — Phases 171–174 (planning)

- [ ] Phase 171: PWA Foundation (Depends on: 170) — PWA-01–04: offline caching, install prompt, background sync, cache versioning
- [ ] Phase 172: Mobile Optimization (Depends on: 170) — MOB-01–04: boot time, FPS, touch targets, reduced motion
- [ ] Phase 173: Deployment Pipeline (Depends on: 170) — DEP-01–04: CI/CD, auto-deploy, bundle budget, smoke test
- [ ] Phase 174: Analytics (Depends on: 170) — ANL-01–06: session tracking, retention, funnel, Web Vitals, error beacon, opt-in

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|

## Requirement Traceability

| REQ-ID | Phase | Requirement |
|--------|-------|-------------|
| PWA-01 | 171 | All critical assets precached in Service Worker, game playable offline |
| PWA-02 | 171 | Custom install prompt displayed when PWA is installable |
| PWA-03 | 171 | Save writes and analytics events queued when offline, flushed on reconnect |
| PWA-04 | 171 | Cache version bumped on each deployment, old assets purged |
| MOB-01 | 172 | Game boot time < 2 seconds on phone profile |
| MOB-02 | 172 | FPS ≥ 30 measured on phone profile via `?probe` |
| MOB-03 | 172 | All interactive elements have touch targets ≥ 48px |
| MOB-04 | 172 | All animations respect `R.reducedMotion()` (instant snap when enabled) |
| DEP-01 | 173 | CI pipeline runs `node --test` + `check_ui_invariants.sh` on push |
| DEP-02 | 173 | Auto-deploy to GitHub Pages on successful CI |
| DEP-03 | 173 | Bundle size under budget (JS < 352KB gzipped, Total < 354KB gzipped) |
| DEP-04 | 173 | Post-deploy smoke test with `verify_matrix.py --budget 6000` passes |
| ANL-01 | 174 | Session tracking (start/end, duration, scenes visited) stored in localStorage |
| ANL-02 | 174 | Retention metrics (DAU/WAU) computed anonymously, no PII |
| ANL-03 | 174 | Funnel tracking (tutorial completion, first battle, first zone completion) |
| ANL-04 | 174 | Web Vitals (LCP, INP, CLS) measured per session |
| ANL-05 | 174 | JS errors captured by errorReporter, reported on next load via beacon |
| ANL-06 | 174 | Analytics opt-in via Settings diagnostics toggle (opt-out by default) |

**Coverage:** 4 phases | 18 requirements mapped | All covered ✓
