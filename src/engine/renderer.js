/**
 * Renderer Module — Re-exports design tokens for backward compatibility
 * and provides rendering primitives, utilities, and effects.
 * 
 * The R object merges designTokens (from design-tokens.js) with
 * renderer-specific utilities. All token references should come from
 * designTokens via this merged object.
 */

// Complete fallback tokens for test environments where design-tokens.js isn't loaded
// This mirrors the flat structure of the original R.colors object
const fallbackTokens = {
  colors: {
    // Core palette (flat for backward compatibility)
    bg: '#0a0a1a', bg2: '#15152a', panel: '#1a1a30', panelLight: '#2a2a45',
    orange: '#e8a030', orangeLight: '#f0c060', orangeDark: '#b07020',
    blue: '#56627f', blueLight: '#9aa8bf', blueDark: '#2d3552',
    gold: '#e8a030', goldLight: '#f0c060', goldDark: '#b07020',
    red: '#c83030', green: '#6b9b86', white: '#e8e0d0',
    hp: '#c83030', mp: '#7e8da9', exp: '#6b9b86',
    text: '#e8e0d0', textDim: '#98a0b8', textDark: '#6a7088',
    btn: '#1a2040', btnHover: '#252555', btnGold: '#e8a030', btnRed: '#a03030',
    highlight: '#e8a030',
    indian: { saffron: '#e8a030', crimson: '#c83030', gold: '#e8a030',
              peacock: '#2080a0', lotus: '#e8a0a0', sandal: '#d0b080' },
    // Semantic tokens for premium theming
    surface: '#15182b',
    surfaceElevated: '#202541',
    surfaceGlass: 'rgba(21,24,43,0.92)',
    surfaceObsidian: '#0d1020',
    surfaceIndigo: '#252b49',
    activity: '#425d5b',
    activityMuted: '#35445a',
    borderHairline: 'rgba(232,160,48,0.12)',
    borderFocus: 'rgba(232,160,48,0.6)',
    accent: '#e8a030',
    accentMuted: 'rgba(232,160,48,0.15)',
    subtleWhite: 'rgba(255,255,255,0.08)',
    hpBarBackground: 'rgba(48,200,48,0.2)',
    damageBarBackground: 'rgba(200,48,48,0.2)',
    overlayDark: 'rgba(0,0,0,0.6)',
    overlayMuted: 'rgba(0,0,0,0.4)',
    overlayMedium: 'rgba(0,0,0,0.5)',
    goldMuted: 'rgba(232,160,48,0.25)',
    textPrimary: '#e8e0d0',
    textSecondary: '#98a0b8',
    textMuted: '#6a7088',
    info: '#9aa8bf',
    overlay: 'rgba(0,0,0,0.6)',
    insetHighlight: 'rgba(255,255,255,0.10)',
    insetShade: 'rgba(0,0,0,0.30)',
    disabled: 'rgba(120,120,140,0.5)',
    hairline: 'rgba(255,255,255,0.08)',
    shadow: 'rgba(0,0,0,0.40)',
    shadowSm: 'rgba(0,0,0,0.20)',
    shadowLg: 'rgba(0,0,0,0.60)',
    focus: 'rgba(232,160,48,0.6)',
    success: 'rgba(76,200,48,0.9)',
    warning: 'rgba(232,160,48,0.9)',
    danger: 'rgba(200,48,48,0.9)',
    elements: {
      fire:      { primary: '#ff6020', secondary: '#ff9040' },
      ice:       { primary: '#a0e0ff', secondary: '#d0f0ff' },
      lightning: { primary: '#c0c0ff', secondary: '#ffffff' },
      dark:      { primary: '#8040ff', secondary: '#402060' },
      holy:      { primary: '#e8e0d0', secondary: '#f0c060' },
      default:   { primary: '#e8a030', secondary: '#f0c060' }
    }
  },
  spacing: { xs: 4, s: 8, m: 16, l: 24, xl: 32, xxl: 48, xxxl: 64 },
  radius: { xs: 3, s: 5, m: 8, l: 10 },
  typography: {
    families: { display: '"PP Editorial New", Georgia, serif', sans: '"Geist", -apple-system, BlinkMacSystemFont, sans-serif', mono: '"Geist Mono", monospace' },
    scale: { display: 36, displayLg: 30, displayMd: 24, displaySm: 18, xl: 20, lg: 16, md: 14, sm: 12, xs: 10, mono: 12, tabular: 14 },
    fluidScale: { base: 1, min: 0.75, max: 1.5 },
    accessibilityScale: { base: 1, steps: [1, 1.15, 1.3] }
  },
  shadows: { sm: '0 1px 2px rgba(0,0,0,0.2)', md: '0 4px 8px rgba(0,0,0,0.3)', lg: '0 8px 24px rgba(0,0,0,0.4)', xl: '0 16px 48px rgba(0,0,0,0.5)', focus: '0 0 0 2px rgba(232,160,48,0.6)' },
  transitions: { fast: 150, normal: 250, slow: 400, spring: { stiffness: 300, damping: 24, mass: 1 }, premium: function(t) { return t * t * (3 - 2 * t); } },
  zIndex: { base: 0, dropdown: 100, modal: 200, toast: 300, tooltip: 400, loading: 500 },
  breakpoints: { phone: 400, phoneLand: 720, tablet: 768, desktop: 1024, wide: 1440 }
};

// Load design tokens from centralized module (browser + Node)
// designTokens is loaded via design-tokens.js script tag in browser (globalThis.designTokens)
// In Node, require it. Use a different binding name to avoid conflict with
// the global `designTokens` declared by design-tokens.js script.
const designTokens_ = (typeof globalThis !== 'undefined' && globalThis.designTokens) 
  ? globalThis.designTokens 
  : (typeof module !== 'undefined' && module.exports && require) 
    ? require('../ui/design-tokens.js') 
    : fallbackTokens;

// Fluid typography helpers (from designTokens.fluidTypography)
const fluidTypography = (designTokens_ && designTokens_.fluidTypography) 
  ? designTokens_.fluidTypography 
  : {
      baseViewport: 400,
      minScale: 0.75,
      maxScale: 1.5,
      scaleBreakpoints: [
        { width: 400, scale: 1.0 },
        { width: 540, scale: 1.125 },
        { width: 720, scale: 1.25 },
        { width: 1024, scale: 1.375 },
        { width: 1440, scale: 1.5 }
      ],
      scale: function(viewportWidth) {
        const w = Math.max(1, Number(viewportWidth) || this.baseViewport);
        const bp = this.scaleBreakpoints;
        if (w <= bp[0].width) return bp[0].scale;
        if (w >= bp[bp.length - 1].width) return this.maxScale;
        for (let i = 0; i < bp.length - 1; i++) {
          if (w >= bp[i].width && w <= bp[i + 1].width) {
            const t = (w - bp[i].width) / (bp[i + 1].width - bp[i].width);
            return bp[i].scale + t * (bp[i + 1].scale - bp[i].scale);
          }
        }
        return this.maxScale;
      },
      fontSize: function(baseSize, viewportWidth) {
        return Math.round(baseSize * this.scale(viewportWidth));
      },
      spacing: function(baseSpacing, viewportWidth) {
        return Math.round(baseSpacing * this.scale(viewportWidth));
      }
    };

// Create flat fonts object for backward compatibility (code expects R.fonts.lg, R.fonts.md, etc.)
const flatFonts = (designTokens_.typography && designTokens_.typography.scale) 
  ? Object.fromEntries(Object.entries(designTokens_.typography.scale).map(([k, v]) => [k, `${v}px ${designTokens_.typography.families.sans}`]))
  : { display: '36px "PP Editorial New", Georgia, serif', displayLg: '30px "PP Editorial New", Georgia, serif', displayMd: '24px "PP Editorial New", Georgia, serif', displaySm: '18px "PP Editorial New", Georgia, serif', xl: '20px "Geist", -apple-system, BlinkMacSystemFont, sans-serif', lg: '16px "Geist", -apple-system, BlinkMacSystemFont, sans-serif', md: '14px "Geist", -apple-system, BlinkMacSystemFont, sans-serif', sm: '12px "Geist", -apple-system, BlinkMacSystemFont, sans-serif', xs: '10px "Geist", -apple-system, BlinkMacSystemFont, sans-serif', mono: '12px "Geist Mono", monospace', tabular: '14px "Geist", -apple-system, BlinkMacSystemFont, sans-serif' };

