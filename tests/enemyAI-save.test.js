import { describe, it } from 'node:test';
import assert from 'node:assert';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

// Mock globals that save.js and enemyAI.js depend on
global.G = { state: {}, createDefaultState: () => ({ world: {} }) };
global.EquipmentSystem = { normalize: () => {} };
global.ZoneRewardSystem = { normalize: () => {} };
global.WorldState = { normalize: (w) => w };
global.BondSystem = null;
global.WELCOME_GOLD = 0;

const SaveSystem = require('../src/systems/save.js');

describe('EnemyAI Save/Persistence — Phase 94', () => {

  describe('SaveSystem.migrate() enemyAI initialization', () => {
    it('initializes G.state.enemyAI = {} when missing', () => {
      G.state = {};
      SaveSystem.migrate();
      assert.deepStrictEqual(G.state.enemyAI, {});
    });

    it('replaces corrupt enemyAI with {}', () => {
      G.state = { enemyAI: 'not-an-object' };
      SaveSystem.migrate();
      assert.deepStrictEqual(G.state.enemyAI, {});
    });

    it('replaces array enemyAI with {}', () => {
      G.state = { enemyAI: [1, 2, 3] };
      SaveSystem.migrate();
      assert.deepStrictEqual(G.state.enemyAI, {});
    });

    it('preserves valid enemyAI object', () => {
      G.state = { enemyAI: { e1: { state: 'idle', targetId: null, lastKnownTargetPos: null, desperateUsed: false } } };
      SaveSystem.migrate();
      assert.deepStrictEqual(G.state.enemyAI, { e1: { state: 'idle', targetId: null, lastKnownTargetPos: null, desperateUsed: false } });
    });
  });

  describe('SaveSystem.migrate() enemyAI structure validation', () => {
    it('defaults missing state to idle', () => {
      G.state = { enemyAI: { e1: { targetId: null, desperateUsed: false } } };
      SaveSystem.migrate();
      assert.strictEqual(G.state.enemyAI.e1.state, 'idle');
    });

    it('defaults missing targetId to null', () => {
      G.state = { enemyAI: { e1: { state: 'idle', desperateUsed: false } } };
      SaveSystem.migrate();
      assert.strictEqual(G.state.enemyAI.e1.targetId, null);
    });

    it('defaults missing lastKnownTargetPos to null', () => {
      G.state = { enemyAI: { e1: { state: 'idle', targetId: null, desperateUsed: false } } };
      SaveSystem.migrate();
      assert.strictEqual(G.state.enemyAI.e1.lastKnownTargetPos, null);
    });

    it('defaults missing desperateUsed to false', () => {
      G.state = { enemyAI: { e1: { state: 'idle', targetId: null, lastKnownTargetPos: null } } };
      SaveSystem.migrate();
      assert.strictEqual(G.state.enemyAI.e1.desperateUsed, false);
    });

    it('removes invalid (non-object) entries', () => {
      G.state = { enemyAI: { e1: 'invalid', e2: { state: 'idle', targetId: null, lastKnownTargetPos: null, desperateUsed: false } } };
      SaveSystem.migrate();
      assert.strictEqual(G.state.enemyAI.e1, undefined);
      assert.deepStrictEqual(G.state.enemyAI.e2, { state: 'idle', targetId: null, lastKnownTargetPos: null, desperateUsed: false });
    });

    it('removes null entries', () => {
      G.state = { enemyAI: { e1: null, e2: { state: 'idle', targetId: null, lastKnownTargetPos: null, desperateUsed: false } } };
      SaveSystem.migrate();
      assert.strictEqual(G.state.enemyAI.e1, undefined);
      assert.deepStrictEqual(G.state.enemyAI.e2, { state: 'idle', targetId: null, lastKnownTargetPos: null, desperateUsed: false });
    });
  });

  describe('EnemyAI serialize/deserialize desperateUsed round-trip', () => {
    // Import enemyAI after G is set up
    it('serialize includes desperateUsed per enemy', () => {
      const EnemyAI = require('../src/systems/enemyAI.js');
      const enemy = { id: 'e1', hp: 100, maxHp: 100, x: 5, y: 5 };
      EnemyAI.initEnemy(enemy.id, enemy);
      enemy.ai.desperateUsed = true;
      const data = EnemyAI.serialize();
      assert.strictEqual(data.e1.desperateUsed, true);
    });

    it('deserialize restores desperateUsed', () => {
      const EnemyAI = require('../src/systems/enemyAI.js');
      const enemy = { id: 'e1', hp: 100, maxHp: 100, x: 5, y: 5 };
      EnemyAI.initEnemy(enemy.id, enemy);
      assert.strictEqual(enemy.ai.desperateUsed, false);
      const data = { e1: { state: 'idle', targetId: null, lastKnownTargetPos: null, desperateUsed: true } };
      EnemyAI.deserialize(data);
      assert.strictEqual(enemy.ai.desperateUsed, true);
    });
  });

});
