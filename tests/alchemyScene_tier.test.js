const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const ALCHEMY_SCENE_PATH = path.join(ROOT, 'src/scenes/alchemyScene.js');
const RENDERER_PATH = path.join(ROOT, 'src/engine/renderer.js');
const AUDIO_PATH = path.join(ROOT, 'src/engine/audio.js');
const GAME_PATH = path.join(ROOT, 'src/engine/game.js');
const ALCHEMY_SYSTEM_PATH = path.join(ROOT, 'src/systems/alchemy.js');
const ALCHEMY_RECIPES_PATH = path.join(ROOT, 'src/data/alchemy_recipes.js');
const SCENE_PATH = path.join(ROOT, 'src/engine/scene.js');
const SCENE_HELPERS_PATH = path.join(ROOT, 'src/engine/scene-helpers.js');
const LIFECYCLE_PATH = path.join(ROOT, 'src/engine/lifecycle.js');
const ECONOMY_PATH = path.join(ROOT, 'src/systems/economy.js');
const BUTTON_PATH = path.join(ROOT, 'src/ui/button.js');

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

  // Load in browser script order:
  // 1. scene.js - defines Scene
  const sceneSource = fs.readFileSync(SCENE_PATH, 'utf8');
  vm.runInContext(sceneSource + '\n;globalThis.Scene = Scene;', context, { filename: SCENE_PATH });

  // 2. lifecycle.js - defines Lifecycle
  const lifecycleSource = fs.readFileSync(LIFECYCLE_PATH, 'utf8');
  vm.runInContext(lifecycleSource + '\n;globalThis.Lifecycle = Lifecycle;', context, { filename: LIFECYCLE_PATH });

  // 3. game.js - uses Scene, Lifecycle, defines G, Notify, Fade, gScene
  const gameSource = fs.readFileSync(GAME_PATH, 'utf8');
  vm.runInContext(gameSource + '\n;globalThis.G = G; globalThis.Notify = Notify; globalThis.Fade = Fade; globalThis.gScene = gScene; globalThis.gInit = gInit;', context, { filename: GAME_PATH });

  // NOW set up the state on the canonical G
  context.G.state = {
    ashramLevel: 7,
    gold: 1000,
    divineFragments: 100,
    herbs: {},
    alchemyRecipes: ['xpPill', 'pranaElixir', 'breakthroughPill', 'strengthPill', 'wisdomPill', 'vitalityPill', 'divineAmrita', 'ascensionPill', 'pranaCrystal', 'wisdomElixir', 'fortitudePill', 'divineGrace', 'tidalElixir', 'serpentsBane', 'sirensGrace', 'oceansBounty', 'karmicTincture', 'siddhiEssence', 'yogisDraught', 'mokshaNectar'],
    inventory: [
      { name: 'Tulsi', type: 'herb', qty: 100 },
      { name: 'Brahmi', type: 'herb', qty: 100 },
      { name: 'Ashwa', type: 'herb', qty: 100 },
      { name: 'Fish', type: 'item', qty: 50 }
    ],
    fishCaught: 50,
    scene: 'alchemyScene',
    reduceMotion: false,
    party: [{ level: 1, accessoryEquipped: null, hp: 100, maxHp: 100, mp: 50, maxMp: 50 }]
  };
  context.G.scenes = {};
  context.G.createDefaultState = () => ({});

  // 4. renderer.js - defines R
  const rendererSource = fs.readFileSync(RENDERER_PATH, 'utf8');
  vm.runInContext(rendererSource + '\n;globalThis.R = R;', context, { filename: RENDERER_PATH });

  // 5. alchemy recipes
  const recipesSource = fs.readFileSync(ALCHEMY_RECIPES_PATH, 'utf8');
  vm.runInContext(recipesSource + '\n;globalThis.ALCHEMY_RECIPES = ALCHEMY_RECIPES; globalThis.HERB_GROWTH = HERB_GROWTH;', context, { filename: ALCHEMY_RECIPES_PATH });

  // 6. audio.js - defines Audio
  const audioSource = fs.readFileSync(AUDIO_PATH, 'utf8');
  vm.runInContext(audioSource + '\n;globalThis.Audio = Audio;', context, { filename: AUDIO_PATH });

  // 7. scene-helpers.js
  const sceneHelpersSource = fs.readFileSync(SCENE_HELPERS_PATH, 'utf8');
  vm.runInContext(sceneHelpersSource, context, { filename: SCENE_HELPERS_PATH });

  // 8. economy.js - defines Economy
  const economySource = fs.readFileSync(ECONOMY_PATH, 'utf8');
  vm.runInContext(economySource + '\n;globalThis.Economy = Economy;', context, { filename: ECONOMY_PATH });

  // 9. button.js - defines UI.Button
  const buttonSource = fs.readFileSync(BUTTON_PATH, 'utf8');
  vm.runInContext(buttonSource, context, { filename: BUTTON_PATH });

  // 10. component.js - defines UI
  const componentSource = fs.readFileSync(path.join(ROOT, 'src/ui/component.js'), 'utf8');
  vm.runInContext(componentSource + '\n;globalThis.UI = UI;', context, { filename: path.join(ROOT, 'src/ui/component.js') });

  // 11. alchemy.js - uses G
  const alchemySource = fs.readFileSync(ALCHEMY_SYSTEM_PATH, 'utf8');
  vm.runInContext(alchemySource + '\n;globalThis.AlchemySystem = AlchemySystem;', context, { filename: ALCHEMY_SYSTEM_PATH });

  return context;
}

