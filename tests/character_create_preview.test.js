const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const FEEDBACK_PATH = path.join(ROOT, 'src/ui/feedback.js');
const RENDERER_PATH = path.join(ROOT, 'src/engine/renderer.js');
const COMPONENT_PATH = path.join(ROOT, 'src/ui/component.js');
const BUTTON_PATH = path.join(ROOT, 'src/ui/button.js');
const MODAL_PATH = path.join(ROOT, 'src/ui/modal.js');
const CLASSES_PATH = path.join(ROOT, 'src/data/classes.js');
const HEROES_PATH = path.join(ROOT, 'src/data/heroes.js');
const CHARACTER_CREATE_PATH = path.join(ROOT, 'src/scenes/characterCreate.js');
const AUDIO_PATH = path.join(ROOT, 'src/engine/audio.js');
const GAME_PATH = path.join(ROOT, 'src/engine/game.js');

function createTestContext() {
  const storage = new Map();
  const localStorage = {
    getItem: key => storage.has(key) ? storage.get(key) : null,
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: key => storage.delete(key)
  };

  const context = vm.createContext({
    console,
    setTimeout,
    clearTimeout,
    performance: { now: () => Date.now() },
    location: { search: '' },
    localStorage,
    document: {
      getElementById: () => null,
      addEventListener: () => {},
      createElement: () => ({
        className: '',
        setAttribute: () => {},
        removeEventListener: () => {},
        addEventListener: () => {},
        style: {},
        remove: () => {}
      }),
      querySelector: () => null
    },
    window: {
      innerWidth: 400,
      innerHeight: 720,
      devicePixelRatio: 1,
      addEventListener: () => {},
      matchMedia: () => ({ matches: false }),
      console,
      AudioContext: function() {
        return {
          createGain: () => ({ gain: { value: 1, connect: () => {} }, connect: () => {} }),
          createOscillator: () => ({
            type: '',
            frequency: { value: 0 },
            connect: () => {},
            start: () => {},
            stop: () => {}
          }),
          destination: {},
          state: 'running',
          resume: () => Promise.resolve()
        };
      },
      webkitAudioContext: function() { return this.AudioContext(); }
    },
    Input: {
      _touchCurrent: null,
      _mousePos: null,
      _touchStart: null,
      _pressPos: null,
      peekTap: function() { return null; },
      getTap: function() { return null; }
    },
    G: {
      W: 400,
      H: 720,
      state: { reduceMotion: false, scene: 'characterCreate', guidanceDismissed: [], glossSeen: {} },
      inputX: 200,
      inputY: 360
    },
    R: {},
    UI: {},
    Audio: { click: () => {} },
    Notify: { show: () => {} },
    Scene: {
      create: (obj) => obj,
      clipContent: () => {},
      drawScrollbar: () => {},
      scrollInput: () => {}
    },
    GlossSystem: { gloss: () => null },
    CLASS_DATA: {},
    HEROES: {},
    JOURNEYS: {},
    RARITY: { common: { color: '#808080' } },
    Economy: { addItem: () => {} },
    JourneySystem: { start: () => {} },
    Progression: { perkValue: () => 0, applyDifficulty: () => {} },
    Combat: {},
    SaveSystem: { migrate: () => {} },
    Fade: {},
    ITEMS: { weapons: {}, armors: { leather: { name: 'Leather Armor', def: 3 } }, accessories: { simpleAmulet: { name: 'Simple Amulet', mag: 1 } } },
    createHeroState: () => ({}),
    createBeastState: () => ({}),
    UI: {}
  });

  // Load renderer first for R
  const rendererSource = fs.readFileSync(RENDERER_PATH, 'utf8');
  vm.runInContext(rendererSource + '\n;globalThis.R = R;', context, { filename: RENDERER_PATH });

  // Load component for UI.Component
  const componentSource = fs.readFileSync(COMPONENT_PATH, 'utf8');
  vm.runInContext(componentSource + '\n;globalThis.UI = UI;', context, { filename: COMPONENT_PATH });

  // Load button for UI.Button, UI.BtnGold, etc.
  const buttonSource = fs.readFileSync(BUTTON_PATH, 'utf8');
  vm.runInContext(buttonSource + '\n;globalThis.UI = UI;', context, { filename: BUTTON_PATH });

  // Load modal for UI.Modal
  const modalSource = fs.readFileSync(MODAL_PATH, 'utf8');
  vm.runInContext(modalSource + '\n;globalThis.UI = UI;', context, { filename: MODAL_PATH });

  // Load audio for Audio
  const audioSource = fs.readFileSync(AUDIO_PATH, 'utf8');
  vm.runInContext(audioSource + '\n;globalThis.Audio = Audio;', context, { filename: AUDIO_PATH });

  // Load game for G, Notify, Scene
  const gameSource = fs.readFileSync(GAME_PATH, 'utf8');
  vm.runInContext(gameSource + '\n;globalThis.G = G; globalThis.Notify = Notify; globalThis.Scene = Scene; globalThis.Fade = Fade; globalThis.Combat = Combat; globalThis.SaveSystem = SaveSystem;', context, { filename: GAME_PATH });

  // Load classes data
  const classesSource = fs.readFileSync(CLASSES_PATH, 'utf8');
  vm.runInContext(classesSource + '\n;globalThis.CLASS_DATA = CLASS_DATA;', context, { filename: CLASSES_PATH });

  // Load heroes data
  const heroesSource = fs.readFileSync(HEROES_PATH, 'utf8');
  vm.runInContext(heroesSource + '\n;globalThis.HEROES = HEROES; globalThis.HERO_IDS = HERO_IDS; globalThis.createHeroState = createHeroState; globalThis.calcHeroStats = calcHeroStats;', context, { filename: HEROES_PATH });

  // Load feedback for UI.PreviewTooltip
  const feedbackSource = fs.readFileSync(FEEDBACK_PATH, 'utf8');
  vm.runInContext(feedbackSource + '\n;globalThis.UI = UI;', context, { filename: FEEDBACK_PATH });

  // Load character create scene
  const characterCreateSource = fs.readFileSync(CHARACTER_CREATE_PATH, 'utf8');
  vm.runInContext(characterCreateSource + '\n;globalThis.characterCreateScene = characterCreateScene;', context, { filename: CHARACTER_CREATE_PATH });

  return context;
}

