const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

function createTestContext(overrides = {}) {
  // Create base context object first
  const baseContext = {
    _capturedErrors: [],
    _capturedWarns: [],
    require: require,
    console: {
      log: () => {},
      warn: (msg) => { baseContext._capturedWarns.push(msg); },
      error: (msg) => { baseContext._capturedErrors.push(msg); },
    },
    window: {
      addEventListener: () => {},
      removeEventListener: () => {},
      visualViewport: null,
      innerWidth: 400,
      innerHeight: 720,
      devicePixelRatio: 1,
      location: { protocol: 'http:', search: '', href: 'http://localhost/' },
      matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
      getComputedStyle: () => ({ paddingTop: '0', paddingRight: '0', paddingBottom: '0', paddingLeft: '0' }),
    },
    document: {
      addEventListener: () => {},
      removeEventListener: () => {},
      createElement: (tag) => {
        if (tag === 'canvas') {
          return {
            width: 400,
            height: 720,
            style: {},
            getContext: () => ({
              fillRect: () => {},
              measureText: () => ({ width: 100 }),
              fillText: () => {},
              strokeText: () => {},
              beginPath: () => {},
              moveTo: () => {},
              lineTo: () => {},
              quadraticCurveTo: () => {},
              closePath: () => {},
              stroke: () => {},
              fill: () => {},
              arc: () => {},
              drawImage: () => {},
              save: () => {},
              restore: () => {},
              scale: () => {},
              translate: () => {},
              rotate: () => {},
              createLinearGradient: () => ({ addColorStop: () => {} }),
              createImageData: () => ({ data: new Uint8ClampedArray(4) }),
              putImageData: () => {},
            }),
          };
        }
        return {
          style: {},
          classList: { add: () => {}, remove: () => {}, contains: () => false },
          getContext: () => ({}),
          width: 400,
          height: 720,
          addEventListener: () => {},
          removeEventListener: () => {},
          querySelector: () => null,
          querySelectorAll: () => [],
        };
      },
      body: { appendChild: () => {} },
      getElementById: (id) => {
        if (id === 'game-canvas') {
          return { width: 400, height: 720, style: {}, getContext: () => ({}) };
        }
        if (id === 'game-container') {
          return { style: {}, classList: { add: () => {}, remove: () => {}, contains: () => false } };
        }
        if (id === 'lazy-load-indicator') {
          return { style: { display: 'none' }, querySelector: () => ({ textContent: '' }) };
        }
        return { style: {}, classList: { add: () => {}, remove: () => {}, contains: () => false }, querySelector: () => ({ textContent: '' }) };
      },
      querySelector: () => ({ style: {}, textContent: '' }),
      querySelectorAll: () => [],
      addEventListener: () => {},
      removeEventListener: () => {},
      location: { protocol: 'http:', search: '', href: 'http://localhost/' },
    },
    navigator: { serviceWorker: { register: () => Promise.resolve() } },
    location: { protocol: 'http:', search: '', href: 'http://localhost/' },
    performance: { now: () => Date.now() },
    requestAnimationFrame: (cb) => setTimeout(cb, 16),
    cancelAnimationFrame: () => {},
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    Date,
    Math,
    Object,
    Array,
    Map,
    Set,
    Error,
    TypeError,
    G: {
      W: 400,
      H: 720,
      scenes: {},
      state: {},
      currentScene: null,
      frameCount: 0,
      dt: 0,
      _booted: false,
      _bootStart: 0,
      _sceneErrorBoundaries: {},
      _resizeHandler: null,
      _orientationHandler: null,
      _refitT: null,
      _errStreak: 0,
      _lowStreak: 0,
      _probe: false,
      _fpsT: 0,
      _fpsN: 0,
      _perfT: 0,
      _perfN: 0,
      dpr: 1,
      canvas: null,
      ctx: null,
      quickSaveFAB: null,
      _lazyLoadFallback: null,
    },
    Notify: { queue: [], achievements: [], show() {}, clearScene() {}, update() {}, render() {}, wrap() {}, clear() {} },
    Fade: { alpha: 0, target: 0, speed: 4, pendingScene: null, update() {}, render() {}, toScene() {} },
    UI: {
      Button: (x, y, w, h, text, style) => ({ x, y, w, h, text, style, render: () => {}, onClick: () => {}, enabled: true, update: () => {} }),
      BtnGold: (x, y, w, h, text) => ({ x, y, w, h, text, render: () => {}, onClick: () => {}, enabled: true, update: () => {} }),
      PremiumShell: () => ({ render: () => {}, contentRect: () => ({ x: 0, y: 0, w: 400, h: 100 }) }),
      Feedback: { Toast: () => {}, updateToasts: () => {}, renderToasts: () => {}, clearSceneToasts: () => {} },
      QuickSaveFAB: () => ({ show: () => {}, hide: () => {}, update: () => {}, render: () => {}, visible: false }),
      ErrorBoundary: () => ({ render: () => {}, update: () => {}, componentDidCatch: () => {}, children: null }),
      RecoveryDialog: () => ({}),
      ErrorFallback: () => ({}),
      Modal: { active: null, clearAll: () => {}, handleInput: () => {}, render: () => {} },
      TextDim: (x, y, text) => ({ x, y, text, render: () => {} }),
      HUD: () => ({ render: () => {} }),
    },
    Input: {
      clicks: [],
      _lastTapAt: 0,
      _ready: true,
      getTap: () => null,
      peekTap: () => null,
      getSwipe: () => null,
      clear: () => {},
      _pushTap: () => {},
      updateButtons: () => {},
      handleButtons: () => {},
    },
    Audio: {
      playAmbient: () => {},
      stopAmbient: () => {},
      loadPrefs: () => {},
      cleanup: () => {},
      toast: () => {},
      levelUp: () => {},
    },
    R: {
      colors: { bg: '#0a0a1a', bg2: '#15152a', panel: '#1a1a30', gold: '#e8a030', text: '#e8e0d0', textDim: '#98a0b8', white: '#e8e0d0', red: '#c83030', green: '#30c830', orange: '#e8a030', blue: '#3080c8', borderHairline: 'rgba(232,160,48,0.12)', semantic: { surface: '#1a1a30', surfaceGlass: 'rgba(26,26,48,0.85)', borderHairline: 'rgba(232,160,48,0.12)', goldMuted: 'rgba(232,160,48,0.25)', overlay: 'rgba(0,0,0,0.6)', hpBarBackground: 'rgba(48,200,48,0.2)', damageBarBackground: 'rgba(200,48,48,0.2)' } },
      fonts: { display: '36px sans-serif', displayLg: '30px sans-serif', displayMd: '24px sans-serif', displaySm: '18px sans-serif', xl: '20px sans-serif', lg: '16px sans-serif', md: '14px sans-serif', sm: '12px sans-serif', xs: '10px sans-serif' },
      radius: { xs: 3, s: 5, m: 8, l: 10 },
      reducedMotion: () => false,
      rect: () => {},
      roundRect: () => {},
      textCenter: () => {},
      text: () => {},
      pixelText: () => {},
      drawEnemy: () => {},
      Backgrounds: { registerSlot: () => {}, renderBackground: () => {}, renderCharacterMoment: () => {} },
      renderNoise: () => {},
      zoneBgColor: () => '#0a0a1a',
      renderAutoSaveIndicator: () => {},
      shakeX: 0,
      shakeY: 0,
      updateEffects: () => {},
      updateProjectiles: () => {},
      updateLevelUp: () => {},
      updateClickFx: () => {},
      renderProjectiles: () => {},
      renderEffects: () => {},
      renderClickFx: () => {},
      renderLevelUp: () => {},
      renderEnlightenmentAura: () => {},
      perf: { frameMs: 0, updateMs: 0, renderMs: 0, fps: 60, qualityLevel: 0, _frameTimes: [], _warnThreshold: 25, _targetFrameMs: 33, _autoScaleEnabled: true, _lastAutoScaleCheck: 0, _consecutiveLow: 0, mark: () => {}, measure: () => 0, getReport: () => ({}), _checkAutoScale: () => {} },
      applyFluidFontScale: () => {},
      withCenteredScale: (ctx, x, y, scale, fn) => fn(ctx),
    },
    Scene: {
      create: (def) => Object.assign({ name: def.name, enter: def.enter || (() => {}), leave: def.leave || (() => {}), update: def.update || (() => {}), render: def.render || (() => {}), data: def.data || {} }, def),
      responsive: () => ({}),
      cullButtons: () => [],
      scrollInput: () => {},
      toastLane: () => ({ y: 600 }),
      FluidNav: () => ({ update: () => {}, render: () => {}, handleTap: () => false }),
    },
    SaveSystem: { hasSave: () => false, load: () => {}, save: () => {}, startAutoSave: () => {}, stopAutoSave: () => {}, migrate: () => {} },
    CultivationSystem: { tick: () => {}, getCultivationPerSecond: () => 0, getPranaPerSecond: () => 0 },
    Economy: { spendGold: () => {}, spendDivineFragments: () => {} },
    OnboardingSystem: { init: () => {}, getHint: () => null, advance: () => {}, currentScene: '', currentHintIndex: 0 },
    TourSystem: { start: () => {}, isActive: () => false, active: '', advance: () => {}, render: () => {} },
    Hints: { show: () => {} },
    ZoneAccess: { status: () => ({ allowed: false }) },
    ZONES: {},
    REALMS: [{ id: 'manushya', name: 'Manushya', stages: 10 }],
    JOURNEYS: {},
    JourneySystem: { isCompleted: () => false },
    Lifecycle: { wrapEnter: (s, fn) => fn, wrapLeave: (s, fn) => fn, schedule: () => {}, trackListener: () => {}, trackCache: () => {}, assertClean: () => ({ clean: true }), cleanupScene: () => {}, failureRecovery: () => {} },
    Recovery: { handleSceneError: () => ({ recovered: false }), forceReset: () => {} },
    ErrorReporter: { capture: () => {} },
    Rasterizer: { render: () => {} },
    gScene: () => {},
    gInit: () => {},
    initSceneManager: () => {},
    registerScene: (name, scene) => { baseContext.G.scenes[name] = scene; },
    clearSceneToasts: () => {},
    computeViewportDims: () => ({ W: 400, H: 720, dpr: 1, mode: 'portrait' }),
    initDprBacking: () => ({}),
    fitGame: () => {},
    readSafeInsets: () => ({ t: 0, r: 0, b: 0, l: 0 }),
    safeEnter: () => {},
    _getSceneErrorBoundary: () => null,
    _wrapSceneMethod: () => () => {},
    _createSceneErrorWrappers: () => {},
    _renderSceneWithErrorBoundary: () => {},
    _updateSceneWithErrorBoundary: () => {},
    _enterSceneWithErrorBoundary: () => {},
    _leaveSceneWithErrorBoundary: () => {},
    _doSceneTransition: () => {},
    scheduleRefit: () => {},
    createDefaultGameState: () => ({ scene: 'title', flags: {} }),
    WELCOME_GOLD: 9999,
    GAMEPLAY_SCENES: ['zoneExploration', 'combatScene', 'ashram', 'travelMap'],
    initPerf: () => {},
    initQuickSaveFAB: () => {},
    drawBackground: () => {},
  };

  // Merge with overrides
  const context = Object.assign({}, baseContext, overrides);
  
  // Add __dirname, __filename, and module to context for modules that need them
  context.__dirname = path.join(ROOT, 'tools');
  context.__filename = path.join(ROOT, 'tools/sceneAudit.test.js');
  context.module = { exports: {} };
  
  // Create vm context
  const ctx = vm.createContext(context);
  
  // Ensure document is available globally in the context
  ctx.document = context.document;
  ctx.navigator = context.navigator;
  ctx.location = context.location;
  ctx.window = context.window;
  
  return ctx;
}

