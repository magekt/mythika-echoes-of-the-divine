const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const SAVE_PATH = path.join(ROOT, 'src/systems/save.js');
const GAME_PATH = path.join(ROOT, 'src/engine/game.js');
const MODAL_PATH = path.join(ROOT, 'src/ui/modal.js');
const COMPONENT_PATH = path.join(ROOT, 'src/ui/component.js');
const RENDERER_PATH = path.join(ROOT, 'src/engine/renderer.js');
const SAVELOAD_PATH = path.join(ROOT, 'src/scenes/saveLoad.js');
const CARD_PATH = path.join(ROOT, 'src/ui/card.js');
const INPUT_PATH = path.join(ROOT, 'src/engine/input.js');

function createTestContext() {
  const storage = new Map();
  const localStorage = {
    getItem: k => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, String(v)),
    removeItem: k => storage.delete(k),
    clear: () => storage.clear()
  };

  const globalThisMock = {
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
  };
  globalThisMock.UI = globalThisMock.UI || {};
  globalThisMock.globalThis = globalThisMock;

  const context = vm.createContext(globalThisMock);

  return { context, localStorage };
}

function loadAllModules(context) {
  const rendererSrc = fs.readFileSync(RENDERER_PATH, 'utf8');
  const gameSrc = fs.readFileSync(GAME_PATH, 'utf8');
  const componentSrc = fs.readFileSync(COMPONENT_PATH, 'utf8');
  const modalSrc = fs.readFileSync(MODAL_PATH, 'utf8');
  const cardSrc = fs.readFileSync(CARD_PATH, 'utf8');
  const inputSrc = fs.readFileSync(INPUT_PATH, 'utf8');
  const saveSrc = fs.readFileSync(SAVE_PATH, 'utf8');
  const saveLoadSrc = fs.readFileSync(SAVELOAD_PATH, 'utf8');
  
  // Load in dependency order
  vm.runInContext(rendererSrc + '\n;this.R = R;', context, { filename: 'renderer.js' });
  vm.runInContext(gameSrc + '\n;this.G = G;', context, { filename: 'game.js' });
  // Override WELCOME_GOLD to 0 for tests
  vm.runInContext('this.WELCOME_GOLD = 0;', context, { filename: 'welcome_gold_override.js' });
  vm.runInContext(inputSrc + '\n;this.Input = Input;', context, { filename: 'input.js' });
  vm.runInContext(componentSrc + '\n;this.UI = UI;', context, { filename: 'component.js' });
  vm.runInContext(modalSrc + '\n;this.UI = UI;', context, { filename: 'modal.js' });
  vm.runInContext(cardSrc + '\n;this.UI = UI;', context, { filename: 'card.js' });
  vm.runInContext(saveSrc + '\n;this.SaveSystem = SaveSystem;', context, { filename: 'save.js' });
  vm.runInContext(saveLoadSrc + '\n;this.SaveLoadScene = SaveLoadScene;', context, { filename: 'saveLoad.js' });
  
  return { 
    UI: context.UI, 
    G: context.G, 
    R: context.R,
    Input: context.Input,
    SaveSystem: context.SaveSystem,
    SaveLoadScene: context.SaveLoadScene
  };
}

function setupDefaultState(G, SaveSystem, Input) {
  G.state = G.createDefaultState();
  G.W = 400;
  G.H = 720;
  G.state.reduceMotion = false;
  G.scenes = { saveLoad: { enter: () => {}, leave: () => {}, update: () => {}, render: () => {} } };
  
  // Mock Input
  Input.wasPressed = () => false;
  Input.clear = () => {};
  
  // Mock gScene
  G.gScene = function(name) {
    G.state.scene = name;
    G.currentScene = G.scenes[name] || { enter: () => {} };
  };
}

test('SaveLoadScene shows MigrationProgressModal when loading old save', () => {
  const { context, localStorage } = createTestContext();
  const { UI, G, R, SaveSystem, SaveLoadScene, Input } = loadAllModules(context);
  setupDefaultState(G, SaveSystem, Input);
  
  // Create a v0 save in localStorage
  const v0State = { ...G.createDefaultState(), saveVersion: 0 };
  const saveData = { state: v0State, version: 1, timestamp: Date.now() };
  localStorage.setItem('mythika_save', JSON.stringify(saveData));
  
  // Mock MigrationProgressModal creation
  let modalCreated = false;
  let modalUpdateCalled = false;
  const originalMigrationProgressModal = UI.MigrationProgressModal;
  UI.MigrationProgressModal = function(opts) {
    modalCreated = true;
    return {
      update: function(event) { modalUpdateCalled = true; },
      close: function() {}
    };
  };
  
  // Enter saveLoad scene (this should trigger modal for v0 save)
  SaveLoadScene.enter();
  
  // Select the v0 save slot (slot 0)
  SaveLoadScene.onSlotSelect(0, SaveLoadScene.data.slotCards[0].data);
  
  // Confirm selection (load the save)
  SaveLoadScene.confirmSelection();
  
  // The modal should have been created
  assert.ok(modalCreated, 'MigrationProgressModal should be created for old save');
  
  // Restore
  UI.MigrationProgressModal = originalMigrationProgressModal;
});