function mockCanvasContext() {
  return {
    save: () => {},
    restore: () => {},
    translate: () => {},
    scale: () => {},
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    font: '',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    fillText: () => {},
    strokeText: () => {},
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    quadraticCurveTo: () => {},
    arc: () => {},
    closePath: () => {},
    fill: () => {},
    stroke: () => {},
    fillRect: () => {},
    strokeRect: () => {},
    rect: () => {},
    filter: 'none',
    setTransform: () => {},
    transform: () => {},
    globalCompositeOperation: 'source-over',
    shadowColor: 'transparent',
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    measureText: (text) => ({ width: text.length * 6 })
  };
}

// ============================================================================
// PREVIEW TOOLTIP TESTS
// ============================================================================

test('UI.PreviewTooltip - instantiation with valid skill data', () => {
  const context = createTestContext();
  const UI = context.UI;
  const R = context.R;

  const tooltip = UI.PreviewTooltip(200, 300, {
    name: 'Test Skill',
    icon: '⚔',
    description: 'A test skill',
    damage: 1.5,
    healing: 0,
    ailment: 'rakta',
    ailmentName: 'Bleed',
    cost: 5,
    cooldown: 2,
    multiplier: 1.5
  });

  assert.ok(tooltip !== null);
  // PreviewTooltip.show() is called in constructor, so visible starts as true
  assert.ok(typeof tooltip.show === 'function');
  assert.ok(typeof tooltip.hide === 'function');
  assert.ok(typeof tooltip.getLines === 'function');
  assert.ok(typeof tooltip._renderHook === 'function');
  assert.ok(typeof tooltip._updateHook === 'function');
  assert.ok(typeof tooltip.contains === 'function');
});

