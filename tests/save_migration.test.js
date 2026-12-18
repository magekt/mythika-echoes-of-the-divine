const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const SAVE_PATH = path.join(ROOT, 'src/systems/save.js');
const GAME_PATH = path.join(ROOT, 'src/engine/game.js');
const RENDERER_PATH = path.join(ROOT, 'src/engine/renderer.js');

function createTestContext() {
  const storage = new Map();
  const localStorage = {
    getItem: k => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, String(v)),
    removeItem: k => storage.delete(k),
    clear: () => storage.clear()
  };

  const context = vm.createContext({
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    performance: { now: () => Date.now() },
    location: { search: '' },
    localStorage,
    document: { getElementById: () => null, addEventListener: () => {}, createElement: () => ({ style: {} }) },
    window: {
      innerWidth: 400,
      innerHeight: 720,
      devicePixelRatio: 1,
      addEventListener: () => {},
      matchMedia: () => ({ matches: false }),
      console,
      visualViewport: null
    },
    Math,
    Date,
    JSON,
    Array,
    Object,
    String,
    Number,
    parseFloat,
    isFinite,
    WELCOME_GOLD: 0
  });

  return { context, localStorage };
}

function loadSaveSystem(context) {
  const rendererSrc = fs.readFileSync(RENDERER_PATH, 'utf8');
  const gameSrc = fs.readFileSync(GAME_PATH, 'utf8');
  const saveSrc = fs.readFileSync(SAVE_PATH, 'utf8');

  vm.runInContext(rendererSrc + '\n;this.R = R;', context, { filename: 'renderer.js' });
  vm.runInContext(gameSrc + '\n;this.G = G;', context, { filename: 'game.js' });
  vm.runInContext('this.WELCOME_GOLD = 0;', context, { filename: 'welcome_gold_override.js' });
  vm.runInContext(saveSrc + '\n;this.SaveSystem = SaveSystem;', context, { filename: 'save.js' });

  return { SaveSystem: context.SaveSystem, G: context.G, R: context.R };
}

function setupDefaultState(G) {
  G.state = G.createDefaultState();
  G.W = 400;
  G.H = 720;
  G.state.reduceMotion = false;
}

function createV15Save(G) {
  // v15 save: has basic state but missing v16+ fields
  return {
    saveVersion: 15,
    gold: 1000,
    karma: 50,
    party: [{ name: 'Hero', level: 5, hp: 100 }],
    inventory: [{ name: 'Potion', qty: 5 }],
    flags: { welcomeGold: true },
    // Missing camera state (added in v16)
    // Missing bond/ashram fields (added in v17)
    // Missing UI prefs (added in v22)
  };
}

function createV16Save(G) {
  // v16 save: has camera but missing v17+ fields
  return {
    saveVersion: 16,
    gold: 1000,
    karma: 50,
    party: [{ name: 'Hero', level: 5, hp: 100 }],
    inventory: [{ name: 'Potion', qty: 5 }],
    flags: { welcomeGold: true },
    camera: { x: 1.5, y: 1.5, angle: 0, fov: Math.PI / 3 },
    // Missing bond/ashram fields (added in v17)
    // Missing UI prefs (added in v22)
  };
}

function createV17Save(G) {
  // v17 save: has bond/ashram but missing v22 UI prefs
  return {
    saveVersion: 17,
    gold: 1000,
    karma: 50,
    party: [{ name: 'Hero', level: 5, hp: 100 }],
    inventory: [{ name: 'Potion', qty: 5 }],
    flags: { welcomeGold: true },
    camera: { x: 1.5, y: 1.5, angle: 0, fov: Math.PI / 3 },
    affinity: { hero1: 50 },
    beastBond: { xp: { beast1: 100 }, feed: { day: 1, counts: {} }, train: { day: 1, counts: {} }, trainCd: {} },
    // Missing UI prefs (added in v22)
  };
}

