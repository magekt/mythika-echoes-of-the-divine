// Keep the shared UI namespace visible to classic scripts that resolve it via
// globalThis as well as to later files' top-level `UI` binding.
globalThis.UI = globalThis.UI || {};

// Import design tokens from centralized module (browser + Node)
// Use a getter function to avoid re-declaration issues in test VM contexts
function getDesignTokens() {
  return (typeof R !== 'undefined' && R.colors)
    ? { colors: R.colors, spacing: R.spacing, radius: R.radius, fonts: R.fonts }
    : (typeof globalThis !== 'undefined' && globalThis.designTokens)
      ? globalThis.designTokens : {};
}

// Destructure once - use var to allow re-assignment in test VM contexts
var tokens = getDesignTokens();
var { colors, spacing, radius, typography, shadows, transitions, zIndex, breakpoints } = tokens || {};

// Fallback for test environments without designTokens or R
  // Check if colors has the full design token structure (palette, semantic, text, legacy)
  // If not, build a complete colors object from R.colors or use hardcoded defaults
  // Also verify that text/legacy are objects with expected properties, not primitive values
  var hasFullStructure = colors && colors.palette && colors.semantic && 
    colors.text && typeof colors.text === 'object' && colors.text.textPrimary &&
    colors.legacy && typeof colors.legacy === 'object' && colors.legacy.gold;
  
  var flatColors = colors || {};
  var flatText = typeof flatColors.text === 'string' ? flatColors.text : null;
  var flatTextDim = typeof flatColors.textDim === 'string' ? flatColors.textDim : null;
  var flatGold = flatColors.gold || flatColors.accent || null;
  var flatInfo = flatColors.info || null;
  var flatSuccess = flatColors.success || null;
  var flatSurface = flatColors.surface || flatColors.panel || null;
  var flatBorder = flatColors.borderHairline || null;
  if (!hasFullStructure) {
    colors = (typeof R !== 'undefined' && R.colors && typeof R.colors === 'object' ? {
      palette: (R.colors.palette && typeof R.colors.palette === 'object') ? R.colors.palette : {
        saffron: '#e8a030', crimson: '#c83030', gold: '#e8a030',
        peacock: '#2080a0', lotus: '#e8a0a0', sandal: '#d0b080'
      },
      semantic: (R.colors.semantic && typeof R.colors.semantic === 'object') ? R.colors.semantic : {
        surface: '#1a1a30', surfaceElevated: '#222240', surfaceGlass: 'rgba(26,26,48,0.85)',
        borderHairline: 'rgba(232,160,48,0.12)', borderFocus: 'rgba(232,160,48,0.6)',
        accent: '#e8a030', accentMuted: 'rgba(232,160,48,0.15)', focus: 'rgba(232,160,48,0.6)',
        success: 'rgba(76,200,48,0.9)', warning: 'rgba(232,160,48,0.9)',
        danger: 'rgba(200,48,48,0.9)', disabled: 'rgba(120,120,140,0.5)',
        overlay: 'rgba(0,0,0,0.6)', overlayMuted: 'rgba(0,0,0,0.4)',
        overlayMedium: 'rgba(0,0,0,0.5)', goldMuted: 'rgba(232,160,48,0.25)',
        hpBarBackground: 'rgba(48,200,48,0.2)', damageBarBackground: 'rgba(200,48,48,0.2)',
        subtleWhite: 'rgba(255,255,255,0.08)', insetHighlight: 'rgba(255,255,255,0.10)',
        insetShade: 'rgba(0,0,0,0.30)', hairline: 'rgba(255,255,255,0.08)',
        shadow: 'rgba(0,0,0,0.40)', shadowSm: 'rgba(0,0,0,0.20)', shadowLg: 'rgba(0,0,0,0.60)'
      },
      text: (R.colors.text && typeof R.colors.text === 'object' && R.colors.text.textPrimary) ? R.colors.text : {
        textPrimary: '#e8e0d0', textSecondary: '#98a0b8', textMuted: '#6a7088', textDark: '#6a7088'
      },
      legacy: (R.colors.legacy && typeof R.colors.legacy === 'object' && R.colors.legacy.gold) ? R.colors.legacy : {
        bg: '#0a0a1a', bg2: '#15152a', panel: '#1a1a30', panelLight: '#2a2a45',
        btn: '#1a2040', btnHover: '#252555', btnGold: '#e8a030', btnRed: '#a03030',
        highlight: '#e8a030', hp: '#c83030', mp: '#7e8da9', exp: '#6b9b86',
        gold: '#e8a030', goldLight: '#f0c060', goldDark: '#b07020',
        goldMuted: 'rgba(232,160,48,0.25)', orange: '#e8a030', orangeLight: '#f0c060',
        orangeDark: '#b07020', blue: '#56627f', blueLight: '#9aa8bf', blueDark: '#2d3552',
        red: '#c83030', green: '#30c830', white: '#e8e0d0',
        hpBarBackground: 'rgba(48,200,48,0.2)', damageBarBackground: 'rgba(200,48,48,0.2)',
        subtleWhite: 'rgba(255,255,255,0.08)', insetHighlight: 'rgba(255,255,255,0.10)',
        insetShade: 'rgba(0,0,0,0.30)', hairline: 'rgba(255,255,255,0.08)',
        shadow: 'rgba(0,0,0,0.40)', shadowSm: 'rgba(0,0,0,0.20)', shadowLg: 'rgba(0,0,0,0.60)',
        focus: 'rgba(232,160,48,0.6)', success: 'rgba(76,200,48,0.9)',
        warning: 'rgba(232,160,48,0.9)', danger: 'rgba(200,48,48,0.9)',
        overlay: 'rgba(0,0,0,0.6)', disabled: 'rgba(120,120,140,0.5)'
      }
    } : {
      palette: { saffron: '#e8a030', crimson: '#c83030', gold: '#e8a030', peacock: '#2080a0', lotus: '#e8a0a0', sandal: '#d0b080' },
      semantic: { surface: '#1a1a30', surfaceElevated: '#222240', surfaceGlass: 'rgba(26,26,48,0.85)', borderHairline: 'rgba(232,160,48,0.12)', borderFocus: 'rgba(232,160,48,0.6)', accent: '#e8a030', accentMuted: 'rgba(232,160,48,0.15)', focus: 'rgba(232,160,48,0.6)', success: 'rgba(76,200,48,0.9)', warning: 'rgba(232,160,48,0.9)', danger: 'rgba(200,48,48,0.9)', disabled: 'rgba(120,120,140,0.5)', overlay: 'rgba(0,0,0,0.6)', overlayMuted: 'rgba(0,0,0,0.4)', overlayMedium: 'rgba(0,0,0,0.5)', goldMuted: 'rgba(232,160,48,0.25)', hpBarBackground: 'rgba(48,200,48,0.2)', damageBarBackground: 'rgba(200,48,48,0.2)', subtleWhite: 'rgba(255,255,255,0.08)', insetHighlight: 'rgba(255,255,255,0.10)', insetShade: 'rgba(0,0,0,0.30)', hairline: 'rgba(255,255,255,0.08)', shadow: 'rgba(0,0,0,0.40)', shadowSm: 'rgba(0,0,0,0.20)', shadowLg: 'rgba(0,0,0,0.60)' },
      text: { textPrimary: '#e8e0d0', textSecondary: '#98a0b8', textMuted: '#6a7088', textDark: '#6a7088' },
      legacy: { gold: '#e8a030' }
    });
  }
  colors.palette.gold = flatGold || colors.palette.gold;
  colors.palette.saffron = flatGold || colors.palette.saffron;
  colors.semantic.surface = flatSurface || colors.semantic.surface;
  colors.semantic.borderHairline = flatBorder || colors.semantic.borderHairline;
  colors.semantic.info = flatInfo || colors.semantic.info;
  colors.semantic.success = flatSuccess || colors.semantic.success;
  colors.semantic = colors.semantic || {};
  colors.text = (colors.text && typeof colors.text === 'object') ? colors.text : {};
  colors.legacy = (colors.legacy && typeof colors.legacy === 'object') ? colors.legacy : {};
  colors.textPrimary = colors.textPrimary || colors.text.textPrimary || colors.legacy.text || flatText || 'textPrimary';
  colors.textSecondary = colors.textSecondary || colors.text.textSecondary || colors.legacy.textDim || flatTextDim || 'textSecondary';
  colors.textMuted = colors.textMuted || colors.text.textMuted || colors.legacy.textDim || flatTextDim || 'textMuted';
  colors.info = flatInfo || colors.info || colors.semantic.info || 'info';
  colors.success = flatSuccess || colors.success || colors.semantic.success || 'success';
  colors.semantic.surface = colors.semantic.surface || colors.surface || colors.legacy.panel || flatSurface || (typeof R !== 'undefined' && R.colors ? R.colors.bg : null);
  colors.semantic.surfaceElevated = colors.semantic.surfaceElevated || colors.surfaceElevated || colors.legacy.panelLight || colors.semantic.surface;
  colors.semantic.borderHairline = colors.semantic.borderHairline || colors.borderHairline || colors.legacy.hairline || flatBorder || colors.semantic.borderFocus;
  colors.semantic.accent = colors.semantic.accent || colors.accent || colors.legacy.gold || flatGold || colors.palette.gold;
  if (typeof R !== 'undefined' && R.colors) {
    colors.palette.gold = R.colors.gold || colors.palette.gold;
    colors.semantic.surface = R.colors.surface || R.colors.panel || colors.semantic.surface;
    colors.semantic.surfaceElevated = R.colors.surfaceElevated || R.colors.panelLight || colors.semantic.surfaceElevated;
    colors.semantic.borderHairline = R.colors.borderHairline || colors.semantic.borderHairline;
    colors.info = R.colors.info || colors.info;
    colors.success = R.colors.success || colors.success;
    colors.textPrimary = R.colors.textPrimary || R.colors.text || colors.textPrimary;
    colors.textMuted = R.colors.textMuted || R.colors.textDim || colors.textMuted;
  }
  var sp = spacing || (typeof R !== 'undefined' ? R.spacing : { m: 16, s: 8, xs: 4, l: 24 });
  var rad = radius || (typeof R !== 'undefined' ? R.radius : { xs: 3, m: 8, l: 10 });
  var ty = typography || (typeof R !== 'undefined' ? R.fonts : { displaySm: '18px sans-serif', sm: '12px sans-serif', xs: '10px sans-serif' });

