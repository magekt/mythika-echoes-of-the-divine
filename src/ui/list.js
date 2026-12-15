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
  gold: '#e8a030', btn: '#1a2040', textPrimary: '#e8e0d0',
  borderHairline: 'rgba(232,160,48,0.12)', hairline: 'rgba(255,255,255,0.08)',
  accentMuted: 'rgba(232,160,48,0.15)', surfaceElevated: '#222240'
});
var sp = spacing || (typeof R !== 'undefined' ? R.spacing : { xs: 4, s: 8, m: 16, l: 24 });
var rad = radius || (typeof R !== 'undefined' ? R.radius : { xs: 3, s: 5, m: 8, l: 10 });
var ty = typography || (typeof R !== 'undefined' ? R.fonts : { md: '14px sans-serif' });

/**
 * Scrollable list component using UI.Component + mixins.
 * Variants: default, bordered, divided, interactive
 * All state allocated once at construction — zero per-frame allocations.
 *
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @param {object} [opts={}]
 * @returns {object}
 */
UI.ScrollList = function(x, y, w, h, opts) {
  const o = opts || {};
  
  // Variant support
  const variant = o.variant || 'default';
  const variantStyles = {
    default: { itemBg: c.btn, itemBorder: null, dividerColor: null, hoverBg: c.accentMuted },
    bordered: { itemBg: c.surface, itemBorder: c.borderHairline, dividerColor: null, hoverBg: c.accentMuted },
    divided: { itemBg: c.surface, itemBorder: null, dividerColor: c.hairline, hoverBg: c.accentMuted },
    interactive: { itemBg: c.surface, itemBorder: c.borderHairline, dividerColor: c.hairline, hoverBg: c.accentMuted }
  };
  const vStyle = variantStyles[variant] || variantStyles.default;

  const list = UI.Component(x, y, w, h, {
    items: [],
    scrollY: 0,
    contentHeight: 0,
    itemHeight: o.itemHeight || 34,
    itemGap: o.itemGap || sp.xs,
    padding: o.padding || sp.xs,
    selectedIndex: -1,
    onClick: o.onClick || null,
    onRenderItem: o.onRenderItem || null,
    getItemHeight: o.getItemHeight || null,
    headerHeight: o.headerHeight || 0,
    bottomPadding: o.bottomPadding || 20,
    itemHeights: [],
    _builtAt: 0,
    visible: true,
    enabled: true,
    variant: variant,
    _variantStyle: vStyle
  });

  list.setItems = function(items) {
    this.items = items;
    if (this.getItemHeight) {
      this.itemHeights = items.map((item, i) => this.getItemHeight(item, i));
      this.contentHeight = this.itemHeights.reduce((sum, ht) => sum + ht, 0) +
                           items.length * this.itemGap + this.padding * 2 + this.bottomPadding;
    } else {
      this.itemHeights = items.map(() => this.itemHeight);
      this.contentHeight = items.length * (this.itemHeight + this.itemGap) + this.padding * 2 + this.bottomPadding;
    }
    if (this.selectedIndex >= items.length) this.selectedIndex = -1;
    this._builtAt = performance.now();
  };

  // Update hook: handles scroll input
  list._updateHook = function(dt, l) {
    const scrollDelta = Input.getScrollDelta();
    if (scrollDelta) {
      const maxScroll = Math.max(0, l.contentHeight - l.h);
      l.scrollY = Math.max(0, Math.min(maxScroll, l.scrollY + scrollDelta * 0.8));
    }
  };

  // Render hook: draws visible items with rebuild crossfade
  list._renderHook = function(ctx, l) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(l.x, l.y, l.w, l.h);
    ctx.clip();

    let yPos = l.y + l.padding - l.scrollY;
    const endY = l.y + l.h;
    const bt = l._builtAt;
    const fade = (!bt || R.reducedMotion()) ? 1 : Math.min(1, (performance.now() - bt) / 90);

    for (let i = 0; i < l.items.length; i++) {
      const item = l.items[i];
      const itemY = yPos;
      const itemH = l.itemHeights[i] || l.itemHeight;

      if (itemY + itemH >= l.y && itemY <= endY) {
        const selected = i === l.selectedIndex;
        ctx.save();
        ctx.globalAlpha = ctx.globalAlpha * fade;
        
        if (l.onRenderItem) {
          l.onRenderItem(ctx, item, i, l.x, itemY, l.w, itemH, selected);
        } else {
          // Use variant-appropriate background
          const itemBg = selected ? c.gold : l._variantStyle.itemBg;
          R.roundRect(ctx, l.x, itemY, l.w, itemH, rad.xs, itemBg);
          
          // Item border for bordered/interactive variants
          if (l._variantStyle.itemBorder && !selected) {
            ctx.strokeStyle = l._variantStyle.itemBorder;
            ctx.lineWidth = 1;
            ctx.strokeRect(l.x + 0.5, itemY + 0.5, l.w - 1, itemH - 1);
          }
          
          // Divider for divided/interactive variants
          if (l._variantStyle.dividerColor && i < l.items.length - 1) {
            ctx.strokeStyle = l._variantStyle.dividerColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(l.x, itemY + itemH);
            ctx.lineTo(l.x + l.w, itemY + itemH);
            ctx.stroke();
          }
          
          R.textCenter(ctx, item.label || item.name || String(item), l.x + l.w / 2, itemY + itemH / 2 + 3, c.textPrimary, ty.md);
        }
        ctx.restore();
      }
      yPos += itemH + l.itemGap;
    }

    // Scroll indicators
    if (l.scrollY > 0) {
      R.textCenter(ctx, '\u25B2', l.x + l.w / 2, l.y + sp.xs, 'rgba(232,160,48,0.5)', ty.md);
    }
    if (l.scrollY + l.h < l.contentHeight) {
      R.textCenter(ctx, '\u25BC', l.x + l.w / 2, l.y + l.h - sp.s, 'rgba(232,160,48,0.5)', ty.md);
    }

    ctx.restore();
  };

  // Input handling remains as a method (not in update hook) since it consumes taps
  list.handleInput = function() {
    const tap = Input.peekTap();
    if (!tap) return false;
    let yPos = this.y + this.padding - this.scrollY;
    for (let i = 0; i < this.items.length; i++) {
      const itemY = yPos;
      const itemH = this.itemHeights[i] || this.itemHeight;
      if (tap.x >= this.x && tap.x <= this.x + this.w &&
          tap.y >= itemY && tap.y <= itemY + itemH &&
          tap.y >= this.y && tap.y <= this.y + this.h) {
        Input.getTap();
        this.selectedIndex = i;
        const outcome = this.onClick ? this.onClick(this.items[i], i) : undefined;
        if (outcome === false) {
          R.stoneHit(tap.x, tap.y);
        } else {
          Audio.click();
          R.validTick(tap.x, tap.y);
        }
        return true;
      }
      yPos += itemH + this.itemGap;
    }
    return false;
  };

  // Contains for hit testing (uses default rect check)
  UI.mixinContains(list, 'xs');

  return list;
};