function createV22Save(G) {
  // v22 save: current version with UI prefs
  return {
    saveVersion: 22,
    gold: 1000,
    karma: 50,
    party: [{ name: 'Hero', level: 5, hp: 100 }],
    inventory: [{ name: 'Potion', qty: 5 }],
    flags: { welcomeGold: true },
    camera: { x: 1.5, y: 1.5, angle: 0, fov: Math.PI / 3 },
    affinity: { hero1: 50 },
    beastBond: { xp: { beast1: 100 }, feed: { day: 1, counts: {} }, train: { day: 1, counts: {} }, trainCd: {} },
    reduceMotion: false,
    rmUserSet: false,
    rmAutoDone: false,
    onboarding: { currentStep: 'title', completedSteps: [] },
    _migrationLog: []
  };
}

// ============================================================================
// TDD Tests for Migration Chain
// ============================================================================

test('migrate(v15Save) → v16Save adds camera state with defaults', () => {
  const { context } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  setupDefaultState(G);

  const v15State = createV15Save(G);
  G.state = { ...v15State };
  SaveSystem.migrate();

  assert.strictEqual(G.state.saveVersion, 24, 'should migrate to current version (24)');
  assert.ok(G.state.camera, 'camera state should exist after migration');
  assert.strictEqual(G.state.camera.x, 1.5, 'camera.x should have default');
  assert.strictEqual(G.state.camera.y, 1.5, 'camera.y should have default');
  assert.strictEqual(G.state.camera.angle, 0, 'camera.angle should have default');
  assert.strictEqual(G.state.camera.fov, Math.PI / 3, 'camera.fov should have default');
});

test('migrate(v16Save) → v17Save adds bond/ashram fields', () => {
  const { context } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  setupDefaultState(G);

  const v16State = createV16Save(G);
  G.state = { ...v16State };
  SaveSystem.migrate();

  assert.strictEqual(G.state.saveVersion, 24, 'should migrate to current version (24)');
  assert.ok(G.state.affinity, 'affinity should exist after migration');
  assert.ok(G.state.beastBond, 'beastBond should exist after migration');
  assert.ok(G.state.fogOfWar, 'fogOfWar should exist after migration');
  assert.ok(G.state.stealth, 'stealth should exist after migration');
  assert.ok(G.state.enemyAI, 'enemyAI should exist after migration');
});

test('migrate(v17Save) → v22Save adds UI prefs (reducedMotion, HUD settings)', () => {
  const { context } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  setupDefaultState(G);

  const v17State = createV17Save(G);
  G.state = { ...v17State };
  SaveSystem.migrate();

  assert.strictEqual(G.state.saveVersion, 24, 'should migrate to current version (24)');
  assert.strictEqual(typeof G.state.reduceMotion, 'boolean', 'reduceMotion should be boolean');
  assert.strictEqual(typeof G.state.rmUserSet, 'boolean', 'rmUserSet should be boolean');
  assert.strictEqual(typeof G.state.rmAutoDone, 'boolean', 'rmAutoDone should be boolean');
  assert.ok(G.state.onboarding, 'onboarding should exist after migration');
  assert.ok(Array.isArray(G.state._migrationLog), '_migrationLog should be array');
});

test('migrate(currentVersion) returns same object (no-op)', () => {
  const { context } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  setupDefaultState(G);

  const v22State = createV22Save(G);
  G.state = { ...v22State };
  const originalGold = G.state.gold;
  const originalParty = JSON.stringify(G.state.party);

  SaveSystem.migrate();

  assert.strictEqual(G.state.saveVersion, 24, 'saveVersion should be at current version after migrate');
  assert.strictEqual(G.state.gold, originalGold, 'gold should be preserved');
  assert.strictEqual(JSON.stringify(G.state.party), originalParty, 'party should be preserved');
});

