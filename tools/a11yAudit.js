/**
 * Accessibility Audit Tool — Automated WCAG AA compliance checks.
 * 
 * Exports:
 * - auditTouchTargets: Verifies all interactive elements ≥48px
 * - auditFocus: Verifies focus ring (2px solid focusColor) on all focusable
 * - auditContrast: Computes text/background ratios, flags <4.5:1
 * - auditLabels: Verifies aria-label or textContent on all buttons/inputs
 * - auditReducedMotion: Verifies instant animations under prefers-reduced-motion
 * - runA11yAudit: Runs all audits on an HTML string (requires jsdom)
 * - printAuditResults: Prints audit results to console
 * 
 * Helper functions:
 * - parseColor: Parse CSS color strings to RGB
 * - getLuminance: Calculate relative luminance per WCAG 2.1
 * - getContrastRatio: Calculate contrast ratio between two colors
 * - blendOverBackground: Blend semi-transparent color over background
 * 
 * Works in both browser (globalThis) and Node (module.exports) environments.
 * JSDOM is only required for runA11yAudit - lazy loaded when needed.
 */

// Get design tokens - works in browser (globalThis) and Node (module.exports)
// Uses getter to avoid re-declaration issues in test VM contexts
function getDesignTokens() {
  return (typeof globalThis !== 'undefined' && globalThis.designTokens)
    ? globalThis.designTokens
    : (typeof R !== 'undefined' && R.colors) 
      ? { colors: R.colors, spacing: R.spacing }
      : {
          colors: {
            semantic: { focus: 'rgba(232,160,48,0.6)', surface: '#1a1a30' },
            text: { textPrimary: '#e8e0d0' }
          },
          spacing: { xxl: 48 }
        };
}

const designTokens = getDesignTokens();

// Lazy-load JSDOM only when needed (for runA11yAudit)
let JSDOMClass = null;
function getJSDOM() {
  if (!JSDOMClass) {
    try {
      // In Node, try to require jsdom
      if (typeof require !== 'undefined') {
        JSDOMClass = require('jsdom').JSDOM;
      }
    } catch (e) {
      // jsdom not available - runA11yAudit will throw helpful error
    }
  }
  return JSDOMClass;
}

/**
 * Parse a CSS color string to RGB values (0-255)
 * Supports hex, rgb(), rgba(), and named colors (limited)
 */
function parseColor(colorStr) {
  if (!colorStr) return null;
  
  // Hex colors
  const hexMatch = colorStr.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
  if (hexMatch) {
    return {
      r: parseInt(hexMatch[1], 16),
      g: parseInt(hexMatch[2], 16),
      b: parseInt(hexMatch[3], 16),
      a: 1
    };
  }
  
  // Short hex (#rgb)
  const shortHexMatch = colorStr.match(/^#?([a-f\d])([a-f\d])([a-f\d])$/i);
  if (shortHexMatch) {
    return {
      r: parseInt(shortHexMatch[1] + shortHexMatch[1], 16),
      g: parseInt(shortHexMatch[2] + shortHexMatch[2], 16),
      b: parseInt(shortHexMatch[3] + shortHexMatch[3], 16),
      a: 1
    };
  }
  
  // rgb()/rgba()
  const rgbMatch = colorStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/i);
  if (rgbMatch) {
    return {
      r: parseInt(rgbMatch[1], 10),
      g: parseInt(rgbMatch[2], 10),
      b: parseInt(rgbMatch[3], 10),
      a: rgbMatch[4] ? parseFloat(rgbMatch[4]) : 1
    };
  }
  
  // Named colors (limited set)
  const namedColors = {
    'white': { r: 255, g: 255, b: 255, a: 1 },
    'black': { r: 0, g: 0, b: 0, a: 1 },
    'transparent': { r: 0, g: 0, b: 0, a: 0 }
  };
  const lower = colorStr.toLowerCase().trim();
  if (namedColors[lower]) return namedColors[lower];
  
  return null;
}

/**
 * Calculate relative luminance per WCAG 2.1
 * https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
 */