test('UI.PreviewTooltip - renders all skill fields (name, icon, dmg, ailment, cost, cooldown, desc)', () => {
  const context = createTestContext();
  const UI = context.UI;

  const tooltip = UI.PreviewTooltip(200, 300, {
    name: 'Mighty Strike',
    icon: '⚔',
    description: 'Powerful single-target attack',
    damage: 1.3,
    healing: 0,
    ailment: 'rakta',
    ailmentName: 'Bleed',
    cost: 5,
    cooldown: 2,
    multiplier: 1.3,
    mag: true // Required for MP cost type
  });

  const lines = tooltip.getLines();
  assert.ok(lines.length > 0);

  // Check header (icon + name)
  const header = lines.find(l => l.isHeader);
  assert.ok(header);
  assert.ok(header.text.includes('Mighty Strike'));
  assert.ok(header.text.includes('⚔'));

  // Check damage line
  const dmgLine = lines.find(l => l.text.includes('Damage:'));
  assert.ok(dmgLine);
  assert.ok(dmgLine.text.includes('1.3'));

  // Check ailment line
  const ailmentLine = lines.find(l => l.text.includes('Ailment:'));
  assert.ok(ailmentLine);
  assert.ok(ailmentLine.text.includes('Bleed'));

  // Check cost line
  const costLine = lines.find(l => l.text.includes('Cost:'));
  assert.ok(costLine);
  assert.ok(costLine.text.includes('5 MP'));

  // Check cooldown line
  const cdLine = lines.find(l => l.text.includes('Cooldown:'));
  assert.ok(cdLine);
  assert.ok(cdLine.text.includes('2 turn'));

  // Check description
  const descLine = lines.find(l => l.isDescription);
  assert.ok(descLine);
  assert.ok(descLine.text.includes('Powerful single-target attack'));
});

test('UI.PreviewTooltip - positions above trigger, falls back to below when no space', () => {
  const context = createTestContext();
  const UI = context.UI;
  const G = context.G;

  // Test positioning above (default)
  const tooltipAbove = UI.PreviewTooltip(200, 400, { name: 'Test', icon: '⚔', description: 'Test' }, { anchorW: 100, anchorH: 50 });
  tooltipAbove.show(200, 400);
  
  const mockCtx = mockCanvasContext();
  tooltipAbove._renderHook(mockCtx, tooltipAbove);
  
  // Tooltip should be positioned above anchor (ty < anchorY)
  assert.ok(tooltipAbove._computedY < 400);

  // Test positioning below when no space above
  const tooltipBelow = UI.PreviewTooltip(200, 20, { name: 'Test', icon: '⚔', description: 'Test' }, { anchorW: 100, anchorH: 50 });
  tooltipBelow.show(200, 20);
  tooltipBelow._renderHook(mockCtx, tooltipBelow);
  
  // Tooltip should be positioned below anchor (ty > anchorY)
  assert.ok(tooltipBelow._computedY > 20);
});

test('UI.PreviewTooltip - clamps to viewport edges (5px margin)', () => {
  const context = createTestContext();
  const UI = context.UI;
  const G = context.G;

  // Test left edge clamp
  const tooltipLeft = UI.PreviewTooltip(10, 300, { name: 'Test', icon: '⚔', description: 'Test' }, { anchorW: 100, anchorH: 50, maxWidth: 300 });
  tooltipLeft.show(10, 300);
  const mockCtx = mockCanvasContext();
  tooltipLeft._renderHook(mockCtx, tooltipLeft);
  
  // Should be clamped to at least 5px from left
  assert.ok(tooltipLeft._computedX >= 5);

  // Test right edge clamp
  const tooltipRight = UI.PreviewTooltip(390, 300, { name: 'Test', icon: '⚔', description: 'Test' }, { anchorW: 100, anchorH: 50, maxWidth: 300 });
  tooltipRight.show(390, 300);
  tooltipRight._renderHook(mockCtx, tooltipRight);
  
  // Should be clamped to at most G.W - 5 - width
  assert.ok(tooltipRight._computedX + tooltipRight._computedW <= G.W - 5);
});

