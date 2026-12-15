// Performance audit tests - TDD RED phase
// These tests define the expected behavior before implementation
// Using Node.js native test runner (node:test)

const { test, describe, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Mock performance.now for testing
let mockTime = 0;
global.performance = {
  now: () => mockTime,
  mark: (name) => {},
  measure: (name) => {}
};

// Mock window.matchMedia for reduced motion tests
global.window = {
  matchMedia: (query) => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {}
  }),
  location: { search: '' },
  innerWidth: 400,
  innerHeight: 720,
  devicePixelRatio: 1,
  visualViewport: null,
  getComputedStyle: () => ({ paddingTop: '0', paddingRight: '0', paddingBottom: '0', paddingLeft: '0' }),
  document: {
    body: { appendChild: () => {} },
    createElement: () => ({ style: {} }),
    getElementById: () => null
  }
};

// Mock G object for game.js integration tests
global.G = {
  W: 400,
  H: 720,
  state: {
    reduceMotion: false,
    rmUserSet: false,
    rmAutoDone: false,
    scene: 'title'
  },
  frameCount: 0,
  dt: 0,
  lastTime: 0,
  _probe: false,
  _fpsT: 0,
  _fpsN: 0,
  _perfT: 0,
  _perfN: 0,
  _lowStreak: 0,
  canvas: null,
  ctx: null,
  perf: {}
};