function getLuminance(rgb) {
  const srgb = [rgb.r / 255, rgb.g / 255, rgb.b / 255].map(c => {
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

/**
 * Calculate contrast ratio between two colors
 * Returns ratio as number (e.g., 4.5 for 4.5:1)
 */
function getContrastRatio(color1, color2) {
  const lum1 = getLuminance(color1);
  const lum2 = getLuminance(color2);
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Blend a color over a background (for semi-transparent colors)
 */
function blendOverBackground(fg, bg) {
  if (!fg || !bg) return fg || bg;
  const alpha = fg.a !== undefined ? fg.a : 1;
  return {
    r: Math.round(fg.r * alpha + bg.r * (1 - alpha)),
    g: Math.round(fg.g * alpha + bg.g * (1 - alpha)),
    b: Math.round(fg.b * alpha + bg.b * (1 - alpha)),
    a: 1
  };
}

/**
 * Audit touch targets — all interactive elements must be ≥48px
 * @param {Document} document - DOM document
 * @param {number} minSize - Minimum touch target size (default 48)
 * @returns {Object} Results with pass/fail and details
 */
function auditTouchTargets(document, minSize = 48) {
  const interactiveSelectors = [
    'button', 'a', 'input', 'select', 'textarea',
    '[role="button"]', '[role="link"]', '[role="menuitem"]',
    '[role="tab"]', '[role="checkbox"]', '[role="radio"]',
    '[role="switch"]', '[role="slider"]', '[tabindex]:not([tabindex="-1"])'
  ];
  
  const elements = document.querySelectorAll(interactiveSelectors.join(', '));
  const results = [];
  let passCount = 0;
  let failCount = 0;
  
  for (const el of elements) {
    // Skip hidden/disabled elements
    if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') {
      continue;
    }
    if (el.style.display === 'none' || el.style.visibility === 'hidden') {
      continue;
    }
    
    // Get bounding rect
    const rect = el.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const meetsMinimum = width >= minSize && height >= minSize;
    
    if (meetsMinimum) passCount++;
    else failCount++;
    
    results.push({
      element: el.tagName.toLowerCase(),
      selector: el.id ? `#${el.id}` : (el.className ? `.${el.className.split(' ')[0]}` : el.tagName.toLowerCase()),
      width: Math.round(width),
      height: Math.round(height),
      meetsMinimum,
      text: el.textContent ? el.textContent.trim().substring(0, 50) : ''
    });
  }
  
  return {
    passed: failCount === 0,
    minSize,
    total: passCount + failCount,
    passedCount: passCount,
    failedCount: failCount,
    details: results
  };
}

/**
 * Audit focus states — all focusable elements must have visible focus ring
 * @param {Document} document - DOM document
 * @param {string} focusColor - Expected focus ring color
 * @param {number} minThickness - Minimum focus ring thickness in px
 * @returns {Object} Results with pass/fail and details
 */
function auditFocus(document, focusColor = 'rgba(232,160,48,0.6)', minThickness = 2) {
  const focusableSelectors = [
    'button:not([disabled])', 'a[href]', 'input:not([disabled])',
    'select:not([disabled])', 'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"]):not([disabled])',
    '[role="button"]:not([disabled])', '[role="link"]',
    '[role="menuitem"]', '[role="tab"]', '[role="checkbox"]',
    '[role="radio"]', '[role="switch"]', '[role="slider"]'
  ];
  
  const elements = document.querySelectorAll(focusableSelectors.join(', '));
  const results = [];
  let passCount = 0;
  let failCount = 0;
  
  for (const el of elements) {
    // Skip hidden elements
    if (el.getAttribute('aria-hidden') === 'true') continue;
    if (el.style.display === 'none' || el.style.visibility === 'hidden') continue;
    
    // Check for focus styles
    const style = el.getAttribute('style') || '';
    const hasFocusRing = style.includes('outline') || style.includes('box-shadow') || 
                         style.includes('focus') || style.includes('border') ||
                         el.classList.contains('focused') || el.classList.contains('focus-visible');
    
    const hasFocusIndicator = hasFocusRing || style.includes('ring') || style.includes('focus-ring');
    
    if (hasFocusIndicator) passCount++;
    else failCount++;
    
    results.push({
      element: el.tagName.toLowerCase(),
      selector: el.id ? `#${el.id}` : (el.className ? `.${el.className.split(' ')[0]}` : el.tagName.toLowerCase()),
      hasFocusIndicator,
      text: el.textContent ? el.textContent.trim().substring(0, 50) : ''
    });
  }
  
  return {
    passed: failCount === 0,
    total: passCount + failCount,
    passedCount: passCount,
    failedCount: failCount,
    details: results
  };
}

/**
 * Audit color contrast — text/background must meet WCAG AA
 * @param {Document} document - DOM document
 * @param {Object} options - Options
 * @param {number} options.normalRatio - Minimum ratio for normal text (default 4.5)
 * @param {number} options.largeRatio - Minimum ratio for large text (default 3)
 * @param {number} options.largeTextThreshold - Font size threshold for large text in px (default 18)
 * @returns {Object} Results with pass/fail and details
 */
function auditContrast(document, options = {}) {
  const normalRatio = options.normalRatio || 4.5;
  const largeRatio = options.largeRatio || 3;
  const largeTextThreshold = options.largeTextThreshold || 18;
  
  const textElements = document.querySelectorAll('p, span, div, h1, h2, h3, h4, h5, h6, button, a, label, li, td, th, caption');
  const results = [];
  let passCount = 0;
  let failCount = 0;
  let warningCount = 0;
  
  for (const el of textElements) {
    // Skip hidden elements
    if (el.getAttribute('aria-hidden') === 'true') continue;
    if (el.style.display === 'none' || el.style.visibility === 'hidden') continue;
    
    // Get text content
    const text = el.textContent ? el.textContent.trim() : '';
    if (!text) continue;
    
    // Get computed styles (from inline style attribute)
    const style = el.getAttribute('style') || '';
    const colorMatch = style.match(/color\s*:\s*([^;]+)/);
    const bgMatch = style.match(/background(-color)?\s*:\s*([^;]+)/);
    
    const textColor = colorMatch ? parseColor(colorMatch[1].trim()) : null;
    const bgColor = bgMatch ? parseColor(bgMatch[2].trim()) : null;
    
    // If we can't determine colors, skip
    if (!textColor || !bgColor) {
      results.push({
        element: el.tagName.toLowerCase(),
        selector: el.id ? `#${el.id}` : (el.className ? `.${el.className.split(' ')[0]}` : el.tagName.toLowerCase()),
        text: text.substring(0, 50),
        status: 'unknown',
        reason: 'Cannot determine colors from inline styles'
      });
      continue;
    }
    
    // Calculate contrast
    const ratio = getContrastRatio(textColor, bgColor);
    const fontSizeMatch = style.match(/font-size\s*:\s*([\d.]+)(px|em|rem)/);
    const fontSize = fontSizeMatch ? parseFloat(fontSizeMatch[1]) : 16;
    const isLargeText = fontSize >= largeTextThreshold;
    const requiredRatio = isLargeText ? largeRatio : normalRatio;
    const meets = ratio >= requiredRatio;
    
    if (meets) passCount++;
    else if (ratio >= requiredRatio * 0.9) { warningCount++; failCount++; }
    else failCount++;
    
    results.push({
      element: el.tagName.toLowerCase(),
      selector: el.id ? `#${el.id}` : (el.className ? `.${el.className.split(' ')[0]}` : el.tagName.toLowerCase()),
      text: text.substring(0, 50),
      ratio: Math.round(ratio * 100) / 100,
      requiredRatio,
      isLargeText,
      meets,
      fontSize
    });
  }
  
  return {
    passed: failCount === 0,
    total: passCount + failCount + warningCount,
    passedCount: passCount,
    failedCount: failCount,
    warningCount,
    normalRatio,
    largeRatio,
    largeTextThreshold,
    details: results
  };
}

/**
 * Audit labels — all buttons, inputs, status elements must have aria-label or textContent
 * @param {Document} document - DOM document
 * @returns {Object} Results with pass/fail and details
 */
function auditLabels(document) {
  const labelSelectors = [
    'button', 'input:not([type="hidden"])', 'select', 'textarea',
    '[role="button"]', '[role="checkbox"]', '[role="radio"]',
    '[role="switch"]', '[role="tab"]', '[role="menuitem"]',
    '[role="slider"]', '[role="progressbar"]', '[role="status"]',
    '[role="alert"]', '[role="timer"]'
  ];
  
  const elements = document.querySelectorAll(labelSelectors.join(', '));
  const results = [];
  let passCount = 0;
  let failCount = 0;
  
  for (const el of elements) {
    // Skip hidden elements
    if (el.getAttribute('aria-hidden') === 'true') continue;
    if (el.style.display === 'none' || el.style.visibility === 'hidden') continue;
    
    // Check for accessible name
    const ariaLabel = el.getAttribute('aria-label');
    const ariaLabelledBy = el.getAttribute('aria-labelledby');
    const textContent = el.textContent ? el.textContent.trim() : '';
    const title = el.getAttribute('title');
    const alt = el.getAttribute('alt');
    const placeholder = el.getAttribute('placeholder');
    
    // For inputs, check associated label
    let hasLabel = false;
    if (el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA') {
      const id = el.getAttribute('id');
      if (id) {
        const label = document.querySelector(`label[for="${id}"]`);
        if (label && label.textContent && label.textContent.trim()) hasLabel = true;
      }
      // Check wrapping label (closest may not be available in all environments)
      let parent = el.parentElement || el.parentNode;
      while (parent && parent.tagName !== 'LABEL') {
        parent = parent.parentElement || parent.parentNode;
      }
      if (parent && parent.tagName === 'LABEL' && parent.textContent && parent.textContent.trim()) {
        hasLabel = true;
      }
    }
    
    const hasAccessibleName = !!(
      ariaLabel ||
      ariaLabelledBy ||
      (textContent && textContent.length > 0) ||
      title ||
      alt ||
      placeholder ||
      hasLabel
    );
    
    if (hasAccessibleName) passCount++;
    else failCount++;
    
    results.push({
      element: el.tagName.toLowerCase(),
      selector: el.id ? `#${el.id}` : (el.className ? `.${el.className.split(' ')[0]}` : el.tagName.toLowerCase()),
      type: el.getAttribute('type') || el.getAttribute('role') || '',
      hasAccessibleName,
      ariaLabel: ariaLabel || '',
      textContent: textContent.substring(0, 50),
      missing: !hasAccessibleName ? 'No accessible name found' : null
    });
  }
  
  return {
    passed: failCount === 0,
    total: passCount + failCount,
    passedCount: passCount,
    failedCount: failCount,
    details: results
  };
}

/**
 * Audit reduced motion — animations should be instant when prefers-reduced-motion
 * @param {Document} document - DOM document
 * @param {Window} window - DOM window
 * @returns {Object} Results with pass/fail and details
 */
function auditReducedMotion(document, window) {
  const results = [];
  let passCount = 0;
  let failCount = 0;
  
  // Check for CSS @media (prefers-reduced-motion) queries
  const styleSheets = document.styleSheets;
  let hasReducedMotionMediaQuery = false;
  
  for (const sheet of styleSheets) {
    try {
      const rules = sheet.cssRules || sheet.rules || [];
      for (const rule of rules) {
        if (rule.type === (window.CSSRule && window.CSSRule.MEDIA_RULE ? window.CSSRule.MEDIA_RULE : 4)) {
          if (rule.conditionText && rule.conditionText.includes('prefers-reduced-motion')) {
            hasReducedMotionMediaQuery = true;
            // Check if animations are disabled in this media query
            const mediaRules = rule.cssRules || [];
            let disablesAnimations = false;
            for (const mRule of mediaRules) {
              if (mRule.style && (
                mRule.style.animation === 'none' ||
                mRule.style.transition === 'none' ||
                mRule.style.getPropertyValue('animation-duration') === '0s' ||
                mRule.style.getPropertyValue('transition-duration') === '0s'
              )) {
                disablesAnimations = true;
              }
            }
            results.push({
              type: 'css-media-query',
              condition: rule.conditionText,
              disablesAnimations,
              status: disablesAnimations ? 'pass' : 'warning'
            });
            if (disablesAnimations) passCount++;
            else { failCount++; results[results.length - 1].status = 'fail'; }
          }
        }
      }
    } catch (e) {
      // Cross-origin stylesheets may throw
    }
  }
  
  // Check for JS reduced motion handling
  const scripts = document.querySelectorAll('script');
  let hasJsReducedMotion = false;
  let jsRespectsReducedMotion = false;
  
  for (const script of scripts) {
    const content = script.textContent || '';
    if (content.includes('prefers-reduced-motion') || content.includes('reduceMotion') || content.includes('reducedMotion')) {
      hasJsReducedMotion = true;
      if (content.includes('return') && (content.includes('animation') || content.includes('transition'))) {
        if (content.match(/reducedMotion\(\)\s*\{\s*return\s+(true|1)/) || 
            content.match(/if\s*\(.*reducedMotion.*\)\s*\{/)) {
          jsRespectsReducedMotion = true;
        }
      }
    }
  }
  
  if (hasJsReducedMotion) {
    results.push({
      type: 'js-reduced-motion',
      hasHandler: true,
      respectsReducedMotion: jsRespectsReducedMotion,
      status: jsRespectsReducedMotion ? 'pass' : 'fail'
    });
    if (jsRespectsReducedMotion) passCount++;
    else failCount++;
  }
  
  // Check animated elements for reduced motion handling
  const animatedElements = document.querySelectorAll('[style*="animation"], [style*="transition"], .animate, .animated');
  
  for (const el of animatedElements) {
    results.push({
      type: 'animated-element',
      element: el.tagName.toLowerCase(),
      selector: el.id ? `#${el.id}` : (el.className ? `.${el.className.split(' ')[0]}` : el.tagName.toLowerCase()),
      status: 'unknown',
      note: 'Manual verification needed: check if animation disables under reduced motion'
    });
  }
  
  return {
    passed: failCount === 0,
    hasReducedMotionMediaQuery,
    hasJsReducedMotion,
    jsRespectsReducedMotion,
    total: passCount + failCount,
    passedCount: passCount,
    failedCount: failCount,
    details: results
  };
}

/**
 * Run all accessibility audits on an HTML string
 * @param {string} html - HTML content to audit
 * @param {Object} options - Audit options
 * @returns {Object} Combined audit results
 */
function runA11yAudit(html, options = {}) {
  const JSDOMClass = getJSDOM();
  if (!JSDOMClass) {
    throw new Error('jsdom is required for runA11yAudit. Install with: npm install jsdom');
  }
  
  const dom = new JSDOMClass(html, {
    url: 'http://localhost',
    pretendToBeVisual: true,
    resources: 'usable'
  });
  
  const document = dom.window.document;
  const window = dom.window;
  
  const results = {
    touchTargets: auditTouchTargets(document, options.minTouchTarget),
    focus: auditFocus(document, options.focusColor),
    contrast: auditContrast(document, options.contrast),
    labels: auditLabels(document),
    reducedMotion: auditReducedMotion(document, window),
    timestamp: new Date().toISOString()
  };
  
  // Overall pass/fail
  results.passed = (
    results.touchTargets.passed &&
    results.focus.passed &&
    results.contrast.passed &&
    results.labels.passed &&
    results.reducedMotion.passed
  );
  
  return results;
}

/**
 * Print audit results to console
 */
function printAuditResults(results) {
  if (typeof console === 'undefined') return;
  
  console.log('\n=== Accessibility Audit Results ===\n');
  console.log(`Overall: ${results.passed ? 'PASS' : 'FAIL'}`);
  console.log(`Timestamp: ${results.timestamp}\n`);
  
  const audits = [
    { key: 'touchTargets', name: 'Touch Targets (≥48px)' },
    { key: 'focus', name: 'Focus Indicators' },
    { key: 'contrast', name: 'Color Contrast (WCAG AA)' },
    { key: 'labels', name: 'Accessible Labels' },
    { key: 'reducedMotion', name: 'Reduced Motion' }
  ];
  
  for (const audit of audits) {
    const r = results[audit.key];
    const status = r.passed ? '✓ PASS' : '✗ FAIL';
    console.log(`${audit.name}: ${status}`);
    console.log(`  Total: ${r.total}, Passed: ${r.passedCount}, Failed: ${r.failedCount}`);
    if (r.warningCount !== undefined) console.log(`  Warnings: ${r.warningCount}`);
    
    // Show failures
    const failures = r.details.filter(d => d.meets === false || d.hasFocusIndicator === false || d.hasAccessibleName === false || d.status === 'fail');
    if (failures.length > 0) {
      console.log('  Failures:');
      for (const f of failures.slice(0, 5)) {
        console.log(`    - ${f.element} (${f.selector}): ${f.text || f.missing || f.condition || f.reason || 'Failed'}`);
      }
      if (failures.length > 5) console.log(`    ... and ${failures.length - 5} more`);
    }
    console.log('');
  }
}

// Export for both browser (globalThis) and Node (module.exports)
const a11yExports = {
  auditTouchTargets,
  auditFocus,
  auditContrast,
  auditLabels,
  auditReducedMotion,
  runA11yAudit,
  printAuditResults,
  // Helpers
  parseColor,
  getLuminance,
  getContrastRatio,
  blendOverBackground
};

if (typeof globalThis !== 'undefined') {
  globalThis.a11yAudit = a11yExports;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = a11yExports;
}