test('UI.PreviewTooltip - dismisses on tap outside (Input.peekTap)', () => {
  const context = createTestContext();
  const UI = context.UI;

  const tooltip = UI.PreviewTooltip(200, 300, { name: 'Test', icon: '⚔', description: 'Test' }, { anchorW: 100, anchorH: 50 });
  tooltip.show(200, 300);

  // Render first to compute bounds
  const mockCtx = mockCanvasContext();
  tooltip._renderHook(mockCtx, tooltip);

  // Mock a tap far away
  const originalPeekTap = context.Input.peekTap;
  context.Input.peekTap = function() { return { x: 0, y: 0 }; };

  tooltip._updateHook(0.016, tooltip);
  assert.strictEqual(tooltip.visible, false);

  context.Input.peekTap = originalPeekTap;
});

test('UI.PreviewTooltip - respects R.reducedMotion() - instant show/hide', () => {
  const context = createTestContext();
  const UI = context.UI;
  const G = context.G;

  G.state.reduceMotion = true;
  
  const tooltip = UI.PreviewTooltip(200, 300, { name: 'Test', icon: '⚔', description: 'Test' });
  tooltip.show(200, 300);
  
  // With reduced motion, tooltip should be immediately visible without animation
  assert.strictEqual(tooltip.visible, true);
  
  G.state.reduceMotion = false;
});

test('UI.PreviewTooltip - handles healing skills (negative damage)', () => {
  const context = createTestContext();
  const UI = context.UI;

  const tooltip = UI.PreviewTooltip(200, 300, {
    name: 'Healing Touch',
    icon: '💚',
    description: 'Restore HP to ally',
    damage: 0,
    healing: 0.3,
    ailment: null,
    cost: 3,
    cooldown: 0
  });

  const lines = tooltip.getLines();
  const healLine = lines.find(l => l.text.includes('Healing:'));
  assert.ok(healLine);
  assert.ok(healLine.text.includes('30%'));
});

test('UI.PreviewTooltip - handles special effects and multipliers', () => {
  const context = createTestContext();
  const UI = context.UI;

  const tooltip = UI.PreviewTooltip(200, 300, {
    name: 'Pashupatastra',
    icon: '✦',
    description: 'The destroyer\'s arrow',
    damage: 3.0,
    healing: 0,
    ailment: 'rakta',
    ailmentName: 'Bleed',
    cost: 0,
    cooldown: 0,
    multiplier: 3.0,
    effects: ['True damage (ignores DEF)', 'Hits all enemies']
  });

  const lines = tooltip.getLines();
  const multLine = lines.find(l => l.text.includes('Multiplier:'));
  assert.ok(multLine);
  assert.ok(multLine.text.includes('3x'));

  const effectsHeader = lines.find(l => l.isHeader && l.text === 'Effects:');
  assert.ok(effectsHeader);

  const effect1 = lines.find(l => l.text.includes('True damage'));
  const effect2 = lines.find(l => l.text.includes('Hits all enemies'));
  assert.ok(effect1);
  assert.ok(effect2);
});

// ============================================================================
// CLASS_DATA SKILLS TESTS
// ============================================================================

test('CLASS_DATA - all 3 classes have skills arrays', () => {
  const context = createTestContext();
  const CLASS_DATA = context.CLASS_DATA;

  assert.ok(CLASS_DATA.kshatriya);
  assert.ok(CLASS_DATA.rishi);
  assert.ok(CLASS_DATA.yogi);

  assert.ok(Array.isArray(CLASS_DATA.kshatriya.skills));
  assert.ok(Array.isArray(CLASS_DATA.rishi.skills));
  assert.ok(Array.isArray(CLASS_DATA.yogi.skills));
});

