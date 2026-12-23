// Import design tokens from centralized module (browser + Node)
// Use a getter function to avoid re-declaration issues in test VM contexts
function getDesignTokens() {
  return (typeof globalThis !== 'undefined' && globalThis.designTokens)
    ? globalThis.designTokens
    : (typeof module !== 'undefined' && module.exports)
      ? module.exports
      : {};
}

// Destructure once - use var to allow re-assignment in test VM contexts
var tokens = getDesignTokens();
var C = (tokens && tokens.colors) ? tokens.colors : {};
var SP = (tokens && tokens.spacing) ? tokens.spacing : {};
var RD = (tokens && tokens.radius) ? tokens.radius : {};
var TY = (tokens && tokens.typography) ? tokens.typography : {};
var SH = (tokens && tokens.shadows) ? tokens.shadows : {};
var TR = (tokens && tokens.transitions) ? tokens.transitions : {};
var ZI = (tokens && tokens.zIndex) ? tokens.zIndex : {};
var BK = (tokens && tokens.breakpoints) ? tokens.breakpoints : {};

// Fallback palette: dark navy + antique gold
var c = {};
if (C && C.palette) Object.assign(c, C.palette);
if (C && C.text) Object.assign(c, C.text);
if (C && C.semantic) Object.assign(c, C.semantic);
if (C && C.element) Object.assign(c, C.element);
Object.assign(c, {
  overlayDark: 'rgba(0,0,0,0.25)',
  surfaceGlass: 'rgba(26,26,48,0.85)'
});
// Hard fallback if no tokens at all
if (!c || Object.keys(c).length === 0) {
  c = {
    bg: '#0a0c18',
    bg2: '#15152a',
    panel: '#15182b',
    panelLight: '#252b49',
    btn: '#1a2040',
    btnHover: '#252555',
    btnGold: '#e8a030',
    gold: '#e8a030',
    goldLight: '#f0c060',
    goldDark: '#b07020',
    goldMuted: 'rgba(232,160,48,0.25)',
    surface: '#1a1a30',
    surfaceElevated: '#222240',
    borderHairline: 'rgba(232,160,48,0.12)',
    borderFocus: 'rgba(232,160,48,0.6)',
    textPrimary: '#e8e0d0',
    textSecondary: '#98a0b8',
    textMuted: '#6a7088',
    textDark: '#6a7088',
    navy: '#0a0c18',
    navyDark: '#070910',
    antique: '#e8a030',
    antiqueLight: '#f0c060',
    antiqueDark: '#b07020'
  };
}

var sp = SP || { xs: 4, s: 8, m: 16, l: 24, xl: 32 };
var rd = RD || { xs: 3, s: 5, m: 8, l: 10 };
var ty = TY || { xs: '10px sans-serif', sm: '12px sans-serif', md: '14px sans-serif', lg: '16px sans-serif', xl: '20px sans-serif' };
var sh = SH || { sm: '0 1px 2px rgba(0,0,0,0.2)', md: '0 4px 8px rgba(0,0,0,0.3)', lg: '0 8px 24px rgba(0,0,0,0.4)' };
var zz = ZI || { base: 0, dropdown: 100, modal: 200, toast: 300, tooltip: 400 };

/**
 * themeKit.js — Celestial-gold UI kit (zero PNG / image dependencies).
 *
 * All drawing primitives target a CanvasRenderingContext2D and operate in
 * the 400x800 logical coordinate space. Colors derive from designTokens so
 * the kit re-themes with the rest of the app. Nothing here loads an image;
 * every icon is drawn procedurally.
 *
 * Exports: globalThis.UI.themeKit (browser) and module.exports (Node).
 */

// ---- Gradient factory -----------------------------------------------------
// createGradient(ctx, x, y, w, h, stops) -> CanvasGradient
// stops: array of { offset: 0..1, color: string }
function createGradient(ctx, x, y, w, h, stops) {
  if (!ctx || !ctx.createLinearGradient) return null;
  var g = ctx.createLinearGradient(x, y, x + w, y + h);
  if (stops && stops.length) {
    for (var i = 0; i < stops.length; i++) {
      var s = stops[i];
      g.addColorStop(s.offset !== undefined ? s.offset : i / Math.max(1, stops.length - 1), s.color);
    }
  }
  return g;
}

// ---- Gold axial gradient (surface -> gold) --------------------------------
function goldGradient(ctx, x, y, w, h) {
  return createGradient(ctx, x, y, w, h, [
    { offset: 0.0, color: c.navy || c.bg || '#0a0c18' },
    { offset: 0.45, color: c.bg2 || '#15152a' },
    { offset: 1.0, color: c.antiqueDark || c.goldDark || '#b07020' }
  ]);
}

