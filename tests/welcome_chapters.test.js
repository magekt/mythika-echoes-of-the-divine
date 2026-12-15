const { test, describe, beforeEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function loadWelcomeScene() {
  const rendererCode = fs.readFileSync(path.join(__dirname, '..', 'src', 'engine', 'renderer.js'), 'utf8');
  const gameCode = fs.readFileSync(path.join(__dirname, '..', 'src', 'engine', 'game.js'), 'utf8');
  const uiCode = fs.readFileSync(path.join(__dirname, '..', 'src', 'ui', 'component.js'), 'utf8');
  const welcomeCode = fs.readFileSync(path.join(__dirname, '..', 'src', 'scenes', 'welcome.js'), 'utf8');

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

  const G = { W: 400, H: 720, ctx: ctxObj, dt: 0.016, state: { reduceMotion: false, onboarding: { welcomeSeen: false } }, frameCount: 0, scenes: {} };
  const Input = { _lastTapAt: -Infinity, clicks: [], _pushTap: function() {}, getTap: function() { return null; }, clear: function() {} };
  const Audio = { menuSwoosh: function() {} };
  const OnboardingSystem = { advance: function() {} };
  const UI = { Button: function(x, y, w, h, text, ...args) { return { x, y, w, h, text, onClick: null, render: function() {} }; }, updateButtons: function() {}, handleButtons: function() {} };
  const R = { colors: { btn: '#1a2040', btnHover: '#252555', white: '#e8e0d0', gold: '#e8a030', orange: '#e8a030', textDim: '#98a0b8', text: '#e8e0d0' }, fonts: { displaySm: '18px serif', md: '14px sans-serif', sm: '12px sans-serif' }, reducedMotion: function() { return G.state.reduceMotion; }, rect: function() {} };
  const Scene = { create: function(obj) { return obj; } };

  const sandbox = {
    G, Input, Audio, OnboardingSystem, UI, R, Scene,
    console, setTimeout, clearTimeout, performance: { now: () => 0 },
    document: { getElementById: () => null, addEventListener: () => {} },
    window: { innerWidth: 400, innerHeight: 720, devicePixelRatio: 1, addEventListener: () => {}, console, matchMedia: function() { return { matches: false, addEventListener: function() {} }; } },
    __result: null,
  };
  vm.createContext(sandbox);
  vm.runInContext(rendererCode + '\n;globalThis.R = R;', sandbox);
  vm.runInContext(gameCode + '\n;globalThis.G = G;', sandbox);
  vm.runInContext(uiCode, sandbox);
  vm.runInContext(welcomeCode + '\n;__result = welcomeScene;', sandbox);
  return { welcomeScene: sandbox.__result, G, R, Input, UI, Audio, OnboardingScene: Scene };
}

describe('welcomeScene — chaptered intro', () => {
  let welcomeScene, G, R, Input, UI, Audio, OnboardingSystem;

  beforeEach(() => {
    const env = loadWelcomeScene();
    welcomeScene = env.welcomeScene;
    G = env.G;
    R = env.R;
    Input = env.Input;
    UI = env.UI;
    Audio = env.Audio;
    OnboardingSystem = env.OnboardingSystem;
    G.state.reduceMotion = false;
    G.frameCount = 0;
    welcomeScene.enter();
  });

  test('chapters array has 3 entries with correct titles', () => {
    assert.strictEqual(welcomeScene.data.chapters.length, 3);
    assert.strictEqual(welcomeScene.data.chapters[0].title, 'The Awakening');
    assert.strictEqual(welcomeScene.data.chapters[1].title, 'The Path');
    assert.strictEqual(welcomeScene.data.chapters[2].title, 'The Journey');
  });

  test('chapterIndex advances after chapterDone + 500ms pause', () => {
    const chapter0Text = welcomeScene.data.chapters[0].text;
    welcomeScene.update((chapter0Text.length * 0.035) + 0.1);
    assert.strictEqual(welcomeScene.data.chapterDone, true);
    welcomeScene.update(0.6);
    assert.strictEqual(welcomeScene.data.chapterIndex, 1);
    assert.strictEqual(welcomeScene.data.chapterChars, 0);
  });

  test('Skip Chapter during typewriter jumps to chapter end', () => {
    welcomeScene.update(0.05);
    const chapter0Text = welcomeScene.data.chapters[0].text;
    assert.ok(welcomeScene.data.chapterChars < chapter0Text.length);
    welcomeScene.skipCurrentChapter();
    assert.strictEqual(welcomeScene.data.chapterChars, chapter0Text.length);
    assert.strictEqual(welcomeScene.data.chapterDone, true);
  });

  test('Skip Chapter at chapter end advances to next chapter', () => {
    const chapter0Text = welcomeScene.data.chapters[0].text;
    welcomeScene.update((chapter0Text.length * 0.035) + 0.6);
    assert.strictEqual(welcomeScene.data.chapterDone, true);
    welcomeScene.skipCurrentChapter();
    assert.strictEqual(welcomeScene.data.chapterIndex, 1);
  });

  test('Continue button appears only after last chapter', () => {
    welcomeScene.enter();
    assert.strictEqual(welcomeScene.data.buttons[0].text, 'Skip Chapter');
    // Simulate full intro: keep updating until introDone
    let safety = 0;
    while (!welcomeScene.data.introDone && safety < 100) {
      const currentChapterText = welcomeScene.getCurrentChapterText();
      const typingTime = currentChapterText.length * 0.035;
      welcomeScene.update(typingTime + 0.6);
      safety++;
    }
    assert.ok(safety < 100, 'Intro should complete within 100 updates');
    assert.strictEqual(welcomeScene.data.introDone, true);
    assert.strictEqual(welcomeScene.data.buttons[0].text, 'Continue');
  });

  test('progress bar reflects overall progress across chapters', () => {
    welcomeScene.enter();
    const totalChars = welcomeScene.getTotalChars();
    assert.ok(totalChars > 0);
    // Simulate full intro
    let safety = 0;
    while (!welcomeScene.data.introDone && safety < 100) {
      const currentChapterText = welcomeScene.getCurrentChapterText();
      const typingTime = currentChapterText.length * 0.035;
      welcomeScene.update(typingTime + 0.6);
      safety++;
    }
    assert.ok(safety < 100);
    assert.strictEqual(welcomeScene.getProgressChars(), totalChars);
  });
});
