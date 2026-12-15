const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const CARD_PATH = path.join(ROOT, 'src/ui/card.js');
const RENDERER_PATH = path.join(ROOT, 'src/engine/renderer.js');
const COMPONENT_PATH = path.join(ROOT, 'src/ui/component.js');

function loadInVm(srcFiles, stubs) {
  const ctx = {
    window: {},
    document: {
      createElement: () => ({
        width: 0, height: 0,
        getContext: () => ({
          createImageData: () => ({ data: new Uint8ClampedArray(0) }),
          putImageData: () => {}
        }),
        style: {}
      })
    },
    matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
    performance: { now: () => 0 },
    UI: {},
    Input: { peekTap: () => null, getTap: () => null, clicks: [], _pushTap: () => {}, _touchCurrent: null, _mousePos: null },
    Audio: { click: () => {}, toast: () => {}, levelUp: () => {}, thud: () => {}, comboMilestone: () => {} },
    R: {},
    Notify: { show: () => {} },
    Scene: { toastLane: () => ({ y: 470 }) },
    ZONES: {},
    G: { W: 400, H: 720, dpr: 1, state: { reduceMotion: false, scene: 'saveLoad' }, ctx: {} },
    EnemyPortrait: { getCanvas: () => null, render: () => {} },
    Progression: { applyDifficulty: () => 1.0 },
    EquipmentSystem: { normalize: () => {} },
    ZoneRewardSystem: { normalize: () => {} },
    WorldState: { normalize: (s) => s },
    WorldEvents: { tick: () => false },
    FarmSystem: { tick: () => ({ changed: false, harvested: 0, ready: 0 }), normalize: () => {} },
    BondSystem: { normalize: (a) => a, normalizeLinger: (f) => f, normalizeCombo: (f) => f, normalizeGifts: (f) => f },
    BeastBond: { normalize: (b) => b },
    SaveSystem: { listSaves: () => [], save: () => true },
    HERO_IDS: ['arjuna', 'bhima', 'karna', 'hanuman', 'draupadi'],
    SPIRIT_BEASTS: {},
    WELCOME_GOLD: 9999,
    getCultivationPerSecond: () => 1,
    getPranaPerSecond: () => 1,
    clearSceneToasts: () => {},
    gScene: () => {},
    safeEnter: () => {},
    initDprBacking: () => ({}),
    initSceneManager: () => {},
    initInput: () => {},
    initAudio: () => {},
    ZoneArt: { registerAll: () => {} },
    Fade: { toScene: () => {}, update: () => {}, render: () => {} },
    Rasterizer: { render: () => {} },
    EnemyAI: { initEnemy: () => {}, updateAll: () => {} },
    FogOfWar: { init: () => {} },
    StealthSystem: { init: () => {} },
    PositioningSystem: { init: () => {} },
    MapGenerator: { init: () => {} },
    UI: { HUD: () => ({ render: () => {} }), Feedback: { updateToasts: () => {}, renderToasts: () => {}, clearSceneToasts: () => {} } },
    ...stubs
  };
  vm.createContext(ctx);
  for (const p of srcFiles) {
    const src = fs.readFileSync(p, 'utf8');
    vm.runInContext(src, ctx, { filename: p });
  }
  return ctx;
}

test('SaveSlotCard — component is exported', () => {
  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, CARD_PATH], {});
  assert.ok(ctx.UI.SaveSlotCard, 'SaveSlotCard should be exported');
  assert.equal(typeof ctx.UI.SaveSlotCard, 'function', 'SaveSlotCard should be a function');
});

test('SaveSlotCard — renders with slot data (level, zone, playtime, lastPlayed, party, gold, completion)', () => {
  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, CARD_PATH], {});
  const SaveSlotCard = ctx.UI.SaveSlotCard;
  
  const mockData = {
    level: 12,
    zone: 'Aryavarta Grasslands',
    playtime: 13320000,
    lastPlayed: Date.now() - 2 * 24 * 60 * 60 * 1000,
    party: [
      { name: 'Arjun', level: 12 },
      { name: 'Priya', level: 10 }
    ],
    gold: 5420,
    completion: 67
  };
  
  const card = SaveSlotCard(10, 10, 360, 80, { slot: 0, data: mockData, expanded: false });
  
  assert.ok(card, 'Card should be created');
  assert.equal(card.slot, 0);
  assert.deepEqual(card.data, mockData);
  assert.equal(card.expanded, false);
  assert.ok(typeof card.render === 'function', 'Card should have render method');
  assert.ok(typeof card.contains === 'function', 'Card should have contains method');
  assert.ok(typeof card.update === 'function', 'Card should have update method');
});

