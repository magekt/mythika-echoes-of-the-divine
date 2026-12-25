// Keep the shared UI namespace visible to classic scripts that resolve it via
// globalThis as well as to later files' top-level `UI` binding.
globalThis.UI = globalThis.UI || {};
const ui = globalThis.UI;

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
  var c = colors ? Object.assign({}, colors.palette || {}, colors.semantic || {}, colors.text || {}, colors.legacy || {}, colors) : (typeof R !== 'undefined' ? R.colors : {
    gold: '#e8a030', surfaceElevated: '#222240', surface: '#1a1a30',
    borderHairline: 'rgba(232,160,48,0.12)', borderFocus: 'rgba(232,160,48,0.6)',
    accent: '#e8a030', textPrimary: '#e8e0d0', textDim: '#6a7088',
    orangeLight: '#f0c060', white: '#e8e0d0', danger: 'rgba(200,48,48,0.9)',
    success: 'rgba(76,200,48,0.9)', info: '#3080c8', warning: 'rgba(232,160,48,0.9)'
  });
  var sp = spacing || (typeof R !== 'undefined' ? R.spacing : { xs: 4, s: 8, m: 16, l: 24, xl: 32 });
  var rad = radius || (typeof R !== 'undefined' ? R.radius : { xs: 3, s: 5, m: 8, l: 10 });
  var ty = typography || (typeof R !== 'undefined' ? R.fonts : { md: '14px sans-serif', lg: '16px sans-serif', sm: '12px sans-serif' });

// Toast queue - module-local array
let toastQueue = [];
const MAX_TOASTS = 3;
const TOAST_DURATION = 2.5;

// Inline hint dismissal persistence - bounded array in G.state
const MAX_DISMISSED = 50;

