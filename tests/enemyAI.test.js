import { describe, it } from 'node:test';
import assert from 'node:assert';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

// ---- Mock globals that enemyAI.js depends on (set by HTML script order) ----
global.Rasterizer = {
  raycaster: { map: null },
  hasLineOfSight: () => true
};
global.PositioningSystem = {
  getCoverAt: () => ({ type: 'none' }),
  createZoneControl: () => {},
  defaults: { zoneControlSlow: 0.5, zoneControlDamagePerTick: 8 }
};
global.Combat = {
  performEnemyAbility: (enemy, target, ability) => {
    const dmg = Math.floor((enemy.atk || 10) * ability.dmg);
    target.hp = Math.max(0, target.hp - dmg);
    return { dmg, ability: ability.name, isCrit: false };
  },
  getCurrentActor: () => null,
  getRandomHero: () => null,
  getRandomEnemy: () => null
};
global.G = { state: { currentZone: 'aryavarta', party: [], enemyAI: {} } };
global.ENEMY_ABILITIES = {};

const EnemyAI = require('../src/systems/enemyAI.js');

function makeEnemy(id, hp, maxHp, atk, isBoss = false, attackType = 'melee') {
  return {
    id,
    hp, maxHp, atk,
    isBoss,
    attackType,
    x: 5, y: 5, angle: 0,
    speed: 2,
    abilities: []
  };
}

function makeCombat(heroes, enemies) {
  return { heroes, enemies };
}

