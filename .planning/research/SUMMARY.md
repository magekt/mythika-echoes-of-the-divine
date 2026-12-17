# Research Summary — Codebase Restructuring (v26.0)

## Stack Additions

| Layer | Addition | Purpose |
|-------|----------|---------|
| PWA | Workbox patterns, Background Sync, Install Prompt | Offline reliability, re-engagement |
| Mobile | `touch-action`, `will-change`, `loading="lazy"` | Performance, touch targets |
| Deployment | GitHub Actions CI, bundle audit, post-deploy verify | Reliability, size control |
| Analytics | Custom lightweight tracker, Web Vitals, error reporting | Privacy-first metrics |

## Feature Table Stakes

### PWA — Table Stakes
- Offline-first caching (all critical assets precached)
- Install prompt (custom UI on `beforeinstallprompt`)
- Background sync (queue saves/analytics offline, flush on reconnect)
- Cache invalidation (versioned cache busting on deploy)

### Mobile — Table Stakes
- Boot time < 2s
- FPS ≥ 30 on phone profile
- Touch targets ≥ 48px (WCAG AA)
- Reduced motion support

### Deployment — Table Stakes
- CI/CD pipeline (automated test + deploy)
- Auto-deploy (GitHub Pages on successful CI)
- Bundle budget (< 500KB gzipped)
- Zero console errors across all profiles

### Analytics — Table Stakes (Privacy-First)
- Session tracking (start/end, duration, scenes)
- Retention metrics (DAU/WAU, anonymous, localStorage)
- Funnel tracking (tutorial completion, first battle, first zone completion)
- Performance (Web Vitals (LCP/INP/CLS) per session)
- Error tracking (JS errors routed through errorReporter, beacon)

## Architecture Changes

- `src/engine/analytics.js` — Analytics queue, flush, beacon sender
- `src/engine/game.js` — Analytics queue init, flush on unload/online
- `src/engine/errorReporter.js` — ErrorReporter.setAnalyticsEnabled(enabled)
- `sw.js` — Cache version bump (`mythika-v12` → `mythika-v13`)
- `manifest.json` — Version bump to v24.0.0, install-related fields
- `index.html` — Add analytics.js script tag after game.js

## Pitfalls to Avoid

- Stale Service Worker (bump cache version on deploy)
- Missing manifest fields (`start_url`, `scope`)
- Touch targets < 48px (WCAG AA failure)
- No CI gate (broken code deploys to production)
- Third-party analytics scripts (privacy, bundle bloat)
- Reintroducing Firebase (removed in v13.0)
- Breaking script-order contract in `index.html`

## Integration Points

| Existing Feature | v24.0 Integration |
|-----------------|-------------------|
| `errorReporter.js` | Error capture for analytics |
| `Diagnostics` opt-in | Analytics opt-in via same Settings toggle |
| `SaveSystem` | Analytics queue persistence + migration |
| `R.reducedMotion()` | Reduced animation on mobile/tablet |
| `Scene.responsive()` | Responsive viewport handling |
| `sw.js` v12 | Cache version bump |
| `manifest.json` | Version bump to v24.0.0 |
| `tools/bundle-audit.js` | Enforce < 500KB budget |
| `tools/verify_matrix.py` | Post-deploy smoke test |

## Research-Informed Recommendation

**Start with Phase 1 (PWA Foundation)**: SW cache version bump, install prompt, background sync registration. This builds on existing sw.js v12 and manifest.json without breaking any contracts.

**Phase 2 (Mobile Optimization)**: Touch target audit, viewport fixes, reduced motion sweep. Uses existing `R.reducedMotion()` and `Scene.responsive()`.

**Phase 3 (Analytics)**: `src/engine/analytics.js`, `G.state._analytics` queue, Settings opt-in, beacon flush. Privacy-first, no third-party scripts.

**Phase 4 (Deployment)**: CI/CD pipeline, bundle audit gate, post-deploy verify. Uses existing `bundle-audit.js` and `verify_matrix.py`.

All phases preserve: vanilla JS, Canvas 2D, localStorage, script-order contract, no Firebase, no framework, no bundler.