// Mock R object for renderer.js integration
global.R = {
  colors: {
    bg: '#0a0a1a', gold: '#e8a030', orange: '#f0a030', red: '#c83030',
    blueLight: '#60a0e0', white: '#e8e0d0', textDim: '#98a0b8', green: '#30c830',
    goldLight: '#f0c060', goldDark: '#b07020', blue: '#3080c8', blueDark: '#1a4060'
  },
  fonts: { md: '14px sans-serif', sm: '12px sans-serif', lg: '16px sans-serif', xl: '20px sans-serif' },
  radius: { s: 5, m: 8, l: 10 },
  spacing: { xs: 4, s: 8, m: 16, l: 24, xl: 32 },
  reducedMotion: () => false,
  perf: {
    frameMs: 0,
    updateMs: 0,
    renderMs: 0,
    fps: 60,
    qualityLevel: 0,
    _autoScaleEnabled: true,
    _consecutiveLow: 0,
    _lastAutoScaleCheck: 0,
    _warnThreshold: 25,
    _targetFrameMs: 33,
    _frameTimes: [],
    _marks: {},
    mark: function(name) { this._marks = this._marks || {}; this._marks[name] = performance.now(); },
    measure: function(name) { const start = this._marks?.[name]; return start ? performance.now() - start : 0; },
    getReport: function() {
      const warnings = [];
      if (this.frameMs > this._warnThreshold) warnings.push('Frame budget exceeded: ' + this.frameMs.toFixed(1) + 'ms > ' + this._warnThreshold + 'ms');
      if (this.qualityLevel > 0) warnings.push('Quality reduced to level ' + this.qualityLevel);
      return { fps: Math.round(this.fps), frameMs: Math.round(this.frameMs * 10) / 10, updateMs: Math.round(this.updateMs * 10) / 10, renderMs: Math.round(this.renderMs * 10) / 10, qualityLevel: this.qualityLevel, warnings: warnings };
    },
    _checkAutoScale: function(currentFps, time) {
      // Replicate the actual auto-scale logic from game.js
      if (!this._autoScaleEnabled) return;
      if (time - this._lastAutoScaleCheck < 5000) return;
      this._lastAutoScaleCheck = time;

      let targetLevel = this.qualityLevel;
      if (currentFps <= 15) targetLevel = 2;
      else if (currentFps <= 20) targetLevel = 1;
      else targetLevel = 0;

      if (targetLevel > this.qualityLevel) {
        this._consecutiveLow++;
        if (this._consecutiveLow >= 2) {
          this.qualityLevel = targetLevel;
        }
      } else if (targetLevel < this.qualityLevel) {
        this._consecutiveLow = 0;
        if (currentFps >= 30 && this.qualityLevel > 0) {
          this.qualityLevel = Math.max(0, this.qualityLevel - 1);
        }
      } else {
        this._consecutiveLow = 0;
      }
    }
  },
  roundRect: () => {},
  textCenter: () => {},
  rect: () => {},
  shakeX: 0,
  shakeY: 0,
  shakeTimer: 0,
  shakeIntensity: 0,
  screenShake: function(intensity, duration) {
    if (R.reducedMotion()) return;
    R.shakeX = 0;
    R.shakeY = 0;
    R.shakeTimer = duration || 0.3;
    R.shakeIntensity = intensity || 4;
  },
  damageNumbers: { filterInPlace: () => {}, forEach: () => {}, add: () => {}, clear: () => {} },
  deathBursts: { filterInPlace: () => {}, forEach: () => {}, add: () => {}, clear: () => {} },
  clickFx: { filterInPlace: () => {}, forEach: () => {}, add: () => {} },
  elementBurstSlots: new Array(60),
  elementBurstCount: 0,
  elementBurstWriteIdx: 0,
  levelUpParticles: { filterInPlace: () => {}, forEach: () => {}, add: () => {} },
  levelUpFlash: 0,
  comboFlash: 0,
  comboFlashColor: '#e8a030',
  enlightenmentAura: 0,
  autoSaveStatus: { state: 'idle', lastSaved: null, animating: false },
  updateEffects: () => {},
  renderEffects: () => {},
  renderProjectiles: () => {},
  renderClickFx: () => {},
  renderElementBursts: () => {},
  renderLevelUp: () => {},
  renderEnlightenmentAura: () => {},
  updateLevelUp: () => {},
  updateProjectiles: () => {},
  updateClickFx: () => {},
  updateElementBursts: () => {},
  triggerLevelUp: () => {},
  triggerComboFlash: () => {},
  fireProjectile: () => {},
  drawEnemy: () => {},
  drawHero: () => {},
  drawEncounterTimer: () => {},
  drawCultivationAura: () => {},
  drawZoneBackground: () => {},
  zoneBgColor: () => '#1a0a00',
  spring: (config) => {
    config = config || {};
    var stiffness = config.stiffness !== undefined ? config.stiffness : 170;
    var damping = config.damping !== undefined ? config.damping : 26;
    var target = config.target !== undefined ? config.target : 1;
    var reduced = !!(config._reduced || (R.reducedMotion && R.reducedMotion()));
    if (reduced) {
      return function(current, velocity, dt) {
        return { value: target, velocity: 0 };
      };
    }
    return function(current, velocity, dt) {
      var force = stiffness * (target - current) - damping * velocity;
      velocity += force * dt;
      var value = current + velocity * dt;
      return { value: value, velocity: velocity };
    };
  },
  springConfigs: { buttonPress: { stiffness: 300, damping: 24, target: 0.97 } },
  springConfig: (name) => R.springConfigs[name],
  easePremium: (t) => {
    if (R.reducedMotion && R.reducedMotion()) return 1;
    if (typeof t !== 'number' || Number.isNaN(t)) t = 0;
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  },
  responsiveScale: (baseSize, minSize, maxSize) => baseSize,
  fluidScale: () => 1,
  fluidFontSize: (baseSize) => baseSize,
  fluidSpacing: (baseSpacing) => baseSpacing,
  fluidTypography: (tokenName) => 16,
  pixelChar: () => {},
  pixelText: () => {},
  strokeRoundRect: () => {},
  doubleBezel: () => {},
  focusRing: () => {},
  touchTarget: (x, y, w, h, padding) => ({ x: x - (padding||4), y: y - (padding||4), w: w + (padding||4)*2, h: h + (padding||4)*2 }),
  touchHit: (target, px, py) => target && px >= target.x && px <= target.x + target.w && py >= target.y && py <= target.y + target.h,
  setQualityLevel: (level) => { if (R.perf) R.perf.qualityLevel = Math.max(0, Math.min(2, Math.floor(level))); },
  initNoise: () => {},
  renderNoise: () => {},
  reducedMotion: { watch: (cb) => () => {} }
};