const finite = function(value, fallback) {
  return typeof value === 'number' && isFinite(value) ? value : fallback;
};
const nonNegative = function(value, fallback) { return Math.max(0, finite(value, fallback)); };
const clamp = function(value) { return Math.max(0, Math.min(1, finite(value, 0))); };
const text = function(value, fallback) {
  const result = typeof value === 'string' ? value.trim() : '';
  return result ? result.slice(0, 80) : fallback;
};
const itemLabel = function(item) {
  return item && typeof item === 'object' && !Array.isArray(item) ? text(item.name, 'Equipped') : 'Empty';
};

/**
 * HeroSurface component using globalThis.UI.Component + mixins.
 * Variants: default, gradient, image
 * Renders hero model data with optional context variations.
 *
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @param {object} [opts={}]
 * @returns {object}
 */
globalThis.UI.HeroSurface = function(x, y, w, h, opts) {
  const o = opts || {};
  const heroSurface = globalThis.UI.Component(x, y, w, h, {
    hero: null,
    context: o.context || 'detail',
    variant: o.variant || 'default',
    model: null,
    visible: true
  });

  // Compute model from hero data
  heroSurface.getModel = function(hero, context) {
    const h = hero && typeof hero === 'object' && !Array.isArray(hero) ? hero : {};
    const level = Math.max(1, Math.floor(nonNegative(h.level, 1)));
    const currentHp = nonNegative(h.hp, 0);
    const baseMaxHp = nonNegative(h.maxHp, currentHp);
    const currentMp = nonNegative(h.mp, 0);
    const baseMaxMp = nonNegative(h.maxMp, currentMp);
    let stats = { maxHp: baseMaxHp, maxMp: baseMaxMp, str: nonNegative(h.str, 0), agi: nonNegative(h.agi, 0), mag: nonNegative(h.mag, 0), def: nonNegative(h.def, 0) };
    if (typeof globalThis.calcHeroStats === 'function') {
      try { stats = Object.assign(stats, globalThis.calcHeroStats(h) || {}); } catch (e) {}
    }
    stats.maxHp = Math.max(1, finite(stats.maxHp, baseMaxHp));
    stats.maxMp = Math.max(0, finite(stats.maxMp, baseMaxMp));
    const xp = nonNegative(h.xp, 0);
    let needed = 40;
    if (globalThis.Progression && typeof globalThis.Progression.xpForLevel === 'function') {
      try { needed = Math.max(1, finite(globalThis.Progression.xpForLevel(level), 40)); } catch (e) {}
    }
    const statuses = [];
    if (text(h.ailmentName, '')) statuses.push(text(h.ailmentName, ''));
    if (Array.isArray(h.ailments)) h.ailments.slice(0, 3).forEach(a => statuses.push(text(a && (a.name || a.label), 'Ailment')));
    if (Array.isArray(h.buffs)) h.buffs.slice(0, 3).forEach(b => statuses.push(text(b && (b.name || b.label), 'Buff')));
    const heroId = text(h.id, '');
    let affinity = { value: 0, tier: 'Wary', visible: false, ratio: 0 };
    try {
      const Bond = globalThis.BondSystem;
      if (heroId && Bond && typeof Bond.get === 'function') {
        const lookup = Bond.get(heroId) || {};
        const value = Math.max(0, Math.min(100, Math.floor(finite(lookup.value, 0))));
        affinity = {
          value: value,
          tier: typeof lookup.tier === 'string' && lookup.tier ? lookup.tier.slice(0, 24) : 'Wary',
          visible: lookup.visible === true,
          ratio: clamp(value / 100)
        };
      }
    } catch (e) {}
    // Phase 24 combat bonds: additive bonus state
    let bond = { passive: 0, roleStat: 'str', synergyTag: null, lingering: false, eligible: false };
    try {
      const Bond = globalThis.BondSystem;
      if (heroId && Bond) {
        const passive = typeof Bond.passiveFor === 'function' ? Bond.passiveFor(heroId) : 0;
        const roleStat = typeof Bond.roleStatFor === 'function' ? Bond.roleStatFor(heroId) : 'str';
        const syn = typeof Bond.synergyFor === 'function' ? Bond.synergyFor(heroId) : null;
        const lingering = typeof Bond.isLingering === 'function' ? Bond.isLingering(heroId) === true : false;
        const eligible = typeof Bond.isCombatEligible === 'function' ? Bond.isCombatEligible(heroId) === true : false;
        bond = {
          passive: Math.max(0, Math.floor(finite(passive, 0))),
          roleStat: typeof roleStat === 'string' && roleStat ? roleStat.slice(0, 12) : 'str',
          synergyTag: syn && typeof syn.tag === 'string' ? syn.tag.slice(0, 24) : null,
          lingering: lingering,
          eligible: eligible
        };
      }
    } catch (e) {}
    return {
      id: heroId, name: text(h.name, 'Unknown hero'), role: text(h.role, 'Unassigned role'),
      className: text(h.className || h.classId, ''), level,
      hp: { current: currentHp, max: stats.maxHp, ratio: clamp(currentHp / stats.maxHp) },
      mp: { current: currentMp, max: stats.maxMp, ratio: clamp(currentMp / Math.max(1, stats.maxMp)) },
      xp: { current: xp, needed, ratio: clamp(xp / needed) }, stats,
      equipment: [
        { slot: 'weapon', label: itemLabel(h.weaponEquipped) },
        { slot: 'armor', label: itemLabel(h.armorEquipped) },
        { slot: 'accessory', label: itemLabel(h.accessoryEquipped) }
      ],
      status: statuses.length ? statuses.join(' · ') : 'No active status',
      nextAction: context === 'result' ? (h.hp > 0 ? 'Continue' : 'Return to safety') : context === 'cultivation' ? 'Meditate or break through' : context === 'combat' ? 'Act or target a foe' : context === 'compact' ? 'Inspect hero' : 'Inspect or equip',
      affinity: affinity,
      bond: bond,
      context: context || 'detail', alive: currentHp > 0
    };
  };

  heroSurface.setHero = function(hero, context) {
    this.hero = hero;
    this.context = context || this.context;
    this.model = this.getModel(hero, this.context);
  };

  // Update hook: no-op for now (static render)
  heroSurface._updateHook = function(dt, hs) {
    // Could add animations here later
  };

  // Render hook: draws hero surface based on context and variant
  heroSurface._renderHook = function(ctx, hs) {
    const model = hs.model || hs.getModel(hs.hero, hs.context);
    const R = globalThis.R;
    if (!R || !ctx) return;

    const radius = rad.l;
    const spacingVal = sp.m;
    const fonts = ty;
    const semantic = colors.semantic || {};
    const legacy = colors.legacy || {};
    const flatSurface = R.colors.surface || R.colors.panel || semantic.surface || legacy.panel || R.colors.bg;
    const flatBorder = R.colors.borderHairline || R.colors.borderHairline || colors.semantic.borderHairline;
    const flatGold = R.colors.gold || colors.palette.gold;
    const flatTextPrimary = R.colors.textPrimary || R.colors.text || colors.textPrimary;
    const flatTextMuted = R.colors.textMuted || R.colors.textDim || colors.textMuted;

    const { x, y, w, h } = hs;

    // Variant-based background rendering
    const variant = hs.variant || 'default';
    if (variant === 'gradient') {
      // Indian color palette gradient background
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, colors.palette.saffron);
      grad.addColorStop(0.5, colors.palette.gold);
      grad.addColorStop(1, colors.palette.crimson);
      R.roundRect(ctx, x, y, w, h, radius, grad);
      // Subtle overlay for text readability
      R.roundRect(ctx, x, y, w, h, radius, 'rgba(0,0,0,0.25)');
    } else if (variant === 'image') {
      // Image variant: decorative pattern using design tokens
      R.roundRect(ctx, x, y, w, h, radius, flatSurface);
      // Draw subtle pattern lines using indian palette
      ctx.strokeStyle = colors.palette.sandal;
      ctx.lineWidth = 1;
      for (let i = 0; i < w; i += 20) {
        ctx.beginPath();
        ctx.moveTo(x + i, y);
        ctx.lineTo(x + i, y + h);
        ctx.stroke();
      }
      ctx.strokeStyle = colors.palette.lotus;
      ctx.lineWidth = 1;
      for (let i = 0; i < h; i += 20) {
        ctx.beginPath();
        ctx.moveTo(x, y + i);
        ctx.lineTo(x + w, y + i);
        ctx.stroke();
      }
      // Subtle overlay
      R.roundRect(ctx, x, y, w, h, radius, 'rgba(0,0,0,0.15)');
    } else {
      // Default variant: existing solid surface
      R.roundRect(ctx, x, y, w, h, radius, flatSurface);
    }

    const textMaxWidth = Math.max(0, w - spacingVal * 2);
    const fit = function(value, font) {
      if (!ctx || typeof ctx.measureText !== 'function') return String(value || '');
      ctx.font = font;
      let output = String(value || '');
      while (output.length > 1 && ctx.measureText(output + '\u2026').width > textMaxWidth) output = output.slice(0, -1);
      return output === String(value || '') ? output : output + '\u2026';
    };
    R.text(ctx, fit(model.name, fonts.displaySm), x + spacingVal, y + spacingVal, flatGold, fonts.displaySm);
    R.text(ctx, fit(model.role + ' · Lv.' + model.level, fonts.sm), x + spacingVal, y + spacingVal * 2, flatTextPrimary, fonts.sm);
    R.text(ctx, fit('HP ' + Math.floor(model.hp.current) + '/' + Math.floor(model.hp.max) + '  MP ' + Math.floor(model.mp.current) + '/' + Math.floor(model.mp.max), fonts.sm), x + spacingVal, y + spacingVal * 3.5, flatTextPrimary, fonts.sm);
    if (hs.context !== 'compact') R.text(ctx, fit('XP ' + Math.floor(model.xp.current) + '/' + model.xp.needed + ' · ' + model.status, fonts.sm), x + spacingVal, y + spacingVal * 5, flatTextMuted, fonts.sm);
    
    if (model.affinity && model.affinity.visible === true) {
       const tierFills = { Wary: flatTextMuted, Trusted: R.colors.info || colors.info, Sworn: R.colors.success || colors.success, Legend: flatGold };
      const barH = 5;
      const barX = x + spacingVal;
      const barW = Math.max(0, w - spacingVal * 2);
      const barY = hs.context !== 'compact' ? y + spacingVal * 6.5 : y + spacingVal * 4;
      const ratio = Math.max(0, Math.min(1, finite(model.affinity.ratio, 0)));
      const radiusXs = rad.xs;
       R.roundRect(ctx, barX, barY, barW, barH, radiusXs, flatBorder);
      if (ratio > 0 && barW > 0) {
        R.roundRect(ctx, barX, barY, Math.max(0, barW * ratio), barH, radiusXs, tierFills[model.affinity.tier] || colors.textMuted);
      }
       R.text(ctx, model.affinity.tier + ' ' + Math.floor(model.affinity.value) + '/100', barX, barY + barH + 12, flatTextMuted, fonts.xs);
    }
    // Phase 24: one bond-bonus line when the hero is combat-eligible with a passive
    if (hs.context !== 'compact' && model.bond && model.bond.eligible === true && model.bond.passive > 0) {
      const bondLine = '+' + model.bond.passive + ' ' + String(model.bond.roleStat).toUpperCase() + ' bond'
        + (model.bond.synergyTag ? ' · ' + model.bond.synergyTag : '')
        + (model.bond.lingering ? ' (lingering)' : '');
      R.text(ctx, bondLine, x + spacingVal, y + h - spacingVal, colors.gold, fonts.xs);
    }
  };

  // Convenience render methods (delegate to base render)
  heroSurface.renderCompact = function(ctx, x, y, w, h, hero) {
    this.x = x; this.y = y; this.w = w; this.h = h;
    this.setHero(hero, 'compact');
    return this.render(ctx);
  };

  heroSurface.renderDetail = function(ctx, x, y, w, h, hero, context) {
    this.x = x; this.y = y; this.w = w; this.h = h;
    this.setHero(hero, context || 'detail');
    return this.render(ctx);
  };

  heroSurface.renderResult = function(ctx, x, y, w, h, hero) {
    this.x = x; this.y = y; this.w = w; this.h = h;
    this.setHero(hero, 'result');
    return this.render(ctx);
  };

  globalThis.UI.mixinContains(heroSurface, 'm');

  return heroSurface;
};