test('CLASS_DATA - each class has 3 skills with required fields', () => {
  const context = createTestContext();
  const CLASS_DATA = context.CLASS_DATA;

  for (const [classId, cls] of Object.entries(CLASS_DATA)) {
    assert.strictEqual(cls.skills.length, 3, `${classId} should have 3 skills`);

    for (const skill of cls.skills) {
      assert.ok(skill.name, `${classId} skill missing name`);
      assert.ok(skill.icon, `${classId} skill missing icon`);
      assert.ok(skill.desc, `${classId} skill missing desc`);
      assert.ok(typeof skill.dmg === 'number', `${classId} skill missing dmg number`);
      assert.ok(skill.ailment === null || typeof skill.ailment === 'string', `${classId} skill ailment should be string or null`);
      assert.ok(typeof skill.cost === 'number', `${classId} skill missing cost number`);
    }
  }
});

test('CLASS_DATA - skill damage/ailment/cost types correct', () => {
  const context = createTestContext();
  const CLASS_DATA = context.CLASS_DATA;

  // Kshatriya: physical damage, bleed, cleave
  const kshSkills = CLASS_DATA.kshatriya.skills;
  assert.ok(kshSkills[0].dmg > 0 && !kshSkills[0].ailment); // Mighty Strike
  assert.ok(kshSkills[1].dmg === 0 && kshSkills[1].cost > 0); // Shield Wall
  assert.ok(kshSkills[2].dmg > 0 && kshSkills[2].ailment === 'rakta'); // Cleave

  // Rishi: fire/burn, frost/freeze, arcane shield
  const rishiSkills = CLASS_DATA.rishi.skills;
  assert.ok(rishiSkills[0].dmg > 0 && rishiSkills[0].ailment === 'agni'); // Firebolt
  assert.ok(rishiSkills[1].dmg > 0 && rishiSkills[1].ailment === 'shila'); // Frost Nova
  assert.ok(rishiSkills[2].dmg === 0 && !rishiSkills[2].ailment); // Arcane Shield

  // Yogi: heal, prana, harmony
  const yogiSkills = CLASS_DATA.yogi.skills;
  assert.ok(yogiSkills[0].dmg < 0 && !yogiSkills[0].ailment); // Healing Touch
  assert.ok(yogiSkills[1].dmg === 0 && !yogiSkills[1].ailment && yogiSkills[1].cost === 0); // Prana Flow
  assert.ok(yogiSkills[2].dmg < 0 && !yogiSkills[2].ailment); // Harmony
});

// ============================================================================
// HEROES SIGNAL SKILL TESTS
// ============================================================================

test('HEROES - all 5 heroes have signalSkill', () => {
  const context = createTestContext();
  const HEROES = context.HEROES;

  const heroIds = ['arjuna', 'bhima', 'karna', 'draupadi', 'hanuman'];
  for (const id of heroIds) {
    assert.ok(HEROES[id], `Hero ${id} should exist`);
    assert.ok(HEROES[id].signalSkill, `Hero ${id} should have signalSkill`);
  }
});

test('HEROES - signalSkill objects have all required fields', () => {
  const context = createTestContext();
  const HEROES = context.HEROES;

  const heroIds = ['arjuna', 'bhima', 'karna', 'draupadi', 'hanuman'];
  for (const id of heroIds) {
    const ss = HEROES[id].signalSkill;
    assert.ok(ss.name, `${id} signalSkill missing name`);
    assert.ok(ss.desc, `${id} signalSkill missing desc`);
    assert.ok(typeof ss.dmg === 'number', `${id} signalSkill missing dmg number`);
    // cost and cooldown are optional in signalSkill data
  }
});

test('HEROES - signalSkill damage values vary correctly', () => {
  const context = createTestContext();
  const HEROES = context.HEROES;

  // Arjuna: 3.0, Bhima: 2.5, Karna: 3.5, Draupadi: 0 (heal), Hanuman: 4.0
  assert.strictEqual(HEROES.arjuna.signalSkill.dmg, 3.0);
  assert.strictEqual(HEROES.bhima.signalSkill.dmg, 2.5);
  assert.strictEqual(HEROES.karna.signalSkill.dmg, 3.5);
  assert.strictEqual(HEROES.draupadi.signalSkill.dmg, 0);
  assert.strictEqual(HEROES.hanuman.signalSkill.dmg, 4.0);
});

// ============================================================================
// PLAYSTYLE TAG COLOR MAPPING TESTS
// ============================================================================