// ---- Card primitive -------------------------------------------------------
// themeKit.card(ctx, x, y, w, h, opts)
// opts: { variant:'default'|'elevated'|'glass'|'bordered', radius: number, fill, stroke, strokeWidth, shadow, innerGlow }
function card(ctx, x, y, w, h, opts) {
  var o = opts || {};
  var r = o.radius !== undefined ? o.radius : rd.m;
  var fill = o.fill || c.panel || '#15182b';
  var stroke = o.stroke || c.borderHairline || 'rgba(232,160,48,0.12)';
  var sw = o.strokeWidth !== undefined ? o.strokeWidth : 1;
  var shadow = o.shadow !== undefined ? o.shadow : (o.variant === 'elevated' ? (sh.md || '0 4px 8px rgba(0,0,0,0.3)') : null);
  var innerGlow = o.innerGlow !== undefined ? o.innerGlow : false;

  ctx.save();
  if (shadow) { ctx.shadowColor = shadow.split(' ')[shadow.split(' ').length - 1] || 'rgba(0,0,0,0.3)'; ctx.shadowBlur = shadow.includes('px') ? 8 : 0; }
  if (o.variant === 'glass') {
    fill = c.surfaceGlass || 'rgba(26,26,48,0.85)';
  }
  ctx.fillStyle = fill;
  R.roundRect ? R.roundRect(ctx, x, y, w, h, r, fill) : (ctx.beginPath(), ctx.moveTo(x + r, y), ctx.lineTo(x + w - r, y), ctx.quadraticCurveTo(x + w, y, x + w, y + r), ctx.lineTo(x + w, y + h - r), ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h), ctx.lineTo(x + r, y + h), ctx.quadraticCurveTo(x, y + h, x, y + h - r), ctx.lineTo(x, y + r), ctx.quadraticCurveTo(x, y, x + r, y), ctx.closePath(), ctx.fill());
  if (stroke && sw > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = sw;
    R.roundRect ? R.roundRect(ctx, x, y, w, h, r, null) : (ctx.beginPath(), ctx.moveTo(x + r, y), ctx.lineTo(x + w - r, y), ctx.quadraticCurveTo(x + w, y, x + w, y + r), ctx.lineTo(x + w, y + h - r), ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h), ctx.lineTo(x + r, y + h), ctx.quadraticCurveTo(x, y + h, x, y + h - r), ctx.lineTo(x, y + r), ctx.quadraticCurveTo(x, y, x + r, y), ctx.closePath());
    ctx.stroke();
  }
  if (innerGlow) {
    ctx.strokeStyle = c.antique || c.gold || '#e8a030';
    ctx.globalAlpha = 0.15;
    ctx.lineWidth = 1;
    R.roundRect ? R.roundRect(ctx, x + 1, y + 1, w - 2, h - 2, Math.max(1, r - 1), null) : (ctx.beginPath(), ctx.rect(x + 1, y + 1, w - 2, h - 2), ctx.stroke());
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// ---- Pill primitive (small badge) -----------------------------------------
// themeKit.pill(ctx, x, y, w, h, opts)  opts: { fill, stroke, text, textColor, font, radius }
function pill(ctx, x, y, w, h, opts) {
  var o = opts || {};
  var r = o.radius !== undefined ? o.radius : rd.s;
  var fill = o.fill || c.gold || '#e8a030';
  var textColor = o.textColor || c.textPrimary || '#e8e0d0';
  var font = o.font || ty.xs || '10px sans-serif';
  var text = o.text != null ? String(o.text) : '';

  ctx.save();
  ctx.fillStyle = fill;
  R.roundRect ? R.roundRect(ctx, x, y, w, h, r, fill) : (ctx.beginPath(), ctx.moveTo(x + r, y), ctx.lineTo(x + w - r, y), ctx.quadraticCurveTo(x + w, y, x + w, y + r), ctx.lineTo(x + w, y + h - r), ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h), ctx.lineTo(x + r, y + h), ctx.quadraticCurveTo(x, y + h, x, y + h - r), ctx.lineTo(x, y + r), ctx.quadraticCurveTo(x, y, x + r, y), ctx.closePath(), ctx.fill());
  if (text.length) {
    ctx.fillStyle = textColor;
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + w / 2, y + h / 2);
  }
  ctx.restore();
}

