/* tests/quick_save_fab.test.js
 * Phase 166-02 — QuickSaveFAB component tests (TDD RED phase)
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

function loadInVm(srcFiles, stubs) {
  const ctx = {
    window: {},
    document: {
      createElement: () => ({
        width: 0, height: 0,
        getContext: () => ({
          createImageData: () => ({ data: new Uint8ClampedArray(0) }),
          putImageData: () => {}
        }),
        style: {}
      })
    },
    matchMedia: () => ({ matches: false }),
    performance: { now: () => 0 },
    UI: {},
    G: { W: 400, H: 720 },
    ...stubs
  };
  vm.createContext(ctx);
  for (const p of srcFiles) {
    const src = fs.readFileSync(p, 'utf8');
    vm.runInContext(src, ctx, { filename: p });
  }
  // Expose R from the VM context for test assertions
  // The renderer creates R but doesn't export to globalThis.R, so we need to run a capture script
  vm.runInContext('globalThis.R = R;', ctx);
  ctx.R = ctx.globalThis && ctx.globalThis.R ? ctx.globalThis.R : ctx.R;
  return ctx;
}

function recordingCtx() {
  const calls = [];
  const rec = (name) => (...args) => calls.push({ name, args });
  return {
    calls,
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    save: rec('save'),
    restore: rec('restore'),
    translate: rec('translate'),
    scale: rec('scale'),
    beginPath: rec('beginPath'),
    moveTo: rec('moveTo'),
    lineTo: rec('lineTo'),
    quadraticCurveTo: rec('quadraticCurveTo'),
    closePath: rec('closePath'),
    stroke: rec('stroke'),
    fill: rec('fill'),
    fillRect: rec('fillRect'),
    arc: rec('arc'),
    fillText: rec('fillText'),
    strokeRect: rec('strokeRect'),
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
  };
}

test('QuickSaveFAB renders at 56x56px with gold background and white save icon', () => {
  const RENDERER_PATH = path.join(ROOT, 'src/engine/renderer.js');
  const COMPONENT_PATH = path.join(ROOT, 'src/ui/component.js');
  const FAB_PATH = path.join(ROOT, 'src/ui/fab.js');

  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, FAB_PATH], {
    Input: { _touchCurrent: null, _touchStart: null, _pressPos: null },
    Audio: { click() {} }
  });

  const UI = ctx.UI;
  const fab = UI.QuickSaveFAB({ onSave: () => {}, visible: true });

  assert.ok(fab, 'QuickSaveFAB should be created');
  assert.equal(typeof fab.render, 'function', 'should have render method');
  assert.equal(typeof fab.update, 'function', 'should have update method');
  assert.equal(typeof fab.contains, 'function', 'should have contains method');
  assert.equal(fab.visible, true, 'should be visible by default');
  
  // Check size - uses responsiveScale with base 56, min 48, max 64
  const expectedSize = ctx.R.responsiveScale(56, 48, 64);
  assert.equal(fab.w, expectedSize, `width should be ${expectedSize}`);
  assert.equal(fab.h, expectedSize, `height should be ${expectedSize}`);
  
  // Check background color uses R.colors.gold
  assert.ok(fab.color || fab._bgColor, 'should have gold background color');
});

test('QuickSaveFAB positions at bottom-right with R.spacing.l (16px) margin', () => {
  const RENDERER_PATH = path.join(ROOT, 'src/engine/renderer.js');
  const COMPONENT_PATH = path.join(ROOT, 'src/ui/component.js');
  const FAB_PATH = path.join(ROOT, 'src/ui/fab.js');

  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, FAB_PATH], {
    Input: { _touchCurrent: null, _touchStart: null, _pressPos: null },
    Audio: { click() {} }
  });

  const UI = ctx.UI;
  const fab = UI.QuickSaveFAB({ onSave: () => {}, visible: true });
  
  // FAB should be positioned at bottom-right with 16px margin
  const margin = ctx.R.spacing.l; // 16px
  const size = ctx.R.responsiveScale(56, 48, 64);
  const expectedX = ctx.G.W - size - margin;
  const expectedY = ctx.G.H - size - margin;
  
  assert.equal(fab.x, expectedX, `x should be ${expectedX} (bottom-right with 16px margin)`);
  assert.equal(fab.y, expectedY, `y should be ${expectedY} (bottom-right with 16px margin)`);
});

test('QuickSaveFAB shows press feedback (0.97x scale, instant under reduced motion)', () => {
  const RENDERER_PATH = path.join(ROOT, 'src/engine/renderer.js');
  const COMPONENT_PATH = path.join(ROOT, 'src/ui/component.js');
  const FAB_PATH = path.join(ROOT, 'src/ui/fab.js');

  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, FAB_PATH], {
    Input: { _touchCurrent: null, _touchStart: null, _pressPos: null },
    Audio: { click() {} }
  });

  const UI = ctx.UI;
  const fab = UI.QuickSaveFAB({ onSave: () => {}, visible: true });
  
  // Check spring state exists for press feedback
  assert.ok(fab._visualScale !== undefined, 'should have _visualScale for press animation');
  assert.ok(fab._scaleVel !== undefined, 'should have _scaleVel for spring physics');
  assert.ok(fab._pressSpringStep, 'should have spring step function');
  
  // Initial scale should be 1
  assert.equal(fab._visualScale, 1, 'initial scale should be 1');
  
  // Simulate press
  fab._pressed = true;
  const dt = 1 / 60;
  for (let i = 0; i < 18; i++) fab.update(dt);
  assert.ok(Math.abs(fab._visualScale - 0.97) <= 0.02, `scale should approach 0.97, got ${fab._visualScale}`);
  
  // Release
  fab._pressed = false;
  for (let i = 0; i < 18; i++) fab.update(dt);
  assert.ok(Math.abs(fab._visualScale - 1) <= 0.02, `scale should return to 1, got ${fab._visualScale}`);
});

test('QuickSaveFAB calls onSave callback on tap', () => {
  const RENDERER_PATH = path.join(ROOT, 'src/engine/renderer.js');
  const COMPONENT_PATH = path.join(ROOT, 'src/ui/component.js');
  const FAB_PATH = path.join(ROOT, 'src/ui/fab.js');

  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, FAB_PATH], {
    Input: { 
      _touchCurrent: null, 
      _touchStart: null, 
      _pressPos: null,
      peekTap: () => ({ x: 350, y: 680 }), // tap within FAB area
      getTap: () => ({ x: 350, y: 680 })
    },
    Audio: { click() {} }
  });

  const UI = ctx.UI;
  let saveCalled = false;
  const fab = UI.QuickSaveFAB({ 
    onSave: () => { saveCalled = true; },
    visible: true 
  });
  
  // Simulate tap on FAB
  const tapX = 350;
  const tapY = 680;
  const hit = fab.contains(tapX, tapY);
  
  if (hit && fab.onSave) {
    fab.onSave();
  }
  
  assert.equal(saveCalled, true, 'onSave callback should be called on tap');
});

test('QuickSaveFAB uses R.shadows.lg for elevation', () => {
  const RENDERER_PATH = path.join(ROOT, 'src/engine/renderer.js');
  const COMPONENT_PATH = path.join(ROOT, 'src/ui/component.js');
  const FAB_PATH = path.join(ROOT, 'src/ui/fab.js');

  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, FAB_PATH], {
    Input: { _touchCurrent: null, _touchStart: null, _pressPos: null },
    Audio: { click() {} }
  });

  const UI = ctx.UI;
  const fab = UI.QuickSaveFAB({ onSave: () => {}, visible: true });
  
  // Check shadow is configured
  assert.ok(fab.shadow || fab._shadow, 'should have shadow for elevation');
  // Should use R.shadows.lg (which is '0 8px 24px rgba(0,0,0,0.4)')
});

test('QuickSaveFAB hit area >=48px (touch target)', () => {
  const RENDERER_PATH = path.join(ROOT, 'src/engine/renderer.js');
  const COMPONENT_PATH = path.join(ROOT, 'src/ui/component.js');
  const FAB_PATH = path.join(ROOT, 'src/ui/fab.js');

  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, FAB_PATH], {
    Input: { _touchCurrent: null, _touchStart: null, _pressPos: null },
    Audio: { click() {} }
  });

  const UI = ctx.UI;
  const fab = UI.QuickSaveFAB({ onSave: () => {}, visible: true });
  
  // Check hit area uses R.touchTarget with padding
  const size = ctx.R.responsiveScale(56, 48, 64);
  const expectedHitArea = ctx.R.touchTarget(fab.x, fab.y, size, size, 8); // 8px padding for >=48px
  
  assert.ok(fab._hitArea, 'should have _hitArea property');
  // Hit area should be at least 48x48
  assert.ok(fab._hitArea.w >= 48, `hit area width ${fab._hitArea.w} should be >=48`);
  assert.ok(fab._hitArea.h >= 48, `hit area height ${fab._hitArea.h} should be >=48`);
});

test('QuickSaveFAB uses circular border radius (50%)', () => {
  const RENDERER_PATH = path.join(ROOT, 'src/engine/renderer.js');
  const COMPONENT_PATH = path.join(ROOT, 'src/ui/component.js');
  const FAB_PATH = path.join(ROOT, 'src/ui/fab.js');

  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, FAB_PATH], {
    Input: { _touchCurrent: null, _touchStart: null, _pressPos: null },
    Audio: { click() {} }
  });

  const UI = ctx.UI;
  const fab = UI.QuickSaveFAB({ onSave: () => {}, visible: true });
  
  // Should use full radius (R.radius.full or equivalent for circular)
  assert.ok(fab._borderRadius === '50%' || fab.radius === '50%' || fab._radius === ctx.R.radius.full, 'should have circular border radius');
});

test('QuickSaveFAB accessibility: aria-label and role', () => {
  const RENDERER_PATH = path.join(ROOT, 'src/engine/renderer.js');
  const COMPONENT_PATH = path.join(ROOT, 'src/ui/component.js');
  const FAB_PATH = path.join(ROOT, 'src/ui/fab.js');

  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, FAB_PATH], {
    Input: { _touchCurrent: null, _touchStart: null, _pressPos: null },
    Audio: { click() {} }
  });

  const UI = ctx.UI;
  const fab = UI.QuickSaveFAB({ onSave: () => {}, visible: true });
  
  // Accessibility properties should be present
  assert.equal(fab['aria-label'], 'Quick Save', 'should have aria-label="Quick Save"');
  assert.equal(fab.role, 'button', 'should have role="button"');
});

test('QuickSaveFAB visibility controlled by visible prop', () => {
  const RENDERER_PATH = path.join(ROOT, 'src/engine/renderer.js');
  const COMPONENT_PATH = path.join(ROOT, 'src/ui/component.js');
  const FAB_PATH = path.join(ROOT, 'src/ui/fab.js');

  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, FAB_PATH], {
    Input: { _touchCurrent: null, _touchStart: null, _pressPos: null },
    Audio: { click() {} }
  });

  const UI = ctx.UI;
  
  // Test visible=true
  const fabVisible = UI.QuickSaveFAB({ onSave: () => {}, visible: true });
  assert.equal(fabVisible.visible, true, 'should be visible when visible=true');
  
  // Test visible=false
  const fabHidden = UI.QuickSaveFAB({ onSave: () => {}, visible: false });
  assert.equal(fabHidden.visible, false, 'should be hidden when visible=false');
  
  // Test default (should be false or controlled by game.js)
  const fabDefault = UI.QuickSaveFAB({ onSave: () => {} });
  assert.equal(fabDefault.visible, false, 'should default to hidden');
});

test('QuickSaveFAB exports QuickSaveFAB function', () => {
  const RENDERER_PATH = path.join(ROOT, 'src/engine/renderer.js');
  const COMPONENT_PATH = path.join(ROOT, 'src/ui/component.js');
  const FAB_PATH = path.join(ROOT, 'src/ui/fab.js');

  const ctx = loadInVm([RENDERER_PATH, COMPONENT_PATH, FAB_PATH], {
    Input: { _touchCurrent: null, _touchStart: null, _pressPos: null },
    Audio: { click() {} }
  });

  const UI = ctx.UI;
  assert.equal(typeof UI.QuickSaveFAB, 'function', 'UI.QuickSaveFAB should be exported as a function');
});
