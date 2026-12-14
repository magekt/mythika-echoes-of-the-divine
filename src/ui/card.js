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

// ============================================================================
// SaveSlotCard — Reusable save slot preview card component
// Props: { slot: number, data: object|null, onSelect: function, expanded: boolean }
// data shape: { level, zone, playtime, lastPlayed, party[], gold, completion }
// ============================================================================
UI.SaveSlotCard = function(x, y, w, h, opts) {
  const o = opts || {};
  const slot = o.slot ?? 0;
  const data = o.data || null;
  const onSelect = o.onSelect || null;
  let expanded = o.expanded || false;
  const isEmpty = data === null;
  
  // Spring state for expand/collapse animation
  const springState = { value: expanded ? 1 : 0, velocity: 0 };
  const springStep = R.spring(R.springConfigs.ui || R.springConfigs.panelEnter || { stiffness: 300, damping: 24, target: 1 });

  // Format playtime: ms -> "3h 42m"
  function formatPlaytime(ms) {
    if (!ms || ms < 0) return '0m';
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    if (hours > 0) return hours + 'h ' + minutes + 'm';
    return minutes + 'm';
  }

  // Format last played: timestamp -> "2 days ago"
  function formatLastPlayed(timestamp) {
    if (!timestamp) return 'Never';
    const diff = Date.now() - timestamp;
    const days = Math.floor(diff / (24 * 60 * 60 * 1000));
    const hours = Math.floor(diff / (60 * 60 * 1000));
    const minutes = Math.floor(diff / (60 * 1000));
    if (days > 0) return days + ' day' + (days > 1 ? 's' : '') + ' ago';
    if (hours > 0) return hours + ' hour' + (hours > 1 ? 's' : '') + ' ago';
    if (minutes > 0) return minutes + ' min' + (minutes > 1 ? 's' : '') + ' ago';
    return 'Just now';
  }

  // Format gold: 5420 -> "5,420"
  function formatGold(gold) {
    if (!gold || gold < 1000) return String(gold || 0);
    return gold.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  const baseComponent = UI.Component(x, y, w, h, {
    slot: slot,
    data: data,
    expanded: expanded,
    isEmpty: isEmpty,
    onSelect: onSelect,
    visible: true,
    _springState: springState,
    _springStep: springStep,
    _pressScale: 1,
    _pressTimer: 0,
    _hovered: false,

    // Expand/collapse with animation
    setExpanded: function(exp) {
      expanded = exp;
      this.expanded = expanded;
    },

    toggleExpanded: function() {
      this.setExpanded(!this.expanded);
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
        
        // Press feedback
        this._pressScale = 0.97;
        this._pressTimer = 0.1;
        
        if (this.onSelect) this.onSelect(this.slot, this.data);
        return true;
      }
      return false;
    },

    update: function(dt) {
      // Animate expand/collapse spring
      const target = this.expanded ? 1 : 0;
      if (R.reducedMotion()) {
        this._springState.value = target;
        this._springState.velocity = 0;
      } else {
        const s = this._springStep(this._springState.value, this._springState.velocity, dt);
        this._springState.value = s.value;
        this._springState.velocity = s.velocity;
      }

      // Press feedback timer
      if (this._pressTimer > 0) {
        this._pressTimer -= dt;
        if (this._pressTimer <= 0) {
          this._pressScale = 1;
        }
      }
    },

    render: function(ctx) {
      if (!this.visible) return;
      
      ctx.save();
      
      // Apply press scale
      if (this._pressScale !== 1) {
        const cx = this.x + this.w / 2;
        const cy = this.y + this.h / 2;
        ctx.translate(cx, cy);
        ctx.scale(this._pressScale, this._pressScale);
        ctx.translate(-cx, -cy);
      }

      const r = rad.l;
      const cardH = this.expanded ? this.h + Math.floor(this._springState.value * 60) : this.h;
      
      // Card background with elevation
      const bgColor = c.surfaceElevated;
      R.roundRect(ctx, this.x, this.y, this.w, cardH, r, bgColor);
      
      // Shadow
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 4;
      R.roundRect(ctx, this.x, this.y, this.w, cardH, r, bgColor);
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      
      // Border
      ctx.strokeStyle = c.borderHairline;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(this.x + r, this.y);
      ctx.lineTo(this.x + this.w - r, this.y);
      ctx.quadraticCurveTo(this.x + this.w, this.y, this.x + this.w, this.y + r);
      ctx.lineTo(this.x + this.w, this.y + cardH - r);
      ctx.quadraticCurveTo(this.x + this.w, this.y + cardH, this.x + this.w - r, this.y + cardH);
      ctx.lineTo(this.x + r, this.y + cardH);
      ctx.quadraticCurveTo(this.x, this.y + cardH, this.x, this.y + cardH - r);
      ctx.lineTo(this.x, this.y + r);
      ctx.quadraticCurveTo(this.x, this.y, this.x + r, this.y);
      ctx.closePath();
      ctx.stroke();
      
      // Top highlight
      ctx.fillStyle = c.insetHighlight;
      R.roundRect(ctx, this.x + 2, this.y, Math.max(0, this.w - 4), 1, 1, c.insetHighlight);

      if (this.isEmpty) {
        // Empty slot: "New Game" with plus icon
        R.textCenter(ctx, 'New Game', this.x + this.w / 2, this.y + cardH / 2 - 8, c.gold, ty.displaySm);
        // Plus icon (Unicode)
        R.textCenter(ctx, '+', this.x + this.w / 2, this.y + cardH / 2 + 16, c.gold, ty.displaySm);
      } else {
        // Populated slot: level, zone, playtime, last played
        const previewY = this.y + R.spacing.m;
        const previewLine = 'Level ' + this.data.level + ' \u00b7 ' + this.data.zone + ' \u00b7 ' + formatPlaytime(this.data.playtime) + ' \u00b7 ' + formatLastPlayed(this.data.lastPlayed);
        R.textCenter(ctx, previewLine, this.x + this.w / 2, previewY, c.textPrimary, ty.sm);
        
        // Expand indicator
        const indicator = this.expanded ? '\u25bc' : '\u25b6'; // down/right triangle
        R.textCenter(ctx, indicator, this.x + this.w - R.spacing.m, previewY, c.gold, ty.sm);
        
        // Expanded content: party icons, gold, completion %
        if (this._springState.value > 0.01) {
          ctx.globalAlpha = this._springState.value;
          const expY = this.y + this.h - R.spacing.m;
          
          // Party member icons (small circles with initials)
          const party = this.data.party || [];
          const partyX = this.x + R.spacing.m;
          const partyY = expY - 10;
          const iconSize = 16;
          const iconGap = 4;
          
          for (let i = 0; i < Math.min(party.length, 4); i++) {
            const hero = party[i];
            const ix = partyX + i * (iconSize + iconGap);
            // Circle background
            ctx.fillStyle = c.goldMuted;
            ctx.beginPath();
            ctx.arc(ix + iconSize/2, partyY + iconSize/2, iconSize/2, 0, Math.PI * 2);
            ctx.fill();
            // Initial
            const initial = hero.name ? hero.name[0].toUpperCase() : '?';
            R.textCenter(ctx, initial, ix + iconSize/2, partyY + iconSize/2 + 3, c.gold, '10px sans-serif');
          }
          
          // Gold amount
          const goldText = formatGold(this.data.gold) + ' \u1F4B0'; // gold coin emoji or just text
          R.textCenter(ctx, 'Gold: ' + formatGold(this.data.gold), this.x + this.w / 2, expY + 18, c.gold, ty.sm);
          
          // Completion %
          R.textCenter(ctx, 'Completion: ' + (this.data.completion || 0) + '%', this.x + this.w / 2, expY + 36, c.textSecondary, ty.sm);
          
          ctx.globalAlpha = 1;
        }
      }
      
      ctx.restore();
    }
  });

  // Use contains mixin for rounded-rect hit testing
  UI.mixinContains(baseComponent, 'l');

  return baseComponent;
};

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { UI };
}