// Backwards compatibility: static methods on globalThis.UI.HeroSurface
globalThis.UI.HeroSurface.getModel = function(hero, context) {
  const temp = globalThis.UI.HeroSurface(0, 0, 1, 1);
  return temp.getModel(hero, context);
};

globalThis.UI.HeroSurface._render = function(ctx, x, y, w, h, hero, context) {
  const temp = globalThis.UI.HeroSurface(x, y, w, h);
  temp.setHero(hero, context || 'detail');
  return temp._renderHook(ctx, temp);
};

globalThis.UI.HeroSurface.renderCompact = function(ctx, x, y, w, h, hero) {
  const temp = globalThis.UI.HeroSurface(x, y, w, h);
  temp.setHero(hero, 'compact');
  return temp._renderHook(ctx, temp);
};

globalThis.UI.HeroSurface.renderDetail = function(ctx, x, y, w, h, hero, context) {
  const temp = globalThis.UI.HeroSurface(x, y, w, h);
  temp.setHero(hero, context || 'detail');
  return temp._renderHook(ctx, temp);
};

globalThis.UI.HeroSurface.renderResult = function(ctx, x, y, w, h, hero) {
  const temp = globalThis.UI.HeroSurface(x, y, w, h);
  temp.setHero(hero, 'result');
  return temp._renderHook(ctx, temp);
};
