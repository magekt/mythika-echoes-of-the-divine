import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// Mock localStorage for Node testing
const mockLocalStorage = new Map();
globalThis.localStorage = {
  getItem: (key) => mockLocalStorage.has(key) ? mockLocalStorage.get(key) : null,
  setItem: (key, value) => mockLocalStorage.set(key, String(value)),
  removeItem: (key) => mockLocalStorage.delete(key),
  clear: () => mockLocalStorage.clear()
};

// Mock G object
const G = { state: {} };

// SaveSystem logic (mirrored from src/systems/save.js, pure functions for testing)
const SaveSystem = {
  SAVE_KEY: 'mythika_save',
  autoSaveInterval: 30000,
  _timer: null,
  _cloudSynced: false
};

SaveSystem.backupSave = function() {
  try {
    const existing = localStorage.getItem(this.SAVE_KEY);
    if (existing) {
      localStorage.setItem(this.SAVE_KEY + '.bak', existing);
      return true;
    }
    return false;
  } catch (e) {
    console.warn('Save backup failed:', e);
    return false;
  }
};

SaveSystem.compactSave = function(state) {
  const protectedFields = ['saveVersion', 'party', 'inventory', 'gold', 'karma', 'divineFragments',
    'prana', 'cultivationBase', 'camera', 'fogOfWar', 'stealth', 'enemyAI', 'mapElements',
    'onboarding'];
  const compacted = {};
  let pruned = 0;
  for (const key of Object.keys(state)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    const val = state[key];
    const isEmpty = val === null || val === undefined ||
      (typeof val === 'object' && !Array.isArray(val) && Object.keys(val).length === 0) ||
      (Array.isArray(val) && val.length === 0);
    if (isEmpty && !protectedFields.includes(key)) {
      pruned++;
      continue;
    }
    compacted[key] = val;
  }
  if (pruned > 0) {
    console.debug('Save compaction: pruned', pruned, 'empty/deprecated fields');
  }
  return compacted;
};

SaveSystem.hydrate = function(state) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return false;

  const validation = SaveSystem.validateSave(state);
  if (!validation.valid) {
    console.warn('Save validation failed:', validation.reason);
    return false;
  }

  const nextState = G.createDefaultState();
  for (const key of Object.keys(state)) {
    if (key !== '__proto__' && key !== 'constructor' && key !== 'prototype') nextState[key] = state[key];
  }
  for (const key of Object.keys(G.state)) delete G.state[key];
  Object.assign(G.state, nextState);
  this.migrate();
  return true;
};

