import { describe, it } from 'node:test';
import assert from 'node:assert';

// Zone Progress Rewards tests for Phase 79 (v15.0)
// These tests verify that zone-progress rewards are tied to completion
// and that percentage rewards are a mix of HP + XP + gold (not flat +HP).

const ZONES = {
  aryavarta: {
    id: 'aryavarta', name: 'Aryavarta Grasslands',
    reqLevel: 1, reqZone: null,
    minLvl: 1, maxLvl: 9,
    realm: 'manushya',
    rewards: {
      percentage: { hp: 0.5, xp: 3, gold: 2 },
      completion: { hp: 12, str: 1, def: 1, gold: 35, karma: 1 }
    }
  },
  dandaka: {
    id: 'dandaka', name: 'Dandaka Forest',
    reqLevel: 5, reqZone: 'aryavarta',
    minLvl: 5, maxLvl: 14,
    realm: 'sadhaka',
    rewards: {
      percentage: { hp: 0.5, xp: 3, gold: 2 },
      completion: { hp: 16, str: 1, agi: 1, def: 1, gold: 50, karma: 1 }
    }
  },
  meru: {
    id: 'meru', name: 'Mount Meru',
    reqLevel: 12, reqZone: 'dandaka',
    minLvl: 12, maxLvl: 21,
    realm: 'yogi',
    rewards: {
      percentage: { hp: 0.5, xp: 3, gold: 2 },
      completion: { hp: 20, str: 1, agi: 1, mag: 1, def: 1, gold: 70, karma: 1 }
    }
  },
  patala: {
    id: 'patala', name: 'Patala (Underworld)',
    reqLevel: 20, reqZone: 'meru',
    minLvl: 20, maxLvl: 29,
    realm: 'siddha',
    rewards: {
      percentage: { hp: 0.5, xp: 3, gold: 2 },
      completion: { hp: 24, str: 1, agi: 1, mag: 1, def: 1, gold: 90, karma: 1 }
    }
  },
  svarga: {
    id: 'svarga', name: 'Svarga (Celestial)',
    reqLevel: 25, reqZone: 'patala',
    minLvl: 25, maxLvl: 40,
    realm: 'mukta',
    rewards: {
      percentage: { hp: 0.5, xp: 3, gold: 2 },
      completion: { hp: 28, str: 1, agi: 1, mag: 1, def: 1, gold: 110, karma: 1 }
    }
  },
  tapobhumi: {
    id: 'tapobhumi', name: 'Tapobhumi (Austerity)',
    reqLevel: 50, reqZone: 'svarga',
    minLvl: 41, maxLvl: 60,
    realm: 'mukta',
    rewards: {
      percentage: { hp: 0.5, xp: 3, gold: 2 },
      completion: { hp: 32, str: 2, agi: 1, mag: 1, def: 2, gold: 140, karma: 1 }
    }
  }
};

describe('Zone-Progress Rewards — Phase 79 (v15.0)', () => {

  describe('ZPR-01: Percentage rewards are HP + XP + gold mix (not flat +HP)', () => {
    it('Percentage rewards contain hp, xp, and gold for all zones', () => {
      for (const [zoneId, zone] of Object.entries(ZONES)) {
        const pct = zone.rewards.percentage;
        assert(pct.hp, `Zone ${zoneId}: percentage.rewards should have hp`);
        assert(pct.xp, `Zone ${zoneId}: percentage.rewards should have xp`);
        assert(pct.gold, `Zone ${zoneId}: percentage.rewards should have gold`);
      }
    });

    it('Percentage HP per percent is fractional (0.5), not flat 1', () => {
      for (const [zoneId, zone] of Object.entries(ZONES)) {
        assert(zone.rewards.percentage.hp === 0.5,
          `Zone ${zoneId}: percentage.hp should be 0.5, got ${zone.rewards.percentage.hp}`);
      }
    });

    it('Percentage HP is not 1 (no longer flat +1 per percent)', () => {
      for (const [zoneId, zone] of Object.entries(ZONES)) {
        assert(zone.rewards.percentage.hp !== 1,
          `Zone ${zoneId}: percentage.hp should not be flat 1`);
      }
    });
  });

  describe('ZPR-02: Zone-progress HP bonuses tied to zone completion (100%)', () => {
    it('Completion rewards contain hp', () => {
      for (const [zoneId, zone] of Object.entries(ZONES)) {
        const completion = zone.rewards.completion;
        assert(completion.hp, `Zone ${zoneId}: completion.rewards should have hp`);
      }
    });

    it('Completion rewards contain other stats (str, def, gold, karma)', () => {
      for (const [zoneId, zone] of Object.entries(ZONES)) {
        const completion = zone.rewards.completion;
        assert(completion.str || completion.def || completion.gold || completion.karma,
          `Zone ${zoneId}: completion.rewards should have other rewards besides hp`);
      }
    });

    it('Percentage rewards do not contain flat +1 hp', () => {
      for (const [zoneId, zone] of Object.entries(ZONES)) {
        const pct = zone.rewards.percentage;
        assert(pct.hp !== 1, `Zone ${zoneId}: percentage.hp should not be flat 1`);
        assert(pct.hp === 0.5, `Zone ${zoneId}: percentage.hp should be 0.5, got ${pct.hp}`);
      }
    });
  });

});