const R = {
  // Spread all design tokens into R for backward compatibility
  ...designTokens_,
  // Flatten legacy colors into top-level colors for backward compatibility (R.colors.bg, etc.)
  colors: {
    ...designTokens_.colors,
    ...designTokens_.colors.legacy,
  },
  // Override with flat fonts for backward compatibility
  fonts: flatFonts,

  // Existing utilities that are not tokens (rendering primitives, effects, etc.)

  // Noise/grain overlay for editorial luxury feel
  noiseCanvas: null,
  initNoise: function() {
    const canvas = document.createElement('canvas');
    canvas.width = 400; canvas.height = 720;
    const ctx = canvas.getContext('2d');
    const imgData = ctx.createImageData(400, 720);
    for (let i = 0; i < imgData.data.length; i += 4) {
      const val = Math.random() * 255;
      imgData.data[i] = val; imgData.data[i+1] = val; imgData.data[i+2] = val; imgData.data[i+3] = 12;
    }
    ctx.putImageData(imgData, 0, 0);
    this.noiseCanvas = canvas;
  },
  renderNoise: function(ctx) {
    if (!this.noiseCanvas) this.initNoise();
    ctx.save();
    ctx.globalAlpha = 0.03;
    ctx.drawImage(this.noiseCanvas, 0, 0);
    ctx.restore();
  },

  // Global reduced motion check — null-safe: works with or without G/window.
  reducedMotion: function() {
    var stateReduced = false;
    try {
      if (typeof G !== 'undefined' && G && G.state && G.state.reduceMotion) stateReduced = true;
    } catch (e) { /* G or G.state may be undefined in Node tests */ }
    var mediaReduced = false;
    try {
      var w = (typeof window !== 'undefined') ? window : (typeof globalThis !== 'undefined' ? globalThis : null);
      if (w && typeof w.matchMedia === 'function') {
        mediaReduced = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
      }
    } catch (e) { /* matchMedia unavailable */ }
    return stateReduced || mediaReduced;
  }
};

R.reducedMotion.watch = function(cb) {
  if (typeof cb !== 'function') return function() {};
  var w = (typeof window !== 'undefined') ? window : (typeof globalThis !== 'undefined' ? globalThis : null);
  var handler = function(e) { cb(e.matches); };
  if (w && w.matchMedia) {
    var mq = w.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener('change', handler);
    return function() { mq.removeEventListener('change', handler); };
  }
  return function() {};
};

// Manual quality level override (for testing). Clamped to 0-2.
// R.reducedMotion() forces level 2 regardless of this setting.
R.setQualityLevel = function(level) {
  if (R.perf) {
    var lvl = Math.max(0, Math.min(2, Math.floor(level)));
    R.perf.qualityLevel = lvl;
    R.perf._consecutiveLow = 0; // Reset hysteresis
  }
};

R.rect = function(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
};

R.roundRect = function(ctx, x, y, w, h, r, color) {
  if (w <= 0 || h <= 0) return;
  r = Math.min(r, w / 2, h / 2);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
ctx.closePath();
ctx.fill();
};

R.focusRing = function(ctx, x, y, w, h, opts = {}) {
  // WCAG 2.2 focus indicator: ≥2px thick, contrasting color, ≥1px offset,
  // adjacent to the element boundary. Uses R.colors.focus (WCAG AA vs surface).
  const r = opts.radius || R.radius.s;
  const offset = opts.offset || 2;
  const thickness = opts.thickness || 2;
  const gap = opts.gap || 2;
  const outerR = r + offset + gap;
  const innerR = Math.max(0, r - gap);
  ctx.save();
  ctx.strokeStyle = opts.color || R.colors.focus;
  ctx.lineWidth = thickness;
  ctx.beginPath();
  ctx.moveTo(x - offset - gap + outerR, y - offset - gap);
  ctx.lineTo(x + w + offset + gap - outerR, y - offset - gap);
  ctx.quadraticCurveTo(x + w + offset + gap, y - offset - gap, x + w + offset + gap, y - offset - gap + outerR);
  ctx.lineTo(x + w + offset + gap, y + h + offset + gap - outerR);
  ctx.quadraticCurveTo(x + w + offset + gap, y + h + offset + gap, x + w + offset + gap - outerR, y + h + offset + gap);
  ctx.lineTo(x - offset - gap + outerR, y + h + offset + gap);
  ctx.quadraticCurveTo(x - offset - gap, y + h + offset + gap, x - offset - gap, y + h + offset + gap - outerR);
  ctx.lineTo(x - offset - gap, y - offset - gap + outerR);
  ctx.quadraticCurveTo(x - offset - gap, y - offset - gap, x - offset - gap + outerR, y - offset - gap);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
};

// Phase 98 — Touch target helper for ≥48px accessible touch areas.
// Returns a hit-test object with x, y, w, h properties expanded by padding
// (default 4px) so small visual buttons still meet accessibility minimums.
R.touchTarget = function(x, y, w, h, padding) {
  var pad = padding == null ? 4 : padding;
  return {
    x: Math.floor(x - pad),
    y: Math.floor(y - pad),
    w: Math.floor(w + pad * 2),
    h: Math.floor(h + pad * 2)
  };
};

// Hit-test a point against a touch target object (from R.touchTarget or similar).
// Returns true when (px, py) falls inside the target's expanded bounds.
R.touchHit = function(target, px, py) {
  if (!target) return false;
  return px >= target.x && px <= target.x + target.w &&
         py >= target.y && py <= target.y + target.h;
};

// Phase 46 — renderer primitives foundation.

// Rounded-rect outline (stroke only). 0.5px offset keeps 1px hairlines crisp.
R.strokeRoundRect = function(ctx, x, y, w, h, r, color, lineWidth) {
  if (!ctx) return;
  lineWidth = Math.max(0.5, lineWidth || 1);
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  var sx = Math.round(x) + 0.5, sy = Math.round(y) + 0.5;
  ctx.beginPath();
  ctx.moveTo(sx + r, sy);
  ctx.lineTo(sx + w - r, sy);
  ctx.quadraticCurveTo(sx + w, sy, sx + w, sy + r);
  ctx.lineTo(sx + w, sy + h - r);
  ctx.quadraticCurveTo(sx + w, sy + h, sx + w - r, sy + h);
  ctx.lineTo(sx + r, sy + h);
  ctx.quadraticCurveTo(sx, sy + h, sx, sy + h - r);
  ctx.lineTo(sx, sy + r);
  ctx.quadraticCurveTo(sx, sy, sx + r, sy);
  ctx.closePath();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
};

// Nested enclosures ("Doppelrand"): outer shell + inset core with top highlight.
R.doubleBezel = function(ctx, x, y, w, h, opts) {
  if (!ctx) return;
  opts = opts || {};
  var radius = opts.radius || R.radius.l;
  var inset = (opts.inset === undefined || opts.inset === null) ? 6 : opts.inset;
  var coreRadius = Math.max(0, radius - inset);
  var coreX = x + inset, coreY = y + inset;
  var coreW = w - inset * 2, coreH = h - inset * 2;

  // Outer shell: fill + hairline stroke (always drawn).
  R.roundRect(ctx, x, y, w, h, radius, opts.shellFill || R.colors.surfaceElevated);
  R.strokeRoundRect(ctx, x, y, w, h, radius, opts.shellStroke || R.colors.hairline, 1);

  // Inner core and highlight only if core has positive dimensions.
  if (coreW <= 0 || coreH <= 0) return;

  // Inner core.
  R.roundRect(ctx, coreX, coreY, coreW, coreH, coreRadius, opts.coreFill || R.colors.surface);
  // 1px top inset highlight strip across the core's top edge.
  // Support both opts.insetHighlight (new) and opts.coreHighlight (legacy) for the highlight color.
  var highlightColor = opts.insetHighlight || opts.coreHighlight || R.colors.insetHighlight;
  var stripH = Math.min(1, coreH);
  R.roundRect(ctx, coreX + 1, coreY, Math.max(0, coreW - 2), stripH, stripH, highlightColor);
};