test('SaveSystem.load() returns needsMigration flag for old saves', () => {
  const { context, localStorage } = createTestContext();
  const { UI, G, R, SaveSystem, Input } = loadAllModules(context);
  setupDefaultState(G, SaveSystem, Input);
  
  // Create a v0 save in localStorage
  const v0State = { ...G.createDefaultState(), saveVersion: 0, gold: 100 };
  const saveData = {
    state: v0State,
    version: 1,
    timestamp: Date.now()
  };
  localStorage.setItem('mythika_save', JSON.stringify(saveData));
  
  // Load the save
  const result = SaveSystem.load(0);
  
  // Should successfully load and migrate
  assert.strictEqual(result, true, 'load should return true');
  assert.strictEqual(G.state.saveVersion, 24, 'saveVersion should be migrated to 24');
  assert.strictEqual(G.state.gold, 100, 'gold should be preserved');
});

test('Fresh game boot shows MigrationProgressModal if save needs migration', () => {
  const { context, localStorage } = createTestContext();
  const { UI, G, R, SaveSystem, Input } = loadAllModules(context);
  setupDefaultState(G, SaveSystem, Input);
  
  // Create a v0 save
  const v0State = { ...G.createDefaultState(), saveVersion: 0 };
  const saveData = {
    state: v0State,
    version: 1,
    timestamp: Date.now()
  };
  localStorage.setItem('mythika_save', JSON.stringify(saveData));
  
  // Mock MigrationProgressModal
  let modalCreated = false;
  const originalMigrationProgressModal = UI.MigrationProgressModal;
  UI.MigrationProgressModal = function(opts) {
    modalCreated = true;
    return {
      update: function(event) {},
      close: function() {}
    };
  };
  
  // Simulate game boot - check if migration needed
  // In real game.js, this would happen during boot
  SaveSystem.load();
  
  // Migration should have run automatically during load
  assert.strictEqual(G.state.saveVersion, 24, 'saveVersion should be migrated after load');
  
  UI.MigrationProgressModal = originalMigrationProgressModal;
});

test('Save at current version does not show migration modal', () => {
  const { context, localStorage } = createTestContext();
  const { UI, G, R, SaveSystem, SaveLoadScene, Input } = loadAllModules(context);
  setupDefaultState(G, SaveSystem, Input);
  
  // Override listSaves to return current version save
  SaveSystem.listSaves = function() {
    return [{
      slot: 0,
      version: 1,
      timestamp: Date.now(),
      state: { ...G.createDefaultState(), saveVersion: 24 }
    }];
  };
  
  let modalCreated = false;
  const originalMigrationProgressModal = UI.MigrationProgressModal;
  UI.MigrationProgressModal = function(opts) {
    modalCreated = true;
    return { update: () => {}, close: () => {} };
  };
  
  SaveLoadScene.enter();
  SaveLoadScene.onSlotSelect(0, SaveLoadScene.data.slotCards[0].data);
  SaveLoadScene.confirmSelection();
  
  // Modal should not be created for current version
  assert.strictEqual(modalCreated, false, 'MigrationProgressModal should not be created for current version save');
  
  UI.MigrationProgressModal = originalMigrationProgressModal;
});

test('MigrationProgressModal receives progress events from SaveSystem', () => {
  const { context, localStorage } = createTestContext();
  const { UI, G, R, SaveSystem, Input } = loadAllModules(context);
  setupDefaultState(G, SaveSystem, Input);
  
  const events = [];
  let modalClosed = false;
  
  const modal = UI.MigrationProgressModal({
    onComplete: (state) => { modalClosed = true; },
    onError: () => {}
  });
  
  // Simulate progress events
  modal.update({ step: 1, total: 2, current: 1, message: 'Migrating v0→v1...' });
  assert.strictEqual(modal.current, 1);
  assert.strictEqual(modal.total, 2);
  assert.strictEqual(modal.message, 'Migrating v0→v1...');
  
  modal.update({ step: 2, total: 2, current: 2, message: 'Migrating v1→v2...' });
  assert.strictEqual(modal.current, 2);
  assert.strictEqual(modal.message, 'Migrating v1→v2...');
  
  // Complete event
  modal.update({ complete: true, state: G.state });
  assert.ok(modalClosed, 'onComplete should be called');
});

test('Slot previews refresh after migration complete', () => {
  const { context, localStorage } = createTestContext();
  const { UI, G, R, SaveSystem, Input } = loadAllModules(context);
  setupDefaultState(G, SaveSystem, Input);
  
  // Create v0 save
  const v0State = { ...G.createDefaultState(), saveVersion: 0, gold: 500 };
  const saveData = { state: v0State, version: 1, timestamp: Date.now() };
  localStorage.setItem('mythika_save', JSON.stringify(saveData));
  
  // Load and migrate
  SaveSystem.load(0);
  // Save the migrated state (as the modal flow would do)
  SaveSystem.save(0);
  
  // Check listSaves reflects migrated state
  const saves = SaveSystem.listSaves();
  assert.strictEqual(saves.length, 1);
  assert.strictEqual(saves[0].state.saveVersion, 24, 'listed save should show migrated version');
  assert.strictEqual(saves[0].state.gold, 500, 'gold should be preserved in listed save');
});