// Regression test for Phase 190: lazy-scene reachability.
// Verifies Navigation.go() delegates an unregistered LAZY scene to the
// pre-wrap gScene (which lazy-loads it) instead of hard-failing to ashram.
// Before the fix, go() hard-failed on any scene not in G.scenes, making
// lazy scenes (combatScene/bazaar/saveLoad) unreachable at runtime.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function loadLazyNav() {
  const context = {
    window: {},
    console: { warn: () => {}, error: () => {}, log: () => {} },
    G: {
      state: { party: [], player: null, currentZone: 'z1', inventory: [], scene: 'ashram' },
      // combatScene intentionally NOT registered (it is lazy-loaded on demand)
      scenes: { ashram: {}, travelMap: {}, zoneExploration: {}, party: {}, equipment: {}, cultivationScene: {} },
      W: 400, H: 720
    },
    R: { reducedMotion: () => false, colors: { red: '#f00' } },
    Fade: { toScene: () => {} },
    ZONES: { z1: { name: 'Zone 1' } },
    UI: { HeroSurface: { getModel: () => ({ id: 'h' }) } },
    MapHelpers: {}, Landmarks: {}, Influence: {}, JourneySystem: {},
    EncounterSystem: {}, CultivationSystem: {},
    Notify: { show: () => {} },
    LAZY_SCENE_NAMES: new Set(['combatScene', 'bazaar', 'saveLoad'])
  };
  context.window = context;
  context.gSceneCalls = [];
  context.gScene = (name) => { context.gSceneCalls.push(name); return true; };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'engine', 'navigation.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'engine', 'navigation_routes.js'), 'utf8'), context);
  return context;
}

test('go() delegates an unregistered lazy scene to the lazy loader instead of hard-failing', () => {
  const ctx = loadLazyNav();
  const Nav = ctx.Navigation;
  assert.strictEqual(ctx.G.scenes.combatScene, undefined, 'precondition: combatScene is unregistered (lazy)');
  ctx.gSceneCalls = [];
  const result = Nav.go('combat');
  assert.strictEqual(result, true, 'go() must succeed for a lazy destination');
  assert.ok(ctx.gSceneCalls.includes('combatScene'), 'go() must delegate combatScene to the pre-wrap gScene (lazy loader)');
  assert.ok(!ctx.gSceneCalls.includes('ashram'), 'go() must NOT redirect a lazy scene to ashram');
});

test('go() still hard-fails to ashram for a destination that is neither registered nor lazy', () => {
  const ctx = loadLazyNav();
  const Nav = ctx.Navigation;
  // Inject a route whose scene is neither registered nor lazy
  Nav.routeRegistry.set('ghost', { id: 'ghost', scene: 'ghostScene', commands: {} });
  ctx.gSceneCalls = [];
  const result = Nav.go('ghost');
  assert.strictEqual(result, false, 'go() must fail for an unavailable (non-lazy, unregistered) scene');
  assert.ok(ctx.gSceneCalls.includes('ashram'), 'go() must fall back to ashram for a truly unavailable scene');
});

// M1 mitigation: pin the cross-script global mechanism the game.js lazy branch
// depends on. game.js is NOT IIFE-wrapped and declares LAZY_SCENE_NAMES with a
// top-level `var` (which becomes a window property that main.js reassigns).
// A var→const/let refactor, or wrapping game.js in an IIFE, would silently stop
// the lazy branch from seeing the populated set — re-breaking combat/bazaar with
// no runtime test to catch it. This guard pins the mechanism at the source level.
test('game.js declares LAZY_SCENE_NAMES as a top-level var bound to window (lazy-branch mechanism)', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'engine', 'game.js'), 'utf8');
  assert.match(src, /^var LAZY_SCENE_NAMES = window\.LAZY_SCENE_NAMES \|\| new Set\(\);/m,
    'game.js must declare LAZY_SCENE_NAMES as a top-level var bound to window.LAZY_SCENE_NAMES (const/let or IIFE wrap would break the lazy branch)');
  assert.match(src, /if \(LAZY_SCENE_NAMES\.has\(name\)\)/,
    'gScene must branch on LAZY_SCENE_NAMES.has(name) to lazy-load scenes');
  assert.match(src, /await window\.ensureSceneLoaded\(name\)/,
    'gScene lazy branch must call window.ensureSceneLoaded');
});
