/**
 * Unified HUD Component — Single source of truth for HUD rendering across all scenes.
 * 
 * Per D-01: HUD height is 48px base (R.spacing.xxl) scaling via R.responsiveScale().
 * Position: top, full width, consistent padding (R.spacing.m = 16px).
 * 
 * Exports: UI.HUD factory returning { render(ctx, data) }
 * 
 * Data parameter shape:
 * {
 *   gold: number,
 *   prana: number,
 *   party: Array<{level: number}>,
 *   cultivationProgress: {current: number, needed: number}
 * }
 */

const UI = (typeof globalThis !== 'undefined' && globalThis.UI) || {};

UI.HUD = function() {
  // Default data for null-safe rendering
  const DEFAULT_DATA = {
    gold: 0,
    prana: 0,
    party: [],
    cultivationProgress: { current: 0, needed: 1 }
  };

  function render(ctx, data) {
    if (!ctx) return;

    // Read live G.state when no data passed (keeps game.js call site byte-identical)
    if (!data && typeof G !== 'undefined' && G.state) {
      data = {
        gold: G.state.gold || 0,
        prana: G.state.prana || 0,
        party: G.state.party || [],
        cultivationProgress: { current: G.state.cultivationCurrent || 0, needed: G.state.cultivationNeeded || 1 }
      };
    }

    // Merge with defaults for null safety
    const d = Object.assign({}, DEFAULT_DATA, data || {});

    // Calculate responsive HUD height
    const hudHeight = R.responsiveScale(R.spacing.xxl); // 48px base
    const padding = R.responsiveScale(R.spacing.m); // 16px base
    const elementGap = R.responsiveScale(R.spacing.s); // 8px base

    // HUD dimensions
    const x = 0;
    const y = 0;
    const w = G.W || 400;
    const h = hudHeight;

    // Background with subtle border
    const semantic = R.colors.semantic || {};
    R.roundRect(ctx, x, y, w, h, R.radius.s, semantic.surface || R.colors.surface || R.colors.panel);
    R.strokeRoundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, R.radius.s, semantic.borderHairline || R.colors.borderHairline, 1);

    // Layout calculations
    const leftX = padding;
    const rightX = w - padding;
    const centerX = Math.floor(w / 2);
    const baselineY = Math.floor(y + h / 2 + 5); // Optical center for R.fonts.lg (16px)

    // Font and color setup
    const font = R.fonts.lg; // 16px
    const goldColor = R.colors.gold;
    const pranaColor = R.colors.semantic && R.colors.semantic.activityMuted ? R.colors.semantic.activityMuted : R.colors.blue;
    const textColor = R.colors.textPrimary;

    // Calculate average party level
    let avgLevel = 1;
    if (d.party && d.party.length > 0) {
      const total = d.party.reduce((sum, member) => sum + (member.level || 1), 0);
      avgLevel = Math.floor(total / d.party.length);
    }

    // Cultivation progress
    const cultCurrent = d.cultivationProgress?.current || 0;
    const cultNeeded = d.cultivationProgress?.needed || 1;
    const cultText = Math.floor(cultCurrent * 100) / 100 + '/' + Math.floor(cultNeeded * 100) / 100;
    const cultWidth = ctx.measureText(cultText).width;

    ctx.font = font;
    ctx.textBaseline = 'middle';

    // LEFT: Gold (💰 + amount + 'g')
    const goldText = '💰 ' + Math.floor(d.gold || 0) + 'g';
    const goldWidth = ctx.measureText(goldText).width;
    ctx.fillStyle = goldColor;
    ctx.fillText(goldText, leftX, baselineY);

    // CENTER: Prana (🔮 + amount)
    const pranaText = '🔮 ' + Math.floor(d.prana || 0);
    const pranaWidth = ctx.measureText(pranaText).width;
    ctx.fillStyle = pranaColor;
    ctx.fillText(pranaText, centerX - Math.floor(pranaWidth / 2), baselineY);

    // RIGHT: Level/XP (⚔️ Lv + avg party level)
    const levelText = '⚔️ Lv' + avgLevel;
    const levelWidth = ctx.measureText(levelText).width;

    // Position right elements with gap between them
    const rightStartX = rightX - cultWidth;
    const levelX = rightStartX - elementGap - levelWidth;

    ctx.fillStyle = textColor;
    ctx.fillText(cultText, rightStartX, baselineY);
    ctx.fillText(levelText, levelX, baselineY);

    ctx.textBaseline = 'alphabetic';
  }

  return { render };
};

// Export for both browser (globalThis) and Node (module.exports)
if (typeof globalThis !== 'undefined') {
  globalThis.UI = UI;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = UI;
}
