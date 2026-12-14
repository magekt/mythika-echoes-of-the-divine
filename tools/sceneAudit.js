/**
 * Scene Audit Tool
 * Automated verification that all scenes load and render without console errors.
 * Tests scenes in isolation with mocked dependencies - no full game boot required.
 * 
 * Usage:
 *   node tools/sceneAudit.js              # Audit all registered scenes
 *   node tools/sceneAudit.js --scene=name # Audit a single scene
 *   node tools/sceneAudit.js --help       # Show help
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

// Create a mock canvas context
function createMockCanvasContext() {
  return {
    fillRect: () => {},
    strokeRect: () => {},
    clearRect: () => {},
    fillText: () => {},
    strokeText: () => {},
    measureText: () => ({ width: 100 }),
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    quadraticCurveTo: () => {},
    bezierCurveTo: () => {},
    arc: () => {},
    arcTo: () => {},
    closePath: () => {},
    stroke: () => {},
    fill: () => {},
    save: () => {},
    restore: () => {},
    scale: () => {},
    translate: () => {},
    rotate: () => {},
    transform: () => {},
    setTransform: () => {},
    createLinearGradient: () => ({ addColorStop: () => {} }),
    createRadialGradient: () => ({ addColorStop: () => {} }),
    createPattern: () => null,
    drawImage: () => {},
    createImageData: () => ({ data: new Uint8ClampedArray(4) }),
    getImageData: () => ({ data: new Uint8ClampedArray(4) }),
    putImageData: () => {},
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    fillStyle: '#000000',
    strokeStyle: '#000000',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    miterLimit: 10,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    shadowBlur: 0,
    shadowColor: 'rgba(0,0,0,0)',
    font: '10px sans-serif',
    textAlign: 'start',
    textBaseline: 'alphabetic',
    direction: 'inherit',
    imageSmoothingEnabled: true,
    canvas: { width: 400, height: 720, style: {} },
    rect: () => {},
    clip: () => {},
  };
}

// Create base audit context with all mocked dependencies
function createAuditContext() {
  const mockCtx = createMockCanvasContext();
  
  const context = vm.createContext({
    console,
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
          return { width: 400, height: 720, style: {}, getContext: () => createMockCanvasContext() };
        }
        return {
          style: {},
          classList: { add: () => {}, remove: () => {}, contains: () => false },
          getContext: () => createMockCanvasContext(),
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
        if (id === 'game-canvas') return { width: 400, height: 720, style: {}, getContext: () => createMockCanvasContext() };
        if (id === 'game-container') return { style: {}, classList: { add: () => {}, remove: () => {}, contains: () => false } };
        if (id === 'lazy-load-indicator') return { style: { display: 'none' }, querySelector: () => ({ textContent: '' }) };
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
    cancelAnimationFrame: (id) => clearTimeout(id),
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
      state: { flags: {}, reduceMotion: false, party: [], player: null },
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
      ctx: mockCtx,
      quickSaveFAB: null,
      _lazyLoadFallback: null,
    },
    Notify: { queue: [], achievements: [], show() {}, clearScene() {}, update() {}, render() {}, wrap() {}, clear() {} },
    Fade: { alpha: 0, target: 0, speed: 4, pendingScene: null, update() {}, render() {}, toScene() {} },
    UI: {
      Button: (x, y, w, h, text, style) => ({ x, y, w, h, text, style, render: () => {}, onClick: () => {}, enabled: true, update: () => {} }),
      BtnGold: (x, y, w, h, text) => ({ x, y, w, h, text, render: () => {}, onClick: () => {}, enabled: true, update: () => {} }),
      PremiumShell: () => ({ render: () => {}, contentRect: () => ({ x: 0, y: 0, w: 400, h: 100 }) }),
      Feedback: { 
        Toast: () => {}, 
        updateToasts: () => {}, 
        renderToasts: () => {}, 
        clearSceneToasts: () => {},
        InlineHint: () => ({ render: () => {}, update: () => {}, visible: true }),
      },
      QuickSaveFAB: () => ({ show: () => {}, hide: () => {}, update: () => {}, render: () => {}, visible: false }),
      ErrorBoundary: () => ({ render: () => {}, update: () => {}, componentDidCatch: () => {}, children: null }),
      RecoveryDialog: () => ({}),
      ErrorFallback: () => ({}),
      Modal: { active: null, clearAll: () => {}, handleInput: () => {}, render: () => {} },
      TextDim: (x, y, text) => ({ x, y, text, render: () => {} }),
      HUD: () => ({ render: () => {} }),
      updateButtons: (buttons, dt) => { if (buttons && buttons.forEach) buttons.forEach(b => b.update && b.update(dt)); },
      handleButtons: (buttons, scrollY) => { if (buttons && buttons.forEach) buttons.forEach(b => b.handleInput && b.handleInput(scrollY)); return false; },
      cullButtons: (buttons, scrollY, viewportH) => buttons || [],
      MagneticBtn: (x, y, w, h, text, style) => ({ x, y, w, h, text, style, render: () => {}, onClick: () => {}, enabled: true, update: () => {} }),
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
      rect: (ctx, x, y, w, h, color) => {},
      roundRect: (ctx, x, y, w, h, r, color) => {},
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
      rect: (ctx, x, y, w, h, color) => {},
      drawHeader: (ctx, title, subtitle) => {},
    },
    Scene: {
      create: (def) => Object.assign({ name: def.name, enter: def.enter || (() => {}), leave: def.leave || (() => {}), update: def.update || (() => {}), render: def.render || (() => {}), data: def.data || {} }, def),
      responsive: () => ({}),
      cullButtons: (buttons, scrollY, viewportH) => buttons || [],
      scrollInput: (scene) => {},
      toastLane: () => ({ y: 600 }),
      FluidNav: () => ({ update: () => {}, render: () => {}, handleTap: () => false }),
      drawScrollbar: (ctx, top, contentHeight, viewportHeight, scrollY, width) => {},
      clipContent: (ctx, x, y, w, h, fn) => { if (fn) fn(); },
      backButton: (x, y, w, h, onClick) => ({ x, y, w, h, onClick, render: () => {} }),
    },
    SaveSystem: { 
      hasSave: () => false, 
      load: () => {}, 
      save: () => {}, 
      startAutoSave: () => {}, 
      stopAutoSave: () => {}, 
      migrate: () => {},
      getSaveInfo: () => ({ version: 1, timestamp: Date.now() }),
    },
    CultivationSystem: { tick: () => {}, getCultivationPerSecond: () => 0, getPranaPerSecond: () => 0, getBreakthroughStatus: () => ({ ready: false }) },
    Economy: { spendGold: () => {}, spendDivineFragments: () => {} },
    OnboardingSystem: { init: () => {}, getHint: () => null, advance: () => {}, currentScene: '', currentHintIndex: 0 },
    TourSystem: { start: () => {}, isActive: () => false, active: '', advance: () => {}, render: () => {} },
    Hints: { show: () => {} },
    ZoneAccess: { status: () => ({ allowed: false }) },
    ZONES: {},
    REALMS: [{ id: 'manushya', name: 'Manushya', stages: 10 }],
    JOURNEYS: {},
    JourneySystem: { 
      isCompleted: () => false, 
      init: () => {},
      getActive: () => null,
      getActiveJourney: () => null,
    },
    Lifecycle: { wrapEnter: (s, fn) => fn, wrapLeave: (s, fn) => fn, schedule: () => {}, trackListener: () => {}, trackCache: () => {}, assertClean: () => ({ clean: true }), cleanupScene: () => {}, failureRecovery: () => {} },
    Recovery: { handleSceneError: () => ({ recovered: false }), forceReset: () => {} },
    ErrorReporter: { capture: () => {} },
    Rasterizer: { render: () => {} },
    AlchemySystem: { getRecipes: () => [], getRecipe: () => null, canCraft: () => false, craft: () => {}, getLearnedRecipes: () => [] },
    ITEMS: { categories: {}, all: [], byId: {}, get: () => null, values: () => [] },
    CLASS_DATA: { classes: [], get: () => ({ name: 'Class', stats: {}, skills: [] }), values: () => [] },
    EncounterSystem: { init: () => {}, generate: () => ({ enemies: [] }), resolve: () => {}, start: () => {} },
    Progression: { applyDifficulty: () => {}, getLevel: () => 1, xpForLevel: () => 100, perkValue: () => 0 },
    QuestSystem: { getActive: () => [], getCompleted: () => [], isActive: () => false, complete: () => {}, init: () => {} },
    PERKS: { list: [], get: () => ({ name: 'Perk', desc: '' }), keys: () => [], values: () => [] },
    AchievementSystem: { init: () => {}, getHint: () => null, advance: () => {}, currentScene: '', currentHintIndex: 0, check: () => {} },
    MapLayout: { nodes: [], edges: [], calculateMinimapBounds: () => ({ x: 0, y: 0, w: 100, h: 100 }) },
    gScene: () => {},
    gInit: () => {},
    initSceneManager: () => {},
    registerScene: (name, scene) => { context.G.scenes[name] = scene; },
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
  });
  return context;
}

// Load a JS file into the context and return the scene object if found
function loadSceneFile(context, filePath, filename) {
  const code = fs.readFileSync(filePath, 'utf8');
  
  // Transform const/let declarations to var so they become properties on the context
  // Scene files typically end with: const XxxScene = Scene.create({...})
  // We'll replace the last const declaration with var
  let transformedCode = code;
  
  // Find the last const XxxScene = Scene.create(...) pattern and convert to var
  const constSceneMatch = code.match(/const\s+(\w+Scene)\s*=\s*Scene\.create\(/);
  if (constSceneMatch) {
    const sceneVarName = constSceneMatch[1];
    // Replace that specific const with var
    transformedCode = code.replace(
      new RegExp(`const\\s+${sceneVarName}\\s*=`),
      `var ${sceneVarName} =`
    );
  }
  
  // Wrap to return the scene variable
  const wrappedCode = `
    (function() {
      ${transformedCode}
      // Return the scene variable if it exists
      if (typeof ${constSceneMatch ? constSceneMatch[1] : 'titleScene'} !== 'undefined') {
        return ${constSceneMatch ? constSceneMatch[1] : 'titleScene'};
      }
      return null;
    })()
  `;
  
  try {
    const result = vm.runInContext(wrappedCode, context, { filename });
    if (result) return result;
  } catch (err) {
    // Ignore, try fallback
  }
  
  // Fallback: run original code and check context for any new Scene properties
  try {
    vm.runInContext(code, context, { filename });
    const keys = Object.keys(context).filter(k => k.endsWith('Scene') && context[k] && context[k].name);
    // Exclude known non-scene objects
    const excludeKeys = ['registerScene', 'registerLazyScene', 'gScene', 'Scene'];
    const sceneKeys = keys.filter(k => !excludeKeys.includes(k));
    if (sceneKeys.length > 0) {
      return context[sceneKeys[0]];
    }
  } catch (err) {
    // Ignore
  }
  
  return null;
}

// Capture console errors/warnings
const capturedErrors = [];
const capturedWarns = [];
const originalError = console.error;
const originalWarn = console.warn;

function installConsoleCapture() {
  console.error = (...args) => {
    capturedErrors.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '));
    originalError.apply(console, args);
  };
  console.warn = (...args) => {
    capturedWarns.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '));
    originalWarn.apply(console, args);
  };
}

function uninstallConsoleCapture() {
  console.error = originalError;
  console.warn = originalWarn;
}

function clearCaptured() {
  capturedErrors.length = 0;
  capturedWarns.length = 0;
}

function getCaptured() {
  return { errors: [...capturedErrors], warns: [...capturedWarns] };
}

// Audit a single scene
function auditScene(context, scene) {
  if (!scene) {
    return { scene: 'unknown', passed: false, errors: ['Scene object is null/undefined'], warnings: [] };
  }

  const sceneName = scene.name || 'unnamed';
  clearCaptured();
  installConsoleCapture();

  try {
    const ctx = createMockCanvasContext();

    context.G.currentScene = scene;
    context.G.state.scene = sceneName;

    if (scene.enter) scene.enter();
    if (scene.update) scene.update(0);
    if (scene.render) scene.render(ctx);
    if (scene.leave) scene.leave();

    uninstallConsoleCapture();
    const { errors, warns } = getCaptured();

    const passed = errors.length === 0;
    return { scene: sceneName, passed, errors, warnings: warns };
  } catch (err) {
    uninstallConsoleCapture();
    const { errors, warns } = getCaptured();
    return {
      scene: sceneName,
      passed: false,
      errors: [...errors, err.message, err.stack].filter(Boolean),
      warnings: warns,
    };
  }
}

// Audit all scene files
function auditAllScenes(context) {
  const scenesDir = path.join(ROOT, 'src/scenes');
  const sceneFiles = fs.readdirSync(scenesDir)
    .filter(f => f.endsWith('.js') && f !== 'codemap.md' && f !== 'map_helpers.js')
    .sort();
  
  const results = [];

  for (const sceneFile of sceneFiles) {
    // Create a fresh context for each scene to avoid cross-contamination
    const sceneContext = createAuditContext();
    const scene = loadSceneFile(sceneContext, path.join(scenesDir, sceneFile), sceneFile);
    const result = auditScene(sceneContext, scene);
    results.push(result);
  }

  return results;
}

// Main entry point
function main() {
  const args = process.argv.slice(2);
  const helpFlag = args.includes('--help') || args.includes('-h');
  const sceneFlag = args.find(arg => arg.startsWith('--scene='));

  if (helpFlag) {
    console.log(`
Scene Audit Tool - Automated scene verification

Usage:
  node tools/sceneAudit.js              # Audit all registered scenes
  node tools/sceneAudit.js --scene=name # Audit a single scene
  node tools/sceneAudit.js --help       # Show this help

Options:
  --scene=NAME    Audit only the specified scene
  --help, -h      Show this help message

Exit codes:
  0    All scenes passed
  1    One or more scenes failed
  2    Invalid arguments
`);
    process.exit(0);
  }

  let results;
  let exitCode = 0;

  if (sceneFlag) {
    const sceneName = sceneFlag.split('=')[1];
    console.log(`[SceneAudit] Auditing single scene: ${sceneName}`);
    
    const sceneContext = createAuditContext();
    const scenesDir = path.join(ROOT, 'src/scenes');
    const sceneFile = sceneName + '.js';
    const scenePath = path.join(scenesDir, sceneFile);
    
    if (!fs.existsSync(scenePath)) {
      console.log(`  ERROR: Scene file not found: ${scenePath}`);
      process.exit(1);
    }
    
    const scene = loadSceneFile(sceneContext, scenePath, sceneFile);
    const result = auditScene(sceneContext, scene);
    results = [result];
    
    console.log(`  Scene: ${result.scene}`);
    console.log(`  Passed: ${result.passed}`);
    if (result.errors.length) {
      console.log(`  Errors: ${result.errors.join('; ')}`);
      exitCode = 1;
    }
    if (result.warnings.length) {
      console.log(`  Warnings: ${result.warnings.join('; ')}`);
    }
  } else {
    console.log('[SceneAudit] Auditing all scenes...');
    results = auditAllScenes(null); // context created inside
    
    let passedCount = 0;
    let failedCount = 0;
    
    for (const result of results) {
      console.log(`  ${result.passed ? '✓' : '✗'} ${result.scene}`);
      if (result.passed) passedCount++;
      else failedCount++;
      
      if (result.errors.length) {
        for (const err of result.errors) {
          console.log(`    ERROR: ${err}`);
        }
      }
      if (result.warnings.length) {
        for (const warn of result.warnings) {
          console.log(`    WARN: ${warn}`);
        }
      }
    }
    
    console.log(`\n[SceneAudit] Summary: ${passedCount} passed, ${failedCount} failed out of ${results.length} scenes`);
    exitCode = failedCount > 0 ? 1 : 0;
  }

  process.exit(exitCode);
}

// Export for testing
module.exports = { auditScene, auditAllScenes, createAuditContext, loadSceneFile };

// Run if executed directly
if (require.main === module) {
  main();
}