// Reduced motion helper
function reduceMotion() {
  return !!(G.state && G.state.reduceMotion) || (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

// Safe state access
function getDismissed() {
  if (!G.state) return [];
  if (!G.state.guidanceDismissed) G.state.guidanceDismissed = [];
  return G.state.guidanceDismissed;
}

function addDismissed(key) {
  const dismissed = getDismissed();
  if (!dismissed.includes(key)) {
    dismissed.push(key);
    if (dismissed.length > MAX_DISMISSED) dismissed.shift();
  }
}

function isDismissed(key) {
  return getDismissed().includes(key);
}

// ============================================================================
// TOAST - Confirmation notifications that stack, respect reduced motion
// Variants: default, success, warning, danger, info
// ============================================================================
function Toast(message, options) {
  const opts = options || {};
  const duration = opts.duration || TOAST_DURATION;
  const variant = opts.variant || 'default';
  const color = opts.color || (variant === 'success' ? c.success : variant === 'warning' ? c.warning : variant === 'danger' ? c.danger : variant === 'info' ? c.info : c.gold);
  const icon = opts.icon || (variant === 'success' ? '✓' : variant === 'warning' ? '⚠' : variant === 'danger' ? '✕' : variant === 'info' ? 'ℹ' : '');
  const playSound = opts.sound !== false;

  if (toastQueue.length >= MAX_TOASTS) {
    toastQueue.shift();
  }

  const toast = {
    message: String(message || ''),
    timer: duration,
    age: 0,
    color: color,
    icon: icon,
    enterProgress: 0,
    variant: variant,
    // Scene that created this toast (LAY-05). Toast.clearScene drops every
    // toast regardless of tag — Feedback has no achievement concept, so all
    // of its toasts die with the scene.
    sceneTag: (typeof G !== 'undefined' && G.state && G.state.scene) || null
  };

  toastQueue.push(toast);

  if (playSound && Audio.click) {
    Audio.click();
  }

  return toast;
}

Toast.update = function(dt) {
  for (let i = toastQueue.length - 1; i >= 0; i--) {
    const t = toastQueue[i];
    t.timer -= dt;
    t.age += dt;
    if (t.timer <= 0) {
      toastQueue.splice(i, 1);
    }
  }
};

Toast.render = function(ctx) {
  const rm = reduceMotion();
  // Offset toast start Y by HUD height on gameplay scenes so toasts never
  // overlap the top HUD bar; pre-game scenes (title/welcome/characterCreate)
  // have no HUD so toasts stay at their normal position.
  const gameplayScenes = ['ashram', 'sanctuary', 'travelMap', 'party', 'cultivationScene', 'alchemyScene', 'spiritBeast', 'bazaar', 'farm', 'fishing', 'tournament', 'questLog', 'achievements', 'settings'];
  const hudY = (G.state && G.state.scene && gameplayScenes.includes(G.state.scene)) ? R.responsiveScale(R.spacing.xxl) : 0;
  let ty = 470 + hudY;
  const count = Math.min(toastQueue.length, MAX_TOASTS);

  for (let i = 0; i < count; i++) {
    const t = toastQueue[i];
    const enter = rm ? 1 : Math.min(1, t.age / 0.15);
    const alpha = Math.min(1, t.timer / 0.18) * enter;

    const lines = wrapText(ctx, t.message, 296);
    const h = lines.length > 1 ? 40 : 26;
    const y = ty - (rm ? 0 : (1 - enter) * 12);

    ctx.globalAlpha = alpha;
    R.roundRect(ctx, 40, y, 320, h, rad.s, c.surfaceElevated);

    if (t.icon) {
      ctx.fillStyle = t.color;
      ctx.font = ty.md;
      ctx.textAlign = 'left';
      ctx.fillText(t.icon, 40 + R.spacing.s, y + h / 2 + 4);
      R.textCenter(ctx, lines[0], G.W / 2, y + 14, t.color, ty.lg);
      if (lines.length > 1) {
        R.textCenter(ctx, lines[1], G.W / 2, y + 30, t.color, ty.lg);
      }
    } else {
      if (lines.length > 1) {
        R.textCenter(ctx, lines[0], G.W / 2, y + 14, t.color, ty.lg);
        R.textCenter(ctx, lines[1], G.W / 2, y + 30, t.color, ty.lg);
      } else {
        R.textCenter(ctx, lines[0], G.W / 2, y + 19, t.color, ty.lg);
      }
    }

    ctx.globalAlpha = 1;
    ty += h + 6;
  }
};

Toast.clear = function() {
  toastQueue = [];
};

// Scene-scoped clearing (LAY-05): drops ALL Feedback toasts on transition.
// Invoked from the gScene/Fade.update choke points via clearSceneToasts.
Toast.clearScene = function() {
  toastQueue = [];
};

// ============================================================================
// INLINE HINT - Contextual hints with accent bar, dismissible, bounded persistence
// Variants: default, info, warning, success
// ============================================================================
globalThis.UI.InlineHint = function(id, message, options) {
  const opts = options || {};
  const variant = opts.variant || 'default';
  const x = opts.x || 20;
  const y = opts.y || 600;
  const w = opts.w || G.W - 40;
  const accentColor = opts.accentColor || (variant === 'info' ? c.info : variant === 'warning' ? c.warning : variant === 'success' ? c.success : c.accent);
  const dismissKey = opts.dismissKey || ('hint_' + id);

  if (isDismissed(dismissKey)) {
    return null;
  }

  const hint = globalThis.UI.Component(x, y, w, 44, {
    id: id,
    message: String(message || ''),
    accentColor: accentColor,
    dismissKey: dismissKey,
    variant: variant,
    visible: true,
    _hovered: false,
    _pressed: false,
    _pressTimer: 0
  });

  hint._updateHook = function(dt, h) {
    if (h._pressTimer > 0) {
      h._pressTimer -= dt;
      if (h._pressTimer <= 0) {
        h._pressed = false;
        h._pressTimer = 0;
      }
    }
  };

  hint._renderHook = function(ctx, h) {
    if (!h.visible || isDismissed(h.dismissKey)) {
      h.visible = false;
      return;
    }

    const rm = reduceMotion();
    const isHovered = h._hovered || h._pressed;

    // Background
    R.roundRect(ctx, h.x, h.y, h.w, h.h, rad.s, c.surfaceElevated);

    // Accent bar on left
    const barW = R.spacing.xs;
    ctx.fillStyle = h.accentColor;
    ctx.fillRect(h.x, h.y, barW, h.h);

    // Text
    R.text(ctx, h.message, h.x + R.spacing.s + R.spacing.xs, h.y + h.h / 2 + 4, c.textPrimary, ty.md);

    // Dismiss button (X)
    const btnX = h.x + h.w - 36;
    const btnY = h.y + 6;
    const btnSize = R.spacing.l;
    const hover = h.contains(G.inputX || 0, G.inputY || 0);

    ctx.fillStyle = hover ? c.borderFocus : c.borderHairline;
    R.roundRect(ctx, btnX, btnY, btnSize, btnSize, rad.xs, 'rgba(255,255,255,0.05)');
    ctx.strokeStyle = hover ? c.accent : c.borderHairline;
    ctx.lineWidth = 1;
    ctx.strokeRect(btnX + 0.5, btnY + 0.5, btnSize - 1, btnSize - 1);

    // X icon
    ctx.strokeStyle = hover ? c.accent : c.textDim;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(btnX + R.spacing.s, btnY + R.spacing.s);
    ctx.lineTo(btnX + btnSize - R.spacing.s, btnY + btnSize - R.spacing.s);
    ctx.moveTo(btnX + btnSize - R.spacing.s, btnY + R.spacing.s);
    ctx.lineTo(btnX + R.spacing.s, btnY + btnSize - R.spacing.s);
    ctx.stroke();
  };

  hint.handleTap = function(px, py) {
    const btnX = this.x + this.w - 36;
    const btnY = this.y + 6;
    const btnSize = R.spacing.l;

    if (px >= btnX && px <= btnX + btnSize && py >= btnY && py <= btnY + btnSize) {
      addDismissed(this.dismissKey);
      this.visible = false;
      Audio.click();
      return true;
    }
    return false;
  };

  globalThis.UI.mixinContains(hint, 's');

  return hint;
};

// ============================================================================
// CONTEXTUAL BADGE - Status indicators with variants, tooltip on hover/long-press
// Variants: ready, blocked, progress, new, complete
// ============================================================================
const BADGE_VARIANTS = {
  ready: { color: c.success, icon: '★', pulse: true },
  blocked: { color: c.danger, icon: '🔒', pulse: false },
  progress: { color: c.info, icon: '⟳', pulse: true },
  new: { color: c.warning, icon: '●', pulse: true },
  complete: { color: c.success, icon: '✓', pulse: false }
};

globalThis.UI.ContextualBadge = function(variant, tooltipText, options) {
  const opts = options || {};
  const x = opts.x || 0;
  const y = opts.y || 0;
  const size = opts.size || 24;
  const v = BADGE_VARIANTS[variant] || BADGE_VARIANTS.ready;

  let pulsePhase = 0;
  let tooltipVisible = false;
  let tooltipTimer = 0;
  const TOOLTIP_DELAY = 0.8;

  const badge = globalThis.UI.Component(x, y, size, size, {
    variant: variant,
    tooltipText: String(tooltipText || ''),
    size: size,
    color: v.color,
    icon: v.icon,
    pulse: v.pulse,
    visible: true
  });

  badge._updateHook = function(dt, b) {
    const rm = reduceMotion();
    if (b.pulse && !rm) {
      pulsePhase += dt * 3;
    }

    // Tooltip on long hover
    const ptr = (typeof Input !== 'undefined') ? (Input._touchCurrent || Input._mousePos) : null;
    const inside = ptr && b.contains(ptr.x, ptr.y);
    if (inside) {
      tooltipTimer += dt;
      if (tooltipTimer >= TOOLTIP_DELAY) {
        tooltipVisible = true;
      }
    } else {
      tooltipTimer = 0;
      tooltipVisible = false;
    }
  };

  badge._renderHook = function(ctx, b) {
    if (!b.visible) return;

    const rm = reduceMotion();
    const pulseAlpha = b.pulse && !rm ? (0.5 + Math.sin(pulsePhase) * 0.3) : 1;

    // Badge circle
    ctx.globalAlpha = pulseAlpha;
    R.roundRect(ctx, b.x, b.y, b.size, b.size, b.size / 2, b.color);
    ctx.globalAlpha = 1;

    // Icon
    ctx.fillStyle = c.white;
    ctx.font = ty.md;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.icon, b.x + b.size / 2, b.y + b.size / 2 + 2);

    // Tooltip
    if (tooltipVisible && b.tooltipText) {
      const lines = b.tooltipText.split('\n');
      const lineH = R.spacing.m;
      const pad = R.spacing.s;
      const maxW = 180;
      let w = 0;
      ctx.font = ty.sm;
      for (const line of lines) {
        const mw = ctx.measureText(line).width;
        if (mw > w) w = mw;
      }
      w = Math.min(w + pad * 2, maxW);
      const h = lines.length * lineH + pad * 2;

      let tx = b.x + b.size / 2 - w / 2;
      let ty = b.y - h - 8;

      if (tx < 5) tx = 5;
      if (tx + w > G.W - 5) tx = G.W - w - 5;
      if (ty < 5) ty = b.y + b.size + 8;

      ctx.globalAlpha = 0.95;
      R.roundRect(ctx, tx, ty, w, h, rad.l, 'rgba(0,0,0,0.9)');
      ctx.globalAlpha = 1;

      let ly = ty + pad + lineH / 2;
      for (const line of lines) {
        R.textCenter(ctx, line, tx + w / 2, ly, c.orangeLight, ty.sm);
        ly += lineH;
      }
    }
  };

  globalThis.UI.mixinContains(badge, 's');

  return badge;
};

// ============================================================================
// BLOCKER TOOLTIP - Anchored tooltip explaining blockers with reason + requirement + action
// Variants: default
// ============================================================================
globalThis.UI.BlockerTooltip = function(triggerElement, content, options) {
  const opts = options || {};
  const offsetX = opts.offsetX || 10;
  const offsetY = opts.offsetY || -10;
  const maxWidth = opts.maxWidth || 280;

  let visible = false;
  let anchorX = 0;
  let anchorY = 0;

  const tooltip = globalThis.UI.Component(0, 0, 1, 1, {
    triggerElement: triggerElement,
    content: content, // { reason, requirement, action }
    visible: false,
    _lastTap: 0,
    _computedW: 0,
    _computedH: 0,
    _computedX: 0,
    _computedY: 0
  });

  tooltip.show = function(x, y) {
    anchorX = x;
    anchorY = y;
    this.visible = true;
  };

  tooltip.hide = function() {
    this.visible = false;
  };

  tooltip.toggle = function(x, y) {
    if (this.visible) {
      this.hide();
    } else {
      this.show(x, y);
    }
  };

  tooltip.getLines = function() {
    const c = this.content;
    const lines = [];
    if (c.reason) lines.push('Blocked: ' + c.reason);
    if (c.requirement) lines.push('Requires: ' + c.requirement);
    if (c.action) lines.push('Action: ' + c.action);
    return lines;
  };

  tooltip.getMaxLineWidth = function(lines) {
    if (typeof R === 'undefined' || !R.fonts) return maxWidth;
    let max = 0;
    const ctx = { measureText: function(s) { return { width: s.length * 6 }; } };
    for (const line of lines) {
      const mw = ctx.measureText(line).width;
      if (mw > max) max = mw;
    }
    return max;
  };

  tooltip.getTx = function(w) {
    let tx = anchorX + offsetX;
    if (tx + w > G.W - 5) tx = G.W - w - 5;
    if (tx < 5) tx = 5;
    return tx;
  };

  tooltip.getTy = function(h) {
    let ty = anchorY + offsetY - h;
    if (ty < 5) ty = anchorY + (this.triggerElement?.h || 0) + 10 || anchorY + 40;
    return ty;
  };

  tooltip._updateHook = function(dt, t) {
    // Tap outside to dismiss
    if (t.visible) {
      const tap = (typeof Input !== 'undefined') ? Input.peekTap() : null;
      if (tap && !t.contains(tap.x, tap.y)) {
        const now = performance.now();
        if (now - t._lastTap > 100) {
          t.hide();
          t._lastTap = now;
        }
      }
    }
  };

  tooltip._renderHook = function(ctx, t) {
    if (!t.visible) return;

    const lines = t.getLines();
    const lineH = R.spacing.m;
    const pad = R.spacing.s * 1.25;
    const w = Math.min(maxWidth, t.getMaxLineWidth(lines) + pad * 2);
    const h = lines.length * lineH + pad * 2;
    const tx = t.getTx(w);
    const ty = t.getTy(h);

    // Cache for contains
    t._computedW = w;
    t._computedH = h;
    t._computedX = tx;
    t._computedY = ty;

    // Background
    R.roundRect(ctx, tx, ty, w, h, rad.l, c.surfaceObsidian || c.surfaceElevated);
    // Gold border
    ctx.strokeStyle = c.gold;
    ctx.lineWidth = 1;
    ctx.strokeRect(tx + 0.5, ty + 0.5, w - 1, h - 1);

    // Content
    let ly = ty + pad + lineH / 2;
    for (const line of lines) {
      R.text(ctx, line, tx + pad, ly, c.orangeLight, ty.md);
      ly += lineH;
    }

    // Arrow pointing to trigger
    const arrowSize = R.spacing.s;
    ctx.fillStyle = c.surfaceObsidian || c.surfaceElevated;
    ctx.beginPath();
    const cx = anchorX;
    const cy = anchorY;
    if (ty + h <= anchorY) {
      // Arrow down (tooltip above trigger)
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - arrowSize, cy - arrowSize);
      ctx.lineTo(cx + arrowSize, cy - arrowSize);
    } else {
      // Arrow up (tooltip below trigger)
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - arrowSize, cy + arrowSize);
      ctx.lineTo(cx + arrowSize, cy + arrowSize);
    }
    ctx.fill();
  };

  tooltip.contains = function(px, py) {
    if (!this.visible) return false;
    return px >= this._computedX && px <= this._computedX + this._computedW &&
           py >= this._computedY && py <= this._computedY + this._computedH;
  };

  tooltip.handleKey = function(key) {
    if (key === 'Escape' || key === 'Esc') {
      this.hide();
      return true;
    }
    return false;
  };

  return tooltip;
};

