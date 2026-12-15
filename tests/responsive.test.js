/* tests/responsive.test.js
 *
 * Phase 152-01 — Responsive Design Check (Plan 152-01):
 * Tests for fluid typography, viewport breakpoints, and responsive layout.
 *
 * Run: node --test tests/responsive.test.js
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const DESIGN_TOKENS_PATH = path.join(ROOT, 'src/ui/design-tokens.js');
const RENDERER_PATH = path.join(ROOT, 'src/engine/renderer.js');
const SCENE_HELPERS_PATH = path.join(ROOT, 'src/engine/scene-helpers.js');

function loadDesignTokens() {
  const src = fs.readFileSync(DESIGN_TOKENS_PATH, 'utf8');
  const context = { globalThis: {} };
  vm.createContext(context);
  vm.runInContext(src, context, { filename: 'design-tokens.js' });
  return context.globalThis.designTokens;
}

function loadRenderer(G) {
  const src = fs.readFileSync(RENDERER_PATH, 'utf8');
  const context = {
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
    G: G || { W: 400, H: 720 }
  };
  vm.createContext(context);
  vm.runInContext(src, context, { filename: 'renderer.js' });
  const R = vm.runInContext('R', context);
  return { R, context };
}

function loadSceneHelpers(R, G) {
  const src = fs.readFileSync(SCENE_HELPERS_PATH, 'utf8');
  const context = { R, G, UI: { Button: function() { return { onClick: function() {} }; }, MagneticBtn: function() { return { onClick: function() {}, update: function() {}, render: function() {}, setTrailingIcon: function() {} }; } }, Scene: {} };
  vm.createContext(context);
  vm.runInContext(src, context, { filename: 'scene-helpers.js' });
  return context.Scene;
}

const designTokens = loadDesignTokens();
const G = { W: 400, H: 720 };
const { R, context: rendererContext } = loadRenderer(G);

// Set up G in context for scene-helpers
rendererContext.G = G;
const Scene = loadSceneHelpers(R, G);

test('designTokens.fluidTypography exists and has required exports', () => {
  assert.ok(designTokens.fluidTypography, 'fluidTypography must exist');
  assert.strictEqual(typeof designTokens.fluidTypography.scale, 'function', 'scale must be a function');
  assert.strictEqual(typeof designTokens.fluidTypography.fontSize, 'function', 'fontSize must be a function');
  assert.strictEqual(typeof designTokens.fluidTypography.spacing, 'function', 'spacing must be a function');
});

test('fluidTypography.scale returns correct scale at breakpoints', () => {
  const ft = designTokens.fluidTypography;
  
  // At 400px width: base size (1.0x)
  assert.strictEqual(ft.scale(400), 1.0, 'scale at 400px must be 1.0');
  
  // At 720px width: 1.25x
  assert.strictEqual(ft.scale(720), 1.25, 'scale at 720px must be 1.25');
  
  // At 1024px width: 1.5x (capped at max)
  // Actually 1024 is between 720 (1.25) and 1440 (1.5), so interpolated
  const scale1024 = ft.scale(1024);
  assert.ok(scale1024 > 1.25 && scale1024 < 1.5, `scale at 1024px must be between 1.25 and 1.5, got ${scale1024}`);
  
  // At 1440px width: 1.5x (max)
  assert.strictEqual(ft.scale(1440), 1.5, 'scale at 1440px must be 1.5 (max)');
});

test('fluidTypography.scale interpolates smoothly at non-integer widths', () => {
  const ft = designTokens.fluidTypography;
  
  // At 540px: should be between 1.0 and 1.25
  const scale540 = ft.scale(540);
  assert.ok(scale540 > 1.0 && scale540 < 1.25, `scale at 540px must interpolate, got ${scale540}`);
  
  // At 600px: should be between 540 and 720 scales
  const scale600 = ft.scale(600);
  const scale540Val = ft.scale(540);
  const scale720Val = ft.scale(720);
  assert.ok(scale600 > scale540Val && scale600 < scale720Val, `scale at 600px must be between 540 and 720`);
  
  // Monotonic increase
  let prev = ft.scale(300);
  for (let w = 350; w <= 1500; w += 50) {
    const curr = ft.scale(w);
    assert.ok(curr >= prev, `scale must be monotonic: ${w}px=${curr} < ${w-50}px=${prev}`);
    prev = curr;
  }
});

test('fluidTypography.fontSize scales base size correctly', () => {
  const ft = designTokens.fluidTypography;
  
  // Base size 16px at 400px viewport = 16px
  assert.strictEqual(ft.fontSize(16, 400), 16);
  
  // Base size 16px at 720px viewport = 20px (16 * 1.25)
  assert.strictEqual(ft.fontSize(16, 720), 20);
  
  // Base size 14px at 540px viewport interpolated
  const fs540 = ft.fontSize(14, 540);
  assert.ok(fs540 > 14 && fs540 < 18, `fontSize at 540px must interpolate, got ${fs540}`);
});

test('fluidTypography.spacing scales spacing correctly', () => {
  const ft = designTokens.fluidTypography;
  
  // Base spacing 16px at 400px = 16px
  assert.strictEqual(ft.spacing(16, 400), 16);
  
  // Base spacing 16px at 720px = 20px (16 * 1.25)
  assert.strictEqual(ft.spacing(16, 720), 20);
  
  // Base spacing 8px at 540px interpolated
  const sp540 = ft.spacing(8, 540);
  assert.ok(sp540 > 8 && sp540 < 10, `spacing at 540px must interpolate, got ${sp540}`);
});

test('R.fluidScale returns correct scale factor', () => {
  // At 400px: 1.0
  rendererContext.G.W = 400;
  assert.strictEqual(R.fluidScale(), 1.0);
  
  // At 720px: 1.25
  rendererContext.G.W = 720;
  assert.strictEqual(R.fluidScale(), 1.25);
  
  // At 540px: interpolated
  rendererContext.G.W = 540;
  const scale540 = R.fluidScale();
  assert.ok(scale540 > 1.0 && scale540 < 1.25);
});

test('R.fluidFontSize scales font sizes correctly', () => {
  rendererContext.G.W = 400;
  assert.strictEqual(R.fluidFontSize(16), 16);
  
  rendererContext.G.W = 720;
  assert.strictEqual(R.fluidFontSize(16), 20);
  
  rendererContext.G.W = 540;
  const fs540 = R.fluidFontSize(14);
  assert.ok(fs540 > 14 && fs540 < 18);
});

test('R.fluidSpacing scales spacing correctly', () => {
  rendererContext.G.W = 400;
  assert.strictEqual(R.fluidSpacing(16), 16);
  
  rendererContext.G.W = 720;
  assert.strictEqual(R.fluidSpacing(16), 20);
  
  rendererContext.G.W = 540;
  const sp540 = R.fluidSpacing(8);
  assert.ok(sp540 > 8 && sp540 < 10);
});

test('R.fluidTypography returns scaled size for token', () => {
  rendererContext.G.W = 400;
  // token 'md' = 14px at base
  assert.strictEqual(R.fluidTypography('md'), 14);
  
  rendererContext.G.W = 720;
  // token 'md' = 14 * 1.25 = 17.5 -> 18
  assert.strictEqual(R.fluidTypography('md'), 18);
  
  rendererContext.G.W = 540;
  const fsMd = R.fluidTypography('md');
  assert.ok(fsMd > 14 && fsMd < 18);
});

test('Scene.responsive returns correct layout for portrait', () => {
  rendererContext.G.W = 400;
  rendererContext.G.H = 720;
  const r = Scene.responsive({ width: 400, height: 720 });
  
  assert.strictEqual(r.profile, 'portrait');
  assert.ok(r.safe.h > 0);
  assert.ok(r.header.h > 0);
  assert.ok(r.primary.h > 0);
  assert.ok(r.back.h > 0);
});

test('Scene.responsive returns correct layout for landscape', () => {
  rendererContext.G.W = 720;
  rendererContext.G.H = 400;
  const r = Scene.responsive({ width: 720, height: 400 });
  
  assert.ok(r.profile === 'landscape' || r.profile === 'tablet-land');
  assert.ok(r.safe.h > 0);
  assert.ok(r.header.h > 0);
  assert.ok(r.primary.h > 0);
  assert.ok(r.back.h > 0);
});

test('Scene.responsive returns tablet for 800x1000', () => {
  // 800x1000: shortDim=800 >= 600, w <= h -> tablet
  rendererContext.G.W = 800;
  rendererContext.G.H = 1000;
  const r = Scene.responsive({ width: 800, height: 1000 });
  
  assert.strictEqual(r.profile, 'tablet');
  assert.ok(r.safe.h > 0);
  assert.ok(r.header.h > 0);
  assert.ok(r.primary.h > 0);
  assert.ok(r.back.h > 0);
});

test('Scene.responsive returns tablet-land for 1440x900', () => {
  // 1440x900: shortDim=900 -> tablet-land (since shortDim >= 600 && shortDim <= 1024 and w > h)
  rendererContext.G.W = 1440;
  rendererContext.G.H = 900;
  const r = Scene.responsive({ width: 1440, height: 900 });
  
  assert.strictEqual(r.profile, 'tablet-land');
  assert.ok(r.safe.h > 0);
  assert.ok(r.header.h > 0);
  assert.ok(r.primary.h > 0);
  assert.ok(r.back.h > 0);
});

test('Scene.responsive returns correct layout for desktop card', () => {
  // 1024x768 is tablet-land, not desktop
  rendererContext.G.W = 1024;
  rendererContext.G.H = 768;
  const r = Scene.responsive({ width: 1024, height: 768 });
  
  assert.strictEqual(r.profile, 'tablet-land');
  assert.ok(r.safe.h > 0);
  assert.ok(r.header.h > 0);
  assert.ok(r.primary.h > 0);
  assert.ok(r.back.h > 0);
});

test('R.responsiveScale works with fluid typography', () => {
  rendererContext.G.W = 400;
  rendererContext.G.H = 720;
  assert.strictEqual(R.responsiveScale(16, 12, 24), 16);
  
  rendererContext.G.W = 720;
  rendererContext.G.H = 400;
  // Landscape: scale = H / 720 = 400 / 720 = 0.555...
  // 16 * 0.555 = 8.88 -> clamped to min 12
  assert.strictEqual(R.responsiveScale(16, 12, 24), 12);
});

test('Touch targets remain >= 48px at all viewport sizes', () => {
  // Test R.touchTarget helper
  const target = R.touchTarget(100, 100, 40, 40, 4);
  assert.ok(target.w >= 48, `touch target width ${target.w} must be >= 48px`);
  assert.ok(target.h >= 48, `touch target height ${target.h} must be >= 48px`);
  
  // Test with smaller visual button
  const smallTarget = R.touchTarget(100, 100, 32, 32, 8);
  assert.ok(smallTarget.w >= 48, `small touch target width ${smallTarget.w} must be >= 48px`);
  assert.ok(smallTarget.h >= 48, `small touch target height ${smallTarget.h} must be >= 48px`);
});

test('R.touchHit correctly detects hits within expanded bounds', () => {
  const target = R.touchTarget(100, 100, 40, 40, 4); // expanded to 48x48 at 96,96
  
  // Inside expanded bounds
  assert.strictEqual(R.touchHit(target, 100, 100), true);
  assert.strictEqual(R.touchHit(target, 96, 96), true); // top-left corner
  assert.strictEqual(R.touchHit(target, 144, 144), true); // bottom-right corner
  
  // Outside expanded bounds
  assert.strictEqual(R.touchHit(target, 95, 100), false);
  assert.strictEqual(R.touchHit(target, 100, 95), false);
  assert.strictEqual(R.touchHit(target, 145, 100), false);
});

test('renderer.js exports fluidTypography functions', () => {
  const src = fs.readFileSync(RENDERER_PATH, 'utf8');
  
  // Check that fluid typography functions are present
  assert.match(src, /R\.fluidScale\s*=/);
  assert.match(src, /R\.fluidFontSize\s*=/);
  assert.match(src, /R\.fluidSpacing\s*=/);
  assert.match(src, /R\.fluidTypography\s*=/);
  assert.match(src, /fluidTypography/);
});

test('design-tokens.js exports fluidTypography with correct breakpoints', () => {
  const src = fs.readFileSync(DESIGN_TOKENS_PATH, 'utf8');
  
  assert.match(src, /fluidTypography/);
  assert.match(src, /scaleBreakpoints/);
  assert.match(src, /width:\s*400/);
  assert.match(src, /width:\s*720/);
  assert.match(src, /width:\s*1024/);
  assert.match(src, /width:\s*1440/);
});