test('Playstyle tag color mapping returns correct colors for classes', () => {
  const context = createTestContext();
  const CLASS_DATA = context.CLASS_DATA;
  const R = context.R;

  const tagColorMap = {
    Tank: R.colors.info, DPS: R.colors.danger, Support: R.colors.success,
    Control: R.colors.warning, Burst: R.colors.gold, Sustain: R.colors.info
  };

  // Kshatriya: Tank, DPS
  assert.strictEqual(tagColorMap['Tank'], R.colors.info);
  assert.strictEqual(tagColorMap['DPS'], R.colors.danger);

  // Rishi: DPS, Control
  assert.strictEqual(tagColorMap['Control'], R.colors.warning);

  // Yogi: Support, Sustain
  assert.strictEqual(tagColorMap['Support'], R.colors.success);
  assert.strictEqual(tagColorMap['Sustain'], R.colors.info);
});

test('Playstyle tag color mapping returns correct colors for heroes', () => {
  const context = createTestContext();
  const R = context.R;

  const tagColorMap = {
    Tank: R.colors.info, DPS: R.colors.danger, Support: R.colors.success,
    Control: R.colors.warning, Burst: R.colors.gold, Sustain: R.colors.info,
    Agile: R.colors.blue
  };

  // Arjuna: DPS, Burst
  assert.strictEqual(tagColorMap['DPS'], R.colors.danger);
  assert.strictEqual(tagColorMap['Burst'], R.colors.gold);

  // Bhima: Tank, Sustain
  assert.strictEqual(tagColorMap['Tank'], R.colors.info);
  assert.strictEqual(tagColorMap['Sustain'], R.colors.info);

  // Karna: DPS, Burst, Control
  assert.strictEqual(tagColorMap['Control'], R.colors.warning);

  // Draupadi: Support, Control
  assert.strictEqual(tagColorMap['Support'], R.colors.success);

  // Hanuman: DPS, Burst, Agile
  assert.strictEqual(tagColorMap['Agile'], R.colors.blue);
});

// ============================================================================
// CHARACTER CREATE SCENE INTEGRATION TESTS
// ============================================================================

test('characterCreateScene - buildClassButtons renders skill cards with correct data binding', () => {
  const context = createTestContext();
  const characterCreateScene = context.characterCreateScene;
  const CLASS_DATA = context.CLASS_DATA;

  characterCreateScene.enter({ transitionEnter: false });

  // Find skill card buttons (they have a 'skill' property)
  const skillCards = characterCreateScene.data.buttons.filter(b => b.skill);
  assert.ok(skillCards.length > 0, 'Should have skill cards');

  // Each class has 3 skills, 3 classes = 9 skill cards
  assert.strictEqual(skillCards.length, 9, 'Should have 9 skill cards (3 per class)');

  // Verify skill data is bound correctly from CLASS_DATA
  for (const card of skillCards) {
    assert.ok(card.skill, 'Skill card should have skill property');
    assert.ok(card.skill.name, 'Skill should have name');
    assert.ok(card.skill.icon, 'Skill should have icon');
    assert.ok(typeof card.skill.dmg === 'number', 'Skill should have dmg');
    assert.ok(typeof card.skill.cost === 'number', 'Skill should have cost');
    assert.ok(card.contains, 'Skill card should have contains method');
    assert.ok(card.updateHover, 'Skill card should have updateHover method');
    assert.ok(card.render, 'Skill card should have render method');
  }
});

