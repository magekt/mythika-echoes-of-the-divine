# Phase 167: Performance & Mobile Optimization - Context

**Phase:** 167 — Performance & Mobile Optimization
**Milestone:** v23.0 — Browser Audit, Onboarding & Polish
**Depends on:** Phase 166 (Save/Load UX Enhancements)
**Gathered:** 2026-12-14
**Status:** Ready for planning

<domain>
## Phase Boundary

Boot time <2s, FPS ≥30 on low-end phone, reduced-motion instant skip, bundle size audit.

## Scope

This phase covers performance optimization for mobile and low-end devices:
- Boot time optimization (<2s)
- FPS ≥30 on low-end phones
- Reduced-motion instant skip
- Bundle size audit
</domain>

<decisions>
## Implementation Decisions

### 1. Boot Time Optimization — Option A: Lazy Loading + Code Splitting

**Decision:** Implement lazy loading for non-critical scenes and code splitting.

**Rationale:**
- Reduces initial payload
- Faster time-to-interactive
- Progressive enhancement

**Implementation:**
- In `index.html` and module loading:
  - Critical path: renderer, game, main scenes (title, characterCreate, ashram)
  - Lazy load: bazaar, saveLoad, combatScene, zoneExploration
  - Use dynamic `import()` for scene modules
  - Show loading indicator during lazy load
  - Preload next likely scene on user interaction

### 2. FPS Optimization — Option A: Frame Budget + Profiling

**Decision:** Implement frame budget monitoring and optimize hot paths.

**Rationale:**
- Ensures 30+ FPS on low-end
- Identifies bottlenecks
- Continuous monitoring

**Implementation:**
- In `src/engine/game.js`:
  - Add `R.perf` object with frame timing
  - Track: frameMs, fps, gcPause, renderMs, updateMs
  - Budget: 33ms/frame (30fps), warn at 25ms
  - Hot path profiling: `R.perf.mark()`, `R.perf.measure()`
  - Auto-reduce quality at 20fps (disable particles, reduce shadows)

### 3. Reduced Motion Instant Skip — Option A: Zero-Duration Animations

**Decision:** All animations instantly complete when reduced motion enabled.

**Rationale:**
- Accessibility requirement
- Instant feedback
- No waiting for animations

**Implementation:**
- In `src/engine/renderer.js`:
  - `R.reducedMotion()` returns true → all spring/duration = 0
  - `R.spring()` returns instant value when reduced
  - `R.easePremium()` returns 1 instantly
  - CSS: `@media (prefers-reduced-motion: reduce) { * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }`

### 4. Bundle Size Audit — Option A: Webpack/Module Analysis

**Decision:** Analyze and optimize bundle size.

**Rationale:**
- Identify bloat
- Tree-shake unused code
- Optimize assets

**Implementation:**
- Add build script for bundle analysis
- Identify: large dependencies, duplicate code, unused exports
- Optimize: replace heavy libs, enable tree-shaking, compress images
- Target: <500KB gzipped JS, <1MB total
</decisions>

<code_context>
## Existing Code Insights

### Game Engine (`src/engine/game.js`)
- Main loop: `requestAnimationFrame`
- Scene management: `gScene()`
- Loading: `Fade` system

### Renderer (`src/engine/renderer.js`)
- `R.spring()`, `R.easePremium()`
- `R.reducedMotion()` check
- Canvas 2D rendering

### Scenes
- All scenes in `src/scenes/*.js`
- Loaded synchronously in `index.html`

### Assets
- Images in `assets/`
- Fonts loaded via CSS
</code_context>

<specifics>
## Specific Requirements

### Boot Time
- Target: <2s from navigation to interactive
- Measure: `performance.now()` at boot → first frame

### FPS
- Target: ≥30fps on low-end (simulated via CPU throttling)
- No frame drops >50ms

### Reduced Motion
- All animations <16ms when enabled
- Spring configs: instant when `R.reducedMotion()`

### Bundle Size
- JS: <500KB gzipped
- Total: <1MB (JS + CSS + assets)
- Audit script outputs report
</specifics>

<deferred>
## Deferred Ideas
- Web Workers for heavy computation
- Service Worker precaching optimization
- WASM for heavy math
- Progressive image loading
</deferred>