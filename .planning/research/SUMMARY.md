# Research Summary — Bug Fixes (v25.0)

## Stack Additions

None required. All fixes use existing infrastructure:
- Vanilla JavaScript, Canvas 2D, localStorage, PWA
- `src/engine/analytics.js` (v24.0 Phase 174)
- `src/engine/errorReporter.js` (v22.0 Phase 169)
- `sw.js` (Service Worker v12)
- `index.html` (script-order contract)
- `src/scenes/settings.js` (Settings scene)

## Feature Table Stakes

### PWA Reliability
- **SW registration 404 fix**: `sw.js` must exist at repo root, registered at `/sw.js` scope
- **Cache version bump**: Increment `CACHE` constant in `sw.js` on every deploy

### Mobile/Tablet Performance
- **Boot completion**: Fix 98% loading boot on Tablet viewport
- **Touch targets ≥ 48px**: WCAG AA compliance
- **Reduced motion**: Respect `R.reducedMotion()` setting

### Analytics Reliability
- **`persist` variable**: Define before `startSession()` references it in `analytics.js`
- **Error beacon**: `errorReporter.flush()` sends via `navigator.sendBeacon()`
- **Opt-in**: Settings toggle, opt-out by default

## Architecture Changes

- `src/engine/analytics.js` — Define `persist` variable before `startSession` reference
- `sw.js` — Cache version bump, ensure file at repo root
- `index.html` — Ensure SW registration at correct path
- `src/engine/errorReporter.js` — `flush()` sends via `navigator.sendBeacon('/api/errors')`

## Pitfalls to Avoid

- Stale Service Worker (bump cache version on deploy)
- Missing manifest fields (`start_url`, `scope`)
- Touch targets < 48px (WCAG AA failure)
- No CI gate (broken code deploys to production)
- Third-party analytics scripts (privacy, bundle bloat)
- Reintroducing Firebase (removed in v13.0)
- Breaking script-order contract in `index.html`

## Integration Points

| Existing Feature | v25.0 Integration |
|-----------------|-------------------|
| `errorReporter.js` | Error capture for analytics |
| `Diagnostics` opt-in | Analytics opt-in via same Settings toggle |
| `SaveSystem` | localStorage persistence |
| `R.reducedMotion()` | Reduced animation on mobile/tablet |
| `Scene.responsive()` | Responsive viewport handling |
| `sw.js` v12 | Cache version bump |
| `manifest.json` | Version bump to 24.0.0 |
| `tools/bundle-audit.js` | Enforce <500KB budget |
| `tools/verify_matrix.py` | Post-deploy smoke test |

## Research-Informed Recommendation

**Start with Phase 1 (Analytics Fix)**: Fix `persist` variable in `src/engine/analytics.js`. This is the most critical bug — it blocks game boot on some profiles.

**Phase 2 (PWA/SW Fix)**: Ensure `sw.js` exists at repo root, bump cache version, verify SW registration in `index.html`.

**Phase 3 (Tablet Viewport)**: Investigate 98% loading boot on Tablet viewport — check `fitGame`, `visualViewport`, asset loading.

Each phase should produce an observable fix that can be verified via browser boot matrix.