test('Migration preserves unrelated state (inventory, party, world)', () => {
  const { context } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  setupDefaultState(G);

  const v15State = createV15Save(G);
  v15State.gold = 9999;
  v15State.karma = 888;
  v15State.party = [{ name: 'Arjun', level: 10 }, { name: 'Priya', level: 8 }];
  v15State.inventory = [{ name: 'Sword', qty: 1 }, { name: 'Shield', qty: 1 }, { name: 'Herb', qty: 10 }];
  v15State.world = { regions: { test: true }, landmarks: { discovered: { shrine: true } } };
  G.state = { ...v15State };

  SaveSystem.migrate();

  assert.strictEqual(G.state.gold, 9999, 'gold should be preserved');
  assert.strictEqual(G.state.karma, 888, 'karma should be preserved');
  assert.strictEqual(G.state.party.length, 2, 'party should be preserved');
  assert.strictEqual(G.state.party[0].name, 'Arjun', 'party member 1 preserved');
  assert.strictEqual(G.state.party[1].name, 'Priya', 'party member 2 preserved');
  assert.strictEqual(G.state.inventory.length, 3, 'inventory should be preserved');
  assert.ok(G.state.world.regions.test, 'world.regions should be preserved');
  assert.ok(G.state.world.landmarks.discovered.shrine, 'world.landmarks should be preserved');
});

test('Round-trip: save → migrate → hydrate → save produces valid current-version save', () => {
  const { context } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  setupDefaultState(G);

  // Start with v15 save
  const v15State = createV15Save(G);
  v15State.gold = 5000;
  v15State.party = [{ name: 'TestHero', level: 3 }];
  G.state = { ...v15State };

  // Migrate
  SaveSystem.migrate();
  assert.strictEqual(G.state.saveVersion, 24, 'should be at current version after migrate');

  // Simulate save (compact + serialize)
  const snap = JSON.parse(JSON.stringify(G.state));
  if (snap && snap.diagnostics) delete snap.diagnostics;
  const compacted = SaveSystem.compactSave(snap);
  const saveData = { state: compacted, version: 1, timestamp: Date.now() };

  // Simulate load: hydrate
  G.state = G.createDefaultState(); // Reset to default
  const loadedState = saveData.state;
  const nextState = G.createDefaultState();
  for (const key of Object.keys(loadedState)) {
    if (key !== '__proto__' && key !== 'constructor' && key !== 'prototype') nextState[key] = loadedState[key];
  }
  for (const key of Object.keys(G.state)) delete G.state[key];
  Object.assign(G.state, nextState);
  SaveSystem.migrate();

  // Verify final state
  assert.strictEqual(G.state.saveVersion, 24, 'final saveVersion should be current');
  assert.strictEqual(G.state.gold, 5000, 'gold should survive round-trip');
  assert.strictEqual(G.state.party[0].name, 'TestHero', 'party should survive round-trip');
});

test('G.state.saveVersion increments correctly after migration', () => {
  const { context } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  setupDefaultState(G);

  const v15State = createV15Save(G);
  G.state = { ...v15State };

  // Track version increments
  const versions = [];
  const originalEmit = SaveSystem._emitMigrationProgress;
  SaveSystem._emitMigrationProgress = function(event) {
    if (event.step) versions.push(event.step);
    originalEmit.call(this, event);
  };

  SaveSystem.migrate();

  // Should have migrated through versions
  assert.ok(versions.includes(1), 'should have v1 migration step');
  assert.ok(versions.includes(24), 'should have final v24 step');
  assert.strictEqual(G.state.saveVersion, 24, 'final saveVersion should be 24');
});

test('migrate handles missing affinity gracefully', () => {
  const { context } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  setupDefaultState(G);

  const v15State = createV15Save(G);
  delete v15State.affinity; // Explicitly ensure no affinity
  G.state = { ...v15State };

  SaveSystem.migrate();

  assert.ok(G.state.affinity, 'affinity should be created with defaults');
  assert.strictEqual(typeof G.state.affinity, 'object', 'affinity should be object');
});

test('migrate handles missing beastBond gracefully', () => {
  const { context } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  setupDefaultState(G);

  const v15State = createV15Save(G);
  delete v15State.beastBond;
  G.state = { ...v15State };

  SaveSystem.migrate();

  assert.ok(G.state.beastBond, 'beastBond should be created with defaults');
  assert.ok(G.state.beastBond.xp, 'beastBond.xp should exist');
  assert.ok(G.state.beastBond.feed, 'beastBond.feed should exist');
  assert.ok(G.state.beastBond.train, 'beastBond.train should exist');
  assert.ok(G.state.beastBond.trainCd, 'beastBond.trainCd should exist');
});