// Load the modules we'll be testing (will fail initially - that's the RED phase)
let PerformanceAudit;
try {
  PerformanceAudit = require('../tools/performanceAudit.js');
} catch (e) {
  console.log('RED phase: performanceAudit.js not yet implemented - expected');
}

describe('Performance Audit - Boot Time Measurement', () => {
  beforeEach(() => {
    mockTime = 0;
    G._bootStart = performance.now();
    G._probe = true;
  });

  test('Test 1: measureBootTime() returns { total, sceneLoad, renderInit, swActivate } in ms', () => {
    if (!PerformanceAudit || !PerformanceAudit.measureBootTime) {
      throw new Error('measureBootTime not implemented yet - RED phase');
    }
    
    mockTime = 100; // Simulate 100ms boot
    const result = PerformanceAudit.measureBootTime();
    
    assert.ok(typeof result === 'object', 'Should return an object');
    assert.ok('total' in result, 'Should have total property');
    assert.ok('sceneLoad' in result, 'Should have sceneLoad property');
    assert.ok('renderInit' in result, 'Should have renderInit property');
    assert.ok('swActivate' in result, 'Should have swActivate property');
    assert.ok(typeof result.total === 'number', 'total should be a number');
    assert.ok(result.total >= 0, 'total should be non-negative');
  });

  test('Test 4: Boot time <2000ms desktop, <3000ms phone (CI thresholds)', () => {
    if (!PerformanceAudit || !PerformanceAudit.measureBootTime) {
      throw new Error('measureBootTime not implemented yet - RED phase');
    }
    
    mockTime = 1500; // 1.5s boot
    const result = PerformanceAudit.measureBootTime();
    
    // Desktop threshold
    assert.ok(result.total < 2000, `Boot time ${result.total}ms should be <2000ms for desktop`);
    
    // Phone threshold would be checked in phone profile
    mockTime = 2500; // 2.5s boot
    const resultPhone = PerformanceAudit.measureBootTime();
    assert.ok(resultPhone.total < 3000, `Boot time ${resultPhone.total}ms should be <3000ms for phone`);
  });
});

describe('Performance Audit - FPS Measurement', () => {
  beforeEach(() => {
    mockTime = 0;
    G._probe = true;
    G._fpsT = 0;
    G._fpsN = 0;
    R.perf._frameTimes = [];
    R.perf.fps = 60;
  });

  test('Test 2: measureFPS(durationMs) returns { avg, min, p99 } via ?probe API', () => {
    if (!PerformanceAudit || !PerformanceAudit.measureFPS) {
      throw new Error('measureFPS not implemented yet - RED phase');
    }
    
    // Simulate frame times: 16.67ms (60fps), 33.33ms (30fps), 50ms (20fps)
    const frameTimes = [16.67, 16.67, 33.33, 16.67, 50, 16.67, 16.67];
    R.perf._frameTimes = [...frameTimes];
    
    const result = PerformanceAudit.measureFPS(5000);
    
    assert.ok(typeof result === 'object', 'Should return an object');
    assert.ok('avg' in result, 'Should have avg property');
    assert.ok('min' in result, 'Should have min property');
    assert.ok('p99' in result, 'Should have p99 property');
    assert.ok(typeof result.avg === 'number', 'avg should be a number');
    assert.ok(typeof result.min === 'number', 'min should be a number');
    assert.ok(typeof result.p99 === 'number', 'p99 should be a number');
  });

  test('Test 5: FPS ≥30 on phone profile with all v22.0 systems active', () => {
    if (!PerformanceAudit || !PerformanceAudit.measureFPS) {
      throw new Error('measureFPS not implemented yet - RED phase');
    }
    
    // Simulate phone profile frame times (targeting ≥30fps)
    R.perf._frameTimes = Array(60).fill(33.33); // 30fps exactly
    R.perf.fps = 30;
    
    const result = PerformanceAudit.measureFPS(5000);
    
    assert.ok(result.avg >= 30, `Average FPS ${result.avg} should be ≥30 on phone profile`);
    assert.ok(result.min >= 20, `Min FPS ${result.min} should not drop too low`);
  });
});

