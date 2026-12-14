// Keep the shared UI namespace visible to classic scripts that resolve it via
// globalThis as well as to later files' top-level `UI` binding.
globalThis.UI = globalThis.UI || {};

// Import design tokens from centralized module (browser + Node)
function getDesignTokens() {
  return (typeof globalThis !== 'undefined' && globalThis.designTokens)
    ? globalThis.designTokens
    : (typeof R !== 'undefined' && R.colors) ? { colors: R.colors, spacing: R.spacing, radius: R.radius, fonts: R.fonts } : {};
}

var tokens = getDesignTokens();
var { colors, spacing, radius, typography, shadows, transitions, zIndex, breakpoints } = tokens || {};

var c = colors || (typeof R !== 'undefined' ? R.colors : {
  gold: '#e8a030', surfaceElevated: '#222240', surface: '#1a1a30',
  borderHairline: 'rgba(232,160,48,0.12)', borderFocus: 'rgba(232,160,48,0.6)',
  accent: '#e8a030', textPrimary: '#e8e0d0', textDim: '#6a7088',
  orangeLight: '#f0c060', white: '#e8e0d0', danger: 'rgba(200,48,48,0.9)',
  success: 'rgba(76,200,48,0.9)', info: '#3080c8', warning: 'rgba(232,160,48,0.9)'
});
var sp = spacing || (typeof R !== 'undefined' ? R.spacing : { xs: 4, s: 8, m: 16, l: 24, xl: 32 });
var rad = radius || (typeof R !== 'undefined' ? R.radius : { xs: 3, s: 5, m: 8, l: 10 });
var sh = shadows || (typeof R !== 'undefined' ? R.shadows : { lg: '0 8px 24px rgba(0,0,0,0.4)' });
var ty = typography || (typeof R !== 'undefined' ? R.fonts : { md: '14px sans-serif', lg: '16px sans-serif', sm: '12px sans-serif' });

/**
 * QuickSaveFAB - Floating Action Button for quick save during gameplay.
 * 56x56px circular, gold background, white save icon, bottom-right position.
 * Shows press feedback (0.97x scale spring, instant under reduced motion).
 * Tap triggers onSave callback.
 * 
 * @param {object} props - Component properties
 * @param {function} props.onSave - Callback fired on tap
 * @param {boolean} props.visible - Visibility state (managed by game.js)
 * @returns {object} UI Component with render, update, contains
 */