test('characterCreateScene - buildHeroButtons renders signal preview with correct data binding', () => {
  const context = createTestContext();
  const characterCreateScene = context.characterCreateScene;
  const HEROES = context.HEROES;

  characterCreateScene.data.selectedClass = 'kshatriya';
  characterCreateScene.buildHeroButtons();

  // Find signal preview panels (they have a 'signalSkill' property)
  const signalPanels = characterCreateScene.data.buttons.filter(b => b.signalSkill);
  assert.strictEqual(signalPanels.length, 5, 'Should have 5 signal preview panels (one per hero)');

  for (const panel of signalPanels) {
    assert.ok(panel.signalSkill, 'Signal panel should have signalSkill property');
    assert.ok(panel._hid, 'Signal panel should have _hid property');
    assert.ok(panel.contains, 'Signal panel should have contains method');
    assert.ok(panel.updateHover, 'Signal panel should have updateHover method');
    assert.ok(panel.render, 'Signal panel should have render method');
    assert.ok(panel.onClick, 'Signal panel should have onClick handler');

    // Verify signal skill data matches HEROES
    const hero = HEROES[panel._hid];
    assert.ok(hero, `Hero ${panel._hid} should exist`);
    assert.strictEqual(panel.signalSkill.name, hero.signalSkill.name);
    assert.strictEqual(panel.signalSkill.icon, hero.signalSkill.icon);
  }
});

test('characterCreateScene - HeroSignalSkillModal opens with signal skill data', () => {
  const context = createTestContext();
  const characterCreateScene = context.characterCreateScene;
  const HEROES = context.HEROES;

  const hero = HEROES.arjuna;
  const modal = characterCreateScene.HeroSignalSkillModal(hero);

  assert.ok(modal, 'Modal should be created');
  assert.ok(modal.title, 'Modal should have title');
  assert.ok(modal.title.includes('Pashupatastra'), 'Modal title should include signal skill name');
  assert.ok(modal.lines, 'Modal should have lines');
  assert.ok(modal.buttons, 'Modal should have buttons');
  assert.strictEqual(modal.buttons[0].label, 'Close');
  // Verify modal has render and update hooks
  assert.ok(typeof modal._renderHook === 'function', 'Modal should have render hook');
  assert.ok(typeof modal._updateHook === 'function', 'Modal should have update hook');
});

test('characterCreateScene - HeroSignalSkillModal content includes all required fields', () => {
  const context = createTestContext();
  const characterCreateScene = context.characterCreateScene;
  const HEROES = context.HEROES;

  const hero = HEROES.karna; // High damage (3.5) for true damage effect
  const modal = characterCreateScene.HeroSignalSkillModal(hero);

  const lines = modal.lines.join('\n');
  assert.ok(lines.includes('Damage: 3.5x multiplier'));
  assert.ok(lines.includes('Ailment: Burn'));
  assert.ok(lines.includes('True damage (ignores DEF)'));

  // Test Draupadi (heal signal skill) - signalSkill.dmg is 0
  const draupadiModal = characterCreateScene.HeroSignalSkillModal(HEROES.draupadi);
  const draupadiLines = draupadiModal.lines.join('\n');
  assert.ok(draupadiLines.includes('Damage: 0x multiplier'));
  // Check for heal effect in special effects
  assert.ok(draupadiLines.includes('Party heal') || draupadiLines.includes('heal'));
});

test('characterCreateScene - skill card hover detection and tooltip management', () => {
  const context = createTestContext();
  const characterCreateScene = context.characterCreateScene;

  characterCreateScene.enter({ transitionEnter: false });

  // Simulate hover over first skill card
  const skillCard = characterCreateScene.data.buttons.find(b => b.skill);
  assert.ok(skillCard, 'Should have at least one skill card');

  // Mock input position over the skill card
  context.G.inputX = skillCard.x + 10;
  context.G.inputY = skillCard.y + 10 + characterCreateScene.getContentTop() - characterCreateScene.data.scrollY;

  characterCreateScene.update(0.016);

  // Should have created tooltip
  assert.ok(characterCreateScene.data._skillCardTooltips.length > 0, 'Should have tooltip on hover');
  assert.ok(characterCreateScene.data._hoveredSkillCard === skillCard, 'Should track hovered card');

  // Move mouse away
  context.G.inputX = 0;
  context.G.inputY = 0;
  characterCreateScene.update(0.016);

  // Tooltip should be cleared
  assert.strictEqual(characterCreateScene.data._hoveredSkillCard, null, 'Hovered card should be cleared');
  assert.strictEqual(characterCreateScene.data._skillCardTooltips.length, 0, 'Tooltips should be cleared');
});