// ============================================================================
// UNLOCK TOOLTIP - Anchored tooltip for locked progression nodes showing requirements and benefits
// Variants: default
// ============================================================================
globalThis.UI.UnlockTooltip = function(anchorX, anchorY, content, options) {
  const opts = options || {};
  const offsetX = opts.offsetX || 10;
  const offsetY = opts.offsetY || -10;
  const maxWidth = opts.maxWidth || 280;

  let visible = false;

  const tooltip = globalThis.UI.Component(0, 0, 1, 1, {
    content: content, // { requirement, benefit, nodeLabel }
    visible: false,
    _lastTap: 0,
    _computedW: 0,
    _computedH: 0,
    _computedX: 0,
    _computedY: 0
  });

  tooltip.show = function(x, y) {
    anchorX = x;
    anchorY = y;
    this.visible = true;
  };

  tooltip.hide = function() {
    this.visible = false;
  };

  tooltip.getLines = function() {
    const c = this.content;
    const lines = [];
    if (c.nodeLabel) lines.push(c.nodeLabel);
    if (c.requirement) lines.push('🔒 ' + c.requirement);
    if (c.benefit) lines.push('✨ ' + c.benefit);
    return lines;
  };

  tooltip.getMaxLineWidth = function(lines) {
    if (typeof R === 'undefined' || !R.fonts) return maxWidth;
    let max = 0;
    const ctx = { measureText: function(s) { return { width: s.length * 6 }; } };
    for (const line of lines) {
      const mw = ctx.measureText(line).width;
      if (mw > max) max = mw;
    }
    return max;
  };

  tooltip.getTx = function(w) {
    let tx = anchorX + offsetX;
    if (tx + w > G.W - 5) tx = G.W - w - 5;
    if (tx < 5) tx = 5;
    return tx;
  };

  tooltip.getTy = function(h) {
    // Position tooltip above anchor by default
    let ty = anchorY + offsetY - h;
    if (ty < 5) {
      // If not enough space above, position below
      ty = anchorY + 10;
    }
    return ty;
  };

  tooltip._updateHook = function(dt, t) {
    // Tap outside to dismiss
    if (t.visible) {
      const tap = (typeof Input !== 'undefined') ? Input.peekTap() : null;
      if (tap && !t.contains(tap.x, tap.y)) {
        const now = performance.now();
        if (now - t._lastTap > 100) {
          t.hide();
          t._lastTap = now;
        }
      }
    }
  };

  tooltip._renderHook = function(ctx, t) {
    if (!t.visible) return;

    const rm = reduceMotion();
    const lines = t.getLines();
    const lineH = R.spacing.m;
    const pad = R.spacing.s * 1.25;
    const w = Math.min(maxWidth, t.getMaxLineWidth(lines) + pad * 2);
    const h = lines.length * lineH + pad * 2;
    const tx = t.getTx(w);
    const ty = t.getTy(h);

    // Cache for contains
    t._computedW = w;
    t._computedH = h;
    t._computedX = tx;
    t._computedY = ty;

    // Background: surfaceElevated
    R.roundRect(ctx, tx, ty, w, h, rad.l, c.surfaceElevated);
    // Gold accent border
    ctx.strokeStyle = c.gold;
    ctx.lineWidth = 1;
    ctx.strokeRect(tx + 0.5, ty + 0.5, w - 1, h - 1);

    // Content
    let ly = ty + pad + lineH / 2;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      let lineColor = c.textPrimary;
      if (line.startsWith('🔒')) lineColor = c.textDim;
      if (line.startsWith('✨')) lineColor = c.goldLight;
      R.text(ctx, line, tx + pad, ly, lineColor, ty.md);
      ly += lineH;
    }

    // Arrow pointing to anchor
    const arrowSize = R.spacing.s;
    ctx.fillStyle = c.surfaceElevated;
    ctx.beginPath();
    const cx = anchorX;
    const cy = anchorY;
    if (ty + h <= anchorY) {
      // Arrow down (tooltip above anchor)
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - arrowSize, cy - arrowSize);
      ctx.lineTo(cx + arrowSize, cy - arrowSize);
    } else {
      // Arrow up (tooltip below anchor)
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - arrowSize, cy + arrowSize);
      ctx.lineTo(cx + arrowSize, cy + arrowSize);
    }
    ctx.fill();
    // Arrow border
    ctx.strokeStyle = c.gold;
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (ty + h <= anchorY) {
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - arrowSize, cy - arrowSize);
      ctx.lineTo(cx + arrowSize, cy - arrowSize);
    } else {
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - arrowSize, cy + arrowSize);
      ctx.lineTo(cx + arrowSize, cy + arrowSize);
    }
    ctx.stroke();
  };

  tooltip.contains = function(px, py) {
    if (!this.visible) return false;
    return px >= this._computedX && px <= this._computedX + this._computedW &&
           py >= this._computedY && py <= this._computedY + this._computedH;
  };

  tooltip.handleKey = function(key) {
    if (key === 'Escape' || key === 'Esc') {
      this.hide();
      return true;
    }
    return false;
  };

  // Initialize position
  tooltip.show(anchorX, anchorY);

  return tooltip;
};