// Smoothstep approximation of cubic-bezier(0.32,0.72,0,1) — pure, clamps to [0,1].
// Reduced motion: returns 1 instantly for any t > 0.
R.easePremium = function(t) {
  if (R.reducedMotion && R.reducedMotion()) return 1;
  if (typeof t !== 'number' || Number.isNaN(t)) t = 0;
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
};

// Inverse of easePremium: given progress p in [0,1], returns t in [0,1].
// Uses binary search with ~0.001 accuracy (20 iterations).
R.easePremiumInv = function(p) {
  if (typeof p !== 'number' || Number.isNaN(p)) return 0;
  p = Math.max(0, Math.min(1, p));
  var lo = 0, hi = 1, mid;
  for (var i = 0; i < 20; i++) {
    mid = (lo + hi) * 0.5;
    var val = mid * mid * (3 - 2 * mid);
    if (val < p) lo = mid;
    else hi = mid;
  }
  return (lo + hi) * 0.5;
};

// Critically-damped spring factory — pure, no state.
// Reduced motion: returns a function that instantly returns {value: target, velocity: 0}.
R.spring = function(config) {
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
};

// Step alias for cleaner caller code: springState = R.spring.step(springState, dt)
// Expects springState to have { value, velocity, _springFn, _reduced } where _springFn is from R.spring(config).
// Mutates and returns the same state object for chaining.
// Reduced motion: if _reduced flag is set, instantly snap to target.
R.spring.step = function(springState, dt) {
  if (!springState || typeof springState !== 'object') return { value: 0, velocity: 0 };
  var fn = springState._springFn;
  if (typeof fn !== 'function') return { value: springState.value || 0, velocity: springState.velocity || 0 };
  // Reduced motion instant path: if _reduced flag is set on springState, snap to target
  if (springState._reduced) {
    // The spring function created under reduced motion already returns target, but we also
    // snap velocity to 0 for safety.
    var r = fn(springState.value, springState.velocity, dt);
    springState.value = r.value;
    springState.velocity = 0;
    return springState;
  }
  var r = fn(springState.value, springState.velocity, dt);
  springState.value = r.value;
  springState.velocity = r.velocity;
  return springState;
};

// Spring configuration registry — centralized, versioned spring parameters.
// Replace inline R.spring({...}) with R.spring(R.springConfigs.<name>).
R.springConfigs = {
  buttonPress: { stiffness: 300, damping: 24, target: 0.97 },
  iconPress: { stiffness: 300, damping: 24, target: 1.05 },
  panelEnter: { stiffness: 300, damping: 24, target: 1 },
  modalOverlay: { stiffness: 300, damping: 24, target: 1 },
  modalButton: { stiffness: 300, damping: 24, target: 1, delay: 40 },
  revealStagger: { stiffness: 300, damping: 24, target: 1, delay: 40 },
  sceneEnter: { stiffness: 300, damping: 24, target: 1, duration: 400 }
};

// Resolve a named spring config by name. Throws if unknown.
R.springConfig = function(name) {
  var cfg = R.springConfigs[name];
  if (!cfg) throw new Error('Unknown spring config: ' + name);
  return cfg;
};

// Phase 99 — Responsive scale helper. Scales a base logical size based on the
// current viewport dimensions (G.W, G.H), clamped between minSize and maxSize.
// Portrait: scale = G.W / 400.  Landscape: scale = G.H / 720.
R.responsiveScale = function(baseSize, minSize, maxSize) {
  var w = G.W || 400;
  var h = G.H || 720;
  var scale = (w > h) ? h / 720 : w / 400;
  var scaled = baseSize * scale;
  if (minSize != null && scaled < minSize) scaled = minSize;
  if (maxSize != null && scaled > maxSize) scaled = maxSize;
  return Math.floor(scaled);
};

// Fluid typography helpers (Phase 152-01)
// Uses designTokens.fluidTypography for smooth interpolation at non-integer viewport sizes

// Fluid scale factor based on current logical viewport width (G.W)
R.fluidScale = function() {
  var w = G.W || 400;
  return fluidTypography.scale(w);
};

// Fluid font size: scales base size by fluid scale factor
R.fluidFontSize = function(baseSize) {
  var w = G.W || 400;
  return fluidTypography.fontSize(baseSize, w);
};

// Fluid spacing: scales base spacing by fluid scale factor
R.fluidSpacing = function(baseSpacing) {
  var w = G.W || 400;
  return fluidTypography.spacing(baseSpacing, w);
};

// Convenience: fluid typography scale for a specific size token
R.fluidTypography = function(tokenName) {
  var scale = designTokens_ && designTokens_.typography && designTokens_.typography.scale;
  var baseSize = scale && scale[tokenName];
  if (baseSize == null) return 16; // fallback
  return R.fluidFontSize(baseSize);
};

R.text = function(ctx, str, x, y, color, font, align) {
  ctx.fillStyle = color || R.colors.text;
  ctx.font = font || R.fonts.md;
  // Apply tabular-nums so digits align vertically across numbers/rates/counters.
  ctx.fontVariantNumeric = 'tabular-nums';
  ctx.textAlign = align || 'left';
  ctx.fillText(str, Math.floor(x), Math.floor(y));
  // Normalize post-state so direct fillText calls always start left-aligned.
  ctx.textAlign = 'left';
  ctx.fontVariantNumeric = 'normal';
};

R.textCenter = function(ctx, str, x, y, color, font) {
  R.text(ctx, str, x, y, color, font, 'center');
};

R.textRight = function(ctx, str, x, y, color, font) {
  R.text(ctx, str, x, y, color, font, 'right');
};

