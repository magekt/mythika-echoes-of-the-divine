import { describe, it } from 'node:test';
import assert from 'node:assert';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

// Mock globals that positioning.js depends on
global.Rasterizer = {
  raycaster: { map: null },
  hasLineOfSight: (x1, y1, x2, y2) => true
};
global.G = { state: {} };

const PositioningSystem = require('../src/systems/positioning.js');

function makeEntity(id, x, y, angle = 0, isAlly = true) {
  return { id, x, y, angle, isAlly };
}

describe('PositioningSystem — Phase 95 (v17.0)', () => {

  describe('POS-01: Cover system — wall cells provide half/full cover', () => {
    it('initZoneCover builds cover map from wall cells', () => {
      const map = [
        [1, 1, 1],
        [1, 0, 1],
        [1, 1, 1]
      ];
      PositioningSystem.initZoneCover('z1', map);
      const cover = PositioningSystem.getCoverAt('z1', 1, 1);
      // Center cell adjacent to 4 walls; full cover from opposite wall pairs
      assert.ok(cover.type === 'half' || cover.type === 'full');
    });

    it('getCoverAt returns none for empty area without walls', () => {
      PositioningSystem.initZoneCover('z2', [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0]
      ]);
      const cover = PositioningSystem.getCoverAt('z2', 1, 1);
      assert.strictEqual(cover.type, 'none');
    });

    it('getCoverAt returns half cover for single adjacent wall', () => {
      PositioningSystem.initZoneCover('z3', [
        [1, 0, 0],
        [0, 0, 0],
        [0, 0, 0]
      ]);
      const cover = PositioningSystem.getCoverAt('z3', 0, 1);
      assert.strictEqual(cover.type, 'half');
    });

    it('getRangedCoverReduction returns 0 when no cover', () => {
      PositioningSystem.initZoneCover('z4', [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0]
      ]);
      const reduction = PositioningSystem.getRangedCoverReduction('z4', 0, 0, 1, 1, true);
      assert.strictEqual(reduction, 0);
    });

    it('getRangedCoverReduction returns half/full cover reduction when aligned', () => {
      PositioningSystem.initZoneCover('z5', [
        [1, 0, 0],
        [0, 0, 0],
        [0, 0, 0]
      ]);
      // Wall at (0,0), cover at (0,1) with direction 'n' (wall south of cover).
      // Attack from north (aligned with cover direction 'n').
      const cover = PositioningSystem.getCoverAt('z5', 0, 1);
      assert.strictEqual(cover.type, 'half');
      const reduction = PositioningSystem.getRangedCoverReduction('z5', 0, 2, 0, 1, true);
      assert.ok(reduction > 0, `Expected reduction > 0, got ${reduction}`);
    });
  });

  describe('POS-02: Flanking — melee bonus from side/rear', () => {
    it('getFlankingBonus returns rear bonus when directly behind', () => {
      // Target facing angle 0 (east), attacker at angle Math.PI (west) = directly behind
      const bonus = PositioningSystem.getFlankingBonus(0, 0, Math.PI, 1, 0, 0);
      assert.strictEqual(bonus, 0.5); // rearAttackBonus
    });

    it('getFlankingBonus returns flanking bonus when at side', () => {
      // Target facing angle 0 (east), attacker at angle Math.PI/2 (south) = side
      const bonus = PositioningSystem.getFlankingBonus(0, 1, Math.PI / 2, 1, 0, 0);
      assert.strictEqual(bonus, 0.3); // flankingBonus
    });

    it('getFlankingBonus returns 0 when not flanking', () => {
      // Target facing west (PI), attacker at west (-1, 0) facing east (0) — attacker is in front
      const bonus = PositioningSystem.getFlankingBonus(-1, 0, 0, 1, 0, Math.PI);
      assert.strictEqual(bonus, 0);
    });
  });

  describe('POS-03: Zone control — skills create AoE zones', () => {
    it('createZoneControl creates zone control entry', () => {
      const c = PositioningSystem.createZoneControl('z6', 5, 5, 2, 'fire', 'e1', 10, { damagePerTick: 8 });
      assert.strictEqual(c.x, 5);
      assert.strictEqual(c.y, 5);
      assert.strictEqual(c.radius, 2);
      assert.strictEqual(c.type, 'fire');
      assert.strictEqual(c.sourceId, 'e1');
    });

    it('getZoneControlsAt returns controls at position', () => {
      PositioningSystem.createZoneControl('z7', 5, 5, 2, 'fire', 'e1', 10, {});
      const controls = PositioningSystem.getZoneControlsAt('z7', 5, 5);
      assert.strictEqual(controls.length, 1);
    });

    it('getZoneControlsAt returns empty when outside radius', () => {
      PositioningSystem.createZoneControl('z8', 0, 0, 1, 'fire', 'e1', 10, {});
      const controls = PositioningSystem.getZoneControlsAt('z8', 10, 10);
      assert.strictEqual(controls.length, 0);
    });

    it('applyZoneControlEffects combines multiple controls', () => {
      PositioningSystem.createZoneControl('z9', 0, 0, 5, 'slow', 'e1', 10, { slow: 0.5 });
      const effects = PositioningSystem.applyZoneControlEffects('z9', 0, 0, {});
      assert.strictEqual(effects.slow, 0.5);
    });
  });

  describe('POS-04: Height advantage — simulated via zone tier', () => {
    it('getHeightAdvantage returns bonus when attacker higher', () => {
      const bonus = PositioningSystem.getHeightAdvantage(3, 1);
      assert.strictEqual(bonus, 0.2); // 2 tiers * 0.1 = 0.2
    });

    it('getHeightAdvantage returns 0 when attacker lower or equal', () => {
      assert.strictEqual(PositioningSystem.getHeightAdvantage(1, 3), 0);
      assert.strictEqual(PositioningSystem.getHeightAdvantage(2, 2), 0);
    });

    it('getHeightAdvantage caps at 0.3', () => {
      const bonus = PositioningSystem.getHeightAdvantage(10, 1);
      assert.strictEqual(bonus, 0.3);
    });
  });

  describe('POS-05: Formation bonuses — adjacent party members', () => {
    it('getFormationBonus returns bonus for adjacent allies', () => {
      const entities = [
        { id: 'a1', x: 0, y: 0, isAlly: true },
        { id: 'a2', x: 0.5, y: 0, isAlly: true }
      ];
      const result = PositioningSystem.getFormationBonus('e1', 0, 0, entities, true);
      assert.ok(result.adjacentAllies >= 1);
      assert.ok(result.defenseBonus > 0);
    });

    it('getFormationBonus caps at maxFormationBonus', () => {
      const entities = [];
      for (let i = 0; i < 10; i++) {
        entities.push({ id: 'a' + i, x: i * 0.1, y: 0, isAlly: true });
      }
      const result = PositioningSystem.getFormationBonus('e1', 0, 0, entities, true);
      assert.strictEqual(result.defenseBonus, 0.45); // maxFormationBonus
    });

    it('getFormationBonus returns 0 for no adjacent allies', () => {
      const entities = [{ id: 'far', x: 10, y: 10, isAlly: true }];
      const result = PositioningSystem.getFormationBonus('e1', 0, 0, entities, true);
      assert.strictEqual(result.defenseBonus, 0);
    });
  });

});