// ============================================================================
// RATE BREAKDOWN TOOLTIP - Anchored tooltip showing cultivation/prana rate breakdown
// Variants: default
// ============================================================================
globalThis.UI.RateBreakdownTooltip = function(anchorX, anchorY, rates, options) {
  const opts = options || {};
  const offsetX = opts.offsetX || 10;
  const offsetY = opts.offsetY || -10;
  const maxWidth = opts.maxWidth || 300;

  let visible = false;

  const tooltip = globalThis.UI.Component(0, 0, 1, 1, {
    content: rates, // { cultivation: {total, base, buildings, bonuses}, prana: {total, base, buildings, bonuses} }
    visible: false,
    _lastTap: 0,
    _computedW: 0,
    _computedH: 0,
    _computedX: 0,
    _computedY: 0
  });

  tooltip.show = function(x, y) {
    anchorX = x;
    anchorY = y;
    this.visible = true;
  };

  tooltip.hide = function() {
    this.visible = false;
  };

  tooltip.getLines = function() {
    const r = this.content;
    const lines = [];
    
    // Title
    lines.push('Rate Breakdown');
    
    // Cultivation column
    if (r.cultivation) {
      const c = r.cultivation;
      lines.push('— Cultivation —');
      lines.push('  Base:      +' + c.base.toFixed(2) + '/hr');
      lines.push('  Buildings: +' + c.buildings.toFixed(2) + '/hr');
      lines.push('  Bonuses:   +' + c.bonuses.toFixed(2) + '/hr');
      lines.push('  Total:     +' + c.total.toFixed(2) + '/hr');
    }
    
    // Prana column
    if (r.prana) {
      const p = r.prana;
      lines.push('— Prana —');
      lines.push('  Base:      +' + p.base.toFixed(1) + '/hr');
      lines.push('  Buildings: +' + p.buildings.toFixed(1) + '/hr');
      lines.push('  Bonuses:   +' + p.bonuses.toFixed(1) + '/hr');
      lines.push('  Total:     +' + p.total.toFixed(1) + '/hr');
    }
    
    return lines;
  };

  tooltip.getMaxLineWidth = function(lines) {
    if (typeof R === 'undefined' || !R.fonts) return maxWidth;
    let max = 0;
    const ctx = { measureText: function(s) { return { width: s.length * 6 }; } };
    for (const line of lines) {
      const mw = ctx.measureText(line).width;
      if (mw > max) max = mw;
    }
    return max;
  };

  tooltip.getTx = function(w) {
    let tx = anchorX + offsetX;
    if (tx + w > G.W - 5) tx = G.W - w - 5;
    if (tx < 5) tx = 5;
    return tx;
  };

  tooltip.getTy = function(h) {
    // Position tooltip above anchor by default
    let ty = anchorY + offsetY - h;
    if (ty < 5) {
      // If not enough space above, position below
      ty = anchorY + 10;
    }
    return ty;
  };

  tooltip._updateHook = function(dt, t) {
    // Tap outside to dismiss
    if (t.visible) {
      const tap = (typeof Input !== 'undefined') ? Input.peekTap() : null;
      if (tap && !t.contains(tap.x, tap.y)) {
        const now = performance.now();
        if (now - t._lastTap > 100) {
          t.hide();
          t._lastTap = now;
        }
      }
    }
  };

  tooltip._renderHook = function(ctx, t) {
    if (!t.visible) return;

    const rm = reduceMotion();
    const lines = t.getLines();
    const lineH = R.spacing.m;
    const pad = R.spacing.s * 1.25;
    const w = Math.min(maxWidth, t.getMaxLineWidth(lines) + pad * 2);
    const h = lines.length * lineH + pad * 2;
    const tx = t.getTx(w);
    const ty = t.getTy(h);

    // Cache for contains
    t._computedW = w;
    t._computedH = h;
    t._computedX = tx;
    t._computedY = ty;

    // Background: surfaceElevated
    R.roundRect(ctx, tx, ty, w, h, rad.l, c.surfaceElevated);
    // Gold accent border
    ctx.strokeStyle = c.gold;
    ctx.lineWidth = 1;
    ctx.strokeRect(tx + 0.5, ty + 0.5, w - 1, h - 1);

    // Content
    let ly = ty + pad + lineH / 2;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      let lineColor = c.textPrimary;
      if (line.startsWith('—')) lineColor = c.gold; // Section headers in gold
      if (line.startsWith('  Total:')) lineColor = c.gold; // Totals in gold
      if (line.startsWith('— Prana')) lineColor = c.info; // Prana section in blue
      R.text(ctx, line, tx + pad, ly, lineColor, ty.md);
      ly += lineH;
    }

    // Arrow pointing to anchor
    const arrowSize = R.spacing.s;
    ctx.fillStyle = c.surfaceElevated;
    ctx.beginPath();
    const cx = anchorX;
    const cy = anchorY;
    if (ty + h <= anchorY) {
      // Arrow down (tooltip above anchor)
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - arrowSize, cy - arrowSize);
      ctx.lineTo(cx + arrowSize, cy - arrowSize);
    } else {
      // Arrow up (tooltip below anchor)
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - arrowSize, cy + arrowSize);
      ctx.lineTo(cx + arrowSize, cy + arrowSize);
    }
    ctx.fill();
    // Arrow border
    ctx.strokeStyle = c.gold;
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (ty + h <= anchorY) {
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - arrowSize, cy - arrowSize);
      ctx.lineTo(cx + arrowSize, cy - arrowSize);
    } else {
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - arrowSize, cy + arrowSize);
      ctx.lineTo(cx + arrowSize, cy + arrowSize);
    }
    ctx.stroke();
  };

  tooltip.contains = function(px, py) {
    if (!this.visible) return false;
    return px >= this._computedX && px <= this._computedX + this._computedW &&
           py >= this._computedY && py <= this._computedY + this._computedH;
  };

  tooltip.handleKey = function(key) {
    if (key === 'Escape' || key === 'Esc') {
      this.hide();
      return true;
    }
    return false;
  };

  // Initialize position
  tooltip.show(anchorX, anchorY);

  return tooltip;
};

