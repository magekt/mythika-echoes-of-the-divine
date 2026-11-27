import { describe, it } from 'node:test';
import assert from 'node:assert';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

// Mock globals that stealth.js depends on
global.Rasterizer = {
  raycaster: { map: null },
  hasLineOfSight: (x1, y1, x2, y2) => true // Default: clear LOS
};
global.G = { state: {} };

const StealthSystem = require('../src/systems/stealth.js');

function makeEntity(id, stealthLevel = 0, detectionRadius = 5, isCrouching = false) {
  return { id, stealthLevel, detectionRadius, isCrouching, x: 0, y: 0, angle: 0 };
}

describe('StealthSystem — Phase 95 (v17.0)', () => {

  describe('STL-01: StealthSystem module — hidden/visible state, detection radius, noise', () => {
    it('initEntity creates stealth state with defaults', () => {
      StealthSystem.initEntity('e1', 10, 8);
      const s = StealthSystem.entityStealth['e1'];
      assert.strictEqual(s.isStealth, false);
      assert.strictEqual(s.stealthLevel, 10);
      assert.strictEqual(s.detectionRadius, 8);
      assert.strictEqual(s.noiseLevel, 0);
      assert.strictEqual(s.isHidden, false);
      assert.strictEqual(s.isCrouching, false);
    });

    it('isStealthed returns true after setStealth(true)', () => {
      StealthSystem.initEntity('e2', 0, 5);
      StealthSystem.setStealth('e2', true);
      assert.strictEqual(StealthSystem.isStealthed('e2'), true);
    });

    it('isStealthed returns false after setStealth(false)', () => {
      StealthSystem.initEntity('e3', 0, 5);
      StealthSystem.setStealth('e3', true);
      StealthSystem.setStealth('e3', false);
      assert.strictEqual(StealthSystem.isStealthed('e3'), false);
    });

    it('isStealthed returns false for unknown entity', () => {
      assert.strictEqual(StealthSystem.isStealthed('nonexistent'), false);
    });
  });

  describe('STL-02: Enemy detection via LOS + distance + stealth level', () => {
    it('checkDetection returns false when beyond detection radius', () => {
      StealthSystem.initEntity('detector', 0, 5);
      const result = StealthSystem.checkDetection(
        'detector', 'target',
        { x: 0, y: 0 }, { x: 10, y: 10 },
        0, 0
      );
      assert.strictEqual(result, false);
    });

    it('checkDetection returns true when within radius with LOS', () => {
      StealthSystem.initEntity('detector', 0, 10);
      const result = StealthSystem.checkDetection(
        'detector', 'target',
        { x: 0, y: 0 }, { x: 3, y: 4 },
        0, 0
      );
      assert.strictEqual(result, true);
    });

    it('checkDetection returns false when LOS blocked', () => {
      StealthSystem.initEntity('detector', 0, 10);
      global.Rasterizer.hasLineOfSight = () => false;
      const result = StealthSystem.checkDetection(
        'detector', 'target',
        { x: 0, y: 0 }, { x: 3, y: 4 },
        0, 0
      );
      assert.strictEqual(result, false);
      global.Rasterizer.hasLineOfSight = (x1, y1, x2, y2) => true; // Reset
    });

    it('checkDetection reduced by target stealth level', () => {
      StealthSystem.initEntity('detector', 0, 5);
      const result = StealthSystem.checkDetection(
        'detector', 'target',
        { x: 0, y: 0 }, { x: 4, y: 0 },
        0, 50 // 50% stealth level halves effective radius
      );
      assert.strictEqual(result, false); // Effective radius = 5 * (1 - 0.5) = 2.5, dist = 4
    });

    it('checkDetection increased by target noise', () => {
      StealthSystem.initEntity('detector', 0, 5);
      StealthSystem.initEntity('target', 0, 5);
      StealthSystem.entityStealth['target'].noiseLevel = 100;
      const result = StealthSystem.checkDetection(
        'detector', 'target',
        { x: 0, y: 0 }, { x: 5, y: 0 },
        0, 0
      );
      assert.strictEqual(result, true); // Effective radius = 5 + 100*0.05 = 10
    });

    it('getDetectedEntities returns detected entities', () => {
      StealthSystem.initEntity('detector', 0, 10);
      const entities = [
        { id: 'e1', x: 2, y: 0, angle: 0 },
        { id: 'e2', x: 20, y: 0, angle: 0 }
      ];
      const detected = StealthSystem.getDetectedEntities('detector', { x: 0, y: 0 }, 0, entities);
      assert.strictEqual(detected.length, 1);
      assert.strictEqual(detected[0].id, 'e1');
    });
  });

  describe('STL-03: Player stealth — crouch/sneak mode breaks on attack', () => {
    it('setStealth enables crouch mode and increases stealth level', () => {
      StealthSystem.initEntity('hero', 0, 5);
      StealthSystem.setStealth('hero', true);
      const s = StealthSystem.entityStealth['hero'];
      assert.strictEqual(s.isStealth, true);
      assert.strictEqual(s.isCrouching, true);
      assert.strictEqual(s.stealthLevel, 30); // base 0 + crouch bonus 30
    });

    it('breakStealth disables stealth and sets noise', () => {
      StealthSystem.initEntity('hero', 0, 5);
      StealthSystem.setStealth('hero', true);
      StealthSystem.breakStealth('hero');
      const s = StealthSystem.entityStealth['hero'];
      assert.strictEqual(s.isStealth, false);
      assert.strictEqual(s.isCrouching, false);
      assert.strictEqual(s.isHidden, false);
      assert.strictEqual(s.stealthLevel, 0);
      assert.strictEqual(s.noiseLevel, 80);
    });

    it('makeNoise breaks stealth when above threshold', () => {
      StealthSystem.initEntity('hero', 0, 5);
      StealthSystem.setStealth('hero', true);
      StealthSystem.makeNoise('hero', 60, { x: 0, y: 0 });
      assert.strictEqual(StealthSystem.isStealthed('hero'), false);
    });
  });

  describe('STL-04: Backstab/critical from behind while hidden', () => {
    it('canBackstab returns true when hidden and behind target', () => {
      StealthSystem.initEntity('attacker', 0, 5);
      StealthSystem.entityStealth['attacker'].isHidden = true;
      // Attacker behind target, both facing same direction (east) = behind target
      const result = StealthSystem.canBackstab('attacker', 'target', 0, 0);
      assert.strictEqual(result, true);
    });

    it('canBackstab returns false when not hidden', () => {
      StealthSystem.initEntity('attacker', 0, 5);
      StealthSystem.entityStealth['attacker'].isHidden = false;
      const result = StealthSystem.canBackstab('attacker', 'target', 0, 0);
      assert.strictEqual(result, false);
    });

    it('canBackstab returns false when not behind target', () => {
      StealthSystem.initEntity('attacker', 0, 5);
      StealthSystem.entityStealth['attacker'].isHidden = true;
      // Attacker facing east, target facing west — directly facing each other, not behind
      const result = StealthSystem.canBackstab('attacker', 'target', 0, Math.PI);
      assert.strictEqual(result, false);
    });

    it('getBackstabMultiplier returns 2.0', () => {
      assert.strictEqual(StealthSystem.getBackstabMultiplier(), 2.0);
    });
  });

  describe('STL-05: Distraction mechanics — throwable noise makers', () => {
    it('createDistraction creates distraction object', () => {
      const d = StealthSystem.createDistraction({ x: 10, y: 10 }, 50, 5);
      assert.strictEqual(d.position.x, 10);
      assert.strictEqual(d.position.y, 10);
      assert.strictEqual(d.intensity, 50);
      assert.strictEqual(d.duration, 5);
      assert.strictEqual(d.investigated, false);
    });

    it('checkDistraction returns true when within investigate radius', () => {
      const d = StealthSystem.createDistraction({ x: 0, y: 0 }, 100, 5);
      const result = StealthSystem.checkDistraction('e1', d, { x: 2, y: 0 });
      assert.strictEqual(result, true);
    });

    it('checkDistraction returns false when outside investigate radius', () => {
      const d = StealthSystem.createDistraction({ x: 0, y: 0 }, 10, 5);
      const result = StealthSystem.checkDistraction('e1', d, { x: 10, y: 0 });
      assert.strictEqual(result, false);
    });

    it('checkDistraction returns false when expired', () => {
      const d = StealthSystem.createDistraction({ x: 0, y: 0 }, 100, 0.001);
      // Wait for expiration
      const start = d.startTime;
      d.startTime = start - 2000; // 2 seconds ago, duration was 0.001s
      const result = StealthSystem.checkDistraction('e1', d, { x: 0, y: 0 });
      assert.strictEqual(result, false);
    });

    it('markDistractionInvestigated marks distraction', () => {
      const d = StealthSystem.createDistraction({ x: 0, y: 0 }, 50, 5);
      assert.strictEqual(d.investigated, false);
      StealthSystem.markDistractionInvestigated(d);
      assert.strictEqual(d.investigated, true);
    });
  });

});
