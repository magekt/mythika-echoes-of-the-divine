# Research: Stack — Platform & Deployment (v24.0)

## Project Context

Mythika: Echoes of the Divine is a mobile-first cultivation RPG built with:
- Vanilla JavaScript (ES6), HTML5 Canvas 2D, Web Audio API
- localStorage persistence, PWA delivery
- No frameworks, bundlers, WebGL, ES modules, or Firebase
- `index.html` loads scripts in dependency order (script-order contract)
- Global namespace (`G`, `R`, `UI`, `Scene`, `Input`, `Audio`, etc.)

## Current Stack (Validated)

| Layer | Technology | Status |
|-------|-----------|--------|
| Runtime | Vanilla JS, Canvas 2D | Shipping |
| Persistence | localStorage | Shipping |
| PWA | Service Worker v12, manifest.json | Shipping |
| Build | None (raw files served) | Shipping |
| Hosting | GitHub Pages | Shipping |
| Tests | Node.js `node --test` | Shipping |
| Linting | `check_ui_invariants.sh`, `node --check` | Shipping |
| Browser Matrix | `verify_matrix.py --budget 6000` | Shipping |

## Recommended Stack Additions (v24.0)

### PWA Enhancements

| Addition | Purpose | Integration |
|----------|---------|-------------|
| Workbox | SW precache strategy management | Replace manual sw.js precache list |
| Background Sync | Queue actions when offline | Queue save writes, analytics events |
| Push Notifications | Re-engagement (optional) | Requires VAPID keys, user opt-in |
| Install Prompt | Custom install UI | Listen to `beforeinstallprompt` |

### Mobile Optimization

| Addition | Purpose | Integration |
|----------|---------|-------------|
| `viewport` meta improvements | Better mobile scaling | Existing `fitGame` + `visualViewport` |
| `loading="lazy"` for assets | Defer offscreen images | Asset loading in scenes |
| `will-change` CSS hints | GPU acceleration | Canvas container |
| `touch-action` CSS | Prevent zoom/scroll conflicts | Game canvas |

### Deployment

| Addition | Purpose | Integration |
|----------|---------|-------------|
| GitHub Actions CI | Automated test + deploy | `.github/workflows/pages.yml` |
| Bundle size budget | Enforce <500KB gzipped | `bundle-audit.js` exists |
| Sentry/error tracking | Production error visibility | Optional, localStorage fallback |

### Analytics

| Addition | Purpose | Integration |
|----------|---------|-------------|
| Custom lightweight tracker | Session, retention, funnel | localStorage + beacon |
| Web Vitals (LCP, INP, CLS) | Performance monitoring | `PerformanceObserver` |
| Error boundary reporting | JS error capture | `errorReporter.js` exists |

## What NOT to Add

- Firebase (removed in v13.0, localStorage is canonical)
- Frontend framework (React, Vue, etc.)
- Bundler (Webpack, Vite, etc.)
- ES modules (script-order contract)
- WebGL (Canvas 2D contract)

## Integration Points

- `sw.js` — Service Worker precache (119 assets, v12)
- `manifest.json` — PWA manifest (version 23.0.0)
- `src/engine/errorReporter.js` — Error capture (existing)
- `tools/bundle-audit.js` — Bundle size audit (existing)
- `tools/verify_matrix.py` — Browser matrix (existing)
- `.github/workflows/pages.yml` — GitHub Pages deploy (existing)