// ============================================================================
// PREVIEW TOOLTIP - Anchored tooltip for skill/ability previews showing detailed info
// Variants: default
// ============================================================================
globalThis.UI.PreviewTooltip = function(anchorX, anchorY, skillData, options) {
  const opts = options || {};
  const offsetX = opts.offsetX || 0;
  const offsetY = opts.offsetY || -8;
  const maxWidth = opts.maxWidth || 300;
  const anchorW = opts.anchorW || 0;
  const anchorH = opts.anchorH || 0;

  let visible = false;

  const tooltip = globalThis.UI.Component(0, 0, 1, 1, {
    skillData: skillData, // { name, icon, description, damage, healing, ailment, cost, cooldown, multiplier, effects }
    visible: false,
    _lastTap: 0,
    _computedW: 0,
    _computedH: 0,
    _computedX: 0,
    _computedY: 0
  });

  tooltip.show = function(x, y) {
    anchorX = x;
    anchorY = y;
    this.visible = true;
  };

  tooltip.hide = function() {
    this.visible = false;
  };

  tooltip.getLines = function() {
    const s = this.skillData;
    const lines = [];

    // Header: icon + name
    const header = (s.icon ? s.icon + ' ' : '') + (s.name || 'Skill');
    lines.push({ text: header, isHeader: true, color: c.gold });

    // Damage / Healing
    if (s.damage && s.damage > 0) {
      const dmgText = 'Damage: ' + (typeof s.damage === 'number' ? s.damage.toFixed(1) : s.damage) + 'x';
      lines.push({ text: dmgText, color: R.colors.elements?.fire?.primary || c.gold, icon: '⚔' });
    }
    if (s.healing && s.healing > 0) {
      const healText = 'Healing: ' + (typeof s.healing === 'number' ? (s.healing * 100).toFixed(0) + '%' : s.healing);
      lines.push({ text: healText, color: R.colors.elements?.holy?.primary || c.success, icon: '✚' });
    }

    // Ailment
    if (s.ailment) {
      const ailmentName = s.ailmentName || s.ailment;
      lines.push({ text: 'Ailment: ' + ailmentName, color: c.warning, icon: '⚠' });
    }

    // Cost
    if (s.cost && s.cost > 0) {
      const costType = s.mag ? 'MP' : 'SP';
      lines.push({ text: 'Cost: ' + s.cost + ' ' + costType, color: c.info, icon: '◆' });
    }

    // Cooldown
    if (s.cooldown && s.cooldown > 0) {
      lines.push({ text: 'Cooldown: ' + s.cooldown + ' turn' + (s.cooldown > 1 ? 's' : ''), color: c.textDim, icon: '⟳' });
    }

    // Description
    if (s.description) {
      lines.push({ text: '—', isSeparator: true });
      lines.push({ text: s.description, color: c.textDim, isDescription: true });
    }

    // Special Effects / Multiplier
    if (s.multiplier) {
      lines.push({ text: 'Multiplier: ' + s.multiplier + 'x', color: c.gold, icon: '✦' });
    }
    if (s.effects && Array.isArray(s.effects) && s.effects.length > 0) {
      lines.push({ text: 'Effects:', color: c.gold, isHeader: true });
      for (const eff of s.effects) {
        lines.push({ text: '  • ' + eff, color: c.goldLight });
      }
    }

    return lines;
  };

  tooltip.getMaxLineWidth = function(lines) {
    if (typeof R === 'undefined' || !R.fonts) return maxWidth;
    let max = 0;
    const ctx = { measureText: function(s) { return { width: s.length * 6 }; } };
    for (const lineObj of lines) {
      const mw = ctx.measureText(lineObj.text).width;
      if (mw > max) max = mw;
    }
    return max;
  };

  tooltip.getTx = function(w) {
    let tx = anchorX + offsetX;
    // Center horizontally on anchor if possible
    const anchorCenterX = anchorX + anchorW / 2;
    tx = anchorCenterX - w / 2;
    // Clamp to viewport edges with 5px margin
    if (tx + w > G.W - 5) tx = G.W - w - 5;
    if (tx < 5) tx = 5;
    return tx;
  };

  tooltip.getTy = function(h) {
    // Prefer above anchor
    let ty = anchorY + offsetY - h;
    if (ty < 5) {
      // Fallback to below anchor
      ty = anchorY + anchorH + 10;
      // If still out of bounds, clamp
      if (ty + h > G.H - 5) {
        ty = G.H - h - 5;
      }
    }
    return ty;
  };

  tooltip._updateHook = function(dt, t) {
    // Tap outside to dismiss
    if (t.visible) {
      const tap = (typeof Input !== 'undefined') ? Input.peekTap() : null;
      if (tap && !t.contains(tap.x, tap.y)) {
        const now = performance.now();
        if (now - t._lastTap > 100) {
          t.hide();
          t._lastTap = now;
        }
      }
    }
  };

  tooltip._renderHook = function(ctx, t) {
    if (!t.visible) return;

    const rm = reduceMotion();
    const lines = t.getLines();
    const lineH = R.spacing.m;
    const pad = R.spacing.m;
    const iconPad = R.spacing.s;

    // Calculate width based on longest line
    let maxW = 0;
    ctx.font = ty.md;
    for (const lineObj of lines) {
      if (lineObj.isSeparator) continue;
      let testText = lineObj.text;
      if (lineObj.icon) testText = lineObj.icon + ' ' + testText;
      const mw = ctx.measureText(testText).width;
      if (mw > maxW) maxW = mw;
    }
    // Also check header with lg font
    ctx.font = ty.lg;
    for (const lineObj of lines) {
      if (lineObj.isHeader) {
        let testText = lineObj.text;
        if (lineObj.icon) testText = lineObj.icon + ' ' + testText;
        const mw = ctx.measureText(testText).width;
        if (mw > maxW) maxW = mw;
      }
    }

    const w = Math.min(maxWidth, maxW + pad * 2);
    const h = lines.length * lineH + pad * 2;
    const tx = t.getTx(w);
    const tooltipY = t.getTy(h);

    // Cache for contains
    t._computedW = w;
    t._computedH = h;
    t._computedX = tx;
    t._computedY = tooltipY;

    // Background: surfaceElevated
    R.roundRect(ctx, tx, tooltipY, w, h, rad.l, c.surfaceElevated);
    // Gold accent border
    ctx.strokeStyle = c.gold;
    ctx.lineWidth = 1;
    ctx.strokeRect(tx + 0.5, tooltipY + 0.5, w - 1, h - 1);

    // Content
    let ly = tooltipY + pad + lineH / 2;
    for (const lineObj of lines) {
      if (lineObj.isSeparator) {
        ly += lineH / 2;
        continue;
      }
      if (lineObj.isDescription) {
        // Wrap description text
        ctx.font = ty.sm;
        const words = lineObj.text.split(/\s+/);
        let cur = '';
        for (let i = 0; i < words.length; i++) {
          const test = cur ? cur + ' ' + words[i] : words[i];
          if (ctx.measureText(test).width <= w - pad * 2 || !cur) {
            cur = test;
          } else {
            R.text(ctx, cur, tx + pad, ly, lineObj.color, ty.sm);
            ly += lineH;
            cur = words[i];
          }
        }
        if (cur) {
          R.text(ctx, cur, tx + pad, ly, lineObj.color, ty.sm);
          ly += lineH;
        }
        continue;
      }

      let lineColor = lineObj.color || c.textPrimary;
      let lineFont = lineObj.isHeader ? ty.lg : ty.md;
      ctx.font = lineFont;

      let drawX = tx + pad;
      if (lineObj.icon) {
        ctx.fillStyle = lineColor;
        ctx.fillText(lineObj.icon, drawX, ly + 2);
        drawX += ctx.measureText(lineObj.icon + ' ').width;
      }

      R.text(ctx, lineObj.text, drawX, ly, lineColor, lineFont);
      ly += lineH;
    }

    // Arrow pointing to anchor
    const arrowSize = R.spacing.s;
    ctx.fillStyle = c.surfaceElevated;
    ctx.beginPath();
    const cx = anchorX + anchorW / 2;
    const cy = anchorY + anchorH / 2;
    if (tooltipY + h <= anchorY) {
      // Arrow down (tooltip above anchor)
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - arrowSize, cy - arrowSize);
      ctx.lineTo(cx + arrowSize, cy - arrowSize);
    } else {
      // Arrow up (tooltip below anchor)
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - arrowSize, cy + arrowSize);
      ctx.lineTo(cx + arrowSize, cy + arrowSize);
    }
    ctx.fill();
    // Arrow border
    ctx.strokeStyle = c.gold;
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (tooltipY + h <= anchorY) {
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - arrowSize, cy - arrowSize);
      ctx.lineTo(cx + arrowSize, cy - arrowSize);
    } else {
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - arrowSize, cy + arrowSize);
      ctx.lineTo(cx + arrowSize, cy + arrowSize);
    }
    ctx.stroke();
  };

  tooltip.contains = function(px, py) {
    if (!this.visible) return false;
    return px >= this._computedX && px <= this._computedX + this._computedW &&
           py >= this._computedY && py <= this._computedY + this._computedH;
  };

  tooltip.handleKey = function(key) {
    if (key === 'Escape' || key === 'Esc') {
      this.hide();
      return true;
    }
    return false;
  };

  // Initialize position
  tooltip.show(anchorX, anchorY);

  return tooltip;
};

