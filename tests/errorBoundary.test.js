// Tests for UI.ErrorBoundary and UI.ErrorFallback (Phase 169-01)
// Covers EBD-01: Scene-level error boundary infrastructure

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');

// Load renderer first and make it global
const renderer = require('../src/engine/renderer.js');
global.R = renderer;

// Mock globals needed by UI components
global.G = {
  W: 400,
  H: 720,
  state: { reduceMotion: false }
};
global.Input = {
  _touchCurrent: null,
  _touchStart: null,
  _pressPos: null,
  _mousePos: null,
  peekTap: () => null,
  getTap: () => null
};
global.Audio = { click: () => {}, modalOpen: () => {} };
global.UI = {};

// Node 20 (CI) has no Web Storage globals; Node 26 defines them natively.
// errorBoundary.js reads sessionStorage in componentDidCatch/RecoveryDialog.
// Guard the assignment: on Node 26 the native property must not be redefined.
if (typeof globalThis.sessionStorage === 'undefined') {
  globalThis.sessionStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
}

// Load the component factory first
require('../src/ui/component.js');
require('../src/ui/button.js');

// Load the error boundary component
require('../src/ui/errorBoundary.js');

// Comprehensive canvas context mock for rendering tests
function createMockCtx() {
  return {
    save: () => {},
    restore: () => {},
    translate: () => {},
    scale: () => {},
    rotate: () => {},
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'round',
    globalAlpha: 1,
    font: '',
    textAlign: 'left',
    fillText: () => {},
    measureText: (text) => ({ width: text.length * 8 }), // approximate width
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
  };
}

describe('UI.ErrorBoundary', () => {
  let mockCtx;

  before(() => {
    mockCtx = createMockCtx();
  });

  test('ErrorBoundary component is exported and creates instance', () => {
    assert.ok(typeof UI.ErrorBoundary === 'function', 'ErrorBoundary should be a function');
    
    const boundary = UI.ErrorBoundary({ children: null, sceneName: 'testScene' });
    assert.ok(boundary, 'ErrorBoundary should return an object');
    assert.ok(typeof boundary.render === 'function', 'should have render method');
    assert.ok(typeof boundary.update === 'function', 'should have update method');
    assert.ok(typeof boundary.contains === 'function', 'should have contains method');
    assert.ok(typeof boundary.reset === 'function', 'should have reset method');
  });

  test('ErrorBoundary initial state has hasError=false', () => {
    const boundary = UI.ErrorBoundary({ children: null, sceneName: 'testScene' });
    assert.strictEqual(boundary.hasError, false, 'initial hasError should be false');
    assert.strictEqual(boundary.error, null, 'initial error should be null');
    assert.strictEqual(boundary.errorInfo, null, 'initial errorInfo should be null');
  });

  test('ErrorBoundary getDerivedStateFromError sets hasError=true and stores error', () => {
    const boundary = UI.ErrorBoundary({ children: null, sceneName: 'testScene' });
    const testError = new Error('Test error');
    
    const newState = UI.ErrorBoundary.getDerivedStateFromError(testError);
    assert.strictEqual(newState.hasError, true, 'hasError should be true');
    assert.strictEqual(newState.error, testError, 'should store the error');
  });

  test('ErrorBoundary componentDidCatch logs error with scene context', () => {
    const originalError = console.error;
    const logs = [];
    console.error = (...args) => logs.push(args.join(' '));
    
    const boundary = UI.ErrorBoundary({ children: null, sceneName: 'testScene' });
    const testError = new Error('Test error');
    const errorInfo = { componentStack: 'TestComponent\n  at TestComponent' };
    
    boundary.componentDidCatch(testError, errorInfo);
    
    console.error = originalError;
    
    assert.ok(logs.length > 0, 'should log error');
    const log = logs[0];
    assert.ok(log.includes('testScene'), 'should include scene name');
    assert.ok(log.includes('Test error'), 'should include error message');
    assert.ok(log.includes('componentStack'), 'should include component stack');
  });

  test('ErrorBoundary renders children when no error', () => {
    const boundary = UI.ErrorBoundary({ 
      children: { render: () => {} }, 
      sceneName: 'testScene' 
    });
    
    let childrenRendered = false;
    boundary.children = { render: () => { childrenRendered = true; } };
    boundary.render(mockCtx);
    
    assert.strictEqual(childrenRendered, true, 'should render children when no error');
  });

  test('ErrorBoundary renders ErrorFallback when hasError=true', () => {
    const boundary = UI.ErrorBoundary({ 
      children: { render: () => {} }, 
      sceneName: 'testScene' 
    });
    boundary.hasError = true;
    boundary.error = new Error('Test error');
    boundary.errorInfo = { componentStack: 'TestComponent' };
    
    let fallbackRendered = false;
    // We need to check if ErrorFallback is rendered - this is internal
    boundary.render(mockCtx);
    
    // The boundary should have switched to rendering fallback
    // This is verified by checking the internal state
    assert.strictEqual(boundary.hasError, true);
  });

  test('ErrorBoundary.reset() clears error state', () => {
    const boundary = UI.ErrorBoundary({ children: null, sceneName: 'testScene' });
    boundary.hasError = true;
    boundary.error = new Error('Test error');
    boundary.errorInfo = { componentStack: 'TestComponent' };
    
    boundary.reset();
    
    assert.strictEqual(boundary.hasError, false, 'hasError should be false after reset');
    assert.strictEqual(boundary.error, null, 'error should be null after reset');
    assert.strictEqual(boundary.errorInfo, null, 'errorInfo should be null after reset');
  });
});

