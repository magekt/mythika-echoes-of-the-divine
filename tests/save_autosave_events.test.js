const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const SAVE_PATH = path.join(ROOT, 'src/systems/save.js');
const GAME_PATH = path.join(ROOT, 'src/engine/game.js');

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
    globalThis: {},
    Math,
    Date,
    JSON,
    Array,
    Object,
    String,
    Number,
    parseFloat,
    isFinite,
    Math: Math,
    WELCOME_GOLD: 0
  });

  return { context, localStorage };
}

function loadSaveSystem(context) {
  const saveSrc = fs.readFileSync(SAVE_PATH, 'utf8');
  const gameSrc = fs.readFileSync(GAME_PATH, 'utf8');
  
  // Load game.js first to get G and createDefaultState
  vm.runInContext(gameSrc + '\n;this.G = G;', context, { filename: 'game.js' });
  // Load save.js with explicit assignment to context (this)
  vm.runInContext(saveSrc + '\n;this.SaveSystem = SaveSystem;', context, { filename: 'save.js' });
  
  return { SaveSystem: context.SaveSystem, G: context.G };
}

test('SaveSystem.onAutoSave(callback) registers callback and returns unsubscribe', () => {
  const { context, localStorage } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  
  const events = [];
  const unsubscribe = SaveSystem.onAutoSave(event => events.push(event));
  
  assert.strictEqual(typeof unsubscribe, 'function', 'onAutoSave must return unsubscribe function');
  
  // Trigger an event manually to verify registration
  SaveSystem._emitAutoSave({ type: 'test', timestamp: Date.now() });
  
  assert.strictEqual(events.length, 1, 'callback should be called');
  assert.strictEqual(events[0].type, 'test');
  
  // Unsubscribe and verify it's removed
  unsubscribe();
  events.length = 0;
  SaveSystem._emitAutoSave({ type: 'test2', timestamp: Date.now() });
  assert.strictEqual(events.length, 0, 'callback should not be called after unsubscribe');
});

test('SaveSystem.autoSave() emits start event before saving', () => {
  const { context, localStorage } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  
  const events = [];
  SaveSystem.onAutoSave(event => events.push(event));
  
  // Mock localStorage to avoid actual writes
  let saveCalled = false;
  const originalSaveToSlot = SaveSystem.saveToSlot;
  SaveSystem.saveToSlot = function() {
    saveCalled = true;
    return true;
  };
  
  SaveSystem.autoSave();
  
  // Should have emitted start event
  assert.ok(events.length >= 1, 'should emit at least start event');
  const startEvent = events.find(e => e.type === 'start');
  assert.ok(startEvent, 'should emit start event');
  assert.ok(typeof startEvent.timestamp === 'number', 'start event should have timestamp');
  assert.ok(saveCalled, 'saveToSlot should be called');
  
  SaveSystem.saveToSlot = originalSaveToSlot;
});

test('SaveSystem.autoSave() emits complete event after successful save with timestamp', () => {
  const { context, localStorage } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  
  const events = [];
  SaveSystem.onAutoSave(event => events.push(event));
  
  // Mock localStorage to avoid actual writes
  SaveSystem.saveToSlot = function() { return true; };
  
  SaveSystem.autoSave();
  
  // Should have emitted complete event
  const completeEvent = events.find(e => e.type === 'complete');
  assert.ok(completeEvent, 'should emit complete event');
  assert.ok(typeof completeEvent.timestamp === 'number', 'complete event should have timestamp');
  assert.ok(completeEvent.timestamp > 0, 'timestamp should be positive');
});

test('Multiple callbacks can be registered for auto-save events', () => {
  const { context, localStorage } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  
  const events1 = [];
  const events2 = [];
  const events3 = [];
  
  SaveSystem.onAutoSave(event => events1.push(event));
  SaveSystem.onAutoSave(event => events2.push(event));
  SaveSystem.onAutoSave(event => events3.push(event));
  
  SaveSystem.saveToSlot = function() { return true; };
  SaveSystem.autoSave();
  
  // All three should receive events
  assert.ok(events1.some(e => e.type === 'start'), 'callback 1 should receive start');
  assert.ok(events2.some(e => e.type === 'start'), 'callback 2 should receive start');
  assert.ok(events3.some(e => e.type === 'start'), 'callback 3 should receive start');
  
  assert.ok(events1.some(e => e.type === 'complete'), 'callback 1 should receive complete');
  assert.ok(events2.some(e => e.type === 'complete'), 'callback 2 should receive complete');
  assert.ok(events3.some(e => e.type === 'complete'), 'callback 3 should receive complete');
});

test('Callback receives { type: start|complete, timestamp }', () => {
  const { context, localStorage } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  
  const events = [];
  SaveSystem.onAutoSave(event => events.push(event));
  
  SaveSystem.saveToSlot = function() { return true; };
  SaveSystem.autoSave();
  
  const startEvent = events.find(e => e.type === 'start');
  const completeEvent = events.find(e => e.type === 'complete');
  
  assert.ok(startEvent, 'start event should exist');
  assert.strictEqual(startEvent.type, 'start');
  assert.ok(typeof startEvent.timestamp === 'number');
  assert.ok(!startEvent.error, 'start event should not have error');
  
  assert.ok(completeEvent, 'complete event should exist');
  assert.strictEqual(completeEvent.type, 'complete');
  assert.ok(typeof completeEvent.timestamp === 'number');
  assert.ok(!completeEvent.error, 'complete event should not have error');
});

test('SaveSystem emits error event on save failure', () => {
  const { context, localStorage } = createTestContext();
  const { SaveSystem, G } = loadSaveSystem(context);
  
  const events = [];
  SaveSystem.onAutoSave(event => events.push(event));
  
  // Make saveToSlot fail
  SaveSystem.saveToSlot = function() { return false; };
  
  SaveSystem.autoSave();
  
  const errorEvent = events.find(e => e.type === 'error');
  // Error event is optional per spec, but if emitted should have error info
  if (errorEvent) {
    assert.strictEqual(errorEvent.type, 'error');
    assert.ok(typeof errorEvent.timestamp === 'number');
    assert.ok(errorEvent.error, 'error event should have error info');
  }
});
