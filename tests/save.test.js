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

// ============================================================================
// TDD Tests for Hydration Null-Safety and Prototype Pollution Guards
// ============================================================================

test('SaveSystem.hydrate(null) returns default state without throwing', () => {
  const { context } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  setupDefaultState(G);

  const result = SaveSystem.hydrate(null);

  assert.strictEqual(result, false, 'hydrate(null) should return false');
  // State should be valid default state
  assert.ok(G.state.saveVersion >= 1, 'saveVersion should be set');
  assert.ok(G.state.party, 'party should exist');
  assert.ok(G.state.inventory, 'inventory should exist');
});

test('SaveSystem.hydrate(undefined) returns default state without throwing', () => {
  const { context } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  setupDefaultState(G);

  const result = SaveSystem.hydrate(undefined);

  assert.strictEqual(result, false, 'hydrate(undefined) should return false');
  assert.ok(G.state.saveVersion >= 1, 'saveVersion should be set');
  assert.ok(G.state.party, 'party should exist');
  assert.ok(G.state.inventory, 'inventory should exist');
});

test('SaveSystem.hydrate({__proto__: {polluted: true}}) ignores prototype properties', () => {
  const { context } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  setupDefaultState(G);

  const pollutedInput = Object.create({ polluted: true });
  pollutedInput.gold = 999;
  pollutedInput.saveVersion = 1;

  const result = SaveSystem.hydrate(pollutedInput);

  assert.strictEqual(result, true, 'hydrate should succeed');
  // The polluted prototype property should not be copied
  assert.strictEqual(G.state.polluted, undefined, 'prototype pollution should be ignored');
  // Valid data should be preserved
  assert.strictEqual(G.state.gold, 999, 'valid gold should be preserved');
});

test('SaveSystem.hydrate({constructor: {polluted: true}}) ignores constructor pollution', () => {
  const { context } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  setupDefaultState(G);

  const input = { gold: 500, saveVersion: 1, constructor: { polluted: true } };

  const result = SaveSystem.hydrate(input);

  assert.strictEqual(result, true, 'hydrate should succeed');
  // The polluted constructor should not be an own property of G.state
  assert.strictEqual(G.state.hasOwnProperty('constructor'), false, 'constructor pollution should not be own property');
  assert.strictEqual(G.state.gold, 500, 'valid gold should be preserved');
});

test('SaveSystem.hydrate({prototype: {polluted: true}}) ignores prototype pollution', () => {
  const { context } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  setupDefaultState(G);

  const input = { gold: 500, saveVersion: 1, prototype: { polluted: true } };

  const result = SaveSystem.hydrate(input);

  assert.strictEqual(result, true, 'hydrate should succeed');
  assert.strictEqual(G.state.prototype, undefined, 'prototype pollution should be ignored');
  assert.strictEqual(G.state.gold, 500, 'valid gold should be preserved');
});

test('SaveSystem.hydrate({nested: null}) handles null nested objects gracefully', () => {
  const { context } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  setupDefaultState(G);

  const input = { gold: 500, saveVersion: 1, nested: null, party: null };

  const result = SaveSystem.hydrate(input);

  assert.strictEqual(result, true, 'hydrate should succeed');
  assert.strictEqual(G.state.gold, 500, 'valid gold should be preserved');
  // party should fall back to default (empty array)
  assert.ok(Array.isArray(G.state.party), 'party should be array');
});

test('SaveSystem.validateSave() returns false for non-object input', () => {
  const { context } = createTestContext();
  const { SaveSystem } = loadSaveSystem(context);

  const resultNull = SaveSystem.validateSave(null);
  assert.strictEqual(resultNull.valid, false);
  assert.strictEqual(resultNull.reason, 'state is not an object');

  const resultUndef = SaveSystem.validateSave(undefined);
  assert.strictEqual(resultUndef.valid, false);
  assert.strictEqual(resultUndef.reason, 'state is not an object');

  const resultStr = SaveSystem.validateSave('string');
  assert.strictEqual(resultStr.valid, false);
  assert.strictEqual(resultStr.reason, 'state is not an object');

  const resultNum = SaveSystem.validateSave(123);
  assert.strictEqual(resultNum.valid, false);
  assert.strictEqual(resultNum.reason, 'state is not an object');

  const resultArr = SaveSystem.validateSave([]);
  assert.strictEqual(resultArr.valid, false);
  assert.strictEqual(resultArr.reason, 'state is not an object');
});

test('SaveSystem.validateSave() allows missing saveVersion for legacy saves (treated as v0)', () => {
  const { context } = createTestContext();
  const { SaveSystem } = loadSaveSystem(context);

  const result = SaveSystem.validateSave({ gold: 100 });
  assert.strictEqual(result.valid, true, 'should be valid for legacy save without saveVersion');
  // But invalid saveVersion (non-number) should be rejected
  const resultInvalid = SaveSystem.validateSave({ gold: 100, saveVersion: 'not-a-number' });
  assert.strictEqual(resultInvalid.valid, false, 'should be invalid with non-number saveVersion');
  assert.ok(resultInvalid.reason, 'should have a reason');
});

test('SaveSystem.validateSave() returns true for valid save object', () => {
  const { context } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  setupDefaultState(G);

  const validState = { ...G.createDefaultState(), saveVersion: 1, gold: 500 };
  const result = SaveSystem.validateSave(validState);
  assert.strictEqual(result.valid, true, 'should be valid');
});

test('SaveSystem.hydrate() uses Object.create(null) for prototype-free parsing', () => {
  const { context } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  setupDefaultState(G);

  // This test verifies the internal implementation uses Object.create(null)
  // We can't directly test internals, but we can verify no prototype pollution occurs
  const input = Object.create({ __proto__: { x: 1 } });
  input.gold = 100;
  input.saveVersion = 1;

  const result = SaveSystem.hydrate(input);

  assert.strictEqual(result, true);
  assert.strictEqual(G.state.x, undefined, 'prototype chain should not be followed');
  assert.strictEqual(G.state.gold, 100);
});

test('SaveSystem.hydrate() deep-merges with defaultState using safe property assignment', () => {
  const { context } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  setupDefaultState(G);

  // Provide partial state - should merge with defaults
  const partialState = { saveVersion: 1, gold: 777, karma: 42 };

  const result = SaveSystem.hydrate(partialState);

  assert.strictEqual(result, true);
  assert.strictEqual(G.state.gold, 777, 'provided gold should override default');
  assert.strictEqual(G.state.karma, 42, 'provided karma should override default');
  // Default fields should still exist
  assert.ok(G.state.party, 'default party should exist');
  assert.ok(G.state.inventory, 'default inventory should exist');
  assert.ok(G.state.world, 'default world should exist');
});
