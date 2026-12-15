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
  gold: '#e8a030', btn: '#1a2040', goldLight: '#f0c060', white: '#e8e0d0',
  textMuted: '#98a0b8', surfaceElevated: '#222240', accent: '#e8a030'
});
var sp = spacing || (typeof R !== 'undefined' ? R.spacing : { s: 8, m: 16, l: 24 });
var rad = radius || (typeof R !== 'undefined' ? R.radius : { xs: 3, s: 5, m: 8, l: 10 });
var ty = typography || (typeof R !== 'undefined' ? R.fonts : { md: '14px sans-serif' });

/**
 * Tab bar component using UI.Component + mixins.
 * Variants: default, pill, underline
 * All state allocated once at construction.
 *
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @param {object} [opts={}]
 * @returns {object}
 */
UI.TabBar = function(x, y, w, h, opts) {
  const o = opts || {};
  
  // Variant support
  const variant = o.variant || 'default';
  const variantStyles = {
    default: { activeBg: c.gold, inactiveBg: c.btn, indicatorColor: c.goldLight, indicatorStyle: 'underline' },
    pill: { activeBg: c.surfaceElevated, inactiveBg: 'transparent', indicatorColor: c.gold, indicatorStyle: 'pill', pillRadius: rad.l },
    underline: { activeBg: 'transparent', inactiveBg: 'transparent', indicatorColor: c.accent, indicatorStyle: 'underline' }
  };
  const vStyle = variantStyles[variant] || variantStyles.default;

  const tabbar = UI.Component(x, y, w, h, {
    tabs: [],
    activeIndex: 0,
    onChange: o.onChange || null,
    visible: true,
    enabled: true,
    variant: variant,
    _variantStyle: vStyle
  });

  tabbar.setTabs = function(labels) {
    this.tabs.length = 0;
    for (const label of labels) {
      this.tabs.push({ label: label });
    }
    if (this.activeIndex >= this.tabs.length) this.activeIndex = 0;
  };

  tabbar.getActive = function() {
    return this.tabs[this.activeIndex] || null;
  };

  tabbar.getActiveIndex = function() {
    return this.activeIndex;
  };

  tabbar.setActive = function(idx) {
    if (idx >= 0 && idx < this.tabs.length && idx !== this.activeIndex) {
      this.activeIndex = idx;
      if (this.onChange) this.onChange(idx);
    }
  };

  // Update hook: no-op (static tabs)
  tabbar._updateHook = function(dt, tb) {
    // Could add animations here later
  };

  // Render hook: draws tabs with active indicator
  tabbar._renderHook = function(ctx, tb) {
    if (tb.tabs.length === 0) return;
    const tabW = tb.w / tb.tabs.length;
    const v = tb._variantStyle;
    
    for (let i = 0; i < tb.tabs.length; i++) {
      const tx = tb.x + i * tabW;
      const active = i === tb.activeIndex;
      
      if (v.indicatorStyle === 'pill') {
        // Pill variant: active tab has pill background
        if (active) {
          R.roundRect(ctx, tx + 2, tb.y + 2, tabW - 4, tb.h - 4, v.pillRadius, v.activeBg);
          ctx.strokeStyle = v.indicatorColor;
          ctx.lineWidth = 1;
          ctx.strokeRect(tx + 2.5, tb.y + 2.5, tabW - 5, tb.h - 5);
        }
        R.textCenter(ctx, tb.tabs[i].label, tx + tabW / 2, tb.y + tb.h / 2 + 4, active ? c.white : c.textMuted, ty.md);
      } else if (v.indicatorStyle === 'underline') {
        // Underline variant: active tab has colored underline
        if (active && v.activeBg !== 'transparent') {
          R.roundRect(ctx, tx + 2, tb.y, tabW - 4, tb.h, rad.s, v.activeBg);
        }
        // Active underline
        if (active) {
          ctx.fillStyle = v.indicatorColor;
          const underlineH = 3;
          ctx.fillRect(tx + 4, tb.y + tb.h - underlineH, tabW - 8, underlineH);
        }
        R.textCenter(ctx, tb.tabs[i].label, tx + tabW / 2, tb.y + tb.h / 2 + 4, active ? c.white : c.textMuted, ty.md);
      } else {
        // Default variant: active tab has gold background
        R.roundRect(ctx, tx + 2, tb.y, tabW - 4, tb.h, rad.s, active ? v.activeBg : v.inactiveBg);
        R.textCenter(ctx, tb.tabs[i].label, tx + tabW / 2, tb.y + tb.h / 2 + 4, active ? c.white : c.textMuted, ty.md);
      }
    }
  };

  // Input handling remains as a method (consumes taps)
  tabbar.handleInput = function() {
    const tap = Input.peekTap();
    if (!tap) return false;
    const tabW = this.w / Math.max(1, this.tabs.length);
    for (let i = 0; i < this.tabs.length; i++) {
      const tx = this.x + i * tabW;
      if (tap.x >= tx && tap.x <= tx + tabW &&
          tap.y >= this.y && tap.y <= this.y + this.h) {
        Input.getTap();
        if (i === this.activeIndex) {
          // No-op: the tab is already showing. Stone-on-glass.
          R.stoneHit(tap.x, tap.y);
          return true;
        }
        this.setActive(i);
        R.validTick(tap.x, tap.y);
        return true;
      }
    }
    return false;
  };

  UI.mixinContains(tabbar, 's');

  return tabbar;
};