SaveSystem.migrate = function() {
  const currentVersion = G.state.saveVersion || 0;

  if (typeof G.state.debugMode !== 'boolean') G.state.debugMode = false;
  if (!Array.isArray(G.state.inventory)) G.state.inventory = [];
  G.state.inventory = G.state.inventory.filter(i => typeof i === 'object' && i !== null && i.name);
  if (!Array.isArray(G.state.party)) G.state.party = [];
  G.state.party = G.state.party.filter(hero => hero && typeof hero === 'object' && !Array.isArray(hero));
  if (!G.state.flags || typeof G.state.flags !== 'object' || Array.isArray(G.state.flags)) G.state.flags = {};
  if (!G.state.perks || typeof G.state.perks !== 'object' || Array.isArray(G.state.perks)) G.state.perks = {};
  if (!G.state.encounters || typeof G.state.encounters !== 'object' || Array.isArray(G.state.encounters)) {
    G.state.encounters = {};
  }
  if (!G.state.encounters.seen || typeof G.state.encounters.seen !== 'object' || Array.isArray(G.state.encounters.seen)) {
    G.state.encounters.seen = {};
  }
  if (G.state.challenge != null) {
    const c = parseFloat(G.state.challenge);
    G.state.challenge = isFinite(c) ? Math.max(0.6, Math.min(1.5, c)) : 1.0;
  }
  const numericFields = ['gold', 'karma', 'divineFragments', 'prana', 'cultivationBase',
                         'trialBest', 'tournamentWins', 'rebirthCount', 'ashramLevel', 'fishCaught'];
  for (const field of numericFields) {
    if (G.state[field] != null) {
      const n = parseFloat(G.state[field]);
      G.state[field] = isFinite(n) && n >= 0 ? Math.floor(n) : 0;
    }
  }
  var welcomeGold = (typeof WELCOME_GOLD !== 'undefined' && isFinite(WELCOME_GOLD)) ? Math.max(0, Math.floor(WELCOME_GOLD)) : 0;
  if (welcomeGold > 0 && G.state.flags && !G.state.flags.welcomeGold) {
    const base = (G.state.gold != null && isFinite(G.state.gold)) ? Math.floor(G.state.gold) : 0;
    G.state.gold = Math.max(0, base) + welcomeGold;
    G.state.flags.welcomeGold = true;
  }
  if (!G.state.camera || typeof G.state.camera !== 'object' || Array.isArray(G.state.camera)) {
    G.state.camera = { x: 1.5, y: 1.5, angle: 0, fov: Math.PI / 3 };
  }
  if (!G.state.fogOfWar || typeof G.state.fogOfWar !== 'object' || Array.isArray(G.state.fogOfWar)) {
    G.state.fogOfWar = {};
  }
  if (!G.state.enemyAI || typeof G.state.enemyAI !== 'object' || Array.isArray(G.state.enemyAI)) {
    G.state.enemyAI = {};
  }
  if (G.state.enemyAI && typeof G.state.enemyAI === 'object') {
    for (const enemyId of Object.keys(G.state.enemyAI)) {
      const entry = G.state.enemyAI[enemyId];
      if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
        delete G.state.enemyAI[enemyId];
        continue;
      }
      if (typeof entry.state !== 'string') entry.state = 'idle';
      if (entry.targetId == null) entry.targetId = null;
      if (entry.lastKnownTargetPos == null) entry.lastKnownTargetPos = null;
      if (typeof entry.desperateUsed !== 'boolean') entry.desperateUsed = false;
    }
  }
  if (!G.state.stealth || typeof G.state.stealth !== 'object' || Array.isArray(G.state.stealth)) {
    G.state.stealth = {};
  }
  if (!G.state.affinity || typeof G.state.affinity !== 'object' || Array.isArray(G.state.affinity)) {
    G.state.affinity = {};
  }
  if (!G.state.beastBond || typeof G.state.beastBond !== 'object' || Array.isArray(G.state.beastBond)) {
    G.state.beastBond = { xp: {}, feed: { day: 0, counts: {} }, train: { day: 0, counts: {} }, trainCd: {} };
  }
  if (!G.state.party || !Array.isArray(G.state.party) || G.state.party.length === 0) {
    G.state.player = null;
  }
  if (currentVersion < 2) {
  }
  if (currentVersion < 1) {
    if (!G.state._migrationLog) G.state._migrationLog = [];
    G.state._migrationLog.push({
      version: 1,
      timestamp: Date.now(),
      action: 'migrate_v0_to_v1',
      details: 'healed missing fields and types'
    });
  }
  // v23.0: Add onboarding state for legacy saves
  if (!G.state.onboarding) {
    G.state.onboarding = {
      currentStep: 'title',
      completedSteps: [],
      characterCreationSeen: false,
      welcomeSeen: false,
      ashramIntroSeen: false,
      travelMapIntroSeen: false,
      firstCombatTriggered: false,
      onboardingComplete: false,
      dismissedHints: {}
    };
    if (!G.state._migrationLog) G.state._migrationLog = [];
    G.state._migrationLog.push({
      version: 1,
      timestamp: Date.now(),
      action: 'migrate_add_onboarding',
      details: 'added onboarding state for FTUE'
    });
  }
  G.state.saveVersion = 1;
};

SaveSystem.validateSave = function(state) {
    if (!state || typeof state !== 'object' || Array.isArray(state)) return { valid: false, reason: 'state is not an object' };
    return { valid: true };
  };

// G.createDefaultState (mirrored from src/engine/game.js)
var WELCOME_GOLD = 9999;

