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
var { colors, spacing, radius, typography } = tokens || {};

var c = colors || (typeof R !== 'undefined' ? R.colors : {
  surface: '#1a1a30', surfaceElevated: '#222240', surfaceGlass: 'rgba(26,26,48,0.85)',
  gold: '#e8a030', goldLight: '#f0c060', goldMuted: 'rgba(232,160,48,0.25)',
  danger: 'rgba(200,48,48,0.9)', textPrimary: '#e8e0d0', textSecondary: '#98a0b8',
  textDim: '#6a7088', borderHairline: 'rgba(232,160,48,0.12)', borderFocus: 'rgba(232,160,48,0.6)',
  white: '#e8e0d0', green: '#30c830'
});
var sp = spacing || (typeof R !== 'undefined' ? R.spacing : { xs: 4, s: 8, m: 16, l: 24, xl: 32 });
var rad = radius || (typeof R !== 'undefined' ? R.radius : { xs: 3, s: 5, m: 8, l: 10 });
var ty = typography || (typeof R !== 'undefined' ? R.fonts : { displaySm: '18px sans-serif', md: '14px sans-serif', sm: '12px sans-serif', lg: '16px sans-serif' });

/**
 * ErrorFallback — Fallback UI component shown when ErrorBoundary catches an error.
 * Renders a double-bezel panel with error message and Retry/Go to Ashram/Refresh Page buttons.
 *
 * @param {object} opts
 * @param {Error} opts.error - The caught error
 * @param {function} opts.onRetry - Callback when user clicks Retry
 * @param {function} opts.onGoHome - Callback when user clicks Go to Ashram
 * @param {function} opts.onRefresh - Callback when user clicks Refresh Page
 * @param {string} opts.sceneName - Name of the scene that errored
 * @returns {object} UI component with render, update, contains, click methods
 */