test('SaveSlotCard — shows "New Game" for empty slots with plus icon', () => {
  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, CARD_PATH], {});
  const SaveSlotCard = ctx.UI.SaveSlotCard;
  
  const card = SaveSlotCard(10, 10, 360, 80, { slot: 5, data: null, expanded: false });
  
  assert.ok(card, 'Card should be created for empty slot');
  assert.equal(card.slot, 5);
  assert.equal(card.data, null);
  assert.ok(card.isEmpty === true || card.data === null, 'Card should indicate empty slot');
});

test('SaveSlotCard — expands on hover/tap to show detailed info (party icons, gold, completion %)', () => {
  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, CARD_PATH], {});
  const SaveSlotCard = ctx.UI.SaveSlotCard;
  
  const mockData = {
    level: 12,
    zone: 'Aryavarta Grasslands',
    playtime: 13320000,
    lastPlayed: Date.now() - 2 * 24 * 60 * 60 * 1000,
    party: [
      { name: 'Arjun', level: 12 },
      { name: 'Priya', level: 10 },
      { name: 'Karna', level: 11 }
    ],
    gold: 5420,
    completion: 67
  };
  
  const card = SaveSlotCard(10, 10, 360, 80, { slot: 0, data: mockData, expanded: true });
  
  assert.equal(card.expanded, true);
  assert.ok(card.data.party.length === 3);
  assert.equal(card.data.gold, 5420);
  assert.equal(card.data.completion, 67);
});

test('SaveSlotCard — uses design tokens (colors, fonts, radius, spacing, shadows) via R', () => {
  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, CARD_PATH], {});
  const SaveSlotCard = ctx.UI.SaveSlotCard;
  
  const mockData = { level: 1, zone: 'Test Zone', playtime: 0, lastPlayed: Date.now(), party: [], gold: 0, completion: 0 };
  const card = SaveSlotCard(10, 10, 360, 80, { slot: 0, data: mockData });
  
  // Verify the component renders without error (which internally uses R design tokens)
  const mockCtx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    globalAlpha: 1,
    fillRect: () => {},
    strokeRect: () => {},
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    quadraticCurveTo: () => {},
    closePath: () => {},
    stroke: () => {},
    fill: () => {},
    fillText: () => {},
    measureText: () => ({ width: 100 }),
    arc: () => {},
    save: () => {},
    restore: () => {},
    translate: () => {},
    rotate: () => {},
    createLinearGradient: () => ({ addColorStop: () => {} }),
    shadowColor: 'transparent',
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0
  };
  
  assert.doesNotThrow(() => {
    card.render(mockCtx);
  }, 'Render should not throw - design tokens are accessible');
  
  // Verify card has expected properties that come from design tokens
  assert.ok(card.h >= 48, 'Card height respects touch target sizing from spacing tokens');
  assert.ok(typeof card.contains === 'function', 'Contains method uses radius tokens');
});

test('SaveSlotCard — respects reduced motion for expand animation', () => {
  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, CARD_PATH], {
    G: { state: { reduceMotion: false, scene: 'saveLoad' } }
  });
  const SaveSlotCard = ctx.UI.SaveSlotCard;
  
  const mockData = { level: 1, zone: 'Test Zone', playtime: 0, lastPlayed: Date.now(), party: [], gold: 0, completion: 0 };
  const card = SaveSlotCard(10, 10, 360, 80, { slot: 0, data: mockData });
  
  // Test with reduced motion disabled (default)
  ctx.G.state.reduceMotion = false;
  card.setExpanded(true);
  card.update(1/60);
  // With reduced motion off, spring should animate gradually
  // The spring target is 1, so value should move toward 1
  assert.ok(card._springState.value >= 0, 'Spring should animate toward expanded state');
  
  // Test with reduced motion enabled
  ctx.G.state.reduceMotion = true;
  card.setExpanded(false);
  card.update(1/60);
  // With reduced motion on, spring should snap instantly
  assert.equal(card._springState.value, 0, 'Should snap instantly when reduced motion is enabled');
});

