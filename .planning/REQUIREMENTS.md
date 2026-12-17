# Requirements: Milestone v24.0 Platform & Deployment

## PWA — Platform & Deployment

- [ ] **PWA-01**: All critical assets precached in Service Worker, game playable offline
- [ ] **PWA-02**: Custom install prompt displayed when PWA is installable
- [ ] **PWA-03**: Save writes and analytics events queued when offline, flushed on reconnect
- [ ] **PWA-04**: Cache version bumped on each deployment, old assets purged

## Mobile — Platform & Deployment

- [ ] **MOB-01**: Game boot time < 2 seconds on phone profile
- [ ] **MOB-02**: FPS ≥ 30 measured on phone profile via `?probe`
- [ ] **MOB-03**: All interactive elements have touch targets ≥ 48px
- [ ] **MOB-04**: All animations respect `R.reducedMotion()` (instant snap when enabled)

## Deployment — Platform & Deployment

- [ ] **DEP-01**: CI pipeline runs `node --test` + `check_ui_invariants.sh` on push
- [ ] **DEP-02**: Auto-deploy to GitHub Pages on successful CI
- [ ] **DEP-03**: Bundle size under budget (JS < 352KB gzipped, Total < 354KB gzipped)
- [ ] **DEP-04**: Post-deploy smoke test with `verify_matrix.py --budget 6000` passes

## Analytics — Platform & Deployment

- [ ] **ANL-01**: Session tracking (start/end, duration, scenes visited) stored in localStorage
- [ ] **ANL-02**: Retention metrics (DAU/WAU) computed anonymously, no PII
- [ ] **ANL-03**: Funnel tracking (tutorial completion, first battle, first zone completion)
- [ ] **ANL-04**: Web Vitals (LCP, INP, CLS) measured per session
- [ ] **ANL-05**: JS errors captured by errorReporter, reported on next load via beacon
- [ ] **ANL-06**: Analytics opt-in via Settings diagnostics toggle (opt-out by default)

## Out of Scope

- Firebase / cloud synchronization (removed in v13.0, localStorage is canonical)
- User accounts / authentication
- Third-party analytics scripts (Google Analytics, etc.)
- Push notifications without explicit user opt-in
- Frontend framework (React, Vue, etc.) or bundler (Webpack, Vite, etc.)
- ES modules (script-order contract preserved)
- WebGL (Canvas 2D contract preserved)

## Traceability

(empty — filled by roadmap)