R.pixelChar = function(ctx, ch, x, y, color, size) {
  const s = size || 4;
  const chars = {
    'A': [0xe0,0xa0,0xa0,0xe0,0x80,0x80], 'B': [0xc0,0xa0,0xc0,0xa0,0xa0,0xc0],
    'C': [0xe0,0x80,0x80,0x80,0x80,0xe0], 'D': [0xc0,0xa0,0xa0,0xa0,0xa0,0xc0],
    'E': [0xe0,0x80,0xe0,0x80,0x80,0xe0], 'F': [0xe0,0x80,0xe0,0x80,0x80,0x80],
    'G': [0xe0,0x80,0x80,0xa0,0xa0,0xe0], 'H': [0xa0,0xa0,0xe0,0xa0,0xa0,0xa0],
    'I': [0xe0,0x40,0x40,0x40,0x40,0xe0], 'J': [0x20,0x20,0x20,0x20,0xa0,0xe0],
    'K': [0xa0,0xa0,0xc0,0xe0,0xa0,0xa0], 'L': [0x80,0x80,0x80,0x80,0x80,0xe0],
    'M': [0x80,0xc0,0xe0,0xa0,0x80,0x80], 'N': [0x80,0xc0,0xe0,0xa0,0xa0,0x80],
    'O': [0xe0,0xa0,0xa0,0xa0,0xa0,0xe0], 'P': [0xe0,0xa0,0xe0,0x80,0x80,0x80],
    'Q': [0xe0,0xa0,0xa0,0xa0,0xc0,0x60], 'R': [0xe0,0xa0,0xe0,0xc0,0xa0,0xa0],
    'S': [0xe0,0x80,0xe0,0x20,0x20,0xe0], 'T': [0xe0,0x40,0x40,0x40,0x40,0x40],
    'U': [0xa0,0xa0,0xa0,0xa0,0xa0,0xe0], 'V': [0x80,0x80,0x80,0x80,0x80,0xe0],
    'W': [0x80,0x80,0xa0,0xe0,0xc0,0x80], 'X': [0xa0,0xa0,0x40,0x40,0xa0,0xa0],
    'Y': [0x80,0x80,0x40,0x40,0x20,0x20], 'Z': [0xe0,0x20,0x40,0x80,0x80,0xe0],
    '0': [0xe0,0xa0,0xe0,0xa0,0xa0,0xe0], '1': [0x40,0xc0,0x40,0x40,0x40,0xe0],
    '2': [0xe0,0x20,0x60,0xc0,0x80,0xe0], '3': [0xe0,0x20,0x60,0x20,0xa0,0xe0],
    '4': [0xa0,0xa0,0xe0,0x20,0x20,0x20], '5': [0xe0,0x80,0xe0,0x20,0x20,0xe0],
    '6': [0xe0,0x80,0xe0,0xa0,0xa0,0xe0], '7': [0xe0,0x20,0x40,0x80,0x80,0x80],
    '8': [0xe0,0xa0,0xe0,0xa0,0xa0,0xe0], '9': [0xe0,0xa0,0xe0,0x20,0xa0,0xe0],
    '.': [0x00,0x00,0x00,0x00,0x00,0x40], ':': [0x00,0x40,0x00,0x00,0x40,0x00],
    '!': [0x40,0x40,0x40,0x40,0x00,0x40], '?': [0xe0,0x20,0x40,0x40,0x00,0x40],
    ' ': [0x00,0x00,0x00,0x00,0x00,0x00], '-': [0x00,0x00,0xe0,0x00,0x00,0x00],
    '+': [0x00,0x40,0xe0,0x40,0x00,0x00], '/': [0x20,0x20,0x40,0x80,0x80,0x00],
    '*': [0x00,0xa0,0x40,0xa0,0x00,0x00], '=': [0x00,0xe0,0x00,0xe0,0x00,0x00],
    '\'': [0x40,0x40,0x00,0x00,0x00,0x00], ',': [0x00,0x00,0x00,0x00,0x40,0x80],
    '>': [0x80,0x40,0x20,0x40,0x80,0x00], '<': [0x20,0x40,0x80,0x40,0x20,0x00]
  };
  const c = ch.toUpperCase();
  if (!chars[c]) return;
  ctx.fillStyle = color || R.colors.text;
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 3; col++) {
      if (chars[c][row] & (0x80 >> (col * 2 + 0)) || chars[c][row] & (0x40 >> (col * 2))) {
        ctx.fillRect(x + col * s, y + row * s, s, s);
      }
    }
  }
};

R.pixelText = function(ctx, str, x, y, color, size) {
  const s = size || 4;
  const spacing = s * 4;
  for (let i = 0; i < str.length; i++) {
    R.pixelChar(ctx, str[i], x + i * spacing, y, color, s);
  }
};

R.drawEnemy = function(ctx, name, x, y, size, showLabel) {
  if (typeof EnemyPortrait !== 'undefined' && EnemyPortrait.getCanvas(name)) {
    const ps = size || 32;
    EnemyPortrait.render(ctx, x - ps, y, ps * 2, ps * 2, name);
    if (showLabel !== false) {
      ctx.fillStyle = R.colors.text;
      ctx.font = R.fonts.sm;
      ctx.textAlign = 'center';
      ctx.fillText(name.charAt(0).toUpperCase() + name.slice(1), x, y + ps + 12);
      ctx.textAlign = 'left';
    }
    return;
  }
  const s = size || 32;
  ctx.fillStyle = R.colors.textDim;
  ctx.font = '8px monospace';
  ctx.textAlign = 'center';

  const bodies = {
    rakshasa: { color: '#c83030', eyes: '#e8c880', horns: true },
    wolf: { color: '#8a8070', eyes: '#30c830', horns: false },
    bandit: { color: '#5a3a28', eyes: '#e8e0d0', horns: false },
    spider: { color: '#5a3060', eyes: '#30c830', horns: false },
    wraith: { color: '#306080', eyes: '#30c8c8', horns: false },
    asura: { color: '#c86030', eyes: '#e8c880', horns: true },
    dragon: { color: '#30c830', eyes: '#e8c880', horns: true },
    default: { color: '#8a8070', eyes: '#e8c880', horns: false }
  };
  const b = bodies[name] || bodies.default;
  const cx = x, cy = y + s/2;
  const hs = s/2;

  ctx.fillStyle = b.color;
  ctx.fillRect(cx - hs, cy - hs, s, s);

  if (b.eyes) {
    ctx.fillStyle = b.eyes;
    ctx.fillRect(cx - 6, cy - 4, 4, 4);
    ctx.fillRect(cx + 2, cy - 4, 4, 4);
  }
  if (b.horns) {
    ctx.fillStyle = R.colors.textDark;
    ctx.fillRect(cx - 8, cy - hs - 4, 4, 8);
    ctx.fillRect(cx + 4, cy - hs - 4, 4, 8);
  }
  ctx.fillStyle = R.colors.textDim;
  ctx.fillRect(cx - 2, cy + 4, 4, 6);
  ctx.fillRect(cx - 6, cy + 4, 3, 4);
  ctx.fillRect(cx + 3, cy + 4, 3, 4);

  // Decorative callers (title screen) pass showLabel=false and draw their own
  // caption, avoiding a second label colliding with this one.
  if (showLabel !== false) {
    ctx.fillStyle = R.colors.text;
    ctx.font = R.fonts.sm;
    ctx.fillText(name.charAt(0).toUpperCase() + name.slice(1), cx, cy + hs + 12);
  }
};

R.drawHero = function(ctx, name, x, y, size) {
  const s = size || 32;
  const cx = x, cy = y + s/2;
  const hs = s/2;
  const colors = {
    arjuna: '#c8a050', bhima: '#c83030', karna: '#e8a030',
    hanuman: '#e8c880', draupadi: '#c8a0a0'
  };
  const c = colors[name] || R.colors.textDim;

  ctx.fillStyle = c;
  ctx.fillRect(cx - hs, cy - hs, s, s);

  ctx.fillStyle = R.colors.text;
  ctx.fillRect(cx - 3, cy - 4, 6, 4);
  ctx.fillStyle = R.colors.textDim;
  ctx.fillRect(cx - 2, cy + 4, 4, 8);
  ctx.fillRect(cx - 6, cy + 4, 3, 5);
  ctx.fillRect(cx + 3, cy + 4, 3, 5);

  ctx.fillStyle = R.colors.text;
  ctx.font = R.fonts.sm;
  ctx.textAlign = 'center';
  ctx.fillText(name.charAt(0).toUpperCase() + name.slice(1), cx, cy + hs + 12);
};

// Circular buffer helper for bounded particle arrays
function createCircularBuffer(maxSize) {
  const buffer = new Array(maxSize);
  let writeIndex = 0;
  let count = 0;
  return {
    buffer,
    writeIndex,
    count,
    maxSize,
    add(item) {
      buffer[writeIndex] = item;
      writeIndex = (writeIndex + 1) % maxSize;
      if (count < maxSize) count++;
    },
    forEach(fn) {
      // Iterate in insertion order (oldest first)
      for (let i = 0; i < count; i++) {
        const idx = (writeIndex - count + i + maxSize) % maxSize;
        fn(buffer[idx], i);
      }
    },
    filterInPlace(predicate) {
      // Remove items that don't match predicate, maintain order
      let readIdx = 0;
      let writeIdx = 0;
      for (let i = 0; i < count; i++) {
        const idx = (writeIndex - count + i + maxSize) % maxSize;
        if (predicate(buffer[idx])) {
          if (readIdx !== writeIdx) {
            buffer[writeIdx] = buffer[idx];
          }
          writeIdx = (writeIdx + 1) % maxSize;
        }
        readIdx++;
      }
      count = writeIdx;
      writeIndex = writeIdx;
    },
    get length() { return count; },
    get all() {
      const result = [];
      for (let i = 0; i < count; i++) {
        const idx = (writeIndex - count + i + maxSize) % maxSize;
        result.push(buffer[idx]);
      }
      return result;
    },
    clear() {
      count = 0;
      writeIndex = 0;
    }
  };
}

