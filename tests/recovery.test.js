// Tests for Recovery module (Phase 169-04)
// Covers EBD-02: Recovery flows with auto-recovery patterns and manual override

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');

// Mock globals needed by Recovery
global.G = {
  state: {
    settings: { sound: true, music: true },
    achievements: ['first_kill'],
    statistics: { totalKills: 100 },
    tutorialFlags: { firstBattle: true },
    saveVersion: 1
  },
  createDefaultState: function() {
    return {
      scene: 'title',
      player: null,
      party: [],
      inventory: [],
      gold: 9999,
      karma: 0,
      settings: { sound: true, music: true },
      achievements: [],
      statistics: {},
      tutorialFlags: {},
      saveVersion: 1
    };
  }
};

global.SaveSystem = {
  save: function() { return Promise.resolve(); },
  migrate: function() { return Promise.resolve(); }
};

global.gScene = {
  go: function(scene) { 
    this.lastScene = scene; 
    if (global.G && global.G.state) global.G.state.scene = scene;
  }
};

global.R = {
  reducedMotion: () => false
};

global.Notify = {
  show: function() {}
};

// Load ErrorReporter for integration tests
require('../src/engine/errorReporter.js');

// Load the Recovery module
require('../src/engine/recovery.js');

describe('Recovery', () => {
  before(() => {
    // Reset attempt counts before each test suite
    if (typeof Recovery !== 'undefined' && Recovery.resetAttempts) {
      Recovery.resetAttempts();
    }
  });

  after(() => {
    if (typeof Recovery !== 'undefined' && Recovery.resetAttempts) {
      Recovery.resetAttempts();
    }
  });

  test('Recovery is exported as global', () => {
    assert.ok(typeof Recovery === 'object', 'Recovery should be an object');
    assert.ok(typeof Recovery.handleSceneError === 'function', 'should have handleSceneError method');
    assert.ok(typeof Recovery.forceReset === 'function', 'should have forceReset method');
    assert.ok(typeof Recovery.resetAttempts === 'function', 'should have resetAttempts method');
  });

  test('handleSceneError detects missing asset pattern and returns fallback', () => {
    const error = new Error('Failed to fetch asset: image.png');
    const result = Recovery.handleSceneError('combatScene', error);
    
    assert.strictEqual(result.recovered, true, 'should recover from missing asset');
    assert.strictEqual(result.action, 'fallback-asset', 'should use fallback asset action');
    assert.ok(result.message, 'should have message');
  });

  test('handleSceneError detects 404 error as missing asset', () => {
    const error = new Error('GET /assets/missing.png 404 (Not Found)');
    const result = Recovery.handleSceneError('zoneExploration', error);
    
    assert.strictEqual(result.recovered, true, 'should recover from 404');
    assert.strictEqual(result.action, 'fallback-asset', 'should use fallback asset action');
  });

  test('handleSceneError detects corrupt save pattern and triggers migration', () => {
    const error = new Error('Failed to hydrate save data: corrupt');
    const result = Recovery.handleSceneError('ashram', error);
    
    assert.strictEqual(result.recovered, true, 'should recover from corrupt save');
    assert.strictEqual(result.action, 'migrate-save', 'should migrate save');
  });

  test('handleSceneError detects network error pattern and schedules retry', () => {
    const error = new TypeError('Network request failed');
    error.name = 'NetworkError';
    const result = Recovery.handleSceneError('travelMap', error);
    
    assert.strictEqual(result.recovered, true, 'should recover from network error');
    assert.strictEqual(result.action, 'retry', 'should retry with backoff');
  });

  test('handleSceneError returns recovered=false for TypeError/ReferenceError code errors', () => {
    const typeError = new TypeError('Cannot read property of undefined');
    const result1 = Recovery.handleSceneError('combatScene', typeError);
    
    assert.strictEqual(result1.recovered, false, 'should not recover from TypeError');
    assert.strictEqual(result1.reason, 'code-error', 'should identify as code error');
    
    const refError = new ReferenceError('x is not defined');
    const result2 = Recovery.handleSceneError('zoneExploration', refError);
    
    assert.strictEqual(result2.recovered, false, 'should not recover from ReferenceError');
    assert.strictEqual(result2.reason, 'code-error', 'should identify as code error');
  });

  test('handleSceneError returns recovered=false for unknown patterns', () => {
    const error = new Error('Some completely unknown error');
    const result = Recovery.handleSceneError('ashram', error);
    
    assert.strictEqual(result.recovered, false, 'should not recover from unknown pattern');
    assert.strictEqual(result.reason, 'unknown-pattern', 'should identify as unknown pattern');
  });

  test('Auto-recovery limited to 3 attempts per session per error pattern', () => {
    Recovery.resetAttempts();
    const error = new Error('Failed to fetch asset: test.png');
    
    // First attempt
    const result1 = Recovery.handleSceneError('combatScene', error);
    assert.strictEqual(result1.recovered, true);
    
    // Second attempt
    const result2 = Recovery.handleSceneError('combatScene', error);
    assert.strictEqual(result2.recovered, true);
    
    // Third attempt
    const result3 = Recovery.handleSceneError('combatScene', error);
    assert.strictEqual(result3.recovered, true);
    
    // Fourth attempt - should hit max attempts
    const result4 = Recovery.handleSceneError('combatScene', error);
    assert.strictEqual(result4.recovered, false, 'should not recover after 3 attempts');
    assert.strictEqual(result4.reason, 'max-attempts', 'should identify as max attempts');
  });

  test('forceReset preserves meta (settings, achievements, stats) and resets gameplay state', () => {
    const originalSettings = { ...G.state.settings };
    const originalAchievements = [...G.state.achievements];
    const originalStatistics = { ...G.state.statistics };
    
    const result = Recovery.forceReset();
    
    assert.strictEqual(result.success, true, 'forceReset should return success');
    assert.deepStrictEqual(G.state.settings, originalSettings, 'settings should be preserved');
    assert.deepStrictEqual(G.state.achievements, originalAchievements, 'achievements should be preserved');
    assert.deepStrictEqual(G.state.statistics, originalStatistics, 'statistics should be preserved');
    
    // Gameplay state should be reset
    assert.strictEqual(G.state.scene, 'ashram', 'should navigate to ashram');
    assert.strictEqual(G.state.gold, 9999, 'gold should be reset to default');
  });

  test('forceReset calls SaveSystem.save with reset state', async () => {
    let saveCalled = false;
    const originalSave = SaveSystem.save;
    SaveSystem.save = function() { saveCalled = true; return Promise.resolve(); };
    
    Recovery.forceReset();
    
    // Give it a moment for async save
    await new Promise(r => setTimeout(r, 10));
    
    assert.strictEqual(saveCalled, true, 'SaveSystem.save should be called');
    
    SaveSystem.save = originalSave;
  });

  test('resetAttempts clears attempt counts', () => {
    Recovery.resetAttempts();
    const error = new Error('Failed to fetch asset: test.png');
    
    Recovery.handleSceneError('combatScene', error);
    Recovery.handleSceneError('combatScene', error);
    
    Recovery.resetAttempts();
    
    // Should be able to recover again after reset
    const result = Recovery.handleSceneError('combatScene', error);
    assert.strictEqual(result.recovered, true, 'should recover after reset');
  });

  test('Different error patterns tracked separately', () => {
    Recovery.resetAttempts();
    
    const assetError = new Error('Failed to fetch asset: test.png');
    const networkError = new TypeError('Network request failed');
    networkError.name = 'NetworkError';
    
    // Use up 3 asset error attempts
    Recovery.handleSceneError('combatScene', assetError);
    Recovery.handleSceneError('combatScene', assetError);
    Recovery.handleSceneError('combatScene', assetError);
    const assetResult = Recovery.handleSceneError('combatScene', assetError);
    assert.strictEqual(assetResult.recovered, false, 'asset error should be maxed out');
    
    // Network error should still work (different pattern)
    const networkResult = Recovery.handleSceneError('combatScene', networkError);
    assert.strictEqual(networkResult.recovered, true, 'network error should still recover');
  });

  test('isMissingAssetError detects various missing asset patterns', () => {
    assert.strictEqual(Recovery.isMissingAssetError(new Error('Failed to fetch')), true);
    assert.strictEqual(Recovery.isMissingAssetError(new Error('404 Not Found')), true);
    assert.strictEqual(Recovery.isMissingAssetError(new Error('load asset failed')), true);
    assert.strictEqual(Recovery.isMissingAssetError(new Error('random error')), false);
  });

  test('isCorruptSaveError detects various corrupt save patterns', () => {
    assert.strictEqual(Recovery.isCorruptSaveError(new Error('hydrate failed')), true);
    assert.strictEqual(Recovery.isCorruptSaveError(new Error('migrate error')), true);
    assert.strictEqual(Recovery.isCorruptSaveError(new Error('save corrupt data')), true);
    assert.strictEqual(Recovery.isCorruptSaveError(new Error('random error')), false);
  });

  test('isNetworkError detects various network error patterns', () => {
    const netErr = new TypeError('network error');
    assert.strictEqual(Recovery.isNetworkError(netErr), true);
    
    const netErr2 = new Error('connection failed');
    netErr2.name = 'NetworkError';
    assert.strictEqual(Recovery.isNetworkError(netErr2), true);
    
    assert.strictEqual(Recovery.isNetworkError(new Error('random error')), false);
  });
});

describe('Recovery Integration', () => {
  test('Recovery.handleSceneError integrates with ErrorReporter', () => {
    const originalCapture = ErrorReporter.capture;
    let captured = null;
    ErrorReporter.capture = (err, ctx) => { captured = { err, ctx }; };
    
    const error = new Error('Failed to fetch asset: test.png');
    Recovery.handleSceneError('combatScene', error);
    
    // ErrorReporter should not be called for successful auto-recovery
    // (only for manual recovery dialog scenarios)
    assert.strictEqual(captured, null, 'ErrorReporter not called for auto-recovery');
    
    ErrorReporter.capture = originalCapture;
  });
});