// ---- Meter / progress bar primitive ---------------------------------------
// themeKit.meter(ctx, x, y, w, h, opts)  opts: { value (0..100), fill, bg, radius, label, labelColor }
function meter(ctx, x, y, w, h, opts) {
  var o = opts || {};
  var value = Math.max(0, Math.min(100, o.value != null ? o.value : 0));
  var fill = o.fill || c.gold || '#e8a030';
  var bg = o.bg || c.overlayDark || 'rgba(0,0,0,0.25)';
  var r = o.radius !== undefined ? o.radius : rd.xs;
  var label = o.label != null ? String(o.label) : '';
  var labelColor = o.labelColor || c.textMuted || '#6a7088';
  var font = o.font || ty.xs || '10px sans-serif';

  ctx.save();
  // Background track
  ctx.fillStyle = bg;
  R.roundRect ? R.roundRect(ctx, x, y, w, h, r, bg) : (ctx.beginPath(), ctx.moveTo(x + r, y), ctx.lineTo(x + w - r, y), ctx.quadraticCurveTo(x + w, y, x + w, y + r), ctx.lineTo(x + w, y + h - r), ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h), ctx.lineTo(x + r, y + h), ctx.quadraticCurveTo(x, y + h, x, y + h - r), ctx.lineTo(x, y + r), ctx.quadraticCurveTo(x, y, x + r, y), ctx.closePath(), ctx.fill());
  // Fill
  if (value > 0) {
    var fw = (w * value) / 100;
    if (fw > r * 2) {
      ctx.fillStyle = fill;
      R.roundRect ? R.roundRect(ctx, x, y, fw, h, r, fill) : (ctx.beginPath(), ctx.moveTo(x + r, y), ctx.lineTo(x + fw - r, y), ctx.quadraticCurveTo(x + fw, y, x + fw, y + r), ctx.lineTo(x + fw, y + h - r), ctx.quadraticCurveTo(x + fw, y + h, x + fw - r, y + h), ctx.lineTo(x + r, y + h), ctx.quadraticCurveTo(x, y + h, x, y + h - r), ctx.lineTo(x, y + r), ctx.quadraticCurveTo(x, y, x + r, y), ctx.closePath(), ctx.fill());
    } else {
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, fw, h);
    }
  }
  // Label
  if (label.length) {
    ctx.fillStyle = labelColor;
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2);
  }
  ctx.restore();
}

// ---- Text clamping + ellipsis --------------------------------------------
// measureText wrap into lines fitting maxWidth; returns array of line strings
function wrapText(ctx, text, maxWidth, font) {
  ctx.save();
  ctx.font = font || ty.md || '14px sans-serif';
  var words = String(text || '').split(/\s+/).filter(Boolean);
  var lines = [];
  var line = '';
  for (var i = 0; i < words.length; i++) {
    var next = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(next).width <= maxWidth || !line) {
      line = next;
      continue;
    }
    lines.push(line);
    line = words[i];
  }
  if (line) lines.push(line);
  ctx.restore();
  return lines.length ? lines : [''];
}

// clampText(ctx, text, maxWidth, font, maxLines) -> { lines, overflow: boolean }
// Truncates the final line with ellipsis when overflow occurs.
function clampText(ctx, text, maxWidth, font, maxLines) {
  maxLines = maxLines != null ? maxLines : 2;
  var lines = wrapText(ctx, text, maxWidth, font);
  var overflow = lines.length > maxLines;
  if (overflow) {
    lines = lines.slice(0, maxLines);
    var last = lines[lines.length - 1];
    while (last.length > 1 && ctx.measureText(last + '\u2026').width > maxWidth) {
      last = last.slice(0, -1);
    }
    lines[lines.length - 1] = last.replace(/\s+\S*$/, '') + '\u2026';
  }
  return { lines: lines, overflow: overflow };
}

// ---- Non-empty button label fallback -------------------------------------
// ensureLabel(label, fallback) -> string; never returns empty
function ensureLabel(label, fallback) {
  var s = String(label != null ? label : '');
  if (s.trim().length === 0) return String(fallback || 'Button');
  return s;
}