// Particle arrays with circular buffers (bounded memory)
R.damageNumbers = createCircularBuffer(50);
R.shakeX = 0;
R.shakeY = 0;
R.shakeTimer = 0;

// ── Phase 54: spring-driven, element-aware damage floaters ─────────────
// Pre-allocated circular buffer with spring state attached to each floater.
// Spring state is allocated once at spawn (DMG-01/02) and stepped in place
// during update — zero per-frame object allocation.
//
//  R.damageNumber(ctx, x, y, value, color, opts?)
//  opts = { element: 'fire'|'ice'|'lightning'|'dark'|'holy'|'default',
//           crit:    boolean,
//           heal:    boolean }
//
//  DMG-03: element tint + icon chip from R.colors.elements tokens
//  DMG-04: crit renders larger (scale-in boost) with gold emphasis ring
//  DMG-05: reducedMotion → no spring bounce (instant appear + fade only)

var FLOATER_SPRING = R.spring({ stiffness: 180, damping: 18, target: 1 });

R.damageNumber = function(ctx, x, y, value, color, opts) {
  var o = opts || {};
  var element = o.element || 'default';
  var isCrit  = !!o.crit;
  var isHeal  = !!o.heal;
  var el      = R.colors.elements[element] || R.colors.elements.default;

  // Pre-allocate spring state once; springFn stored on the floater object
  // so updateEffects can step it in place without re-creating it.
  var springState = { value: 0, velocity: 0, _springFn: FLOATER_SPRING };

  R.damageNumbers.add({
    x: x,
    y: y,
    value: value,
    color: color || el.primary,
    elPrimary: el.primary,
    elSecondary: el.secondary,
    element: element,
    crit: isCrit,
    heal: isHeal,
    vy: -40,
    life: isCrit ? 1.4 : 1,
    maxLife: isCrit ? 1.4 : 1,
    // Spring scale: 0 → 1 (crit overshoots slightly via target tuning)
    scale: 0,
    _spring: springState,
    _reduced: R.reducedMotion()
  });
};

R.screenShake = function(intensity, duration) {
  // Reduce Motion: keep the hit feedback in damage numbers/log, drop the shake.
  if (R.reducedMotion()) return;
  R.shakeX = 0;
  R.shakeY = 0;
  R.shakeTimer = duration || 0.3;
  R.shakeIntensity = intensity || 4;
};

// Death animation: an expanding fading ring with outward sparks.
R.deathBursts = createCircularBuffer(30);

R.deathBurst = function(x, y, color) {
  if (R.reducedMotion()) return;
  R.deathBursts.add({ x: x, y: y, life: 0.6, maxLife: 0.6, color: color || R.colors.red });
};

R.updateEffects = function(dt) {
  // Quality scaling: read R.perf.qualityLevel (0=full, 1=reduced particles, 2=minimal)
  // R.reducedMotion() forces level 2
  var ql = (R.reducedMotion() ? 2 : (R.perf && R.perf.qualityLevel) || 0);

  // Damage numbers — advance spring + filter out expired (DMG-01/02/05)
  R.damageNumbers.filterInPlace(d => {
    if (!d._reduced) {
      // Normal path: spring-driven scale-in, vertical float
      R.spring.step(d._spring, dt);
      d.scale = d._spring.value;
    } else {
      // DMG-05: reduced-motion — no bounce, instant appear + fade
      d.scale = 1;
    }
    d.y += d.vy * dt;
    d.life -= dt;
    return d.life > 0;
  });
  
  // Death bursts - filter out expired (skip at ql>=1)
  if (ql < 1) {
    R.deathBursts.filterInPlace(b => {
      b.life -= dt;
      return b.life > 0;
    });
  } else {
    R.deathBursts.clear();
  }
  
  if (R.shakeTimer > 0) {
    R.shakeTimer -= dt;
    R.shakeX = (Math.random() - 0.5) * R.shakeIntensity * 2 * (R.shakeTimer / 0.3);
    R.shakeY = (Math.random() - 0.5) * R.shakeIntensity * 2 * (R.shakeTimer / 0.3);
    if (R.shakeTimer <= 0) { R.shakeX = 0; R.shakeY = 0; }
  }
  if (R.comboFlash > 0) R.comboFlash -= dt;
};

R.renderEffects = function(ctx) {
  // Quality scaling
  var ql = (R.reducedMotion() ? 2 : (R.perf && R.perf.qualityLevel) || 0);

  R.damageNumbers.forEach(d => {
    var alpha = Math.max(0, d.life / d.maxLife);
    var scale = d.scale !== undefined ? d.scale : 1;
    var isCrit = !!d.crit;
    var isHeal = !!d.heal;
    var elPrimary = d.elPrimary || d.color || R.colors.red;
    var elSecondary = d.elSecondary || d.elSecondary || R.colors.red;
    var dispX = d.x + R.shakeX;
    var dispY = d.y + R.shakeY;

    ctx.globalAlpha = alpha;

    // DMG-03: element icon chip — small rounded rect left of the number
    if (d.element && d.element !== 'default') {
      var chipW = 8, chipH = 8;
      var chipX = dispX - (isCrit ? 22 : 16) - chipW / 2;
      var chipY = dispY - chipH / 2;
      ctx.fillStyle = elSecondary;
      ctx.beginPath();
      ctx.arc(chipX, chipY, chipW / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = elPrimary;
      ctx.beginPath();
      ctx.arc(chipX, chipY, chipW / 2 - 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // DMG-04: crit — gold emphasis ring around the number
    if (isCrit) {
      ctx.strokeStyle = R.colors.gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dispX, dispY, 14 * scale, 0, Math.PI * 2);
      ctx.stroke();
    }

    // DMG-03/04: element tint + scale-driven size; heal shows + prefix in green
    var fontBase = isCrit ? '20px "Geist", -apple-system, BlinkMacSystemFont, sans-serif' : R.fonts.lg;
    ctx.font = fontBase;
    ctx.textAlign = 'center';
    var label = isHeal ? '+' + d.value : d.value.toString();
    var textColor = isHeal ? R.colors.green : elPrimary;
    ctx.fillStyle = textColor;
    ctx.fillText(label, dispX, dispY + R.shakeY * 0);
    ctx.textAlign = 'left';
  });

  // Death bursts: skip at ql>=1, skip all at ql>=2 (already cleared in updateEffects)
  if (ql === 0) {
    R.deathBursts.forEach(b => {
      const t = 1 - b.life / b.maxLife;
      const alpha = b.life / b.maxLife;
      const radius = 6 + t * 26;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.x + R.shakeX, b.y + R.shakeY, radius, 0, Math.PI * 2);
      ctx.stroke();
      for (let s = 0; s < 6; s++) {
        const a = (Math.PI * 2 / 6) * s + t * 1.5;
        const d = radius * 0.8;
        R.rect(ctx, b.x + Math.cos(a) * d + R.shakeX, b.y + Math.sin(a) * d + R.shakeY, 2, 2, b.color);
      }
    });
  }
  ctx.globalAlpha = 1;
  
  // Combo flash: skip at ql>=2
  if (ql < 2 && R.comboFlash > 0) {
    const alpha = R.comboFlash * 0.4;
    ctx.fillStyle = R.comboFlashColor;
    ctx.globalAlpha = alpha;
    ctx.fillRect(0, 0, G.W, G.H);
    ctx.globalAlpha = 1;
  }
};

// ── Phase 55: Element burst particles ─────────────────────────────────
// Pre-allocated circular buffer. No per-frame object allocation.
// crit bursts spawn 10 particles, normal bursts spawn 6.
R.elementBurstSlots = new Array(60);
R.elementBurstCount = 0;
R.elementBurstWriteIdx = 0;

R.elementBurst = function(x, y, element, crit) {
  if (R.reducedMotion()) return;
  var el = R.colors.elements[element] || R.colors.elements.default;
  // Quality scaling: fewer particles on mobile/low quality
  var ql = (R.perf && R.perf.qualityLevel) || 0;
  var count = ql >= 1 ? (crit ? 5 : 3) : (crit ? 10 : 6);
  for (var i = 0; i < count; i++) {
    var wIdx = R.elementBurstWriteIdx;
    var angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    var speed = crit ? 60 : 40;
    var life = crit ? 0.5 : 0.35;
    var size = crit ? 4 : 2.5;
    var color = i % 2 ? el.secondary : el.primary;
    var slot = R.elementBurstSlots[wIdx];
    if (slot) {
      slot.x = x; slot.y = y;
      slot.vx = Math.cos(angle) * speed;
      slot.vy = Math.sin(angle) * speed;
      slot.life = life; slot.maxLife = life;
      slot.size = size; slot.color = color;
      slot.active = true;
    } else {
      R.elementBurstSlots[wIdx] = {
        x: x, y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: life, maxLife: life,
        size: size, color: color,
        active: true
      };
    }
    R.elementBurstWriteIdx = (wIdx + 1) % 60;
    if (R.elementBurstCount < 60) R.elementBurstCount++;
  }
};

R.updateElementBursts = function(dt) {
  for (var i = 0; i < 60; i++) {
    var p = R.elementBurstSlots[i];
    if (!p || !p.active) continue;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) p.active = false;
  }
};