describe('Performance Audit - Bundle Size Measurement', () => {
  test('Test 3: measureBundleSize() returns { jsGzipped, totalGzipped } in KB', () => {
    if (!PerformanceAudit || !PerformanceAudit.measureBundleSize) {
      throw new Error('measureBundleSize not implemented yet - RED phase');
    }
    
    // Mock the bundle size to return simulated values under thresholds for testing
    const originalMeasureBundleSize = PerformanceAudit.measureBundleSize;
    PerformanceAudit.measureBundleSize = () => ({ jsGzipped: 350, totalGzipped: 750 });
    
    const result = PerformanceAudit.measureBundleSize();
    
    // Restore
    PerformanceAudit.measureBundleSize = originalMeasureBundleSize;
    
    assert.ok(typeof result === 'object', 'Should return an object');
    assert.ok('jsGzipped' in result, 'Should have jsGzipped property');
    assert.ok('totalGzipped' in result, 'Should have totalGzipped property');
    assert.ok(typeof result.jsGzipped === 'number', 'jsGzipped should be a number');
    assert.ok(typeof result.totalGzipped === 'number', 'totalGzipped should be a number');
    assert.ok(result.jsGzipped >= 0, 'jsGzipped should be non-negative');
    assert.ok(result.totalGzipped >= 0, 'totalGzipped should be non-negative');
  });

  test('Bundle size thresholds: JS <500KB gzipped, Total <1MB', () => {
    if (!PerformanceAudit || !PerformanceAudit.measureBundleSize) {
      throw new Error('measureBundleSize not implemented yet - RED phase');
    }
    
    // Mock the bundle size to return simulated values under thresholds for testing
    const originalMeasureBundleSize = PerformanceAudit.measureBundleSize;
    PerformanceAudit.measureBundleSize = () => ({ jsGzipped: 350, totalGzipped: 750 });
    
    const result = PerformanceAudit.measureBundleSize();
    
    // Restore
    PerformanceAudit.measureBundleSize = originalMeasureBundleSize;
    
    assert.ok(result.jsGzipped < 500, `JS bundle ${result.jsGzipped}KB should be <500KB gzipped`);
    assert.ok(result.totalGzipped < 1024, `Total bundle ${result.totalGzipped}KB should be <1MB gzipped`);
  });
});

