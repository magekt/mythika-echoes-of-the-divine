/**
 * Centralized Design Tokens — Single authoritative source for all UI design tokens.
 * 
 * This module exports all design tokens organized by category:
 * - colors: Complete color system (palette, semantic, text, overlay, state, element, legacy)
 * - spacing: 8px grid scale (xs, s, m, l, xl, xxl, xxxl)
 * - radius: Corner radius scale (xs, s, m, l)
 * - typography: Font families and modular scale
 * - shadows: Elevation tokens
 * - transitions: Duration/easing tokens
 * - zIndex: Layering tokens
 * - breakpoints: Viewport tokens
 * 
 * Works in both browser (globalThis) and Node (module.exports) environments.
 * Tokens are frozen in production to prevent mutation.
 */

const designTokens = {
  /**
   * Color system — organized by semantic category
   * 
   * @namespace colors
   * @property {Object} palette - Core brand colors
   * @property {Object} semantic - Semantic UI colors (surfaces, borders, focus, states)
   * @property {Object} text - Text color tokens
   * @property {Object} overlay - Overlay/background colors
   * @property {Object} state - Interactive state colors (hover, pressed, disabled, etc.)
   * @property {Object} element - Element-themed colors (fire, ice, lightning, dark, holy)
   * @property {Object} legacy - Backward-compatibility color aliases
   */
  colors: {
    // Core palette
    palette: {
      orange: '#e8a030',
      orangeLight: '#f0c060',
      orangeDark: '#b07020',
      blue: '#56627f',
      blueLight: '#9aa8bf',
      blueDark: '#2d3552',
      gold: '#e8a030',
      goldLight: '#f0c060',
      goldDark: '#b07020',
      red: '#c83030',
      green: '#6b9b86',
      white: '#e8e0d0',
      hp: '#c83030',
      mp: '#7e8da9',
      exp: '#6b9b86',
      indian: {
        saffron: '#e8a030',
        crimson: '#c83030',
        gold: '#e8a030',
        peacock: '#667a88',
        lotus: '#e8a0a0',
        sandal: '#d0b080'
      }
    },

    // Semantic tokens for theming
    semantic: {
      // Surfaces
      surface: '#15182b',
      surfaceElevated: '#202541',
      surfaceGlass: 'rgba(21,24,43,0.92)',
      surfaceObsidian: '#0d1020',
      surfaceIndigo: '#252b49',
      activity: '#425d5b',
      activityMuted: '#35445a',
      
      // Borders
      borderHairline: 'rgba(232,160,48,0.12)',
      borderFocus: 'rgba(232,160,48,0.6)',
      
      // Accent & focus
      accent: '#e8a030',
      accentMuted: 'rgba(232,160,48,0.15)',
      focus: 'rgba(232,160,48,0.6)',
      
      // State feedback
      success: 'rgba(76,200,48,0.9)',
      warning: 'rgba(232,160,48,0.9)',
      danger: 'rgba(200,48,48,0.9)',
      info: '#9aa8bf',
      disabled: 'rgba(120,120,140,0.5)',
      
      // Decorative
      subtleWhite: 'rgba(255,255,255,0.08)',
      insetHighlight: 'rgba(255,255,255,0.10)',
      insetShade: 'rgba(0,0,0,0.30)',
      hairline: 'rgba(255,255,255,0.08)',
      
      // Overlays
      overlay: 'rgba(0,0,0,0.6)',
      overlayDark: 'rgba(0,0,0,0.6)',
      overlayMuted: 'rgba(0,0,0,0.4)',
      overlayMedium: 'rgba(0,0,0,0.5)',
      
      // Specialized
      goldMuted: 'rgba(232,160,48,0.25)',
      hpBarBackground: 'rgba(48,200,48,0.2)',
      damageBarBackground: 'rgba(200,48,48,0.2)',
      
      // Shadows
      shadow: 'rgba(0,0,0,0.40)',
      shadowSm: 'rgba(0,0,0,0.20)',
      shadowLg: 'rgba(0,0,0,0.60)'
    },

    // Text colors
    text: {
      textPrimary: '#e8e0d0',
      textSecondary: '#98a0b8',
      textMuted: '#6a7088',
      textDark: '#6a7088'
    },

    // Interactive state colors
    state: {
      hover: 'rgba(232,160,48,0.15)',
      pressed: 'rgba(232,160,48,0.25)',
      disabled: 'rgba(120,120,140,0.5)',
      error: 'rgba(200,48,48,0.9)',
      success: 'rgba(76,200,48,0.9)',
      warning: 'rgba(232,160,48,0.9)',
      info: '#9aa8bf'
    },

    // Element-themed colors for damage FX
    element: {
      fire: { primary: '#ff6020', secondary: '#ff9040' },
      ice: { primary: '#a0e0ff', secondary: '#d0f0ff' },
      lightning: { primary: '#c0c0ff', secondary: '#ffffff' },
      dark: { primary: '#8040ff', secondary: '#402060' },
      holy: { primary: '#e8e0d0', secondary: '#f0c060' },
      default: { primary: '#e8a030', secondary: '#f0c060' }
    },

    // Legacy aliases for backward compatibility
    legacy: {
      bg: '#0a0c18',
      bg2: '#15152a',
      panel: '#15182b',
      panelLight: '#252b49',
      btn: '#1a2040',
      btnHover: '#252555',
      btnGold: '#e8a030',
      btnRed: '#a03030',
      highlight: '#e8a030',
      text: '#e8e0d0',
      textDim: '#98a0b8',
      gold: '#e8a030',
      goldLight: '#f0c060',
      goldDark: '#b07020',
      goldMuted: 'rgba(232,160,48,0.25)',
      orange: '#e8a030',
      orangeLight: '#f0c060',
      orangeDark: '#b07020',
      blue: '#56627f',
      blueLight: '#9aa8bf',
      blueDark: '#2d3552',
      red: '#c83030',
      green: '#6b9b86',
      white: '#e8e0d0',
      hp: '#c83030',
      mp: '#7e8da9',
      exp: '#6b9b86',
      activity: '#425d5b',
      activityMuted: '#35445a',
      hpBarBackground: 'rgba(48,200,48,0.2)',
      damageBarBackground: 'rgba(200,48,48,0.2)',
      subtleWhite: 'rgba(255,255,255,0.08)',
      insetHighlight: 'rgba(255,255,255,0.10)',
      insetShade: 'rgba(0,0,0,0.30)',
      hairline: 'rgba(255,255,255,0.08)',
      shadow: 'rgba(0,0,0,0.40)',
      shadowSm: 'rgba(0,0,0,0.20)',
      shadowLg: 'rgba(0,0,0,0.60)',
      focus: 'rgba(232,160,48,0.6)',
      success: 'rgba(76,200,48,0.9)',
      warning: 'rgba(232,160,48,0.9)',
      danger: 'rgba(200,48,48,0.9)',
      overlay: 'rgba(0,0,0,0.6)',
      disabled: 'rgba(120,120,140,0.5)'
    }
  },

  /**
   * Spacing scale — 8px grid system
   * Use these instead of ad-hoc pixel values in all UI components.
   * 
   * @namespace spacing
   * @property {number} xs - 4px (chips, ticks, tight internal gaps)
   * @property {number} s - 8px (button padding, small component gaps)
   * @property {number} m - 16px (standard section gap, card padding)
   * @property {number} l - 24px (large section gap, modal padding)
   * @property {number} xl - 32px (page margins, major section separation)
   * @property {number} xxl - 48px (hero sections, full-screen overlays)
   * @property {number} xxxl - 64px (page-level rhythm, section separation)
   */
  spacing: {
    xs: 4,
    s: 8,
    m: 16,
    l: 24,
    xl: 32,
    xxl: 48,
    xxxl: 64
  },

  /**
   * Corner radius scale — Shape Consistency Lock
   * xs=3 (chips/ticks), s=5 (buttons/small bars), m=8 (panels/headers), l=10 (large cards)
   * 
   * @namespace radius
   * @property {number} xs - 3px
   * @property {number} s - 5px
   * @property {number} m - 8px
   * @property {number} l - 10px
   */
  radius: {
    xs: 3,
    s: 5,
    m: 8,
    l: 10
  },

  /**
   * Typography system — Font families and modular scale
   * 
   * @namespace typography
   * @property {Object} families - Font family definitions
   * @property {Object} scale - Modular type scale (pixel values as strings)
   * @property {Object} fluidScale - Fluid typography configuration
   * @property {Object} accessibilityScale - Accessibility font scaling
   */
  typography: {
    families: {
      display: '"PP Editorial New", Georgia, serif',
      sans: '"Geist", -apple-system, BlinkMacSystemFont, sans-serif',
      mono: '"Geist Mono", monospace'
    },
    scale: {
      display: 36,
      displayLg: 30,
      displayMd: 24,
      displaySm: 18,
      xl: 20,
      lg: 16,
      md: 14,
      sm: 12,
      xs: 10,
      mono: 12,
      tabular: 14
    },
    fluidScale: {
      base: 1,
      min: 0.75,
      max: 1.5
    },
    accessibilityScale: {
      base: 1,
      steps: [1, 1.15, 1.3]
    }
  },

  /**
   * Shadow/elevation tokens
   * 
   * @namespace shadows
   * @property {string} sm - Small elevation
   * @property {string} md - Medium elevation
   * @property {string} lg - Large elevation
   * @property {string} xl - Extra large elevation
   * @property {string} focus - Focus ring shadow
   */
  shadows: {
    sm: '0 1px 2px rgba(0,0,0,0.2)',
    md: '0 4px 8px rgba(0,0,0,0.3)',
    lg: '0 8px 24px rgba(0,0,0,0.4)',
    xl: '0 16px 48px rgba(0,0,0,0.5)',
    focus: '0 0 0 2px rgba(232,160,48,0.6)'
  },

  /**
   * Transition/duration tokens
   * 
   * @namespace transitions
   * @property {number} fast - 150ms
   * @property {number} normal - 250ms
   * @property {number} slow - 400ms
   * @property {Object} spring - Spring configuration for button press
   * @property {Function} premium - Premium easing function
   */
  transitions: {
    fast: 150,
    normal: 250,
    slow: 400,
    spring: { stiffness: 300, damping: 24, mass: 1 },
    premium: function(t) { return t * t * (3 - 2 * t); }
  },

  /**
   * Z-index layering tokens
   * 
   * @namespace zIndex
   * @property {number} base - Base layer
   * @property {number} dropdown - Dropdown menus
   * @property {number} modal - Modal dialogs
   * @property {number} toast - Toast notifications
   * @property {number} tooltip - Tooltips
   * @property {number} loading - Loading overlays
   */
  zIndex: {
    base: 0,
    dropdown: 100,
    modal: 200,
    toast: 300,
    tooltip: 400,
    loading: 500
  },

  /**
   * Viewport breakpoint tokens
   * 
   * @namespace breakpoints
   * @property {number} phone - 400px (portrait phone)
   * @property {number} phoneLand - 720px (landscape phone)
   * @property {number} tablet - 768px (tablet)
   * @property {number} desktop - 1024px (desktop)
   * @property {number} wide - 1440px (wide desktop)
   */
  breakpoints: {
    phone: 400,
    phoneLand: 720,
    tablet: 768,
    desktop: 1024,
    wide: 1440
  },

  /**
   * Accessibility tokens — WCAG AA compliance helpers
   * 
   * @namespace accessibility
   * @property {string} focusColor - Focus ring color (WCAG AA vs surface)
   * @property {number} touchTargetMin - Minimum touch target size (48px)
   * @property {Object} contrastRatio - Contrast ratio helpers
   * @property {number} contrastRatio.normal - Normal text minimum ratio (4.5)
   * @property {number} contrastRatio.large - Large text minimum ratio (3)
   * @property {number} contrastRatio.largeTextThreshold - Font size threshold for large text (18px)
   */
  accessibility: {
    focusColor: 'rgba(232,160,48,0.6)',
    touchTargetMin: 48,
    contrastRatio: {
      normal: 4.5,
      large: 3,
      largeTextThreshold: 18
    }
  },

  /**
   * Fluid typography scale — scales base font size based on viewport width
   * Uses CSS clamp() equivalent logic for smooth interpolation between breakpoints
   * 
   * @namespace fluidTypography
   * @property {Function} scale - Calculates scaled font size for given viewport width
   * @property {Function} spacing - Calculates scaled spacing for given viewport width
   */
  fluidTypography: {
    // Base viewport width for 1x scale (phone portrait)
    baseViewport: 400,
    // Minimum scale factor
    minScale: 0.75,
    // Maximum scale factor
    maxScale: 1.5,
    // Breakpoints for scale calculation
    scaleBreakpoints: [
      { width: 400, scale: 1.0 },   // phone portrait
      { width: 540, scale: 1.125 }, // large portrait
      { width: 720, scale: 1.25 },  // phone landscape / tablet
      { width: 1024, scale: 1.375 }, // desktop
      { width: 1440, scale: 1.5 }   // wide desktop
    ],

    /**
     * Calculate fluid scale factor for a given viewport width
     * @param {number} viewportWidth - Current viewport width in CSS pixels
     * @returns {number} Scale factor clamped between minScale and maxScale
     */
    scale: function(viewportWidth) {
      const w = Math.max(1, Number(viewportWidth) || this.baseViewport);
      const bp = this.scaleBreakpoints;

      // At or below first breakpoint (400px) - base scale 1.0
      if (w <= bp[0].width) return bp[0].scale;

      // Above last breakpoint
      if (w >= bp[bp.length - 1].width) return this.maxScale;

      // Interpolate between breakpoints
      for (let i = 0; i < bp.length - 1; i++) {
        if (w >= bp[i].width && w <= bp[i + 1].width) {
          const t = (w - bp[i].width) / (bp[i + 1].width - bp[i].width);
          return bp[i].scale + t * (bp[i + 1].scale - bp[i].scale);
        }
      }

      return this.maxScale;
    },

    /**
     * Calculate scaled font size from base size and viewport width
     * @param {number} baseSize - Base font size in pixels
     * @param {number} viewportWidth - Current viewport width in CSS pixels
     * @returns {number} Scaled font size, rounded to nearest integer
     */
    fontSize: function(baseSize, viewportWidth) {
      return Math.round(baseSize * this.scale(viewportWidth));
    },

    /**
     * Calculate scaled spacing from base spacing and viewport width
     * @param {number} baseSpacing - Base spacing in pixels
     * @param {number} viewportWidth - Current viewport width in CSS pixels
     * @returns {number} Scaled spacing, rounded to nearest integer
     */
    spacing: function(baseSpacing, viewportWidth) {
      return Math.round(baseSpacing * this.scale(viewportWidth));
    }
  }
};

// Freeze tokens in production to prevent mutation (threat model T-141-01)
if (typeof process !== 'undefined' && process.env && process.env.NODE_ENV === 'production') {
  Object.freeze(designTokens.colors);
  Object.freeze(designTokens.spacing);
  Object.freeze(designTokens.radius);
  Object.freeze(designTokens.typography);
  Object.freeze(designTokens.shadows);
  Object.freeze(designTokens.transitions);
  Object.freeze(designTokens.zIndex);
  Object.freeze(designTokens.breakpoints);
  Object.freeze(designTokens);
}

// Export for both browser (globalThis) and Node (module.exports)
if (typeof globalThis !== 'undefined') {
  globalThis.designTokens = designTokens;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = designTokens;
}
