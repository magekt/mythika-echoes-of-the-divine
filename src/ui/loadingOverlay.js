/**
 * Loading Overlay Component
 * Provides show/hide/setProgress API for the boot loading overlay
 * Uses design tokens from R and respects R.reducedMotion()
 */

const LoadingOverlay = (function() {
  // Internal state
  var overlayEl = null;
  var progressBarEl = null;
  var progressLabelEl = null;
  var containerEl = null;
  var hideTimer = null;
  var isVisible = false;

  // Create the overlay DOM elements
  function createOverlay() {
    if (overlayEl) return overlayEl;

    containerEl = document.getElementById('game-container');
    if (!containerEl) return null;

    // Create overlay wrapper
    overlayEl = document.createElement('div');
    overlayEl.className = 'loading-overlay';
    overlayEl.style.cssText = [
      'position:absolute',
      'top:0', 'right:0', 'bottom:0', 'left:0',
      'display:flex',
      'flex-direction:column',
      'align-items:center',
      'justify-content:center',
      'background:' + R.colors.bg2,
      'color:' + R.colors.primary,
      'font:' + R.fonts.mono,
      'letter-spacing:0.12em',
      'z-index:100',
      'pointer-events:none'
    ].join(';');

    // Create spinner/icon
    var spinner = document.createElement('div');
    spinner.className = 'loading-spinner';
    spinner.style.cssText = [
      'width:48px',
      'height:48px',
      'border:3px solid ' + R.colors.hairline,
      'border-top-color:' + R.colors.primary,
      'border-radius:50%',
      'margin-bottom:' + R.spacing.m + 'px',
      'animation:loading-spin 0.8s linear infinite'
    ].join(';');

    // Create progress bar container
    var progressContainer = document.createElement('div');
    progressContainer.className = 'loading-progress';
    progressContainer.style.cssText = [
      'width:200px',
      'height:4px',
      'background:' + R.colors.hairline,
      'border-radius:' + R.radius.s + 'px',
      'overflow:hidden',
      'pointer-events:none'
    ].join(';');

    progressBarEl = document.createElement('div');
    progressBarEl.className = 'loading-progress-bar';
    progressBarEl.style.cssText = [
      'display:block',
      'height:100%',
      'width:0%',
      'background:' + R.colors.primary,
      'border-radius:' + R.radius.s + 'px',
      'transition:width 0.15s ease'
    ].join(';');

    progressContainer.appendChild(progressBarEl);

    // Create progress label
    progressLabelEl = document.createElement('div');
    progressLabelEl.className = 'loading-progress-label';
    progressLabelEl.style.cssText = [
      'margin-top:' + R.spacing.s + 'px',
      'font:' + R.fonts.sm,
      'color:' + R.colors.textDim,
      'letter-spacing:0.08em',
      'white-space:nowrap',
      'pointer-events:none'
    ].join(';');
    progressLabelEl.textContent = 'Loading... 0%';

    // Assemble
    overlayEl.appendChild(spinner);
    overlayEl.appendChild(progressContainer);
    overlayEl.appendChild(progressLabelEl);

    // Add keyframe animation if not already present
    if (!document.getElementById('loading-overlay-styles')) {
      var style = document.createElement('style');
      style.id = 'loading-overlay-styles';
      style.textContent = [
        '@keyframes loading-spin {',
        '  from { transform: rotate(0deg); }',
        '  to { transform: rotate(360deg); }',
        '}',
        '@media (prefers-reduced-motion: reduce) {',
        '  .loading-spinner { animation: none; border-top-color: transparent; border-color: ' + R.colors.primary + '; }',
        '  .loading-progress-bar { transition: none; }',
        '}'
      ].join('\n');
      document.head.appendChild(style);
    }

    return overlayEl;
  }

  function show() {
    if (isVisible) return;

    var overlay = createOverlay();
    if (!overlay || !containerEl) return;

    // Clear any pending hide timer
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }

    // Reset progress
    if (progressBarEl) progressBarEl.style.width = '0%';
    if (progressLabelEl) progressLabelEl.textContent = 'Loading... 0%';

    // Add to container
    containerEl.appendChild(overlay);
    containerEl.classList.add('loading');
    isVisible = true;

    // Handle reduced motion - instant show
    if (R.reducedMotion && R.reducedMotion()) {
      overlay.style.opacity = '1';
    }
  }

  function hide() {
    if (!isVisible || !overlayEl || !containerEl) return;

    // Clear any pending hide timer
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }

    function doHide() {
      if (overlayEl && overlayEl.parentNode === containerEl) {
        containerEl.removeChild(overlayEl);
      }
      containerEl.classList.remove('loading');
    }

    // Handle reduced motion - instant hide
    if (R.reducedMotion && R.reducedMotion()) {
      doHide();
      isVisible = false;
    } else {
      // Fade out - mark as not visible immediately, clean up DOM after animation
      isVisible = false;
      overlayEl.style.transition = 'opacity 0.15s linear';
      overlayEl.style.opacity = '0';
      hideTimer = setTimeout(doHide, 150);
    }
  }

  function setProgress(percent) {
    if (!isVisible) return;

    var pct = Math.max(0, Math.min(100, Math.round(percent)));

    if (progressBarEl) {
      progressBarEl.style.width = pct + '%';
    }

    if (progressLabelEl) {
      progressLabelEl.textContent = 'Loading... ' + pct + '%';
    }
  }

  // Idempotent hide - safe to call multiple times
  function hideIdempotent() {
    hide();
  }

  return {
    show: show,
    hide: hideIdempotent,
    setProgress: setProgress,
    _isVisible: function() { return isVisible; },
    _cleanup: function() {
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
      if (overlayEl && overlayEl.parentNode) {
        overlayEl.parentNode.removeChild(overlayEl);
      }
      overlayEl = null;
      progressBarEl = null;
      progressLabelEl = null;
      containerEl = null;
      isVisible = false;
    }
  };
})();

// Export for both browser (global) and Node (module)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = LoadingOverlay;
}

if (typeof window !== 'undefined') {
  window.LoadingOverlay = LoadingOverlay;
}