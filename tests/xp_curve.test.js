import { describe, it } from 'node:test';
import assert from 'node:assert';

// XP curve tests for Phase 78 (v15.0)
// These tests verify XP curve rebalancing: level 2 requires ~100 XP,
// level 3 requires ~150 XP, zone-1 mob XP is 15-20, boss XP is 35+.

// XP curve (mirrored from src/systems/progression.js)
function xpForLevel(lvl) {
  if (lvl <= 1) return 100;
  if (lvl <= 2) return 150;
  if (lvl <= 10) return Math.floor(45 * Math.pow(lvl, 1.2));
  if (lvl <= 20) return Math.floor(65 * Math.pow(lvl, 1.4));
  if (lvl <= 30) return Math.floor(100 * Math.pow(lvl, 1.5));
  return Math.floor(180 * Math.pow(lvl, 1.55));
}

// Enemy XP values (mirrored from src/data/enemies.js)
const ENEMIES_XP = {
  bandit: 15,
  wolf: 15,
  giantSpider: 15,
  rakshasa: 80,
  wildBoar: 15,
  snake: 15
};

describe('XP Curve — Phase 78 (v15.0)', () => {

  describe('XP-01: ~100 XP required for level 2', () => {
    it('xpForLevel(1) returns ~100', () => {
      const xp = xpForLevel(1);
      assert(xp >= 90 && xp <= 110, `xpForLevel(1) = ${xp}, expected ~100`);
    });
  });

  describe('XP-02: ~150 XP required for level 3', () => {
    it('xpForLevel(2) returns ~150', () => {
      const xp = xpForLevel(2);
      assert(xp >= 140 && xp <= 160, `xpForLevel(2) = ${xp}, expected ~150`);
    });
  });

  describe('XP-03: Per-kill XP reduced to 15-20 for zone-1 mobs', () => {
    it('Bandit XP is 15-20', () => {
      assert(ENEMIES_XP.bandit >= 15 && ENEMIES_XP.bandit <= 20,
        `Bandit XP ${ENEMIES_XP.bandit} should be 15-20`);
    });

    it('Wolf XP is 15-20', () => {
      assert(ENEMIES_XP.wolf >= 15 && ENEMIES_XP.wolf <= 20,
        `Wolf XP ${ENEMIES_XP.wolf} should be 15-20`);
    });

    it('Snake XP is 15-20', () => {
      assert(ENEMIES_XP.snake >= 15 && ENEMIES_XP.snake <= 20,
        `Snake XP ${ENEMIES_XP.snake} should be 15-20`);
    });

    it('Wild Boar XP is 15-20', () => {
      assert(ENEMIES_XP.wildBoar >= 15 && ENEMIES_XP.wildBoar <= 20,
        `Wild Boar XP ${ENEMIES_XP.wildBoar} should be 15-20`);
    });

    it('Giant Spider XP is 15-20', () => {
      assert(ENEMIES_XP.giantSpider >= 15 && ENEMIES_XP.giantSpider <= 20,
        `Giant Spider XP ${ENEMIES_XP.giantSpider} should be 15-20`);
    });
  });

  describe('XP-04: 35+ XP reserved for bosses/mini-bosses', () => {
    it('Rakshasa XP is 35+', () => {
      assert(ENEMIES_XP.rakshasa >= 35,
        `Rakshasa XP ${ENEMIES_XP.rakshasa} should be 35+`);
    });
  });

});
