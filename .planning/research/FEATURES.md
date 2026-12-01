# Research: QA Features (v18.0)

## Feature Categories

### Code Logic Review (Flaw Detection)
- Review all `src/` systems for logic flaws: combat math, save hydration, economy, encounter triggers, zone access, navigation gates
- Check for off-by-one errors, race conditions, null-safety, state mutation bugs
- Verify all REQ-IDs from previous milestones still hold

### Browser-Agent Verification
- Boot matrix: 3 Chrome profiles (desktop 1280x1400, phone 390x844, phone-land 844x390)
- `?probe` FPS probe: need ≥30fps, currently 60fps
- `&selftest` input-chain self-test capture
- All 26 scenes load and render without console errors
- Service worker precache activation

### Ship & Push
- Commit all changed files with conventional commit messages
- Push branch `feat/v11-combat-damage-fx` to origin
- Optionally merge to master

## Table Stakes (must do)
- Node test suite green (763/0)
- `check_ui_invariants.sh` clean
- Browser boot matrix 3/3 clean
- FPS probe ≥30fps
- Zero `firebase` references
- Zero stale version displays
- Git working tree clean after commit
- Push to origin

## Differentiators (nice to have)
- Full 26-scene manual browser walkthrough
- All viewport sizes tested (400x720, 540x900, 720x400, 1024x768, 1440x900)
- Reduced-motion on/off comparison
- Dense-map performance profiling

## Anti-Features (explicitly not doing)
- No new gameplay features
- No new zones or elements
- No architecture changes
- No Firebase reintroduction
