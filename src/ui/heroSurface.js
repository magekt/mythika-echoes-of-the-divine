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
  surface: '#1a1a30', gold: '#e8a030', textPrimary: '#e8e0d0', textMuted: '#6a7088',
  borderHairline: 'rgba(232,160,48,0.12)', info: '#3080c8', success: '#30c830'
});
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
    if (typeof global.calcHeroStats === 'function') {
      try { stats = Object.assign(stats, global.calcHeroStats(h) || {}); } catch (e) {}
    }
    stats.maxHp = Math.max(1, finite(stats.maxHp, baseMaxHp));
    stats.maxMp = Math.max(0, finite(stats.maxMp, baseMaxMp));
    const xp = nonNegative(h.xp, 0);
    let needed = 40;
    if (global.Progression && typeof global.Progression.xpForLevel === 'function') {
      try { needed = Math.max(1, finite(global.Progression.xpForLevel(level), 40)); } catch (e) {}
    }
    const statuses = [];
    if (text(h.ailmentName, '')) statuses.push(text(h.ailmentName, ''));
    if (Array.isArray(h.ailments)) h.ailments.slice(0, 3).forEach(a => statuses.push(text(a && (a.name || a.label), 'Ailment')));
    if (Array.isArray(h.buffs)) h.buffs.slice(0, 3).forEach(b => statuses.push(text(b && (b.name || b.label), 'Buff')));
    const heroId = text(h.id, '');
    let affinity = { value: 0, tier: 'Wary', visible: false, ratio: 0 };
    try {
      const Bond = global.BondSystem;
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
      const Bond = global.BondSystem;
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
    const R = global.R;
    if (!R || !ctx) return;

    const radius = rad.l;
    const spacingVal = sp.m;
    const colors = c;
    const fonts = ty;

    const { x, y, w, h } = hs;
    R.roundRect(ctx, x, y, w, h, radius, colors.surface);
    R.text(ctx, model.name, x + spacingVal, y + spacingVal, colors.gold, fonts.displaySm);
    R.text(ctx, model.role + ' · Lv.' + model.level, x + spacingVal, y + spacingVal * 2, colors.textPrimary, fonts.sm);
    R.text(ctx, 'HP ' + Math.floor(model.hp.current) + '/' + Math.floor(model.hp.max) + '  MP ' + Math.floor(model.mp.current) + '/' + Math.floor(model.mp.max), x + spacingVal, y + spacingVal * 3.5, colors.textPrimary, fonts.sm);
    if (hs.context !== 'compact') R.text(ctx, 'XP ' + Math.floor(model.xp.current) + '/' + model.xp.needed + ' · ' + model.status, x + spacingVal, y + spacingVal * 5, colors.textMuted, fonts.sm);
    
    if (model.affinity && model.affinity.visible === true) {
      const tierFills = { Wary: colors.textMuted, Trusted: colors.info, Sworn: colors.success, Legend: colors.gold };
      const barH = 5;
      const barX = x + spacingVal;
      const barW = Math.max(0, w - spacingVal * 2);
      const barY = hs.context !== 'compact' ? y + spacingVal * 6.5 : y + spacingVal * 4;
      const ratio = Math.max(0, Math.min(1, finite(model.affinity.ratio, 0)));
      const radiusXs = rad.xs;
      R.roundRect(ctx, barX, barY, barW, barH, radiusXs, colors.borderHairline);
      if (ratio > 0 && barW > 0) {
        R.roundRect(ctx, barX, barY, Math.max(0, barW * ratio), barH, radiusXs, tierFills[model.affinity.tier] || colors.textMuted);
      }
      R.text(ctx, model.affinity.tier + ' ' + Math.floor(model.affinity.value) + '/100', barX, barY + barH + 12, colors.textMuted, fonts.xs);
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