// ============================================================================
// HELPER: Text wrapping for toasts
// ============================================================================
function wrapText(ctx, text, maxWidth) {
  if (!ctx || !ctx.measureText) return [String(text || '')];
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = '';
  for (let i = 0; i < words.length; i++) {
    const test = cur ? cur + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width <= maxWidth || !cur) {
      cur = test;
    } else {
      lines.push(cur);
      cur = words[i];
      if (lines.length >= 2) break;
    }
  }
  if (cur && lines.length < 2) lines.push(cur);
  return lines.length ? lines : [''];
}

// ============================================================================
// PUBLIC API
// ============================================================================
globalThis.UI.Feedback = {
  Toast: Toast,
  InlineHint: globalThis.UI.InlineHint,
  ContextualBadge: globalThis.UI.ContextualBadge,
  BlockerTooltip: globalThis.UI.BlockerTooltip,
  UnlockTooltip: globalThis.UI.UnlockTooltip,
  RateBreakdownTooltip: globalThis.UI.RateBreakdownTooltip,
  PreviewTooltip: globalThis.UI.PreviewTooltip,

  // Queue access for external render/update loops
  getToastQueue: function() { return toastQueue; },
  updateToasts: Toast.update,
  renderToasts: Toast.render,
  // Scene-transition clearing (LAY-05), called by clearSceneToasts in game.js
  clearSceneToasts: Toast.clearScene,

  // Dismissal helpers
  isDismissed: isDismissed,
  addDismissed: addDismissed,
  getDismissedKeys: getDismissed
};