// ---- Procedural vector icons (zero PNG) ----------------------------------
// themeKit.icon(ctx, name, x, y, size, color)
// Supported names: 'menu','close','back','forward','plus','minus','check','x','star','lock','gear','chevronUp','chevronDown','chevronLeft','chevronRight','heart','star','coin','leaf','sparkle'
function drawIcon(ctx, name, x, y, size, color) {
  ctx.save();
  ctx.fillStyle = color || c.textPrimary || '#e8e0d0';
  ctx.translate(x, y);
  var s = size != null ? size : 16;
  var h = s / 2;
  switch (name) {
    case 'menu':
      ctx.fillRect(0, h - 2, s, 2);
      ctx.fillRect(0, h + 1, s, 2);
      ctx.fillRect(0, h + 4, s, 2);
      break;
    case 'close':
    case 'x':
      ctx.beginPath();
      ctx.moveTo(2, 2); ctx.lineTo(s - 2, s - 2);
      ctx.moveTo(s - 2, 2); ctx.lineTo(2, s - 2);
      ctx.stroke();
      break;
    case 'back':
      ctx.beginPath();
      ctx.moveTo(s - 4, 4); ctx.lineTo(4, h); ctx.lineTo(s - 4, s - 4);
      ctx.stroke();
      break;
    case 'forward':
      ctx.beginPath();
      ctx.moveTo(4, 4); ctx.lineTo(s - 4, h); ctx.lineTo(4, s - 4);
      ctx.stroke();
      break;
    case 'plus':
      ctx.fillRect(h - 1, 2, 2, s - 4);
      ctx.fillRect(2, h - 1, s - 4, 2);
      break;
    case 'minus':
      ctx.fillRect(2, h - 1, s - 4, 2);
      break;
    case 'check':
      ctx.beginPath();
      ctx.moveTo(4, h); ctx.lineTo(h - 2, s - 4); ctx.lineTo(s - 4, 6);
      ctx.stroke();
      break;
    case 'star':
      ctx.beginPath();
      for (var i = 0; i < 5; i++) {
        var a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
        var r = i % 2 === 0 ? s / 2 : s / 4;
        ctx.lineTo(h + Math.cos(a) * r, h + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    case 'lock':
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(4, h - 4, s - 8, h, 2) : ctx.rect(4, h - 4, s - 8, h);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(h, h - 4, s / 5, 0, 2 * Math.PI);
      ctx.fill();
      break;
    case 'gear':
      ctx.beginPath();
      var teeth = 8;
      for (var i = 0; i < teeth; i++) {
        var a1 = (i * 2 * Math.PI) / teeth;
        var a2 = ((i + 0.5) * 2 * Math.PI) / teeth;
        ctx.lineTo(h + Math.cos(a1) * (s / 2), h + Math.sin(a1) * (s / 2));
        ctx.lineTo(h + Math.cos(a2) * (s / 3), h + Math.sin(a2) * (s / 3));
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    case 'chevronUp':
      ctx.beginPath();
      ctx.moveTo(4, s - 4); ctx.lineTo(h, 4); ctx.lineTo(s - 4, s - 4);
      ctx.stroke();
      break;
    case 'chevronDown':
      ctx.beginPath();
      ctx.moveTo(4, 4); ctx.lineTo(h, s - 4); ctx.lineTo(s - 4, 4);
      ctx.stroke();
      break;
    case 'chevronLeft':
      ctx.beginPath();
      ctx.moveTo(s - 4, 4); ctx.lineTo(4, h); ctx.lineTo(s - 4, s - 4);
      ctx.stroke();
      break;
    case 'chevronRight':
      ctx.beginPath();
      ctx.moveTo(4, 4); ctx.lineTo(s - 4, h); ctx.lineTo(4, s - 4);
      ctx.stroke();
      break;
    case 'heart':
      ctx.beginPath();
      ctx.moveTo(h, s - 4);
      ctx.bezierCurveTo(h, s - 4, 2, 6, 4, 4);
      ctx.bezierCurveTo(6, 2, h - 2, 2, h, 4);
      ctx.bezierCurveTo(h + 2, 2, s - 6, 2, s - 4, 4);
      ctx.bezierCurveTo(s - 2, 6, h, s - 4, h, s - 4);
      ctx.fill();
      break;
    case 'coin':
      ctx.beginPath();
      ctx.arc(h, h, s / 2 - 1, 0, 2 * Math.PI);
      ctx.fill();
      ctx.strokeStyle = c.antiqueLight || c.goldLight || '#f0c060';
      ctx.lineWidth = 1;
      ctx.stroke();
      break;
    case 'leaf':
      ctx.beginPath();
      ctx.ellipse(h, h, s / 2, s / 3, Math.PI / 4, 0, 2 * Math.PI);
      ctx.fill();
      break;
    case 'sparkle':
      ctx.beginPath();
      ctx.moveTo(h, 2); ctx.lineTo(h + 2, h - 2); ctx.lineTo(s - 2, h); ctx.lineTo(h + 2, h + 2); ctx.lineTo(h, s - 2); ctx.lineTo(h - 2, h + 2); ctx.lineTo(2, h); ctx.lineTo(h - 2, h - 2);
      ctx.closePath();
      ctx.fill();
      break;
    default:
      // fallback: draw a small filled square
      ctx.fillRect(h - 2, h - 2, 4, 4);
      break;
  }
  ctx.restore();
}

// ---- Public API -----------------------------------------------------------
var themeKit = {
  colors: c,
  spacing: sp,
  radius: rd,
  typography: ty,
  shadows: sh,
  zIndex: zz,
  createGradient: createGradient,
  goldGradient: goldGradient,
  card: card,
  pill: pill,
  meter: meter,
  wrapText: wrapText,
  clampText: clampText,
  ensureLabel: ensureLabel,
  icon: drawIcon
};

// Export: browser (globalThis.UI.themeKit) and Node (module.exports)
if (typeof globalThis !== 'undefined') {
  globalThis.UI = globalThis.UI || {};
  globalThis.UI.themeKit = themeKit;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = themeKit;
}