UI.ErrorFallback = function(opts) {
  const error = opts.error || new Error('Unknown error');
  const onRetry = opts.onRetry || function() {};
  const onGoHome = opts.onGoHome || function() {};
  const onRefresh = opts.onRefresh || function() { window.location.reload(); };
  const sceneName = opts.sceneName || 'unknown';

  const fallback = UI.Component(0, 0, G.W, G.H, {
    visible: true,
    error: error,
    onRetry: onRetry,
    onGoHome: onGoHome,
    onRefresh: onRefresh,
    sceneName: sceneName,
    _showStack: false,
    _retryBtn: null,
    _goHomeBtn: null,
    _refreshBtn: null
  });

  // Create buttons once at construction (no per-frame allocation)
  // Three buttons: Retry (left), Go to Ashram (center), Refresh Page (right)
  const cx = G.W / 2;
  const cy = G.H / 2 - 20;
  const btnW = 130;  // Slightly narrower to fit three buttons
  const btnH = 44;
  const btnGap = 12;

  fallback._retryBtn = UI.MagneticBtn(cx - btnW - btnGap - btnW / 2, cy + 80, btnW, btnH, 'Retry', {
    variant: 'primary',
    onClick: function() {
      onRetry();
    }
  });

  fallback._goHomeBtn = UI.MagneticBtn(cx - btnW / 2, cy + 80, btnW, btnH, 'Go to Ashram', {
    variant: 'secondary',
    onClick: function() {
      onGoHome();
    }
  });

  fallback._refreshBtn = UI.MagneticBtn(cx + btnW / 2 + btnGap, cy + 80, btnW, btnH, 'Refresh Page', {
    variant: 'secondary',
    onClick: function() {
      onRefresh();
    }
  });

  fallback._updateHook = function(dt, fb) {
    if (fb._retryBtn && fb._retryBtn.update) fb._retryBtn.update(dt);
    if (fb._goHomeBtn && fb._goHomeBtn.update) fb._goHomeBtn.update(dt);
    if (fb._refreshBtn && fb._refreshBtn.update) fb._refreshBtn.update(dt);
    
    // Drive enter progress animation
    const reduceMotion = R.reducedMotion && R.reducedMotion();
    fb._enterProgress = reduceMotion ? 1 : Math.min(1, (fb._enterProgress || 0) + dt / 0.25);
  };

  fallback._renderHook = function(ctx, fb) {
    if (!fb.visible || !ctx) return;

    const enterProgress = fb._enterProgress || 0;

    const alpha = R.easePremium ? R.easePremium(enterProgress) : enterProgress;
    ctx.globalAlpha = alpha;

    // Full-screen dimmed backdrop
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, G.W, G.H);

    // Double-bezel panel
    const panelW = 320;
    const panelH = 280;
    const panelX = (G.W - panelW) / 2;
    const panelY = (G.H - panelH) / 2;

    if (R.doubleBezel) {
      R.doubleBezel(ctx, panelX, panelY, panelW, panelH, {
        shellFill: c.surfaceElevated,
        shellStroke: c.borderHairline,
        coreFill: c.surface,
        radius: rad.l,
        insetHighlight: c.insetHighlight
      });
    } else {
      R.roundRect(ctx, panelX, panelY, panelW, panelH, rad.l, c.surfaceElevated);
    }

    // Error icon (warning triangle)
    const iconX = G.W / 2;
    const iconY = panelY + 40;
    ctx.strokeStyle = c.danger;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(iconX, iconY - 20);
    ctx.lineTo(iconX - 20, iconY + 20);
    ctx.lineTo(iconX + 20, iconY + 20);
    ctx.closePath();
    ctx.stroke();
    // Exclamation mark
    ctx.fillStyle = c.danger;
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', iconX, iconY + 4);

    // Title
    R.textCenter(ctx, 'Something Went Wrong', G.W / 2, panelY + 70, c.danger, ty.displaySm);

    // Scene name
    R.textCenter(ctx, 'Scene: ' + fb.sceneName, G.W / 2, panelY + 100, c.textSecondary, ty.sm);

    // Error message
    const msgLines = wrapErrorMessage(ctx, fb.error.message);
    let lineY = panelY + 130;
    for (const line of msgLines) {
      R.textCenter(ctx, line, G.W / 2, lineY, c.textPrimary, ty.md);
      lineY += 22;
    }

    // Stack trace (collapsible)
    if (fb.error.stack && fb._showStack) {
      const stackLines = fb.error.stack.split('\n').slice(0, 5);
      lineY += 10;
      ctx.fillStyle = c.textDim;
      ctx.font = ty.xs;
      ctx.textAlign = 'left';
      for (const stackLine of stackLines) {
        R.text(ctx, stackLine.trim(), panelX + 20, lineY, c.textDim, ty.xs);
        lineY += 16;
      }
    }

    // Stack toggle hint
    if (fb.error.stack) {
      R.textCenter(ctx, fb._showStack ? '▲ Hide Details' : '▼ Show Details', G.W / 2, panelY + panelH - 120, c.textSecondary, ty.xs);
    }

    ctx.globalAlpha = 1;

    // Buttons
    if (fb._retryBtn) fb._retryBtn.render(ctx);
    if (fb._goHomeBtn) fb._goHomeBtn.render(ctx);
    if (fb._refreshBtn) fb._refreshBtn.render(ctx);
  };

  // Click handling for stack toggle
  fallback.click = function(px, py) {
    if (!fallback.visible) return false;
    
    const panelW = 320;
    const panelH = 280;
    const panelX = (G.W - panelW) / 2;
    const panelY = (G.H - panelH) / 2;
    const toggleY = panelY + panelH - 120;
    
    // Check if click is on stack toggle area
    if (py >= toggleY - 15 && py <= toggleY + 15 && px >= panelX && px <= panelX + panelW) {
      fallback._showStack = !fallback._showStack;
      return true;
    }
    
    // Check buttons
    if (fallback._retryBtn && fallback._retryBtn.contains(px, py)) {
      fallback._retryBtn._pressed = true;
      fallback._retryBtn._pressTimer = 0.12;
      if (fallback._retryBtn.onClick) fallback._retryBtn.onClick();
      return true;
    }
    if (fallback._goHomeBtn && fallback._goHomeBtn.contains(px, py)) {
      fallback._goHomeBtn._pressed = true;
      fallback._goHomeBtn._pressTimer = 0.12;
      if (fallback._goHomeBtn.onClick) fallback._goHomeBtn.onClick();
      return true;
    }
    if (fallback._refreshBtn && fallback._refreshBtn.contains(px, py)) {
      fallback._refreshBtn._pressed = true;
      fallback._refreshBtn._pressTimer = 0.12;
      if (fallback._refreshBtn.onClick) fallback._refreshBtn.onClick();
      return true;
    }
    
    return false;
  };

  fallback.contains = function(px, py) {
    // Full screen overlay
    return px >= 0 && px <= G.W && py >= 0 && py <= G.H;
  };

  return fallback;
};

