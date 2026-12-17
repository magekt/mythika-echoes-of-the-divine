# Research: Features — Platform & Deployment (v24.0)

## Table Stakes (Must Have)

### PWA Reliability
- **Offline-first caching**: All critical assets precached, game playable without network
- **Install prompt**: Detect installability, show custom install UI when appropriate
- **Background sync**: Queue save writes and analytics when offline, flush on reconnect
- **Cache invalidation**: Versioned cache busting on new deployments

### Mobile Performance
- **Boot time < 2s**: Maintained from v22.0
- **FPS ≥ 30**: Maintained from v22.0 on phone profile
- **Touch targets ≥ 48px**: WCAG AA compliance
- **Reduced motion**: Instant transitions when `R.reducedMotion()` is enabled

### Deployment Reliability
- **CI/CD pipeline**: Automated test run on push to main
- **Auto-deploy**: GitHub Pages deploy on successful CI
- **Bundle budget**: JS < 352KB gzipped, Total < 354KB gzipped
- **Zero console errors**: Across all 26 scenes × 3 browser profiles

### Analytics (Lightweight, Privacy-First)
- **Session tracking**: Start/end time, duration, scenes visited
- **Retention**: Daily/weekly active users (anonymous, localStorage)
- **Funnel**: Tutorial completion, first battle, first zone completion
- **Performance**: Web Vitals (LCP, INP, CLS) per session
- **Error tracking**: JS errors captured by errorReporter, reported on next load

## Differentiators (Nice to Have)

### PWA
- **Push notifications**: Re-engagement for daily cultivation reminders
- **Share API**: Web Share for sharing progress (cultivation milestones)
- **Badge API**: Set app badge for notifications (cultivation ready)

### Mobile
- **Adaptive quality**: Reduce effects on low-end devices
- **Battery awareness**: Reduce polling/animation when battery low
- **Orientation lock**: Portrait preferred, landscape supported

### Deployment
- **Staging preview**: Deploy PR previews to GitHub Pages
- **Rollback**: One-click revert to previous deployment
- **Health checks**: Automated post-deploy smoke test

### Analytics
- **A/B testing**: Test tutorial variations
- **Heatmap**: Canvas interaction areas (custom, lightweight)
- **Export**: User can export their analytics data

## Anti-Features (Explicitly Out of Scope)

- Firebase / cloud sync (removed in v13.0)
- User accounts / authentication
- Server-side rendering
- Third-party analytics scripts (Google Analytics, etc.) — privacy concerns
- Push notifications without user opt-in

## Dependencies on Existing Features

- `errorReporter.js` (v22.0 Phase 169) — error capture foundation
- `Diagnostics` opt-in collectors (v3.0) — existing diagnostics pattern
- `SaveSystem` — localStorage persistence for analytics queue
- `R.reducedMotion()` — existing reduced motion support
- `Scene.responsive()` — existing responsive viewport