R.renderElementBursts = function(ctx) {
  // Quality scaling: skip at ql>=1
  var ql = (R.reducedMotion() ? 2 : (R.perf && R.perf.qualityLevel) || 0);
  if (ql >= 1) return;

  var sx = R.shakeX, sy = R.shakeY;
  for (var i = 0; i < 60; i++) {
    var p = R.elementBurstSlots[i];
    if (!p || !p.active) continue;
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    R.rect(ctx, p.x + sx - p.size / 2, p.y + sy - p.size / 2, p.size, p.size, p.color);
  }
  ctx.globalAlpha = 1;
};

// ── Click-outcome micro-FX ────────────────────────────────────────────
// Valid press: a thin gold ring + 4 micro-sparks at the exact tap point.
// Blocked press: a stone flies in and strikes the surface — ripple rings
// and dent marks appear, but nothing shatters. Empty space and off-screen
// coordinates stay dead by design.
R.clickFx = createCircularBuffer(16);
R.CLICKFX_MAX = 16;

R.validTick = function(x, y) {
  if (R.reducedMotion()) return;
  if (x < 0 || x > G.W || y < 0 || y > G.H) return;
  // Circular buffer handles overflow automatically
  const sparks = [];
  for (let i = 0; i < 4; i++) {
    const a = Math.random() * Math.PI * 2;
    sparks.push({
      x: x, y: y,
      vx: Math.cos(a) * (40 + Math.random() * 30),
      vy: Math.sin(a) * (40 + Math.random() * 30),
      life: 0.22,
      color: i % 2 ? R.colors.gold : R.colors.white
    });
  }
  R.clickFx.add({ type: 'tick', x: x, y: y, age: 0, sparks: sparks });
};

R.stoneHit = function(x, y) {
  if (x < 0 || x > G.W || y < 0 || y > G.H) return;
  // Circular buffer handles overflow automatically
  if (R.reducedMotion()) {
    // Static dent mark: informational, zero motion. Sound still fires.
    Audio.thud();
    R.clickFx.add({
      type: 'glass', x: x, y: y, age: 0.3, staticMark: true,
      rings: [], ticks: []
    });
    return;
  }
  const a = Math.random() * Math.PI * 2;
  const dist = 22 + Math.random() * 8;
  const ticks = [];
  for (let i = 0; i < 5; i++) {
    ticks.push((Math.PI * 2 / 5) * i + Math.random() * 0.5);
  }
  R.clickFx.add({
    type: 'glass', x: x, y: y, age: 0,
    sx: x + Math.cos(a) * dist, sy: y + Math.sin(a) * dist,
    impactAt: 0.11, angle: a,
    rings: null, ringSpawned: false, ticks: ticks
  });
};

R.updateClickFx = function(dt) {
  R.clickFx.filterInPlace(f => {
    f.age += dt;
    let done = false;
    if (f.type === 'tick') {
      done = f.age > 0.24;
      for (const s of f.sparks) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
      }
    } else if (f.staticMark) {
      done = f.age > 0.55;
    } else {
      done = f.age > f.impactAt + 0.45;
      if (f.age >= f.impactAt && !f.ringSpawned) {
        f.ringSpawned = true;
        Audio.thud(); // impact-synced; renderer->audio precedent: comboMilestone
        f.rings = [{ born: f.age }, { born: f.age + 0.06 }, { born: f.age + 0.12 }];
      }
      if (f.rings) {
        for (const rg of f.rings) rg.t = f.age - rg.born;
      }
    }
    return !done;
  });
};