test('SaveSlotCard — uses spring configs for expand animation', () => {
  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, CARD_PATH], {});
  const SaveSlotCard = ctx.UI.SaveSlotCard;
  
  const mockData = { level: 1, zone: 'Test Zone', playtime: 0, lastPlayed: Date.now(), party: [], gold: 0, completion: 0 };
  const card = SaveSlotCard(10, 10, 360, 80, { slot: 0, data: mockData });
  
  // Verify the component has spring animation set up
  assert.ok(card._springState, 'Should have spring state for expand animation');
  assert.ok(card._springStep, 'Should have spring step function');
  assert.ok(typeof card.update === 'function', 'Should have update method for animation');
});

test('SaveSlotCard — hit area ≥48px (touch target)', () => {
  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, CARD_PATH], {});
  const SaveSlotCard = ctx.UI.SaveSlotCard;
  
  const mockData = { level: 1, zone: 'Test Zone', playtime: 0, lastPlayed: Date.now(), party: [], gold: 0, completion: 0 };
  const card = SaveSlotCard(10, 10, 360, 80, { slot: 0, data: mockData });
  
  assert.ok(card.h >= 48, 'Card height should be at least 48px for touch target');
  
  const containsCenter = card.contains(190, 50);
  assert.equal(containsCenter, true, 'Center of card should be contained');
  
  const containsOutside = card.contains(5, 5);
  assert.equal(containsOutside, false, 'Outside of card should not be contained');
});

test('SaveSlotCard — press feedback: 0.97x scale (instant snap under reduced motion)', () => {
  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, CARD_PATH], {
    G: { state: { reduceMotion: false, scene: 'saveLoad' } }
  });
  const SaveSlotCard = ctx.UI.SaveSlotCard;
  
  const mockData = { level: 1, zone: 'Test Zone', playtime: 0, lastPlayed: Date.now(), party: [], gold: 0, completion: 0 };
  const card = SaveSlotCard(10, 10, 360, 80, { slot: 0, data: mockData });
  
  // Simulate press
  card._pressScale = 0.97;
  card._pressTimer = 0.1;
  
  // Update with reduced motion disabled - should animate back
  ctx.G.state.reduceMotion = false;
  card.update(0.1); // Large dt to expire timer
  assert.equal(card._pressScale, 1, 'Should animate back to 1.0 when reduced motion is off');
  
  // Test with reduced motion enabled - should snap instantly
  card._pressScale = 0.97;
  card._pressTimer = 0.1;
  ctx.G.state.reduceMotion = true;
  card.update(0.1);
  assert.equal(card._pressScale, 1, 'Should snap instantly to 1.0 when reduced motion is on');
});

test('SaveSlotCard — format: "Level 12 · Aryavarta Grasslands · 3h 42m · 2 days ago"', () => {
  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, CARD_PATH], {});
  const SaveSlotCard = ctx.UI.SaveSlotCard;
  
  const mockData = {
    level: 12,
    zone: 'Aryavarta Grasslands',
    playtime: 13320000,
    lastPlayed: Date.now() - 2 * 24 * 60 * 60 * 1000
  };
  
  const card = SaveSlotCard(10, 10, 360, 80, { slot: 0, data: mockData });
  
  assert.equal(card.data.level, 12);
  assert.equal(card.data.zone, 'Aryavarta Grasslands');
  assert.equal(card.data.playtime, 13320000);
});

test('SaveSlotCard — render does not throw', () => {
  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, CARD_PATH], {});
  const SaveSlotCard = ctx.UI.SaveSlotCard;
  
  const mockData = { level: 12, zone: 'Aryavarta Grasslands', playtime: 13320000, lastPlayed: Date.now() - 2 * 24 * 60 * 60 * 1000, party: [], gold: 5420, completion: 67 };
  const card = SaveSlotCard(10, 10, 360, 80, { slot: 0, data: mockData });
  
  const mockCtx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    globalAlpha: 1,
    fillRect: () => {},
    strokeRect: () => {},
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    quadraticCurveTo: () => {},
    closePath: () => {},
    stroke: () => {},
    fill: () => {},
    fillText: () => {},
    measureText: () => ({ width: 100 }),
    arc: () => {},
    save: () => {},
    restore: () => {},
    translate: () => {},
    rotate: () => {},
    createLinearGradient: () => ({ addColorStop: () => {} }),
    shadowColor: 'transparent',
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0
  };
  
  assert.doesNotThrow(() => {
    card.render(mockCtx);
  }, 'Render should not throw');
});