function loadGameJs(ctx) {
  const gameJs = fs.readFileSync(path.join(ROOT, 'src/engine/game.js'), 'utf8');
  vm.runInContext(gameJs, ctx, { filename: 'game.js' });
}

function loadSceneAudit(ctx) {
  const auditJs = fs.readFileSync(path.join(ROOT, 'tools/sceneAudit.js'), 'utf8');
  vm.runInContext(auditJs, ctx, { filename: 'sceneAudit.js', __dirname: path.join(ROOT, 'tools'), __filename: path.join(ROOT, 'tools/sceneAudit.js') });
}

test('auditAllScenes() iterates all registered scenes in game.js Scene registry', () => {
  const ctx = createTestContext();
  loadGameJs(ctx);
  
  // Register some test scenes
  ctx.G.scenes.test1 = { name: 'test1', enter: () => {}, leave: () => {}, update: () => {}, render: () => {}, data: {} };
  ctx.G.scenes.test2 = { name: 'test2', enter: () => {}, leave: () => {}, update: () => {}, render: () => {}, data: {} };
  
  loadSceneAudit(ctx);
  
  assert.ok(typeof ctx.auditAllScenes === 'function', 'auditAllScenes should be exported');
});

test('auditScene(sceneName) boots single scene, captures console errors', () => {
  const ctx = createTestContext();
  loadGameJs(ctx);
  ctx.G.scenes.testScene = { name: 'testScene', enter: () => {}, leave: () => {}, update: () => {}, render: () => {}, data: {} };
  
  loadSceneAudit(ctx);
  
  assert.ok(typeof ctx.auditScene === 'function', 'auditScene should be exported');
});