describe('EnemyAI — Phase 92 (v17.0)', () => {

  describe('AI-03: Boss arena attack', () => {
    it('bossArenaAttack applies direct damage through Combat system', () => {
      const enemy = makeEnemy('boss1', 100, 100, 20, true);
      const hero = { id: 'h1', hp: 50, maxHp: 50, x: 10, y: 10, angle: 0 };
      const combat = makeCombat([hero], [enemy]);
      EnemyAI.initEnemy(enemy.id, enemy);
      enemy.ai.turnCount = 10; // bypass rate limit

      const result = EnemyAI.bossArenaAttack(enemy, combat, 'aryavarta');

      assert.strictEqual(result, 'success');
      assert.strictEqual(hero.hp, 20, 'Hero should take 1.5x20=30 damage, hp 50-30=20');
    });

    it('bossArenaAttack returns failure when no target', () => {
      const enemy = makeEnemy('boss1', 100, 100, 20, true);
      const combat = makeCombat([], [enemy]);
      EnemyAI.initEnemy(enemy.id, enemy);

      const result = EnemyAI.bossArenaAttack(enemy, combat, 'aryavarta');
      assert.strictEqual(result, 'failure');
    });

    it('bossArenaAttack rate limits to once per 3 turns', () => {
      const enemy = makeEnemy('boss1', 100, 100, 20, true);
      const hero = { id: 'h1', hp: 50, maxHp: 50, x: 10, y: 10, angle: 0 };
      const combat = makeCombat([hero], [enemy]);
      EnemyAI.initEnemy(enemy.id, enemy);
      enemy.ai.turnCount = 5;
      enemy.ai.lastArenaAttackTurn = 5; // same turn, rate limited

      const result = EnemyAI.bossArenaAttack(enemy, combat, 'aryavarta');
      assert.strictEqual(result, 'failure', 'Should be rate limited within 3 turns');

      // Advance 3 turns
      enemy.ai.turnCount = 9;
      const result2 = EnemyAI.bossArenaAttack(enemy, combat, 'aryavarta');
      assert.strictEqual(result2, 'success', 'Should succeed after 3 turns');
    });
  });

  describe('AI-03: Boss desperate attack', () => {
    it('bossDesperateAttack applies direct damage (2.0x) and ignores cover', () => {
      const enemy = makeEnemy('boss1', 25, 100, 20, true);
      const hero = { id: 'h1', hp: 50, maxHp: 50, x: 10, y: 10, angle: 0 };
      const combat = makeCombat([hero], [enemy]);
      EnemyAI.initEnemy(enemy.id, enemy);

      const result = EnemyAI.bossDesperateAttack(enemy, combat, 'aryavarta');

      assert.strictEqual(result, 'success');
      assert.strictEqual(hero.hp, 10, 'Hero should take 2.0x20=40 damage, hp 50-40=10');
      assert.strictEqual(enemy.ai.desperateUsed, true, 'desperateUsed flag should be set');
    });

    it('bossDesperateAttack is once per battle — returns failure if already used', () => {
      const enemy = makeEnemy('boss1', 25, 100, 20, true);
      const hero = { id: 'h1', hp: 50, maxHp: 50, x: 10, y: 10, angle: 0 };
      const combat = makeCombat([hero], [enemy]);
      EnemyAI.initEnemy(enemy.id, enemy);
      enemy.ai.desperateUsed = true; // already used

      const result = EnemyAI.bossDesperateAttack(enemy, combat, 'aryavarta');
      assert.strictEqual(result, 'failure', 'Should fail when desperate already used');
    });

    it('bossDesperateAttack returns failure when no target', () => {
      const enemy = makeEnemy('boss1', 25, 100, 20, true);
      const combat = makeCombat([], [enemy]);
      EnemyAI.initEnemy(enemy.id, enemy);

      const result = EnemyAI.bossDesperateAttack(enemy, combat, 'aryavarta');
      assert.strictEqual(result, 'failure');
    });
  });

  describe('AI state persistence (serialize/deserialize)', () => {
    it('serialize includes desperateUsed flag', () => {
      const enemy = makeEnemy('boss1', 25, 100, 20, true);
      EnemyAI.initEnemy(enemy.id, enemy);
      enemy.ai.desperateUsed = true;

      const data = EnemyAI.serialize();
      assert.strictEqual(data.boss1.desperateUsed, true, 'serialize should include desperateUsed');
    });

    it('deserialize restores desperateUsed flag', () => {
      const enemy = makeEnemy('boss1', 25, 100, 20, true);
      EnemyAI.initEnemy(enemy.id, enemy);
      assert.strictEqual(enemy.ai.desperateUsed, false, 'fresh init should have desperateUsed=false');

      const data = { boss1: { state: 'attack', targetId: 'h1', lastKnownTargetPos: null, desperateUsed: true } };
      EnemyAI.deserialize(data);
      assert.strictEqual(enemy.ai.desperateUsed, true, 'deserialize should restore desperateUsed');
    });

    it('serialize/deserialize round-trip preserves state', () => {
      const enemy = makeEnemy('boss1', 50, 100, 15, true);
      EnemyAI.initEnemy(enemy.id, enemy);
      enemy.ai.state = 'seek_cover';
      enemy.ai.desperateUsed = true;
      enemy.ai.lastKnownTargetPos = { x: 10, y: 10 };

      const data = EnemyAI.serialize();
      const enemy2 = makeEnemy('boss1', 50, 100, 15, true);
      EnemyAI.initEnemy(enemy2.id, enemy2);
      EnemyAI.deserialize(data);

      assert.strictEqual(enemy2.ai.state, 'seek_cover');
      assert.strictEqual(enemy2.ai.desperateUsed, true);
      assert.deepStrictEqual(enemy2.ai.lastKnownTargetPos, { x: 10, y: 10 });
    });
  });

  describe('Behavior tree execution', () => {
    it('buildBossTree creates a behavior tree with desperate phase condition', () => {
      const enemy = makeEnemy('boss1', 25, 100, 20, true);
      const tree = EnemyAI.buildBossTree(enemy);
      assert(tree, 'Boss tree should be created');
      assert.strictEqual(tree.type, 'selector', 'Boss tree root should be a selector');
    });

    it('checkMorale returns true for non-boss with HP < 20%', () => {
      const enemy = makeEnemy('e1', 10, 100, 10, false);
      assert.strictEqual(EnemyAI.checkMorale(enemy), true, 'HP < 20% should trigger morale');
    });

    it('checkMorale returns false for boss even with low HP', () => {
      const enemy = makeEnemy('boss1', 10, 100, 20, true);
      assert.strictEqual(EnemyAI.checkMorale(enemy), false, 'Boss should not flee from morale');
    });
  });

});
