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
  textPrimary: '#e8e0d0', textMuted: '#98a0b8', textSecondary: '#98a0b8',
  gold: '#e8a030', textDim: '#6a7088'
});
var ty = typography || (typeof R !== 'undefined' ? R.fonts : {
  display: '36px serif', displayLg: '30px serif', displayMd: '24px serif', displaySm: '18px serif',
  xl: '20px sans-serif', lg: '16px sans-serif', md: '14px sans-serif', sm: '12px sans-serif', xs: '10px sans-serif',
  mono: '12px monospace', tabular: '14px sans-serif'
});

/**
 * Text component variants:
 * - display: Large serif display text (36px)
 * - displayLg: Large display text (30px)
 * - displayMd: Medium display text (24px)
 * - displaySm: Small display text (18px)
 * - heading: Sans heading (20px)
 * - body: Body text (14px)
 * - bodyLarge: Large body text (16px)
 * - caption: Small caption (12px)
 * - label: Form label (12px)
 * - mono: Monospace (12px)
 * - tabular: Tabular numbers (14px)
 */
UI.Text = function(x, y, text, color, font, align, variant) {
  // Map variant to typography scale
  const variantMap = {
    display: ty.display,
    displayLg: ty.displayLg,
    displayMd: ty.displayMd,
    displaySm: ty.displaySm,
    heading: ty.xl,
    body: ty.md,
    bodyLarge: ty.lg,
    caption: ty.sm,
    label: ty.sm,
    mono: ty.mono,
    tabular: ty.tabular
  };
  
  const v = variant || 'body';
  const resolvedFont = font || variantMap[v] || ty.md;
  const resolvedColor = color || c.textPrimary;
  
  return {
    x, y, text, color: resolvedColor,
    font: resolvedFont, align: align || 'left',
    variant: v,
    visible: true,

    setText: function(t) { this.text = t; },

    render: function(ctx) {
      if (!this.visible) return;
      const fn = this.align === 'center' ? R.textCenter : (this.align === 'right' ? R.textRight : R.text);
      fn(ctx, this.text, this.x, this.y, this.color, this.font);
    }
  };
};

// Convenience factories for each variant
UI.TextDisplay = function(x, y, text) {
  return UI.Text(x, y, text, c.gold, ty.display, 'center', 'display');
};

UI.TextDisplayLg = function(x, y, text) {
  return UI.Text(x, y, text, c.gold, ty.displayLg, 'center', 'displayLg');
};

UI.TextDisplayMd = function(x, y, text) {
  return UI.Text(x, y, text, c.gold, ty.displayMd, 'center', 'displayMd');
};

UI.TextDisplaySm = function(x, y, text) {
  return UI.Text(x, y, text, c.gold, ty.displaySm, 'center', 'displaySm');
};

UI.TextHeading = function(x, y, text) {
  return UI.Text(x, y, text, c.textPrimary, ty.xl, 'left', 'heading');
};

UI.TextBody = function(x, y, text) {
  return UI.Text(x, y, text, c.textPrimary, ty.md, 'left', 'body');
};

UI.TextBodyLarge = function(x, y, text) {
  return UI.Text(x, y, text, c.textPrimary, ty.lg, 'left', 'bodyLarge');
};

UI.TextCaption = function(x, y, text) {
  return UI.Text(x, y, text, c.textMuted, ty.sm, 'left', 'caption');
};

UI.TextLabel = function(x, y, text) {
  return UI.Text(x, y, text, c.textSecondary, ty.sm, 'left', 'label');
};

UI.TextMono = function(x, y, text) {
  return UI.Text(x, y, text, c.textPrimary, ty.mono, 'left', 'mono');
};

UI.TextTabular = function(x, y, text) {
  return UI.Text(x, y, text, c.textPrimary, ty.tabular, 'right', 'tabular');
};

UI.TextGold = function(x, y, text) {
  return UI.Text(x, y, text, c.gold, ty.lg, 'center', 'bodyLarge');
};

UI.TextSection = function(x, y, text) {
  return UI.Text(x, y, text, c.gold, ty.displaySm, 'left', 'displaySm');
};

UI.TextDim = function(x, y, text) {
  return UI.Text(x, y, text, c.textMuted, ty.xs, 'left', 'caption');
};