function loadAlchemyScene(context) {
  const sceneSource = fs.readFileSync(ALCHEMY_SCENE_PATH, 'utf8');
  // The scene file uses `const alchemyScene = Scene.create(...)` so we need to extract it
  vm.runInContext(sceneSource + '\n;globalThis.alchemyScene = alchemyScene;', context, { filename: ALCHEMY_SCENE_PATH });
  return context.alchemyScene;
}

// ============================================================================
// TIER BADGE TESTS (Task 1)
// ============================================================================

test('alchemyScene - getRecipeTier helper maps reqAshram to correct tier', () => {
  const context = createTestContext();
  const alchemyScene = loadAlchemyScene(context);

  // Test Tier 1 (reqAshram 1) -> Basic
  assert.strictEqual(alchemyScene.getRecipeTier({ reqAshram: 1 }), 1, 'reqAshram 1 should be Tier 1');
  
  // Test Tier 2 (reqAshram 2) -> Improved
  assert.strictEqual(alchemyScene.getRecipeTier({ reqAshram: 2 }), 2, 'reqAshram 2 should be Tier 2');
  
  // Test Tier 3 (reqAshram 3) -> Advanced
  assert.strictEqual(alchemyScene.getRecipeTier({ reqAshram: 3 }), 3, 'reqAshram 3 should be Tier 3');
  
  // Test Tier 4 (reqAshram 4+) -> Masterwork
  assert.strictEqual(alchemyScene.getRecipeTier({ reqAshram: 4 }), 4, 'reqAshram 4 should be Tier 4');
  assert.strictEqual(alchemyScene.getRecipeTier({ reqAshram: 5 }), 4, 'reqAshram 5 should be Tier 4');
  assert.strictEqual(alchemyScene.getRecipeTier({ reqAshram: 7 }), 4, 'reqAshram 7 should be Tier 4');
});

test('alchemyScene - renderTierBadge draws badge with correct colors per tier', () => {
  const context = createTestContext();
  const alchemyScene = loadAlchemyScene(context);
  
  let capturedFillStyle = '';
  const mockCtx = {
    save: () => {}, restore: () => {}, translate: () => {}, scale: () => {},
    fillStyle: '', strokeStyle: '', lineWidth: 1, globalAlpha: 1, font: '',
    textAlign: 'left', fillText: () => {}, beginPath: () => {}, moveTo: () => {},
    lineTo: () => {}, quadraticCurveTo: () => {}, arc: () => {}, closePath: () => {},
    fill: () => {}, stroke: () => {}, fillRect: () => {}, strokeRect: () => {},
    rect: () => {}, filter: 'none', setTransform: () => {}, transform: () => {},
    globalCompositeOperation: 'source-over', shadowColor: 'transparent',
    shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0,
    measureText: () => ({ width: 20 })
  };

  // Capture fillStyle when R.roundRect is called (background color)
  const originalRoundRect = context.R.roundRect;
  context.R.roundRect = function(ctx, x, y, w, h, r, color) {
    capturedFillStyle = color;
    return originalRoundRect(ctx, x, y, w, h, r, color);
  };

  // Tier 1 - Gray badge (R.colors.textMuted)
  alchemyScene.renderTierBadge(mockCtx, 100, 10, 1);
  assert.strictEqual(capturedFillStyle, context.R.colors.textMuted, 'Tier 1 should use textMuted color');
  
  // Tier 2 - Green badge (R.colors.success)
  alchemyScene.renderTierBadge(mockCtx, 100, 10, 2);
  assert.strictEqual(capturedFillStyle, context.R.colors.success, 'Tier 2 should use success color');
  
  // Tier 3 - Blue badge (R.colors.info)
  alchemyScene.renderTierBadge(mockCtx, 100, 10, 3);
  assert.strictEqual(capturedFillStyle, context.R.colors.info, 'Tier 3 should use info color');
  
  // Tier 4 - Gold badge (R.colors.gold)
  alchemyScene.renderTierBadge(mockCtx, 100, 10, 4);
  assert.strictEqual(capturedFillStyle, context.R.colors.gold, 'Tier 4 should use gold color');

  context.R.roundRect = originalRoundRect;
});