globalThis.UI.QuickSaveFAB = function(props = {}) {
  const onSave = props.onSave || function() {};
  const visible = props.visible !== undefined ? props.visible : false;
  
  // Calculate responsive size: 56px base, clamped 48-64
  const size = (typeof R !== 'undefined' && R.responsiveScale) ? R.responsiveScale(56, 48, 64) : 56;
  const margin = sp.l || 16; // R.spacing.l = 16px
  
  // Position at bottom-right with margin
  const gameW = (typeof G !== 'undefined' && G.W) ? G.W : 400;
  const gameH = (typeof G !== 'undefined' && G.H) ? G.H : 720;
  const x = gameW - size - margin;
  const y = gameH - size - margin;
  
  // Hit area with 8px padding ensures >=48px touch target
  const hitAreaPadding = 8;
  const hitArea = (typeof R !== 'undefined' && R.touchTarget) 
    ? R.touchTarget(x, y, size, size, hitAreaPadding)
    : { x: x - hitAreaPadding, y: y - hitAreaPadding, w: size + hitAreaPadding * 2, h: size + hitAreaPadding * 2 };
  
  const fab = globalThis.UI.Component(x, y, size, size, {
    visible: visible,
    enabled: true,
    onSave: onSave,
    // Visual properties
    _bgColor: c.gold,
    _iconColor: c.white,
    _shadow: sh.lg || '0 8px 24px rgba(0,0,0,0.4)',
    _borderRadius: '50%',
    // Accessibility
    'aria-label': 'Quick Save',
    role: 'button',
    // Spring state for press feedback (allocated once)
    _visualScale: 1,
    _scaleVel: 0,
    _pressSpringStep: (typeof R !== 'undefined' && R.springConfigs) 
      ? R.spring({ ...R.springConfigs.buttonPress, target: 1 })
      : (typeof R !== 'undefined' ? R.spring({ stiffness: 300, damping: 24, target: 1 }) : function(c,v,dt){ return {value:1, velocity:0}; }),
    _pressed: false,
    _pressTimer: 0,
    _hitArea: hitArea,
    _hitAreaPadding: hitAreaPadding,
    
    // SVG save icon (floppy disk) - crisp at all DPRs
    _saveIcon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19 3H5C3.89 3 3 3.9 3 5V19C3 20.11 3.89 21 5 21H19C20.11 21 21 20.11 21 19V5C21 3.9 20.11 3 19 3Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 21V13H7V21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 9H17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  });
  
  fab._pressSpringStep._target = 1;
  
  // Update hook: advances spring based on press state
  fab._updateHook = function(dt, f) {
    if (f._pressTimer > 0) {
      f._pressTimer -= dt;
      if (f._pressTimer <= 0) {
        f._pressed = false;
        f._pressTimer = 0;
      }
    }
    
    // Determine if FAB is being held (touch or mouse)
    let held = false;
    const down = (typeof Input !== 'undefined') ? (Input._touchCurrent || Input._touchStart || Input._pressPos) : null;
    if (down && f.enabled && f.visible) {
      held = f.contains(down.x, down.y);
    }
    const target = (f._pressed || held) ? 0.97 : 1;
    
    // Reduced motion: snap instantly
    if (typeof R !== 'undefined' && R.reducedMotion && R.reducedMotion()) {
      f._visualScale = target;
      f._scaleVel = 0;
      return;
    }
    
    // Recreate step function only if target changed
    if (f._pressSpringStep._target !== target) {
      f._pressSpringStep = (typeof R !== 'undefined' && R.springConfigs)
        ? R.spring({ ...R.springConfigs.buttonPress, target: target })
        : (typeof R !== 'undefined' ? R.spring({ stiffness: 300, damping: 24, target: target }) : function(c,v,dt){ return {value:target, velocity:0}; });
      f._pressSpringStep._target = target;
    }
    
    const s = f._pressSpringStep(f._visualScale, f._scaleVel, dt);
    f._visualScale = s.value;
    f._scaleVel = s.velocity;
  };
  
  // Render hook: draws FAB with spring scale transform
  fab._renderHook = function(ctx, f) {
    if (!f.visible) return;
    if (!ctx) return;
    
    const pressed = f._pressed || false;
    const cx = f.x + f.w / 2;
    const cy = f.y + f.h / 2;
    
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(f._visualScale, f._visualScale);
    ctx.translate(-cx, -cy);
    
    // Shadow for elevation
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 4;
    ctx.shadowBlur = 12;
    
    // Circular background with gold color
    ctx.fillStyle = f._bgColor;
    ctx.beginPath();
    ctx.arc(f.x + f.w / 2, f.y + f.h / 2, f.w / 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Reset shadow for icon
    ctx.shadowColor = 'transparent';
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.shadowBlur = 0;
    
    // Draw save icon (inline SVG)
    const iconSize = Math.floor(f.w * 0.48);
    const iconX = f.x + (f.w - iconSize) / 2;
    const iconY = f.y + (f.h - iconSize) / 2;
    
    // Use canvas to draw the icon paths directly for crisp rendering
    ctx.fillStyle = f._iconColor;
    const cx2 = f.x + f.w / 2;
    const cy2 = f.y + f.h / 2;
    const s = f.w / 24; // scale factor for 24x24 SVG
    
    // Floppy disk body
    ctx.beginPath();
    ctx.roundRect(cx2 - 10*s, cy2 - 10*s, 20*s, 20*s, 2*s);
    ctx.strokeStyle = f._iconColor;
    ctx.lineWidth = 2*s;
    ctx.stroke();
    
    // Floppy disk top
    ctx.beginPath();
    ctx.moveTo(cx2 - 7*s, cy2 - 5*s);
    ctx.lineTo(cx2 + 7*s, cy2 - 5*s);
    ctx.stroke();
    
    // Floppy disk shutter
    ctx.beginPath();
    ctx.moveTo(cx2 - 5*s, cy2 + 2*s);
    ctx.lineTo(cx2 + 5*s, cy2 + 2*s);
    ctx.stroke();
    
    ctx.restore();
  };
  
  // Contains uses hit area (>=48px touch target) instead of visual bounds
  fab.contains = function(px, py) {
    if (!fab.enabled || !fab.visible) return false;
    return (typeof R !== 'undefined' && R.touchHit) 
      ? R.touchHit(fab._hitArea, px, py)
      : (px >= fab._hitArea.x && px <= fab._hitArea.x + fab._hitArea.w &&
         py >= fab._hitArea.y && py <= fab._hitArea.y + fab._hitArea.h);
  };
  
  // Public methods to show/hide FAB (called by game.js)
  fab.show = function() { this.visible = true; };
  fab.hide = function() { this.visible = false; };
  
  return fab;
};

// Export for Node.js / test environment
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { QuickSaveFAB: globalThis.UI.QuickSaveFAB };
}