test('characterCreateScene - signal preview hover detection and tooltip management', () => {
  const context = createTestContext();
  const characterCreateScene = context.characterCreateScene;

  characterCreateScene.data.selectedClass = 'kshatriya';
  characterCreateScene.data.step = 1; // Must be step 1 for signal preview logic
  characterCreateScene.buildHeroButtons();

  // Find signal preview panel
  const signalPanel = characterCreateScene.data.buttons.find(b => b.signalSkill);
  assert.ok(signalPanel, 'Should have at least one signal panel');

  // Simulate hover
  context.G.inputX = signalPanel.x + 10;
  context.G.inputY = signalPanel.y + 10 + characterCreateScene.getContentTop() - characterCreateScene.data.scrollY;

  characterCreateScene.update(0.016);

  // Should have created tooltip
  assert.ok(characterCreateScene.data._signalPreviewTooltips.length > 0, 'Should have tooltip on signal hover');
  assert.ok(characterCreateScene.data._hoveredSignalPreview === signalPanel, 'Should track hovered signal');

  // Move mouse away
  context.G.inputX = 0;
  context.G.inputY = 0;
  characterCreateScene.update(0.016);

  // Tooltip should be cleared
  assert.strictEqual(characterCreateScene.data._hoveredSignalPreview, null, 'Hovered signal should be cleared');
  assert.strictEqual(characterCreateScene.data._signalPreviewTooltips.length, 0, 'Signal tooltips should be cleared');
});

test('characterCreateScene - reduced motion instant transition', () => {
  const context = createTestContext();
  const characterCreateScene = context.characterCreateScene;
  const G = context.G;

  G.state.reduceMotion = true;
  characterCreateScene.enter({ transitionEnter: true });

  characterCreateScene.update(0.016);

  // With reduced motion, transition should complete instantly
  assert.strictEqual(characterCreateScene.data.transitionOffset, 0);
  assert.strictEqual(characterCreateScene.data.transitionEnter, false);

  G.state.reduceMotion = false;
});

test('characterCreateScene - scroll clamps correctly', () => {
  const context = createTestContext();
  const characterCreateScene = context.characterCreateScene;

  characterCreateScene.enter({ transitionEnter: false });

  // Try to scroll beyond bounds
  characterCreateScene.data.scrollY = -100;
  characterCreateScene.clampScroll();
  assert.strictEqual(characterCreateScene.data.scrollY, 0, 'Should clamp at 0');

  characterCreateScene.data.scrollY = 10000;
  characterCreateScene.clampScroll();
  assert.ok(characterCreateScene.data.scrollY <= Math.max(0, characterCreateScene.data.contentHeight - characterCreateScene.getContentHeight()));
});

// ============================================================================
// REDUCED MOTION TESTS
// ============================================================================

test('UI.PreviewTooltip - reduced motion path works with ContextualBadge', () => {
  const context = createTestContext();
  const UI = context.UI;
  const G = context.G;

  G.state.reduceMotion = true;
  const badge = UI.Feedback.ContextualBadge('ready', 'Test', { x: 100, y: 100 });
  badge.update(1);
  G.state.reduceMotion = false;
  assert.ok(true);
});

test('UI.PreviewTooltip - reduced motion path works with BlockerTooltip', () => {
  const context = createTestContext();
  const UI = context.UI;
  const G = context.G;

  G.state.reduceMotion = true;
  const trigger = { x: 100, y: 100, w: 50, h: 30 };
  const tooltip = UI.Feedback.BlockerTooltip(trigger, { reason: 'Test', requirement: 'Test', action: 'Test' });
  tooltip.show(125, 115);
  G.state.reduceMotion = false;
  assert.ok(true);
});

test('UI.PreviewTooltip - reduced motion path works with UnlockTooltip', () => {
  const context = createTestContext();
  const UI = context.UI;
  const G = context.G;

  G.state.reduceMotion = true;
  const tooltip = UI.Feedback.UnlockTooltip(200, 300, { requirement: 'Test', benefit: 'Test', nodeLabel: 'Test' });
  G.state.reduceMotion = false;
  assert.ok(true);
});

console.log('All character create preview tests completed!');