/**
 * ErrorBoundary — Wrapper component that catches errors in scene lifecycle.
 * Uses static getDerivedStateFromError and componentDidCatch patterns.
 *
 * @param {object} opts
 * @param {object} opts.children - Child component to render (has render method)
 * @param {string} opts.sceneName - Name of the scene for error context
 * @returns {object} UI component with render, update, contains, reset methods
 */
UI.ErrorBoundary = function(opts) {
  const children = opts.children || null;
  const sceneName = opts.sceneName || 'unknown';

  const boundary = UI.Component(0, 0, G.W, G.H, {
    visible: true,
    children: children,
    sceneName: sceneName,
    hasError: false,
    error: null,
    errorInfo: null,
    _fallback: null
  });

  boundary._updateHook = function(dt, b) {
    if (b.children && b.children.update) b.children.update(dt);
    if (b._fallback && b._fallback.update) b._fallback.update(dt);
  };

  boundary._renderHook = function(ctx, b) {
    if (!b.visible || !ctx) return;
    
    if (b.hasError) {
      // Create fallback if not exists
      if (!b._fallback) {
        b._fallback = UI.ErrorFallback({
          error: b.error,
          sceneName: b.sceneName,
          onRetry: function() {
            b.reset();
            // Re-enter the same scene
            if (typeof gScene !== 'undefined') {
              gScene(b.sceneName, false);
            }
          },
          onGoHome: function() {
            b.reset();
            if (typeof gScene !== 'undefined') {
              gScene('ashram', false);
            }
          }
        });
      }
      if (b._fallback) b._fallback.render(ctx);
    } else {
      // Render children normally
      if (b.children && b.children.render) b.children.render(ctx);
    }
  };

  boundary.contains = function(px, py) {
    // Delegate to children or fallback
    if (b.hasError && b._fallback && b._fallback.contains) {
      return b._fallback.contains(px, py);
    }
    if (b.children && b.children.contains) {
      return b.children.contains(px, py);
    }
    return true; // Full screen by default
  };

  // Static method: getDerivedStateFromError
  UI.ErrorBoundary.getDerivedStateFromError = function(error) {
    return {
      hasError: true,
      error: error,
      errorInfo: null
    };
  };

  // Instance method: componentDidCatch
  boundary.componentDidCatch = function(error, errorInfo) {
    const timestamp = new Date().toISOString();
    const errorData = {
      timestamp: timestamp,
      scene: sceneName,
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo && errorInfo.componentStack ? errorInfo.componentStack : 'N/A'
    };
    
    if (console && console.error) {
      console.error('[Mythika] Scene Error:', JSON.stringify(errorData, null, 2));
    }
    
    // Report to ErrorReporter for centralized capture and analytics
    if (typeof ErrorReporter !== 'undefined' && ErrorReporter.capture) {
      ErrorReporter.capture(error, {
        scene: sceneName,
        userAction: 'scene-lifecycle',
        gameState: (typeof G !== 'undefined' && G.state) ? G.state : {},
        phase: 'scene-render'
      });
    }
    
    // Update instance state
    boundary.hasError = true;
    boundary.error = error;
    boundary.errorInfo = errorInfo || { componentStack: 'N/A' };
  };

  // Instance method: reset error state
  boundary.reset = function() {
    boundary.hasError = false;
    boundary.error = null;
    boundary.errorInfo = null;
    boundary._fallback = null;
  };

  return boundary;
};

// Helper to wrap error message to fit panel width
function wrapErrorMessage(ctx, message) {
  ctx.font = ty.md;
  const maxWidth = 280; // panelW - 40 padding
  const words = String(message).split(/\s+/);
  const lines = [];
  let cur = '';
  
  for (const word of words) {
    const test = cur ? cur + ' ' + word : word;
    if (ctx.measureText(test).width <= maxWidth || !cur) {
      cur = test;
    } else {
      lines.push(cur);
      cur = word;
    }
  }
  if (cur) lines.push(cur);
  
  return lines.length ? lines : ['Unknown error'];
}

// Export for Node testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ErrorBoundary: UI.ErrorBoundary, ErrorFallback: UI.ErrorFallback };
}