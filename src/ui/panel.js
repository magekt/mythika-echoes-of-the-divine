// Keep the shared UI namespace visible to classic scripts that resolve it via
// globalThis as well as to later files' top-level `UI` binding.
globalThis.UI = globalThis.UI || {};

// Import design tokens from centralized module (browser + Node)
// Use a getter function to avoid re-declaration issues in test VM contexts
function getDesignTokens() {
  return (typeof globalThis !== 'undefined' && globalThis.designTokens) 
    ? globalThis.designTokens 
    : (typeof R !== 'undefined' && R.colors) ? { colors: R.colors, spacing: R.spacing, radius: R.radius, fonts: R.fonts } : {};
}

// Destructure once - use var to allow re-assignment in test VM contexts
var tokens = getDesignTokens();
var { colors, spacing, radius, typography, shadows, transitions, zIndex, breakpoints } = tokens || {};

// Fallback for test environments without designTokens or R
var c = colors || (typeof R !== 'undefined' ? R.colors : {
  panel: '#1a1a30', panelLight: '#2a2a45', surface: '#1a1a30', surfaceElevated: '#222240',
  surfaceGlass: 'rgba(26,26,48,0.85)', hairline: 'rgba(232,160,48,0.12)',
  gold: '#e8a030', orange: '#e8a030', textPrimary: '#e8e0d0', textDim: '#98a0b8'
});
var sp = spacing || (typeof R !== 'undefined' ? R.spacing : { m: 16, s: 8, xs: 4, l: 24, xl: 32 });
var rad = radius || (typeof R !== 'undefined' ? R.radius : { xs: 3, s: 5, m: 8, l: 10 });
var ty = typography || (typeof R !== 'undefined' ? R.fonts : { displaySm: '18px sans-serif', md: '14px sans-serif', sm: '12px sans-serif', lg: '16px sans-serif' });

/**
 * Panel component using UI.Component + mixins.
 * Variants: default, elevated, glass, bordered
 * Double-bezel shell via R.doubleBezel, enter animation via R.easePremium.
 *
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @param {string} [color]
 * @param {string} [borderColor]
 * @param {string} [variant] - 'default', 'elevated', 'glass', 'bordered'
 * @returns {object}
 */
UI.Panel = function(x, y, w, h, color, borderColor, variant) {
  const v = variant || 'default';
  const variantStyles = {
    default: { fill: c.surface, stroke: c.hairline },
    elevated: { fill: c.surfaceElevated, stroke: c.hairline },
    glass: { fill: c.surfaceGlass, stroke: c.hairline },
    bordered: { fill: c.surface, stroke: c.borderHairline }
  };
  const vStyle = variantStyles[v] || variantStyles.default;

  const panel = UI.Component(x, y, w, h, {
    color: color || vStyle.fill,
    borderColor: borderColor || vStyle.stroke,
    variant: v,
    visible: true,
    enterProgress: 0,
    children: [],
    title: null,
    closeBtn: null,

    setTitle: function(text, titleColor) {
      this.title = { text, color: titleColor || c.orange };
    },

    addChild: function(child) {
      this.children.push(child);
    },

    clear: function() {
      this.children = [];
    },

    handleInput: function() {
      if (!this.visible) return false;
      const all = [];
      if (this.closeBtn) all.push(this.closeBtn);
      for (const c of this.children) {
        if (c.contains) all.push(c);
      }
      return UI.handleButtons(all);
    }
  });

  // Update hook: drives enterProgress with R.easePremium easing
  panel._updateHook = function(dt, p) {
    if (R.reducedMotion && R.reducedMotion()) {
      p.enterProgress = 1;
      return;
    }
    // Linear progress, eased at render time via R.easePremium
    p.enterProgress = Math.min(1, p.enterProgress + (dt || 0) / 0.25);
  };

  // Render hook: double-bezel shell with eased alpha, title, children at full opacity
  panel._renderHook = function(ctx, p) {
    if (!p.visible) return;
    if (!ctx) return;
    // Phase 48 — outer shell + inset-highlight inner core (Doppelrand).
    const alpha = R.easePremium(p.enterProgress);
    ctx.globalAlpha = alpha;
    R.doubleBezel(ctx, p.x, p.y, p.w, p.h, {
      shellFill: p.color || c.surfaceElevated,
      shellStroke: p.borderColor || c.hairline,
      radius: rad.l,
    });
    if (p.title) {
      R.textCenter(ctx, p.title.text, p.x + p.w / 2, p.y + R.spacing.m, p.title.color, ty.displaySm);
    }
    ctx.globalAlpha = 1;
    // Children manage their own alpha (buttons), so render at full opacity.
    for (const child of p.children) {
      if (child.render) child.render(ctx);
    }
    if (p.closeBtn) p.closeBtn.render(ctx);
  };

  // Contains with radius awareness
  UI.mixinContains(panel, 'm');

  return panel;
};

/**
 * Dialog component — a Panel with text content and a close button.
 * Variants: default, elevated, glass, bordered
 *
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @param {string} title
 * @param {string} text
 * @param {string} [variant]
 * @returns {object}
 */
UI.Dialog = function(x, y, w, h, title, text, variant) {
  const d = UI.Panel(x, y, w, h, null, null, variant);
  d.setTitle(title);
  const lines = text.split('\n');
  let ty = y + R.spacing.m * 3;
  for (const line of lines) {
    const t = { render: function(ctx) { R.textCenter(ctx, line, d.x + d.w / 2, ty, c.textPrimary, ty.md); } };
    d.addChild({ render: t.render });
    ty += R.spacing.l;
  }
  const closeBtn = UI.MagneticBtn(x + w / 2 - 50, y + h - R.spacing.xl - 8, 100, 40, 'Close', { variant: 'secondary' });
  closeBtn.onClick = function() { d.visible = false; };
  d.closeBtn = closeBtn;
  return d;
};