function createDefaultGameState() {
  return {
    scene: 'title',
    player: null,
    party: [],
    inventory: [],
    gold: WELCOME_GOLD,
    karma: 0,
    divineFragments: 0,
    prana: 0,
    cultivationBase: 0,
    realm: 'manushya',
    realmStage: 1,
    rebirthCount: 0,
    ashramLevel: 1,
    perks: {},
    auras: [],
    equippedAuras: [],
    spiritBeasts: [],
    activeBeast: null,
    farmPlots: [],
    fishCaught: 0,
    alchemyRecipes: [],
    zoneProgress: {},
    zoneRewardLedger: {},
    tournamentWins: 0,
    totalPlayTime: 0,
    debugMode: false,
    flags: {},
    encounters: {},
    affinity: {},
    beastBond: { xp: {}, feed: { day: 0, counts: {} }, train: { day: 0, counts: {} }, trainCd: {} },
    world: {
      regions: {},
      landmarks: { discovered: {}, notified: {} },
      influence: {},
      narrativeEchoes: {},
      events: { active: {}, resolved: {} },
      transitions: {}
    },
    camera: { x: 1.5, y: 1.5, angle: 0, fov: Math.PI / 3 },
    fogOfWar: {},
    stealth: {},
    enemyAI: {},
    mapElements: {},
    reduceMotion: false,
    rmUserSet: false,
    rmAutoDone: false,
    saveVersion: 1,
    _migrationLog: [],
    onboarding: {
      currentStep: 'title',
      completedSteps: [],
      characterCreationSeen: false,
      welcomeSeen: false,
      ashramIntroSeen: false,
      travelMapIntroSeen: false,
      firstCombatTriggered: false,
      onboardingComplete: false,
      dismissedHints: {}
    },
  }
}

G.createDefaultState = createDefaultGameState;

