# Research: Pitfalls — Platform & Deployment (v24.0)

## Common Mistakes When Adding PWA/Mobile/Deployment Features

### PWA Pitfalls

| Pitfall | Consequence | Prevention |
|---------|-------------|------------|
| Stale Service Worker | Users don't get updates, old assets served | Cache version bump on every deploy; `skipWaiting()` + `clients.claim()` |
| Missing `start_url` or `scope` | PWA install fails on some browsers | Verify manifest.json fields match deployment URL |
| Caching HTML dynamically | Users see stale HTML after deploy | Network-first for `index.html`, cache-first for assets |
| Not handling `beforeinstallprompt` | Install prompt never shows | Store event, show custom UI on user gesture |
| Background sync not registered | Analytics/saves lost when offline | Register sync on app load, flush on `online` |

### Mobile Pitfalls

| Pitfall | Consequence | Prevention |
|---------|-------------|------------|
| Canvas not filling viewport | Letterboxing, cut-off content | `fitGame` + `visualViewport` refit (existing) |
| Touch targets < 48px | WCAG AA failure, hard to tap | Audit all buttons, add `hitAreaPadding` |
| Zoom on double-tap | Accidental canvas zoom | `touch-action: none` on canvas |
| Scroll behind modal | Background content moves | `overflow: hidden` on body during modals |
| Battery drain from animation | Poor mobile experience | Respect `R.reducedMotion()`, reduce effects |

### Deployment Pitfalls

| Pitfall | Consequence | Prevention |
|---------|-------------|------------|
| No CI gate | Broken code deploys to production | `node --test` + `check_ui_invariants.sh` in CI |
| No bundle budget | Bundle grows unnoticed | `bundle-audit.js` with <500KB limit |
| No post-deploy verify | Production issues undetected | `verify_matrix.py --budget 6000` after deploy |
| Cache not invalidated | Users stuck on old version | Cache version bump + cache busting |

### Analytics Pitfalls

| Pitfall | Consequence | Prevention |
|---------|-------------|------------|
| Third-party scripts | Privacy concerns, bundle bloat | Custom lightweight tracker only |
| Synchronous beacon | Blocks page unload | `navigator.sendBeacon()` or async fetch |
| No opt-out | Privacy violation | Settings toggle (existing diagnostics pattern) |
| PII in events | Privacy violation, compliance | Anonymous events only, no user identifiers |
| Queue grows unbounded | localStorage bloat | `SaveSystem.compactSave()` prunes old entries |

## Specific Risks for This Project

### Script-Order Contract
`index.html` loads scripts in dependency order. Adding new scripts (analytics.js, etc.) must maintain correct order. Do not introduce `defer`, `async`, or ES modules.

### localStorage as Canonical Persistence
All analytics data must flow through `SaveSystem` for migration compatibility. Do not use separate storage mechanisms.

### No Firebase
Firebase was removed in v13.0. Do not reintroduce Firebase Analytics or Firebase Cloud Messaging.

### PWA Budget
Existing bundle: JS 352KB gzipped, Total 354KB gzipped. Any new code must stay under 500KB total.

### Browser Matrix
3 profiles: desktop, phone, phone-land. All features must work on all 3.

### Console Clean
Zero console errors across all profiles. Analytics must not produce console noise.

## Mitigation Checklist

- [ ] Cache version bumped on every deploy
- [ ] CI runs `node --test` + `check_ui_invariants.sh` + `bundle-audit.js`
- [ ] Post-deploy `verify_matrix.py --budget 6000` runs clean
- [ ] Analytics opt-in via Settings diagnostics toggle
- [ ] All analytics events anonymous (no PII)
- [ ] `navigator.sendBeacon()` used for flush
- [ ] `SaveSystem.compactSave()` prunes analytics queue
- [ ] Script order preserved in `index.html`
- [ ] No Firebase references reintroduced
- <|open|>argument key="content" type="string"<|sep|>### Phase Planning Considerations

When planning v24.0 phases, group related work:

**Phase A: PWA Foundation** — SW version bump, cache strategy, install prompt
**Phase B: Mobile Optimization** — touch targets, viewport, reduced motion audit
**Phase C: Analytics** — queue, flush, beacon, settings toggle
**Phase D: Deployment** — CI/CD, bundle audit, post-deploy verify

Each phase should produce an observable player capability.