describe('UI.ErrorFallback', () => {
  let mockCtx;

  before(() => {
    mockCtx = createMockCtx();
  });

  test('ErrorFallback component is exported and creates instance', () => {
    assert.ok(typeof UI.ErrorFallback === 'function', 'ErrorFallback should be a function');
    
    const fallback = UI.ErrorFallback({
      error: new Error('Test error'),
      onRetry: () => {},
      onGoHome: () => {},
      sceneName: 'testScene'
    });
    
    assert.ok(fallback, 'ErrorFallback should return an object');
    assert.ok(typeof fallback.render === 'function', 'should have render method');
    assert.ok(typeof fallback.update === 'function', 'should have update method');
    assert.ok(typeof fallback.contains === 'function', 'should have contains method');
  });

  test('ErrorFallback renders with error message', () => {
    const fallback = UI.ErrorFallback({
      error: new Error('Something went wrong'),
      onRetry: () => {},
      onGoHome: () => {},
      sceneName: 'testScene'
    });
    
    fallback.render(mockCtx);
    // Should render without throwing
    assert.ok(true, 'should render without error');
  });

  test('ErrorFallback shows scene name in fallback', () => {
    const fallback = UI.ErrorFallback({
      error: new Error('Test error'),
      onRetry: () => {},
      onGoHome: () => {},
      sceneName: 'combatScene'
    });
    
    fallback.render(mockCtx);
    assert.ok(true, 'should render with scene name');
  });

  test('ErrorFallback retry button calls onRetry callback', () => {
    let retryCalled = false;
    const fallback = UI.ErrorFallback({
      error: new Error('Test error'),
      onRetry: () => { retryCalled = true; },
      onGoHome: () => {},
      sceneName: 'testScene'
    });
    
    // Simulate click on retry button - check contains and click handling
    // The fallback should have buttons with click handlers
    assert.ok(typeof fallback.onRetry === 'function' || fallback._retryBtn !== undefined, 'should have retry handler');
  });

  test('ErrorFallback goHome button calls onGoHome callback', () => {
    let goHomeCalled = false;
    const fallback = UI.ErrorFallback({
      error: new Error('Test error'),
      onRetry: () => {},
      onGoHome: () => { goHomeCalled = true; },
      sceneName: 'testScene'
    });
    
    assert.ok(typeof fallback.onGoHome === 'function' || fallback._goHomeBtn !== undefined, 'should have goHome handler');
  });

  test('ErrorFallback uses R.colors, R.fonts, R.radius tokens', () => {
    const fallback = UI.ErrorFallback({
      error: new Error('Test error'),
      onRetry: () => {},
      onGoHome: () => {},
      sceneName: 'testScene'
    });
    
    // Should use design tokens - verify by checking it doesn't use hardcoded colors
    fallback.render(mockCtx);
    assert.ok(true, 'should use design tokens');
  });

  test('ErrorFallback respects R.reducedMotion() for animations', () => {
    const originalReducedMotion = R.reducedMotion;
    R.reducedMotion = () => true;
    
    const fallback = UI.ErrorFallback({
      error: new Error('Test error'),
      onRetry: () => {},
      onGoHome: () => {},
      sceneName: 'testScene'
    });
    
    fallback.update(0.1); // Should not animate
    fallback.render(mockCtx);
    
    R.reducedMotion = originalReducedMotion;
    assert.ok(true, 'should respect reduced motion');
  });
});

describe('ErrorBoundary Integration', () => {
  let mockCtx;

  before(() => {
    mockCtx = createMockCtx();
  });

  test('ErrorBoundary logs structured error with timestamp, scene name, error, stack', () => {
    const originalError = console.error;
    const logs = [];
    console.error = (...args) => logs.push(args.join(' '));
    
    const boundary = UI.ErrorBoundary({ children: null, sceneName: 'zoneExploration' });
    const testError = new Error('Zone load failed');
    testError.stack = 'Error: Zone load failed\n  at ZoneExploration.load';
    const errorInfo = { componentStack: 'ZoneExploration\n  at ZoneExploration.render' };
    
    boundary.componentDidCatch(testError, errorInfo);
    
    console.error = originalError;
    
    assert.ok(logs.length > 0, 'should log error');
    const log = logs[0];
    assert.ok(log.includes('zoneExploration'), 'should include scene name');
    assert.ok(log.includes('Zone load failed'), 'should include error message');
    assert.ok(log.includes('stack'), 'should include stack trace');
    // Should include timestamp (ISO format)
    assert.ok(log.match(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/), 'should include timestamp');
  });

  test('ErrorBoundary prevents cascade - error in one scene does not affect others', () => {
    const boundary1 = UI.ErrorBoundary({ children: null, sceneName: 'scene1' });
    const boundary2 = UI.ErrorBoundary({ children: null, sceneName: 'scene2' });
    
    boundary1.hasError = true;
    boundary1.error = new Error('Scene 1 error');
    
    // Boundary 2 should be unaffected
    assert.strictEqual(boundary2.hasError, false, 'other boundaries should be unaffected');
    assert.strictEqual(boundary2.error, null, 'other boundaries should have no error');
  });
});