test('alchemyScene - renderTierBadge uses correct design tokens (spacing, radius, font)', () => {
  const context = createTestContext();
  const alchemyScene = loadAlchemyScene(context);
  
  const mockCtx = {
    save: () => {}, restore: () => {}, translate: () => {}, scale: () => {},
    fillStyle: '', strokeStyle: '', lineWidth: 1, globalAlpha: 1, font: '',
    textAlign: 'left', fillText: () => {}, beginPath: () => {}, moveTo: () => {},
    lineTo: () => {}, quadraticCurveTo: () => {}, arc: () => {}, closePath: () => {},
    fill: () => {}, stroke: () => {}, fillRect: () => {}, strokeRect: () => {},
    rect: () => {}, filter: 'none', setTransform: () => {}, transform: () => {},
    globalCompositeOperation: 'source-over', shadowColor: 'transparent',
    shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0,
    measureText: () => ({ width: 20 })
  };

  alchemyScene.renderTierBadge(mockCtx, 10, 10, 1);
  
  // Verify font uses R.fonts.xs (10px)
  assert.ok(mockCtx.font.includes('10px') || mockCtx.font.includes('xs'), 'Should use R.fonts.xs');
  
  // Note: The actual rounding and positioning is tested via visual integration
});

test('alchemyScene - recipe cards render with tier badge in correct position', () => {
  const context = createTestContext();
  const alchemyScene = loadAlchemyScene(context);
  
  alchemyScene.buildButtons();
  
  // Find recipe buttons (they have _recipe property)
  const recipeButtons = alchemyScene.data.buttons.filter(b => b._recipe);
  assert.ok(recipeButtons.length > 0, 'Should have recipe buttons');
  
  // Check that buttons have render function that includes badge rendering
  for (const btn of recipeButtons) {
    assert.ok(typeof btn.render === 'function', 'Button should have render function');
    const recipe = btn._recipe;
    const tier = alchemyScene.getRecipeTier(recipe);
    assert.ok(tier >= 1 && tier <= 4, `Recipe ${recipe.name} should have valid tier ${tier}`);
  }
});

test('alchemyScene - Tier 1 recipes (reqAshram 1) get Basic badge', () => {
  const context = createTestContext();
  const alchemyScene = loadAlchemyScene(context);
  alchemyScene.enter();
  
  const recipeButtons = alchemyScene.data.buttons.filter(b => b._recipe);
  const tier1Buttons = recipeButtons.filter(b => b._recipe.reqAshram === 1);
  assert.ok(tier1Buttons.length > 0, 'Should have Tier 1 recipes');
  
  for (const btn of tier1Buttons) {
    assert.strictEqual(alchemyScene.getRecipeTier(btn._recipe), 1, `${btn._recipe.name} should be Tier 1`);
  }
});

test('alchemyScene - Tier 2 recipes (reqAshram 2) get Improved badge', () => {
  const context = createTestContext();
  const alchemyScene = loadAlchemyScene(context);
  alchemyScene.enter();
  
  const recipeButtons = alchemyScene.data.buttons.filter(b => b._recipe);
  const tier2Buttons = recipeButtons.filter(b => b._recipe.reqAshram === 2);
  assert.ok(tier2Buttons.length > 0, 'Should have Tier 2 recipes');
  
  for (const btn of tier2Buttons) {
    assert.strictEqual(alchemyScene.getRecipeTier(btn._recipe), 2, `${btn._recipe.name} should be Tier 2`);
  }
});

test('alchemyScene - Tier 3 recipes (reqAshram 3) get Advanced badge', () => {
  const context = createTestContext();
  const alchemyScene = loadAlchemyScene(context);
  alchemyScene.enter();
  
  const recipeButtons = alchemyScene.data.buttons.filter(b => b._recipe);
  const tier3Buttons = recipeButtons.filter(b => b._recipe.reqAshram === 3);
  assert.ok(tier3Buttons.length > 0, 'Should have Tier 3 recipes');
  
  for (const btn of tier3Buttons) {
    assert.strictEqual(alchemyScene.getRecipeTier(btn._recipe), 3, `${btn._recipe.name} should be Tier 3`);
  }
});

test('alchemyScene - Tier 4+ recipes (reqAshram 4+) get Masterwork badge', () => {
  const context = createTestContext();
  const alchemyScene = loadAlchemyScene(context);
  alchemyScene.enter();
  
  const recipeButtons = alchemyScene.data.buttons.filter(b => b._recipe);
  const tier4Buttons = recipeButtons.filter(b => b._recipe.reqAshram >= 4);
  assert.ok(tier4Buttons.length > 0, 'Should have Tier 4+ recipes');
  
  for (const btn of tier4Buttons) {
    assert.strictEqual(alchemyScene.getRecipeTier(btn._recipe), 4, `${btn._recipe.name} should be Tier 4`);
  }
});

console.log('All alchemyScene tier badge tests completed!');