R.renderClickFx = function(ctx) {
  R.clickFx.forEach(f => {
    if (f.type === 'tick') {
      const t = f.age / 0.18;
      if (t <= 1) {
        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = R.colors.gold;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(f.x + R.shakeX, f.y + R.shakeY, 2 + t * 7, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (const s of f.sparks) {
        if (s.life <= 0) continue;
        ctx.globalAlpha = Math.max(0, s.life / 0.22);
        R.rect(ctx, s.x + R.shakeX - 1, s.y + R.shakeY - 1, 2, 2, s.color);
      }
      ctx.globalAlpha = 1;
      return;
    }
    const ix = f.x + R.shakeX, iy = f.y + R.shakeY;
    const impacted = f.staticMark || f.age >= f.impactAt;
    if (!impacted) {
      // Stone in flight, accelerating toward the strike point.
      const st = f.age / f.impactAt;
      const e = st * st;
      const px = f.sx + (f.x - f.sx) * e + R.shakeX;
      const py = f.sy + (f.y - f.sy) * e + R.shakeY;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(f.angle + f.age * 10);
      ctx.fillStyle = '#3a3a58';
      ctx.fillRect(-3, -3, 6, 6);
      ctx.strokeStyle = R.colors.textDark;
      ctx.lineWidth = 1;
      ctx.strokeRect(-3, -3, 6, 6);
      ctx.restore();
      return;
    }
    // Dent disc.
    const dT = f.staticMark ? 0 : Math.min(1, (f.age - f.impactAt) / 0.45);
    ctx.globalAlpha = 0.35 * (f.staticMark ? 1 : 1 - dT);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.arc(ix, iy, 5, 0, Math.PI * 2);
    ctx.fill();
    // Dent ticks: pop in with the impact, then stay put.
    ctx.strokeStyle = 'rgba(232,224,208,0.5)';
    ctx.lineWidth = 1.
    for (const ta of f.ticks) {
      ctx.beginPath();
      ctx.moveTo(ix + Math.cos(ta) * 6, iy + Math.sin(ta) * 6);
      ctx.lineTo(ix + Math.cos(ta) * 11, iy + Math.sin(ta) * 11);
      ctx.stroke();
    }
    // Ripple rings (skipped for the static Reduce-Motion mark).
    if (!f.staticMark && f.rings) {
      ctx.strokeStyle = 'rgba(232,224,208,0.6)';
      for (const rg of f.rings) {
        const rt = rg.t / 0.38;
        if (rt < 0 || rt > 1) continue;
        ctx.globalAlpha = (1 - rt) * 0.6;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(ix, iy, 4 + rt * 14, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1.
  });
};

R.zoneBgColor = function(zoneId) {
  if (ZONES[zoneId]) return ZONES[zoneId].bgColor;
  return '#1a0a00';
};

R.drawEncounterTimer = function(ctx, x, y, remaining, total) {
  const pct = total > 0 ? Math.max(0, remaining / total) : 0;
  const w = 120, h = 16;
  R.roundRect(ctx, x - w / 2, y, w, h, 3, '#2a1510');
  const fillW = Math.floor(w * (1 - pct));
  if (fillW > 0) {
    R.roundRect(ctx, x - w / 2, y, fillW, h, 3, R.colors.gold);
  }
  const sandH = Math.floor(h * pct);
  if (sandH > 0) {
    R.roundRect(ctx, x - w / 2 + 2, y + h - sandH, fillW - 4, sandH - 1, 1, '#c8a050');
  }
  const top = R.pixelChar;
  R.textCenter(ctx, Math.ceil(remaining) + 's', x, y + h + 14, R.colors.textDim, R.fonts.sm);
};

R.drawCultivationAura = function(ctx, x, y, time) {
  // Reduce Motion: hold the rings at their resting size (still signals an
  // active aura, without the continuous pulse).
  const rm = R.reducedMotion();
  const radius = rm ? 20 : 20 + Math.sin(time * 2) * 5;
  ctx.strokeStyle = 'rgba(200, 160, 80, 0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  const innerR = rm ? 8 : 8 + Math.sin(time * 3) * 3;
  ctx.strokeStyle = 'rgba(200, 160, 80, 0.5)';
  ctx.beginPath();
  ctx.arc(x, y, innerR, 0, Math.PI * 2);
  ctx.stroke();

  R.pixelChar(ctx, 'O', x - 8, y - 12, R.colors.gold, 2);
  R.pixelChar(ctx, 'M', x + 12, y - 12, R.colors.gold, 2);
};

R.projectiles = [];

R.fireProjectile = function(fromX, fromY, toX, toY, color, speed, type) {
  const angle = Math.atan2(toY - fromY, toX - fromX);
  const dist = Math.sqrt((toX - fromX) ** 2 + (toY - fromY) ** 2);
  R.projectiles.push({
    x: fromX, y: fromY,
    startX: fromX, startY: fromY,
    targetX: toX, targetY: toY,
    angle: angle, dist: dist,
    traveled: 0,
    speed: speed || 300,
    color: color || R.colors.gold,
    type: type || 'arrow',
    life: 1
  });
};

R.updateProjectiles = function(dt) {
  for (let i = R.projectiles.length - 1; i >= 0; i--) {
    const p = R.projectiles[i];
    const step = p.speed * dt;
    p.traveled += step;
    const t = Math.min(1, p.traveled / p.dist);
    p.x = p.startX + (p.targetX - p.startX) * t;
    p.y = p.startY + (p.targetY - p.startY) * t - Math.sin(t * Math.PI) * 20;
    p.life -= dt * 0.5;
    if (t >= 1 || p.life <= 0) {
      R.projectiles.splice(i, 1);
    }
  }
};

R.renderProjectiles = function(ctx) {
  for (const p of R.projectiles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.fillStyle = p.color;
    if (p.type === 'arrow') {
      ctx.fillRect(-6, -1, 12, 2);
      ctx.fillRect(4, -3, 4, 6);
    } else if (p.type === 'spear') {
      ctx.fillRect(-8, -1, 16, 2);
      ctx.fillRect(6, -3, 2, 6);
    } else if (p.type === 'mace') {
      ctx.fillRect(-3, -3, 8, 6);
      ctx.fillRect(2, -5, 4, 10);
    } else {
      ctx.fillRect(-3, -3, 6, 6);
    }
    ctx.restore();
  }
};

R.levelUpFlash = 0;
R.levelUpParticles = createCircularBuffer(100);
R.enlightenmentAura = 0;
R.comboFlash = 0;
R.comboFlashColor = '#e8a030';

R.triggerLevelUp = function() {
  if (R.reducedMotion()) return;
  // Quality scaling: skip particles at ql>=1
  var ql = (R.perf && R.perf.qualityLevel) || 0;
  R.levelUpFlash = 0.5;
  if (ql === 0) {
    for (let i = 0; i < 20; i++) {
      R.levelUpParticles.add({
        x: G.W / 2 + (Math.random() - 0.5) * 200,
        y: G.H / 2 + (Math.random() - 0.5) * 100,
        vx: (Math.random() - 0.5) * 100,
        vy: -50 - Math.random() * 100,
        life: 1,
        size: 2 + Math.random() * 4,
        color: Math.random() < 0.5 ? R.colors.gold : R.colors.goldLight
      });
    }
  }
};

R.triggerComboFlash = function(level) {
  // Combo audio always plays; only the full-screen flash is gated.
  Audio.comboMilestone(level);
  if (R.reducedMotion()) return;
  // Quality scaling: skip flash at ql>=2
  var ql = (R.perf && R.perf.qualityLevel) || 0;
  if (ql < 2) {
    R.comboFlash = 0.3;
    if (level >= 5) R.comboFlashColor = '#c83030';
    else if (level >= 3) R.comboFlashColor = '#e8a030';
    else R.comboFlashColor = '#30c830';
  }
};

R.updateLevelUp = function(dt) {
  if (R.levelUpFlash > 0) R.levelUpFlash -= dt;
  R.levelUpParticles.filterInPlace(p => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 100 * dt;
    p.life -= dt;
    return p.life > 0;
  });
};

R.renderLevelUp = function(ctx) {
  // Quality scaling: skip particles at ql>=1, skip flash at ql>=2
  var ql = (R.reducedMotion() ? 2 : (R.perf && R.perf.qualityLevel) || 0);
  
  if (ql < 2 && R.levelUpFlash > 0) {
    const alpha = Math.min(1, R.levelUpFlash * 4);
    ctx.fillStyle = 'rgba(200, 160, 80, ' + (alpha * 0.3) + ')';
    ctx.fillRect(0, 0, G.W, G.H);
  }
  if (ql === 0) {
    R.levelUpParticles.forEach(p => {
      const alpha = Math.max(0, p.life);
      ctx.globalAlpha = alpha;
      R.rect(ctx, p.x, p.y, p.size, p.size, p.color);
    });
  }
  ctx.globalAlpha = 1.
};

R.renderEnlightenmentAura = function(ctx, dt) {
  // Reduce Motion: the full-screen breathing glow is decorative — skip it.
  // The ENLIGHTENED timer chip remains the functional buff indicator.
  // Quality scaling: skip at ql>=1
  var ql = (R.reducedMotion() ? 2 : (R.perf && R.perf.qualityLevel) || 0);
  if (ql >= 1) return;
  if (G.state.enlightenmentTimer > 0 && G.state.enlightenmentBuff) {
    R.enlightenmentAura += dt * 2;
    const pulse = 0.3 + Math.sin(R.enlightenmentAura) * 0.15;
    const buff = G.state.enlightenmentBuff;
    const color = buff >= 1.0 ? 'rgba(200, 180, 80,' : 'rgba(180, 100, 60,';
    
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    
    for (let i = 0; i < 3; i++) {
      const radius = 180 + i * 40 + Math.sin(R.enlightenmentAura + i) * 20;
      const alpha = pulse * (0.1 - i * 0.03);
      ctx.fillStyle = color + alpha + ')';
      ctx.beginPath();
      ctx.arc(G.W / 2, G.H / 2, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    
    ctx.restore();
  }
};

// Auto-save indicator state
R.autoSaveStatus = { state: 'idle', lastSaved: null, animating: false };

// Format relative time for "Auto-saved X ago" display
R.formatRelativeTime = function(timestamp) {
  if (!timestamp) return 'never';
  const diff = Date.now() - timestamp;
  if (diff < 5000) return 'just now';
  if (diff < 60000) return Math.floor(diff / 1000) + 's';
  if (diff < 3600000) return Math.floor(diff / 60000) + 'm';
  if (diff < 86400000) return Math.floor(diff / 3600000) + 'h';
  return Math.floor(diff / 86400000) + 'd';
};

// Handle auto-save events from SaveSystem
R._handleAutoSaveEvent = function(event) {
  if (!event || !event.type) return;
  
  switch (event.type) {
    case 'start':
      R.autoSaveStatus = { state: 'saving', lastSaved: null, animating: true };
      break;
    case 'complete':
      R.autoSaveStatus = { state: 'idle', lastSaved: event.timestamp, animating: false };
      break;
    case 'error':
      R.autoSaveStatus = { state: 'error', lastSaved: R.autoSaveStatus.lastSaved, animating: false };
      break;
  }
};

// Subscribe to SaveSystem auto-save events.
// KNOWN ISSUE: renderer.js loads before save.js (index.html:147 vs :186), so SaveSystem
// is undefined here in the browser and this is the only onAutoSave subscriber — it never
// fires, leaving the auto-save indicator stale. The try/catch also prevents a TDZ
// ReferenceError when combat_sim.js concatenates all sources into one script. Fix: move
// this subscription to after save.js loads.
try {
  if (typeof SaveSystem !== 'undefined' && SaveSystem.onAutoSave) {
    SaveSystem.onAutoSave(R._handleAutoSaveEvent);
  }
} catch (e) {}

// Render auto-save indicator at top-center
R.renderAutoSaveIndicator = function(ctx) {
  // Null-safe check for G (may be undefined in test environments)
  var GW = 400;
  try { if (typeof G !== 'undefined' && G && G.W) GW = G.W; } catch (e) {}
  if (!ctx || !GW) return;
  
  const status = R.autoSaveStatus;
  const x = Math.floor(GW / 2);
  const y = Math.floor(R.responsiveScale(R.spacing.xxl) + R.spacing.s); // ~56px from top, below HUD bar + 8px gap
  const padding = 8;
  const iconSize = 12;
  const font = R.fonts.xs; // 10px per D-03
  
  // Determine colors based on state
  let textColor = R.colors.textDim;
  let iconColor = R.colors.textDim;
  let showIcon = false;
  let rotation = 0;
  
  if (status.state === 'saving') {
    textColor = R.colors.gold;
    iconColor = R.colors.gold;
    showIcon = true;
    // Rotation animation: 360deg over 1s
    if (!R.reducedMotion()) {
      rotation = (Date.now() % 1000) / 1000 * Math.PI * 2;
    }
  } else if (status.state === 'error') {
    textColor = R.colors.danger;
    iconColor = R.colors.danger;
    showIcon = true; // Could show warning icon
  }
  
  // Build text
  let text = 'Auto-saved ';
  if (status.lastSaved) {
    text += R.formatRelativeTime(status.lastSaved) + ' ago';
  } else {
    text += 'just now';
  }
  
  // Measure text for background sizing
  ctx.font = font;
  const textWidth = ctx.measureText(text).width;
  const bgWidth = textWidth + (showIcon ? iconSize + 6 : 0) + padding * 2;
  const bgHeight = 18;
  const bgX = x - Math.floor(bgWidth / 2);
  const bgY = y - Math.floor(bgHeight / 2);
  
  // Draw background - use semi-transparent surfaceElevated
  var bgColor = (R.colors.surfaceElevated || '#222240') + 'CC';
  ctx.fillStyle = bgColor;
  R.roundRect(ctx, bgX, bgY, bgWidth, bgHeight, R.radius.s, ctx.fillStyle);
  
  // Draw sync icon if saving
  let currentX = x - Math.floor((textWidth + (showIcon ? iconSize + 6 : 0)) / 2);
  
  if (showIcon) {
    ctx.save();
    ctx.translate(currentX + Math.floor(iconSize / 2), y);
    ctx.rotate(rotation);
    ctx.strokeStyle = iconColor;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, iconSize / 2, -Math.PI / 2, Math.PI * 1.5);
    ctx.stroke();
    // Arrow head
    ctx.beginPath();
    ctx.moveTo(iconSize / 2, 0);
    ctx.lineTo(iconSize / 2 - 3, -3);
    ctx.moveTo(iconSize / 2, 0);
    ctx.lineTo(iconSize / 2 - 3, 3);
    ctx.stroke();
    ctx.restore();
    currentX += iconSize + 6;
  }
  
  // Draw text
  ctx.fillStyle = textColor;
  ctx.font = font;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, currentX, y);
  
  // Reset text alignment
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
};

R.drawZoneBackground = function(ctx, zoneId) {
  if (!zoneId) return;
  const zone = ZONES[zoneId];
  if (!zone) return;

  const bg = zone.bgColor || '#1a0a00';
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, G.W, G.H);

  ctx.fillStyle = R.colors.bg;
  if (zoneId === 'aryavarta') {
    ctx.fillStyle = '#0a1a20';
    for (let i = 0; i < 5; i++) {
      const tx = 30 + i * 80 + Math.sin(i * 2.3) * 15;
      const th = 40 + Math.sin(i * 1.7) * 15;
      ctx.fillRect(tx, 300 - th, 10, th);
      ctx.fillRect(tx - 12, 300 - th + 10, 14, 6);
    }
    ctx.fillStyle = '#0a2a30';
    ctx.fillRect(0, 300, G.W, 20);
  } else if (zoneId === 'dandaka') {
    ctx.fillStyle = '#0a0a1a';
    for (let i = 0; i < 6; i++) {
      const tx = 20 + i * 70 + Math.sin(i * 1.3) * 10;
      const th = 50 + Math.sin(i * 2.1) * 10;
      ctx.fillRect(tx, 310 - th, 8, th);
      ctx.fillStyle = '#15152a';
      ctx.fillRect(tx - 4, 310 - th + 15, 14, 5);
      ctx.fillStyle = '#0a0a1a';
    }
    ctx.fillStyle = '#0a0a15';
    ctx.fillRect(0, 310, G.W, 15);
  } else if (zoneId === 'meru') {
    ctx.fillStyle = '#1a1a3a';
    for (let i = 0; i < 3; i++) {
      const mx = 80 + i * 130;
      ctx.beginPath();
      ctx.moveTo(mx - 40, 320);
      ctx.lineTo(mx, 250 - i * 10);
      ctx.lineTo(mx + 40, 320);
      ctx.fill();
    }
    ctx.fillStyle = '#25254a';
    for (let i = 0; i < 2; i++) {
      const mx = 130 + i * 130;
      ctx.beginPath();
      ctx.moveTo(mx - 25, 320);
      ctx.lineTo(mx, 270 - i * 5);
      ctx.lineTo(mx + 25, 320);
      ctx.fill();
    }
    ctx.fillStyle = '#1a1a30';
    ctx.fillRect(0, 315, G.W, 15);
  } else if (zoneId === 'patala') {
    ctx.fillStyle = '#1a0a10';
    for (let i = 0; i < 8; i++) {
      const sx = 20 + i * 50 + Math.sin(i * 1.1) * 8;
      const sy = 280 + Math.sin(i * 0.7) * 20;
      ctx.fillStyle = '#2a1020';
      ctx.fillRect(sx, sy, 6, 40);
      ctx.fillStyle = R.colors.orange;
      ctx.fillRect(sx + 1, sy - 4, 4, 6);
    }
    ctx.fillStyle = '#1a0510';
    ctx.fillRect(0, 320, G.W, 10);
  } else if (zoneId === 'svarga') {
    ctx.fillStyle = '#0a0a2a';
    for (let i = 0; i < 6; i++) {
      const cx = 40 + i * 70;
      const cy = 260 + Math.sin(i * 1.5) * 15;
      ctx.fillStyle = R.colors.orangeLight;
      ctx.fillRect(cx, cy, 8, 8);
      ctx.fillRect(cx + 2, cy - 6, 4, 6);
      ctx.fillStyle = R.colors.orange;
      ctx.fillRect(cx + 8, cy + 2, 6, 4);
      ctx.fillRect(cx - 6, cy + 2, 6, 4);
    }
    ctx.fillStyle = '#101040';
    ctx.fillRect(0, 0, G.W, 20);
    ctx.fillStyle = R.colors.orangeLight;
    for (let i = 0; i < 8; i++) {
      const sx = 20 + i * 50;
      R.rect(ctx, sx, 5 + Math.sin(i * 0.8) * 2, 3, 3, R.colors.orangeLight);
    }
  }
};

// Node.js / test environment export
if (typeof module !== 'undefined' && module.exports) {
  module.exports = R;
}

// Also expose designTokens on globalThis for other modules to import
if (typeof globalThis !== 'undefined') {
  globalThis.designTokens = designTokens_;
}
