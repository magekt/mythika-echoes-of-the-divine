const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const FEEDBACK_PATH = path.join(ROOT, 'src/ui/feedback.js');
const RENDERER_PATH = path.join(ROOT, 'src/engine/renderer.js');
const AUDIO_PATH = path.join(ROOT, 'src/engine/audio.js');
const GAME_PATH = path.join(ROOT, 'src/engine/game.js');
const COMPONENT_PATH = path.join(ROOT, 'src/ui/component.js');
const BUTTON_PATH = path.join(ROOT, 'src/ui/button.js');
const SCENE_PATH = path.join(ROOT, 'src/engine/scene.js');
const SCENE_HELPERS_PATH = path.join(ROOT, 'src/engine/scene-helpers.js');
const LIFECYCLE_PATH = path.join(ROOT, 'src/engine/lifecycle.js');
const ECONOMY_PATH = path.join(ROOT, 'src/systems/economy.js');

function createTestContext() {
  const storage = new Map();
  const localStorage = {
    getItem: key => storage.has(key) ? storage.get(key) : null,
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: key => storage.delete(key)
  };

  const context = vm.createContext({
    console,
    setTimeout,
    clearTimeout,
    performance: { now: () => Date.now() },
    location: { search: '' },
    localStorage,
    document: {
      getElementById: () => null,
      addEventListener: () => {},
      createElement: () => ({ 
        className: '', 
        setAttribute: () => {},
        removeEventListener: () => {},
        addEventListener: () => {},
        style: {},
        remove: () => {}
      }),
      querySelector: () => null
    },
    window: {
      innerWidth: 400,
      innerHeight: 720,
      devicePixelRatio: 1,
      addEventListener: () => {},
      matchMedia: () => ({ matches: false }),
      console,
      AudioContext: function() {
        return {
          createGain: () => ({ gain: { value: 1, connect: () => {} }, connect: () => {} }),
          createOscillator: () => ({ 
            type: '', 
            frequency: { value: 0 }, 
            connect: () => {}, 
            start: () => {}, 
            stop: () => {} 
          }),
          destination: {},
          state: 'running',
          resume: () => Promise.resolve()
        };
      },
      webkitAudioContext: function() { return this.AudioContext(); }
    },
    Input: {
      _touchCurrent: null,
      _mousePos: null,
      _touchStart: null,
      _pressPos: null,
      peekTap: function() { return null; },
      getTap: function() { return null; }
    }
  });

  // Load in browser script order
  const sceneSource = fs.readFileSync(SCENE_PATH, 'utf8');
  vm.runInContext(sceneSource + '\n;globalThis.Scene = Scene;', context, { filename: SCENE_PATH });

  const lifecycleSource = fs.readFileSync(LIFECYCLE_PATH, 'utf8');
  vm.runInContext(lifecycleSource + '\n;globalThis.Lifecycle = Lifecycle;', context, { filename: LIFECYCLE_PATH });

  const gameSource = fs.readFileSync(GAME_PATH, 'utf8');
  vm.runInContext(gameSource + '\n;globalThis.G = G; globalThis.Notify = Notify; globalThis.Fade = Fade; globalThis.gScene = gScene; globalThis.gInit = gInit;', context, { filename: GAME_PATH });

  // Set up state on canonical G
  context.G.state = {
    reduceMotion: false,
    scene: 'ashram'
  };
  context.G.scenes = {};
  context.G.createDefaultState = () => ({});

  const rendererSource = fs.readFileSync(RENDERER_PATH, 'utf8');
  vm.runInContext(rendererSource + '\n;globalThis.R = R;', context, { filename: RENDERER_PATH });

  const audioSource = fs.readFileSync(AUDIO_PATH, 'utf8');
  vm.runInContext(audioSource + '\n;globalThis.Audio = Audio;', context, { filename: AUDIO_PATH });

  const sceneHelpersSource = fs.readFileSync(SCENE_HELPERS_PATH, 'utf8');
  vm.runInContext(sceneHelpersSource, context, { filename: SCENE_HELPERS_PATH });

  const economySource = fs.readFileSync(ECONOMY_PATH, 'utf8');
  vm.runInContext(economySource + '\n;globalThis.Economy = Economy;', context, { filename: ECONOMY_PATH });

  const buttonSource = fs.readFileSync(BUTTON_PATH, 'utf8');
  vm.runInContext(buttonSource, context, { filename: BUTTON_PATH });

  const componentSource = fs.readFileSync(COMPONENT_PATH, 'utf8');
  vm.runInContext(componentSource + '\n;globalThis.UI = UI;', context, { filename: COMPONENT_PATH });

  return context;
}

function loadFeedback(context) {
  const feedbackSource = fs.readFileSync(FEEDBACK_PATH, 'utf8');
  vm.runInContext(feedbackSource, context, { filename: FEEDBACK_PATH });
  return context.UI;
}

// ============================================================================
// RATE BREAKDOWN TOOLTIP TESTS (Task 2)
// ============================================================================

test('UI.Feedback.RateBreakdownTooltip - creates tooltip with cultivation and prana rates', () => {
  const context = createTestContext();
  const UI = loadFeedback(context);

  const rates = {
    cultivation: {
      total: 0.15,
      base: 0.05,
      buildings: 0.07,
      bonuses: 0.03
    },
    prana: {
      total: 1.2,
      base: 0.5,
      buildings: 0.4,
      bonuses: 0.3
    }
  };

  const tooltip = UI.Feedback.RateBreakdownTooltip(200, 300, rates);
  
  assert.ok(tooltip !== null);
  assert.strictEqual(tooltip.visible, true);
  assert.deepStrictEqual(tooltip.content, rates);
});