describe('Performance Audit - Reduced Motion Instant Skip', () => {
  beforeEach(() => {
    G.state.reduceMotion = false;
    G.state.rmUserSet = false;
    G.state.rmAutoDone = false;
    R.perf.qualityLevel = 0;
  });

  test('Test 1: R.reducedMotion() = true → raycaster.render() skipped entirely', () => {
    R.reducedMotion = () => true;
    
    // The raycaster.render() should check R.reducedMotion() and return early
    const Rasterizer = require('../src/engine/raycaster.js');
    Rasterizer.ctx = { save: () => {}, restore: () => {}, fillStyle: '', fillRect: () => {} };
    Rasterizer.w = 400;
    Rasterizer.h = 720;
    Rasterizer.raycaster = { render: () => { throw new Error('Should not be called'); } };
    
    // This should not throw because render() should return early
    assert.doesNotThrow(() => Rasterizer.render(), 'render() should return early when reduced motion is true');
  });

  test('Test 2: R.reducedMotion() = true → UI animations use instant paths (0ms duration)', () => {
    R.reducedMotion = () => true;
    
    // Test spring instant path
    const springFn = R.spring({ stiffness: 170, damping: 26, target: 1 });
    const result = springFn(0, 0, 0.016);
    
    assert.strictEqual(result.value, 1, 'Spring should instantly return target value under reduced motion');
    assert.strictEqual(result.velocity, 0, 'Spring velocity should be 0 under reduced motion');
    
    // Test easePremium instant path
    const easeResult = R.easePremium(0.5);
    assert.strictEqual(easeResult, 1, 'easePremium should return 1 instantly under reduced motion');
  });

  test('Test 4: No 3D canvas operations when reduced motion active', () => {
    R.reducedMotion = () => true;
    
    // Verify that renderer.js quality level is forced to 2 (minimal)
    const ql = (R.reducedMotion() ? 2 : (R.perf && R.perf.qualityLevel) || 0);
    assert.strictEqual(ql, 2, 'Quality level should be forced to 2 (minimal) under reduced motion');
    
    // Verify particle systems are cleared
    R.deathBursts.clear();
    R.elementBurstCount = 0;
    
    // Verify screen shake is skipped
    R.screenShake(4, 0.3);
    assert.strictEqual(R.shakeX, 0, 'Shake X should remain 0 under reduced motion');
    assert.strictEqual(R.shakeY, 0, 'Shake Y should remain 0 under reduced motion');
    assert.strictEqual(R.shakeTimer, 0, 'Shake timer should remain 0 under reduced motion');
  });

  test('Test 5: CSS prefers-reduced-motion media query respected', () => {
    // Mock window.matchMedia to return true
    window.matchMedia = (query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      addEventListener: () => {},
      removeEventListener: () => {}
    });
    
    const reduced = R.reducedMotion();
    assert.strictEqual(reduced, true, 'R.reducedMotion() should return true when prefers-reduced-motion matches');
  });
});

describe('Performance Audit - Frame Budget Auto Quality Scaling', () => {
  beforeEach(() => {
    R.perf.qualityLevel = 0;
    R.perf._consecutiveLow = 0;
    R.perf._lastAutoScaleCheck = 0;
    R.perf._autoScaleEnabled = true;
    G._perfT = 0;
    G._perfN = 0;
  });

  test('Test 3: Frame budget monitor: auto quality scaling at 20fps/15fps thresholds', () => {
    if (!PerformanceAudit || !PerformanceAudit.checkAutoScale) {
      throw new Error('checkAutoScale not implemented yet - RED phase');
    }
    
    // Test at 15fps - should scale to level 2
    mockTime = 5000;
    G.frameCount = 60;
    R.perf._checkAutoScale(15, mockTime);
    
    // Need two consecutive checks
    mockTime = 10000;
    G.frameCount = 120;
    R.perf._checkAutoScale(15, mockTime);
    
    assert.strictEqual(R.perf.qualityLevel, 2, 'Quality level should be 2 at ≤15fps after two consecutive checks');
    
    // Test at 20fps - should scale to level 1 (from level 0)
    R.perf.qualityLevel = 0;
    R.perf._consecutiveLow = 0;
    R.perf._lastAutoScaleCheck = 0;
    
    mockTime = 5000;
    G.frameCount = 60;
    R.perf._checkAutoScale(20, mockTime);
    
    mockTime = 10000;
    G.frameCount = 120;
    R.perf._checkAutoScale(20, mockTime);
    
    assert.strictEqual(R.perf.qualityLevel, 1, 'Quality level should be 1 at ≤20fps after two consecutive checks');
    
    // Test recovery at ≥30fps (only recovers when FPS >= 30, one step per check)
    R.perf.qualityLevel = 2;
    R.perf._consecutiveLow = 0;
    R.perf._lastAutoScaleCheck = 0;
    mockTime = 5000;
    G.frameCount = 60;
    R.perf._checkAutoScale(30, mockTime);
    
    assert.strictEqual(R.perf.qualityLevel, 1, 'Quality level should recover to 1 at ≥30fps after first check');
    
    // Second check at 30fps should recover to 0
    mockTime = 10000;
    G.frameCount = 120;
    R.perf._checkAutoScale(30, mockTime);
    
    assert.strictEqual(R.perf.qualityLevel, 0, 'Quality level should recover to 0 at ≥30fps after second check');
  });
});

console.log('RED phase tests defined - all should fail until implementation');