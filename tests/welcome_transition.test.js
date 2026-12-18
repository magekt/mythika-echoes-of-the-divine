const { test, describe, beforeEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function loadWelcomeAndCharCreate() {
  const rendererCode = fs.readFileSync(path.join(__dirname, '..', 'src', 'engine', 'renderer.js'), 'utf8');
  const gameCode = fs.readFileSync(path.join(__dirname, '..', 'src', 'engine', 'game.js'), 'utf8');
  const uiCode = fs.readFileSync(path.join(__dirname, '..', 'src', 'ui', 'component.js'), 'utf8');
  const welcomeCode = fs.readFileSync(path.join(__dirname, '..', 'src', 'scenes', 'welcome.js'), 'utf8');
  const charCreateCode = fs.readFileSync(path.join(__dirname, '..', 'src', 'scenes', 'characterCreate.js'), 'utf8');

  const ctxObj = {
    globalAlpha: 1, fillStyle: '', strokeStyle: '', lineWidth: 1,
    textAlign: 'left', font: '12px sans-serif',
    fillRect: function() {}, strokeRect: function() {},
    beginPath: function() {}, arc: function() {}, stroke: function() {},
    fill: function() {}, save: function() {}, restore: function() {},
    translate: function() {}, rotate: function() {},
    moveTo: function() {}, lineTo: function() {}, closePath: function() {},
    quadraticCurveTo: function() {}, fillText: function() {},
    measureText: function() { return { width: 100 }; },
    createLinearGradient: function() { return { addColorStop: function() {} }; },
    createRadialGradient: function() { return { addColorStop: function() {} }; },
    drawImage: function() {},
    getImageData: function() { return { data: [] }; },
    putImageData: function() {},
  };

  let gSceneCall = null;
  const G = { W: 400, H: 720, ctx: ctxObj, dt: 0.016, state: { reduceMotion: false, onboarding: { welcomeSeen: false } }, frameCount: 0, scenes: {} };
  const Input = { _lastTapAt: -Infinity, clicks: [], _pushTap: function() {}, getTap: function() { return null; }, clear: function() {} };
  const Audio = { menuSwoosh: function() {} };
  const OnboardingSystem = { advance: function() {} };
  const UI = { Button: function(x, y, w, h, text, ...args) { return { x, y, w, h, text, onClick: null, render: function() {} }; }, BtnGold: function(x, y, w, h, text, color) { return { x, y, w, h, text, onClick: null, render: function() {} }; }, updateButtons: function() {}, handleButtons: function() {}, Modal: { active: null, handleInput: function() {}, render: function() {}, open: function() {}, clearAll: function() {}, show: function() { return {}; } } };
  const R = { colors: { btn: '#1a2040', btnHover: '#252555', white: '#e8e0d0', gold: '#e8a030', orange: '#e8a030', blue: '#3080c8', blueLight: '#60a0e0', textDim: '#98a0b8', text: '#e8e0d0', textDark: '#6a7088', green: '#30c830', btnGold: '#e8a030', borderHairline: 'rgba(232,160,48,0.12)' }, fonts: { displaySm: '18px serif', lg: '16px sans-serif', md: '14px sans-serif', sm: '12px sans-serif', xs: '10px sans-serif' }, reducedMotion: function() { return G.state.reduceMotion; }, rect: function() {}, roundRect: function() {}, textCenter: function() {}, text: function() {} };
  const Scene = { create: function(obj) { return obj; }, clipContent: function() {}, drawScrollbar: function() {}, scrollInput: function() {} };
  const CLASS_DATA = { kshatriya: { name: 'Kshatriya', desc: 'Warrior path', focus: 'Strength', startBonus: { hp: 20, str: 2 }, eliteClasses: [] }, rishi: { name: 'Rishi', desc: 'Mystic path', focus: 'Magic', startBonus: { mp: 20, mag: 2 }, eliteClasses: [] }, yogi: { name: 'Yogi', desc: 'Ascetic path', focus: 'Balance', startBonus: { hp: 10, mp: 10 }, eliteClasses: [] } };
  const HEROES = { arjuna: { name: 'Arjuna', title: 'Archer', role: 'Ranged', weapon: 'Gandiva', hp: 80, mp: 40, str: 10, agi: 15, mag: 8, def: 8, skills: [], signalSkill: { name: '', desc: '', dmg: 0 } }, karna: { name: 'Karna', title: 'Spearman', role: 'Melee', weapon: 'Vijaya', hp: 90, mp: 30, str: 14, agi: 10, mag: 6, def: 10, skills: [], signalSkill: { name: '', desc: '', dmg: 0 } } };
  const RARITY = { common: { color: '#98a0b8' } };
  const Economy = { addItem: function() {} };
  const JourneySystem = { start: function() {} };
  const Notify = { show: function() {} };
  const GlossSystem = { gloss: function() { return null; } };

  const sandbox = {
    G, Input, Audio, OnboardingSystem, UI, R, Scene, CLASS_DATA, HEROES, RARITY, Economy, JourneySystem, Notify, GlossSystem,
    console, setTimeout, clearTimeout, performance: { now: () => 0 },
    document: { getElementById: () => null, addEventListener: () => {} },
    window: { innerWidth: 400, innerHeight: 720, devicePixelRatio: 1, addEventListener: () => {}, console, matchMedia: function() { return { matches: false, addEventListener: function() {} }; } },
    gScene: function(name, fade, enterOptions) { gSceneCall = { name, fade, enterOptions }; },
    __result: null,
  };
  vm.createContext(sandbox);
  vm.runInContext(rendererCode + '\n;globalThis.R = R;', sandbox);
  vm.runInContext(gameCode + '\n;globalThis.G = G;', sandbox);
  // Capture the REAL G that game.js installed on globalThis. welcome.js and
  // R.reducedMotion() read THIS object, not the sandbox mock G — tests must mutate
  // reduceMotion here or the flag never reaches the runtime (orphaned-mock bug).
  const realG = vm.runInContext('globalThis.G', sandbox);
  // Replace gScene with test mock AFTER game.js loads
  sandbox.gScene = function(name, fade, enterOptions) { gSceneCall = { name, fade, enterOptions }; };
  vm.runInContext(uiCode, sandbox);
  vm.runInContext(welcomeCode + '\n;__result = welcomeScene;', sandbox);
  const welcomeScene = sandbox.__result;
  vm.runInContext(charCreateCode + '\n;__result = characterCreateScene;', sandbox);
  const characterCreateScene = sandbox.__result;
  return { welcomeScene, characterCreateScene, G: realG, R, Input, UI, Audio, OnboardingSystem, getGSceneCall: () => gSceneCall, clearGSceneCall: () => { gSceneCall = null; } };
}

describe('welcomeScene — transition to characterCreate', () => {
  let welcomeScene, characterCreateScene, G, R, Input, UI, Audio, OnboardingSystem, getGSceneCall, clearGSceneCall;

  beforeEach(() => {
    const env = loadWelcomeAndCharCreate();
    welcomeScene = env.welcomeScene;
    characterCreateScene = env.characterCreateScene;
    G = env.G;
    R = env.R;
    Input = env.Input;
    UI = env.UI;
    Audio = env.Audio;
    OnboardingSystem = env.OnboardingSystem;
    getGSceneCall = env.getGSceneCall;
    clearGSceneCall = env.clearGSceneCall;
    G.state.reduceMotion = false;
    G.frameCount = 0;
    welcomeScene.enter();
  });

  test('transitionAlpha animates 0→1 over 400ms with easeOutCubic', () => {
    welcomeScene.startTransition();
    assert.strictEqual(welcomeScene.data.transitioning, true);
    assert.strictEqual(welcomeScene.data.transitionAlpha, 0);
    welcomeScene.update(0.2); // 200ms
    assert.ok(welcomeScene.data.transitionAlpha > 0 && welcomeScene.data.transitionAlpha < 1);
    welcomeScene.update(0.2); // 200ms
    assert.strictEqual(welcomeScene.data.transitionAlpha, 1);
  });

  test('transitionOffset animates 0→-G.W (welcome) with easeOutCubic', () => {
    welcomeScene.startTransition();
    assert.strictEqual(welcomeScene.data.transitionOffset, 0);
    welcomeScene.update(0.2); // 200ms
    assert.ok(welcomeScene.data.transitionOffset < 0 && welcomeScene.data.transitionOffset > -G.W);
    welcomeScene.update(0.2); // 200ms
    assert.strictEqual(welcomeScene.data.transitionOffset, -G.W);
  });

  test('characterCreate transitionOffset animates G.W→0 with easeOutCubic', () => {
    welcomeScene.startTransition();
    welcomeScene.update(0.4); // 400ms
    characterCreateScene.enter({ transitionEnter: true });
    assert.strictEqual(characterCreateScene.data.transitionEnter, true);
    assert.strictEqual(characterCreateScene.data.transitionOffset, G.W);
    characterCreateScene.update(0.2); // 200ms
    assert.ok(characterCreateScene.data.transitionOffset < G.W && characterCreateScene.data.transitionOffset > 0);
    characterCreateScene.update(0.2); // 200ms
    assert.strictEqual(characterCreateScene.data.transitionOffset, 0);
    assert.strictEqual(characterCreateScene.data.transitionEnter, false);
  });

  test('gScene(characterCreate) called at transitionAlpha >= 0.5', () => {
    welcomeScene.startTransition();
    clearGSceneCall();
    welcomeScene.update(0.2); // 200ms - should reach alpha >= 0.5
    assert.ok(welcomeScene.data.transitionAlpha >= 0.5);
    assert.ok(getGSceneCall() !== null);
    assert.strictEqual(getGSceneCall().name, 'characterCreate');
    assert.strictEqual(getGSceneCall().enterOptions.transitionEnter, true);
  });

  test('R.reducedMotion() forces instant transition (alpha=1, offset=-G.W immediately)', () => {
    G.state.reduceMotion = true;
    welcomeScene.startTransition();
    welcomeScene.update(0.016); // One frame
    assert.strictEqual(welcomeScene.data.transitionAlpha, 1);
    assert.strictEqual(welcomeScene.data.transitionOffset, -G.W);
  });

  test('characterCreate R.reducedMotion() forces instant transition (offset=0 immediately)', () => {
    G.state.reduceMotion = true;
    welcomeScene.startTransition();
    welcomeScene.update(0.016);
    characterCreateScene.enter({ transitionEnter: true });
    characterCreateScene.update(0.016);
    assert.strictEqual(characterCreateScene.data.transitionOffset, 0);
    assert.strictEqual(characterCreateScene.data.transitionEnter, false);
  });

  test('Continue tap triggers transitioning state', () => {
    for (let i = 0; i < 3; i++) {
      const text = welcomeScene.data.chapters[i].text;
      welcomeScene.update((text.length * 0.035) + 0.6);
    }
    assert.strictEqual(welcomeScene.data.introDone, true);
    Input.getTap = function() { return { x: G.W / 2, y: G.H - 40 }; };
    welcomeScene.update(0.016);
    assert.strictEqual(welcomeScene.data.transitioning, true);
  });
});
