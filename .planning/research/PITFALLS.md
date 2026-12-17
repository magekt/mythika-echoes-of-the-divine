# Research: Pitfalls — Bug Fixes (v25.0)

## Common Mistakes When Fixing These Bugs

### PWA / Service Worker Pitfalls

| Pitfall | Consequence | Prevention |
|---------|-------------|------------|
| `sw.js` missing from repository root | SW registration 404 — PWA features unavailable | Verify `sw.js` exists at repo root, committed to git |
| Wrong SW registration path | Browser can't find the service worker | Register at `/sw.js` (root), not `./sw.js` or relative path |
| Cache version not bumped | Users stuck with old cached assets | Bump `CACHE` version constant in `sw.js` on every deploy |
| `skipWaiting()` not called | New SW doesn't take over immediately | Call `self.skipWaiting()` in `install` event |
| `clients.claim()` not called | Existing pages not controlled by new SW | Call `self.clients.claim()` in `activate` event |

### JavaScript ReferenceError Pitfalls

| Pitfall | Consequence | Prevention |
|---------|-------------|------------|
| Variable used before declaration | `ReferenceError: persist is not defined` | Define `persist` before `startSession()` references it |
| Variable shadowed in local scope | `persist` defined in wrong scope | Ensure `persist` is in correct scope (module-level) |
| Variable name typo | `persist` vs `persistance` vs `persistence` | Match exact spelling across all references |
| Module not loaded before use | `ReferenceError` if `analytics.js` not loaded before `game.js` | Verify script order in `index.html` |

### Mobile/Tablet Viewport Pitfalls

| Pitfall | Consequence | Prevention |
|---------|-------------|------------|
| Viewport not filling screen | 98% loading boot, stuck screen | `fitGame` + `visualViewport` refit (existing) |
| Touch targets < 48px | WCAG AA failure, hard to tap on tablet | Audit all buttons, add `hitAreaPadding` |
| Zoom on double-tap | Accidental canvas zoom | `touch-action: none` on canvas |
| Scroll behind modal | Background content moves | `overflow: hidden` on body during modals |

### Specific Risks for This Project

#### Script-Order Contract
`index.html` loads scripts in dependency order. Adding new scripts (analytics.js, etc.) must maintain correct order. Do not introduce `defer`, `async`, or ES modules.

#### localStorage as Canonical Persistence
All data must flow through `SaveSystem` for migration compatibility. Do not use separate storage mechanisms.

#### No Firebase
Firebase was removed in v13.0. Do not reintroduce Firebase Analytics or Firebase Cloud Messaging.

#### PWA Budget
Existing bundle: JS < 352KB gzipped, Total < 354KB gzipped. Any new code must stay under 500KB total.

#### Browser Matrix
3 profiles: desktop, phone, phone-land. All features must work on all 3.

#### Console Clean
Zero console errors across all profiles. Analytics must not produce console noise.

## Mitigation Checklist

- [ ] `sw.js` exists at repository root
- [ ] Cache version bumped on every deploy
- [ ] CI runs `node --test` + `check_ui_invariants.sh` + `bundle-audit.js`
- [ ] Post-deploy `verify_matrix.py --budget 6000` runs clean
- [ ] Analytics opt-in via Settings diagnostics toggle
- [ ] All analytics events anonymous (no PII)
- [ ] `navigator.sendBeacon()` used for flush
- [ ] `SaveSystem.compactSave()` prunes old analytics queue
- [ ] Script order preserved in `index.html`
- [ ] No Firebase references reintroduced
- [ ] No ES modules introduced