describe('SaveSystem — Onboarding Migration & Round-trip Tests', () => {

  beforeEach(() => {
    mockLocalStorage.clear();
    G.state = G.createDefaultState();
  });

  describe('createDefaultState includes onboarding', () => {
    it('returns state with onboarding object containing all default fields', () => {
      const defaultState = G.createDefaultState();
      assert.ok(defaultState.onboarding, 'onboarding object must exist');
      const onboarding = defaultState.onboarding;

      assert.equal(onboarding.currentStep, 'title');
      assert.deepEqual(onboarding.completedSteps, []);
      assert.equal(onboarding.characterCreationSeen, false);
      assert.equal(onboarding.welcomeSeen, false);
      assert.equal(onboarding.ashramIntroSeen, false);
      assert.equal(onboarding.travelMapIntroSeen, false);
      assert.equal(onboarding.firstCombatTriggered, false);
      assert.equal(onboarding.onboardingComplete, false);
      assert.deepEqual(onboarding.dismissedHints, {});
    });

    it('onboarding is in protectedFields for compactSave', () => {
      const defaultState = G.createDefaultState();
      const compacted = SaveSystem.compactSave(defaultState);
      assert.ok(compacted.onboarding, 'onboarding must be preserved in compactSave');
    });
  });

  describe('migrate adds onboarding to old save', () => {
    it('adds full onboarding object with defaults when missing', () => {
      // Simulate legacy save without onboarding
      G.state = {
        scene: 'title',
        gold: 500,
        party: [{ name: 'Hero', level: 1 }],
        inventory: [{ name: 'Potion' }],
        flags: { welcomeGold: true },
        saveVersion: 1,
        _migrationLog: []
        // intentionally no onboarding
      };

      SaveSystem.migrate();

      assert.ok(G.state.onboarding, 'onboarding should be added by migrate');
      const onboarding = G.state.onboarding;
      assert.equal(onboarding.currentStep, 'title');
      assert.deepEqual(onboarding.completedSteps, []);
      assert.equal(onboarding.characterCreationSeen, false);
      assert.equal(onboarding.welcomeSeen, false);
      assert.equal(onboarding.ashramIntroSeen, false);
      assert.equal(onboarding.travelMapIntroSeen, false);
      assert.equal(onboarding.firstCombatTriggered, false);
      assert.equal(onboarding.onboardingComplete, false);
      assert.deepEqual(onboarding.dismissedHints, {});
    });

    it('pushes migration log entry with action migrate_add_onboarding', () => {
      G.state = {
        gold: 500,
        saveVersion: 1,
        _migrationLog: []
        // no onboarding
      };

      SaveSystem.migrate();

      assert.ok(G.state._migrationLog);
      const logEntry = G.state._migrationLog.find(e => e.action === 'migrate_add_onboarding');
      assert.ok(logEntry, 'migration log should contain migrate_add_onboarding entry');
      assert.equal(logEntry.action, 'migrate_add_onboarding');
      assert.equal(logEntry.details, 'added onboarding state for FTUE');
      assert.equal(logEntry.version, 1);
      assert.ok(typeof logEntry.timestamp === 'number');
    });

    it('preserves existing onboarding if already present', () => {
      G.state = {
        gold: 500,
        saveVersion: 1,
        onboarding: {
          currentStep: 'ashram',
          completedSteps: ['title', 'characterCreation', 'welcome'],
          characterCreationSeen: true,
          welcomeSeen: true,
          ashramIntroSeen: false,
          travelMapIntroSeen: false,
          firstCombatTriggered: false,
          onboardingComplete: false,
          dismissedHints: { 'title_0': true }
        },
        _migrationLog: []
      };

      SaveSystem.migrate();

      assert.equal(G.state.onboarding.currentStep, 'ashram');
      assert.deepEqual(G.state.onboarding.completedSteps, ['title', 'characterCreation', 'welcome']);
      assert.equal(G.state.onboarding.characterCreationSeen, true);
      assert.equal(G.state.onboarding.dismissedHints.title_0, true);

      // Should not add duplicate migration log entry for onboarding
      const onboardingEntries = G.state._migrationLog.filter(e => e.action === 'migrate_add_onboarding');
      assert.equal(onboardingEntries.length, 0, 'Should not add duplicate onboarding migration entry');
    });
  });

  describe('compactSave preserves onboarding', () => {
    it('keeps onboarding in protectedFields list', () => {
      const state = G.createDefaultState();
      state.onboarding.currentStep = 'ashram';
      state.onboarding.completedSteps = ['title', 'characterCreation', 'welcome'];
      state.onboarding.characterCreationSeen = true;
      state.onboarding.dismissedHints = { 'title_0': true, 'welcome_1': true };

      const compacted = SaveSystem.compactSave(state);

      assert.ok(compacted.onboarding);
      assert.equal(compacted.onboarding.currentStep, 'ashram');
      assert.deepEqual(compacted.onboarding.completedSteps, ['title', 'characterCreation', 'welcome']);
      assert.equal(compacted.onboarding.characterCreationSeen, true);
      assert.deepEqual(compacted.onboarding.dismissedHints, { 'title_0': true, 'welcome_1': true });
    });

    it('onboarding survives compaction even when empty objects would be pruned', () => {
      const state = G.createDefaultState();
      // onboarding has empty completedSteps and dismissedHints arrays/objects
      const compacted = SaveSystem.compactSave(state);

      // Should not prune onboarding even though completedSteps and dismissedHints are "empty"
      assert.ok(compacted.onboarding);
    });
  });

  describe('save/load round-trip preserves onboarding state', () => {
    it('full save -> load cycle maintains onboarding integrity', () => {
      // Set up a specific onboarding state
      G.state = G.createDefaultState();
      G.state.onboarding.currentStep = 'firstCombat_2';
      G.state.onboarding.completedSteps = ['title', 'characterCreation', 'welcome', 'ashram', 'travelMap'];
      G.state.onboarding.characterCreationSeen = true;
      G.state.onboarding.welcomeSeen = true;
      G.state.onboarding.ashramIntroSeen = true;
      G.state.onboarding.travelMapIntroSeen = true;
      G.state.onboarding.firstCombatTriggered = true;
      G.state.onboarding.onboardingComplete = false;
      G.state.onboarding.dismissedHints = { 'title_0': true, 'characterCreation_1': true };
      // Prevent welcomeGold from modifying gold during migrate
      G.state.flags.welcomeGold = true;

      // Simulate save: compact and prepare data
      const snap = JSON.parse(JSON.stringify(G.state));
      if (snap && snap.diagnostics) delete snap.diagnostics;
      const compacted = SaveSystem.compactSave(snap);
      const saveData = {
        state: compacted,
        version: 1,
        timestamp: Date.now()
      };

      // Simulate load: hydrate
      const loadedState = saveData.state;
      const nextState = G.createDefaultState();
      for (const key of Object.keys(loadedState)) {
        if (key !== '__proto__' && key !== 'constructor' && key !== 'prototype') nextState[key] = loadedState[key];
      }
      for (const key of Object.keys(G.state)) delete G.state[key];
      Object.assign(G.state, nextState);
      SaveSystem.migrate();

      // Verify onboarding state preserved
      assert.equal(G.state.onboarding.currentStep, 'firstCombat_2');
      assert.deepEqual(G.state.onboarding.completedSteps, ['title', 'characterCreation', 'welcome', 'ashram', 'travelMap']);
      assert.equal(G.state.onboarding.characterCreationSeen, true);
      assert.equal(G.state.onboarding.welcomeSeen, true);
      assert.equal(G.state.onboarding.ashramIntroSeen, true);
      assert.equal(G.state.onboarding.travelMapIntroSeen, true);
      assert.equal(G.state.onboarding.firstCombatTriggered, true);
      assert.equal(G.state.onboarding.onboardingComplete, false);
      assert.deepEqual(G.state.onboarding.dismissedHints, { 'title_0': true, 'characterCreation_1': true });
    });

    it('preserves unrelated state during round-trip', () => {
      G.state = G.createDefaultState();
      G.state.gold = 1234;
      G.state.karma = 56;
      G.state.party = [{ name: 'Arjun', level: 3 }, { name: 'Priya', level: 2 }];
      G.state.inventory = [{ name: 'Sword' }, { name: 'Shield' }];
      // Prevent welcomeGold from modifying gold during migrate
      G.state.flags.welcomeGold = true;

      const snap = JSON.parse(JSON.stringify(G.state));
      if (snap && snap.diagnostics) delete snap.diagnostics;
      const compacted = SaveSystem.compactSave(snap);
      const saveData = { state: compacted, version: 1, timestamp: Date.now() };

      const loadedState = saveData.state;
      const nextState = G.createDefaultState();
      for (const key of Object.keys(loadedState)) {
        if (key !== '__proto__' && key !== 'constructor' && key !== 'prototype') nextState[key] = loadedState[key];
      }
      for (const key of Object.keys(G.state)) delete G.state[key];
      Object.assign(G.state, nextState);
      SaveSystem.migrate();

      assert.equal(G.state.gold, 1234);
      assert.equal(G.state.karma, 56);
      assert.equal(G.state.party.length, 2);
      assert.equal(G.state.inventory.length, 2);
      assert.ok(G.state.onboarding); // onboarding still there
    });
  });

  describe('migrate is idempotent', () => {
    it('running migrate twice does not duplicate onboarding', () => {
      G.state = {
        gold: 500,
        saveVersion: 1,
        _migrationLog: []
        // no onboarding
      };

      SaveSystem.migrate();
      const firstOnboarding = JSON.parse(JSON.stringify(G.state.onboarding));
      const firstLogLength = G.state._migrationLog.length;

      SaveSystem.migrate();
      const secondOnboarding = G.state.onboarding;

      assert.deepEqual(secondOnboarding, firstOnboarding);
      // Migration log should not have grown with duplicate onboarding entries
      const onboardingEntries = G.state._migrationLog.filter(e => e.action === 'migrate_add_onboarding');
      assert.equal(onboardingEntries.length, 1, 'Should have exactly one migrate_add_onboarding entry');
    });

    it('running migrate twice does not duplicate v0_to_v1 migration log', () => {
      G.state = {
        gold: 500,
        saveVersion: 0, // old version
        _migrationLog: []
      };

      SaveSystem.migrate();
      const firstLogLength = G.state._migrationLog.length;

      SaveSystem.migrate();
      const secondLogLength = G.state._migrationLog.length;

      assert.equal(secondLogLength, firstLogLength, 'Migration log should not grow on second migrate call');

      const v0Entries = G.state._migrationLog.filter(e => e.action === 'migrate_v0_to_v1');
      assert.equal(v0Entries.length, 1, 'Should have exactly one migrate_v0_to_v1 entry');
    });
  });

  describe('migration log entry', () => {
    it('verify _migrationLog gets entry with action migrate_add_onboarding and FTUE details', () => {
      G.state = {
        gold: 100,
        saveVersion: 1,
        _migrationLog: []
      };

      SaveSystem.migrate();

      const entry = G.state._migrationLog.find(e => e.action === 'migrate_add_onboarding');
      assert.ok(entry, 'migrate_add_onboarding entry should exist');
      assert.equal(entry.action, 'migrate_add_onboarding');
      assert.equal(entry.details, 'added onboarding state for FTUE');
      assert.equal(entry.version, 1);
      assert.ok(typeof entry.timestamp === 'number');
      assert.ok(entry.timestamp > 0);
    });

    it('preserves existing migration log entries', () => {
      G.state = {
        gold: 100,
        saveVersion: 1,
        _migrationLog: [
          { version: 1, timestamp: Date.now() - 1000, action: 'migrate_v0_to_v1', details: 'healed missing fields and types' }
        ]
      };

      SaveSystem.migrate();

      assert.equal(G.state._migrationLog.length, 2);
      const v0Entry = G.state._migrationLog.find(e => e.action === 'migrate_v0_to_v1');
      const onboardingEntry = G.state._migrationLog.find(e => e.action === 'migrate_add_onboarding');
      assert.ok(v0Entry);
      assert.ok(onboardingEntry);
    });
  });

  describe('hydrate with legacy save (no onboarding)', () => {
    it('hydrate merges legacy state into default (which includes onboarding)', () => {
      // hydrate creates default state (with onboarding), then merges legacy save on top
      const legacySave = {
        player: { name: 'TestHero', level: 5 },
        gold: 1200,
        // no onboarding, no _migrationLog
      };

      const result = SaveSystem.hydrate(legacySave);

      assert.equal(result, true);
      assert.ok(G.state.onboarding, 'onboarding from default state should exist');
      assert.equal(G.state.onboarding.currentStep, 'title');
      assert.deepEqual(G.state.onboarding.completedSteps, []);
      // Migration log entry for onboarding is NOT added because default state already has onboarding
      const entry = G.state._migrationLog.find(e => e.action === 'migrate_add_onboarding');
      assert.equal(entry, undefined, 'onboarding migration entry should not be added when default state already has onboarding');
    });

    it('hydrate preserves other legacy state fields', () => {
      const legacySave = {
        player: { name: 'TestHero', level: 5 },
        gold: 1200,
        karma: 50,
        party: [{ name: 'Arjun', level: 3 }],
        inventory: [{ name: 'Sword' }],
        flags: { welcomeGold: true } // Prevent welcomeGold from adding 9999
      };

      SaveSystem.hydrate(legacySave);

      assert.equal(G.state.player.name, 'TestHero');
      assert.equal(G.state.gold, 1200); // welcomeGold flag prevents +9999
      assert.equal(G.state.karma, 50);
      assert.equal(G.state.party.length, 1);
      assert.equal(G.state.inventory.length, 1);
      assert.ok(G.state.onboarding);
    });
  });

  describe('onboarding state structure integrity', () => {
    it('onboarding dismissedHints is always an object', () => {
      G.state = G.createDefaultState();
      // Ensure dismissedHints is initialized
      G.state.onboarding.dismissedHints = G.state.onboarding.dismissedHints || {};

      SaveSystem.compactSave(G.state);
      SaveSystem.migrate();

      assert.ok(typeof G.state.onboarding.dismissedHints === 'object');
      assert.ok(!Array.isArray(G.state.onboarding.dismissedHints));
    });

    it('onboarding completedSteps is always an array', () => {
      G.state = G.createDefaultState();
      G.state.onboarding.completedSteps = G.state.onboarding.completedSteps || [];

      SaveSystem.compactSave(G.state);
      SaveSystem.migrate();

      assert.ok(Array.isArray(G.state.onboarding.completedSteps));
    });

    it('onboarding boolean fields remain booleans after migrate', () => {
      G.state = G.createDefaultState();
      G.state.onboarding.characterCreationSeen = true;
      G.state.onboarding.welcomeSeen = true;
      G.state.onboarding.ashramIntroSeen = true;

      SaveSystem.migrate();

      assert.equal(typeof G.state.onboarding.characterCreationSeen, 'boolean');
      assert.equal(typeof G.state.onboarding.welcomeSeen, 'boolean');
      assert.equal(typeof G.state.onboarding.ashramIntroSeen, 'boolean');
      assert.equal(typeof G.state.onboarding.onboardingComplete, 'boolean');
    });
  });

});