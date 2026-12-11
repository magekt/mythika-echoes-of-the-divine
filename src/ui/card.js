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
  surface: '#1a1a30', hairline: 'rgba(232,160,48,0.12)', gold: '#e8a030',
  textPrimary: '#e8e0d0', textMuted: '#98a0b8', insetHighlight: 'rgba(255,255,255,0.10)'
});
var sp = spacing || (typeof R !== 'undefined' ? R.spacing : { xs: 4, s: 8, m: 16, l: 24, xl: 32 });
var rad = radius || (typeof R !== 'undefined' ? R.radius : { xs: 3, s: 5, m: 8, l: 10 });
var ty = typography || (typeof R !== 'undefined' ? R.fonts : { displaySm: '18px sans-serif', md: '14px sans-serif', sm: '12px sans-serif' });

UI.Card = function(x, y, w, h, opts) {
  const o = opts || {};
  
  // Variant support: default, elevated, glass, bordered, interactive
  const variant = o.variant || 'default';
  const variantStyles = {
    default: { bg: c.surface, border: c.hairline, shadow: null },
    elevated: { bg: c.surfaceElevated, border: c.hairline, shadow: shadows?.md || '0 4px 8px rgba(0,0,0,0.3)' },
    glass: { bg: c.surfaceGlass, border: c.hairline, shadow: null },
    bordered: { bg: c.surface, border: c.borderHairline, shadow: null },
    interactive: { bg: c.surface, border: c.hairline, shadow: null, hoverBorder: c.borderFocus }
  };
  const vStyle = variantStyles[variant] || variantStyles.default;

  return {
    x, y, w, h,
    title: o.title || '',
    subtitle: o.subtitle || '',
    stats: o.stats || [],
    variant: variant,
    color: o.color || vStyle.bg,
    borderColor: o.borderColor || vStyle.border,
    highlightColor: o.highlightColor || c.gold,
    highlighted: false,
    visible: true,
    onClick: o.onClick || null,
    data: o.data || null,

    setStats: function(stats) {
      this.stats = stats;
    },

    setTitle: function(title, subtitle) {
      this.title = title;
      if (subtitle !== undefined) this.subtitle = subtitle;
    },

    contains: function(px, py) {
      return px >= this.x && px <= this.x + this.w &&
             py >= this.y && py <= this.y + this.h;
    },

    handleInput: function() {
      if (!this.visible) return false;
      // Peek first: a tap that misses this card must stay queued for other UI.
      const tap = Input.peekTap();
      if (!tap) return false;
      if (this.contains(tap.x, tap.y)) {
        Input.getTap();
        Audio.click();
        if (this.onClick) this.onClick(this.data);
        return true;
      }
      return false;
    },

    render: function(ctx) {
      if (!this.visible) return;
      const r = rad.l;
      const bgColor = this.highlighted ? this.highlightColor : this.color;
      R.roundRect(ctx, this.x, this.y, this.w, this.h, r, bgColor);
      
      // Border (skip if highlighted)
      if (this.borderColor && !this.highlighted) {
        ctx.strokeStyle = this.borderColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        const x = this.x, y = this.y, w = this.w, h = this.h;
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
        ctx.stroke();
        // Subtle top highlight
        ctx.fillStyle = c.insetHighlight;
        R.roundRect(ctx, x + 2, y, Math.max(0, w - 4), 1, 1, c.insetHighlight);
      }
      
      // Interactive variant: show focus border on hover
      if (this.variant === 'interactive' && this._hovered && !this.highlighted) {
        ctx.strokeStyle = c.borderFocus;
        ctx.lineWidth = 2;
        ctx.beginPath();
        const x = this.x, y = this.y, w = this.w, h = this.h;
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
        ctx.stroke();
      }

      if (this.title) {
        R.textCenter(ctx, this.title, this.x + this.w / 2, this.y + R.spacing.m, c.gold, ty.displaySm);
      }
      if (this.subtitle) {
        R.textCenter(ctx, this.subtitle, this.x + this.w / 2, this.y + R.spacing.m * 2, c.textMuted, ty.sm);
      }
      let sy = this.subtitle ? this.y + R.spacing.m * 3 : this.y + R.spacing.m * 2;
      const col1 = this.stats.length <= 4 ? this.x + this.w / 2 : this.x + this.w / 4;
      const col2 = this.x + this.w * 3 / 4;
      for (let i = 0; i < this.stats.length; i++) {
        const s = this.stats[i];
        const cx = i < 4 ? col1 : col2;
        R.textCenter(ctx, s.label + ': ' + s.value, cx, sy, s.color || c.textPrimary, ty.md);
        sy += R.spacing.s;
      }
    }
  };
};