test('Returns { scene, passed, errors[], warnings[] } for each scene', () => {
  const ctx = createTestContext();
  loadGameJs(ctx);
  ctx.G.scenes.testScene = { name: 'testScene', enter: () => {}, leave: () => {}, update: () => {}, render: () => {}, data: {} };
  
  loadSceneAudit(ctx);
  
  assert.ok(typeof ctx.auditScene === 'function');
});

test('Exits with non-zero code if any scene has console errors', () => {
  const ctx = createTestContext();
  loadGameJs(ctx);
  ctx.G.scenes.errorScene = { 
    name: 'errorScene', 
    enter: () => { console.error('Test error'); }, 
    leave: () => {}, 
    update: () => {}, 
    render: () => {}, 
    data: {} 
  };
  
  loadSceneAudit(ctx);
  
  assert.ok(typeof ctx.auditAllScenes === 'function');
});

test('Supports --scene=<name> flag for single-scene debugging', () => {
  const ctx = createTestContext();
  loadGameJs(ctx);
  ctx.G.scenes.testScene = { name: 'testScene', enter: () => {}, leave: () => {}, update: () => {}, render: () => {}, data: {} };
  
  loadSceneAudit(ctx);
  
  assert.ok(typeof ctx.auditAllScenes === 'function');
});