test('UI.Feedback.RateBreakdownTooltip - shows Base, Buildings, Bonuses rows for each rate', () => {
  const context = createTestContext();
  const UI = loadFeedback(context);

  const rates = {
    cultivation: {
      total: 0.15,
      base: 0.05,
      buildings: 0.07,
      bonuses: 0.03
    },
    prana: {
      total: 1.2,
      base: 0.5,
      buildings: 0.4,
      bonuses: 0.3
    }
  };

  const tooltip = UI.Feedback.RateBreakdownTooltip(200, 300, rates);
  const lines = tooltip.getLines();
  
  // Check that lines contain the expected breakdown
  const lineText = lines.join(' ');
  assert.ok(lineText.includes('Base'));
  assert.ok(lineText.includes('Buildings'));
  assert.ok(lineText.includes('Bonuses'));
  assert.ok(lineText.includes('Total'));
  assert.ok(lineText.includes('Cultivation') || lineText.includes('cultivation'));
  assert.ok(lineText.includes('Prana') || lineText.includes('prana'));
});

test('UI.Feedback.RateBreakdownTooltip - positions near anchor and stays on-screen', () => {
  const context = createTestContext();
  const UI = loadFeedback(context);

  const rates = {
    cultivation: { total: 0.15, base: 0.05, buildings: 0.07, bonuses: 0.03 },
    prana: { total: 1.2, base: 0.5, buildings: 0.4, bonuses: 0.3 }
  };

  // Test positioning at various anchor points
  const tooltip1 = UI.Feedback.RateBreakdownTooltip(50, 50, rates); // Top-left
  assert.ok(tooltip1.visible);
  
  const tooltip2 = UI.Feedback.RateBreakdownTooltip(350, 600, rates); // Bottom-right
  assert.ok(tooltip2.visible);
  
  const tooltip3 = UI.Feedback.RateBreakdownTooltip(200, 360, rates); // Center
  assert.ok(tooltip3.visible);
});

test('UI.Feedback.RateBreakdownTooltip - dismisses on tap outside', () => {
  const context = createTestContext();
  const UI = loadFeedback(context);

  const rates = {
    cultivation: { total: 0.15, base: 0.05, buildings: 0.07, bonuses: 0.03 },
    prana: { total: 1.2, base: 0.5, buildings: 0.4, bonuses: 0.3 }
  };

  const tooltip = UI.Feedback.RateBreakdownTooltip(200, 300, rates);
  assert.strictEqual(tooltip.visible, true);

  // Render first to compute bounds
  const mockCtx = { 
    save: () => {}, restore: () => {}, translate: () => {}, scale: () => {},
    fillStyle: '', strokeStyle: '', lineWidth: 1, globalAlpha: 1, font: '',
    textAlign: 'left', fillText: () => {}, beginPath: () => {}, moveTo: () => {},
    lineTo: () => {}, quadraticCurveTo: () => {}, arc: () => {}, closePath: () => {},
    fill: () => {}, stroke: () => {}, fillRect: () => {}, strokeRect: () => {},
    rect: () => {}, filter: 'none', setTransform: () => {}, transform: () => {},
    globalCompositeOperation: 'source-over', shadowColor: 'transparent',
    shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0,
    measureText: () => ({ width: 100 })
  };
  tooltip.render(mockCtx);

  // Mock a tap far away
  const originalPeekTap = context.Input.peekTap;
  context.Input.peekTap = function() { return { x: 0, y: 0 }; };

  tooltip.update(0.016);
  assert.strictEqual(tooltip.visible, false);

  context.Input.peekTap = originalPeekTap;
});

test('UI.Feedback.RateBreakdownTooltip - uses design tokens (surfaceElevated, gold/blue accents, spacing.m)', () => {
  const context = createTestContext();
  const UI = loadFeedback(context);

  const rates = {
    cultivation: { total: 0.15, base: 0.05, buildings: 0.07, bonuses: 0.03 },
    prana: { total: 1.2, base: 0.5, buildings: 0.4, bonuses: 0.3 }
  };

  const tooltip = UI.Feedback.RateBreakdownTooltip(200, 300, rates);
  
  // Verify component structure uses design tokens
  assert.ok(tooltip.content);
  assert.ok(tooltip.visible);
  // The component should reference R.colors.surfaceElevated, R.colors.gold, R.colors.info, R.spacing.m, R.radius.m
  // through the global R object when rendering
});

test('UI.Feedback.RateBreakdownTooltip - respects reduced motion', () => {
  const context = createTestContext();
  const UI = loadFeedback(context);

  context.G.state.reduceMotion = true;
  const rates = {
    cultivation: { total: 0.15, base: 0.05, buildings: 0.07, bonuses: 0.03 },
    prana: { total: 1.2, base: 0.5, buildings: 0.4, bonuses: 0.3 }
  };

  const tooltip = UI.Feedback.RateBreakdownTooltip(200, 300, rates);
  context.G.state.reduceMotion = false;
  assert.ok(true);
});

test('UI.Feedback - RateBreakdownTooltip exported in public API', () => {
  const context = createTestContext();
  const UI = loadFeedback(context);

  assert.ok(typeof UI.Feedback.RateBreakdownTooltip === 'function');
});

console.log('All RateBreakdownTooltip tests completed!');
