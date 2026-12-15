const CLASS_DATA = {
  kshatriya: {
    id: 'kshatriya', name: 'Kshatriya', desc: 'Path of the Warrior',
    focus: 'Physical damage, high HP, tanking',
    startBonus: { str: 5, hp: 20 },
    playstyle: ['Tank', 'DPS'],
    skills: [
      { name: 'Mighty Strike', desc: 'Powerful single-target attack', dmg: 1.3, ailment: null, cost: 0, icon: '⚔' },
      { name: 'Shield Wall', desc: 'Raise defense, taunt enemies', dmg: 0, ailment: null, cost: 4, icon: '🛡' },
      { name: 'Cleave', desc: 'Hit all enemies, apply Bleed', dmg: 0.9, ailment: 'rakta', cost: 6, icon: '🌪' }
    ],
    eliteClasses: [
      { id: 'knight',    name: 'Knight',    desc: '+10% damage, +7.5% HP',        bonus: { dmgPct: 10, hpPct: 7.5 } },
      { id: 'assassin',  name: 'Assassin',  desc: '+12 AGI, +75 HP, first crit 2x', bonus: { agi: 12, hp: 75, firstCrit2x: true } },
      { id: 'gladiator', name: 'Gladiator', desc: '+15% CRIT rate, +10% ATK',       bonus: { critPct: 15, dmgPct: 10 } },
      { id: 'warlord',   name: 'Warlord',   desc: '+15% max HP for whole party',    bonus: { partyHpPct: 15 } }
    ]
  },
  rishi: {
    id: 'rishi', name: 'Rishi', desc: 'Path of the Sage',
    focus: 'Magic damage, high MP, spells',
    startBonus: { mag: 5, mp: 20 },
    playstyle: ['DPS', 'Control'],
    skills: [
      { name: 'Firebolt', desc: 'Magical fire attack, applies Burn', dmg: 1.2, ailment: 'agni', cost: 0, icon: '🔥' },
      { name: 'Frost Nova', desc: 'Freeze enemies in area', dmg: 0.8, ailment: 'shila', cost: 5, icon: '❄' },
      { name: 'Arcane Shield', desc: 'Magic barrier for party', dmg: 0, ailment: null, cost: 4, icon: '✨' }
    ],
    eliteClasses: [
      { id: 'darkWizard', name: 'Dark Wizard', desc: '+75% spell damage (1/combat)', bonus: { spellDmgPct: 75 } },
      { id: 'lightWizard',name: 'Light Wizard',desc: '+1 Magic Milestone',           bonus: { magicMilestone: 1 } },
      { id: 'elementalist',name:'Elementalist',desc: '+20% elemental spell damage',  bonus: { elementalDmgPct: 20 } },
      { id: 'mystic',     name: 'Mystic',     desc: 'Ailments last 2 turns longer',   bonus: { ailmentDuration: 2 } }
    ]
  },
  yogi: {
    id: 'yogi', name: 'Yogi', desc: 'Path of the Mystic',
    focus: 'Hybrid, balanced stats, versatility',
    startBonus: { str: 3, mag: 3 },
    playstyle: ['Support', 'Sustain'],
    skills: [
      { name: 'Healing Touch', desc: 'Restore HP to ally', dmg: -0.3, ailment: null, cost: 3, icon: '💚' },
      { name: 'Prana Flow', desc: 'Restore MP to self', dmg: 0, ailment: null, cost: 0, icon: '💙' },
      { name: 'Harmony', desc: 'Cleanse ailments, minor heal', dmg: -0.15, ailment: null, cost: 5, icon: '☯' }
    ],
    eliteClasses: [
      { id: 'battleWizard',name:'Battle Wizard',desc:'Dual cast while using weapon', bonus: { dualCast: true } },
      { id: 'paladin',    name: 'Paladin', desc: 'Dual cast while healing',        bonus: { healDualCast: true } },
      { id: 'guardian',   name: 'Guardian', desc: '+20% DEF, heal 10% HP each turn', bonus: { defPct: 20, regenHpPct: 10 } },
      { id: 'sage',       name: 'Sage',     desc: '+30% MP, MP regen in combat',      bonus: { mpPct: 30, mpRegen: 1 } }
    ]
  }
};
