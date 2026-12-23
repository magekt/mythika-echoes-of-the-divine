// Import themeKit from UI namespace (browser + Node)
function getThemeKit() {
  return (typeof globalThis !== 'undefined' && globalThis.UI && globalThis.UI.themeKit)
    ? globalThis.UI.themeKit
    : {};
}
var tk = getThemeKit();
var tkC = tk.colors || {};
var tkSp = tk.spacing || {};
var tkRd = tk.radius || {};
var tkTy = tk.typography || {};

const alchemyScene = Scene.create({
  name: 'alchemyScene',
  data: {
    buttons: [],
    scrollY: 0,
    contentHeight: 0,
    staticDraws: []
  },

  // Helper: Map reqAshram to tier (1-4)
  getRecipeTier: function(recipe) {
    const req = recipe.reqAshram || 1;
    if (req >= 4) return 4; // Masterwork
    if (req >= 3) return 3; // Advanced
    if (req >= 2) return 2; // Improved
    return 1; // Basic
  },

  // Helper: Render tier badge at top-right of card
  renderTierBadge: function(ctx, x, y, tier) {
    const labels = ['', 'Basic', 'Improved', 'Advanced', 'Masterwork'];
    const colors = [
      null,
      tkC.textMuted,   // Tier 1: Gray
      tkC.success,     // Tier 2: Green
      tkC.info,        // Tier 3: Blue
      tkC.gold         // Tier 4: Gold
    ];
    
    const label = labels[tier] || labels[1];
    const color = colors[tier] || colors[1];
    const paddingX = tkSp.xs; // 4px
    const paddingY = tkSp.xs / 2; // 2px
    const radius = tkRd.s; // 5px
    const font = tkTy.xs; // 10px

    // Measure text
    ctx.font = font;
    const textWidth = ctx.measureText(label).width;
    const badgeW = textWidth + paddingX * 2;
    const badgeH = 14; // Fixed height for consistency

    // Position at top-right with 8px margin
    const badgeX = x - badgeW - 8;
    const badgeY = y + 8;

    // Draw badge background
    ctx.fillStyle = color;
    R.roundRect(ctx, badgeX, badgeY, badgeW, badgeH, radius, color);

    // Draw label
    ctx.fillStyle = tkC.textPrimary;
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, badgeX + badgeW / 2, badgeY + badgeH / 2 + 1);
  },

  enter: function() {
    this.data.buttons = [];
    this.data.scrollY = 0;
    this.buildButtons();
  },

  leave: function() {
    this._heroMoment = null;
    this.data.buttons = [];
    this.data.staticDraws = [];
    this.data.scrollY = 0;
  },

  getContentTop: function() { return 86; },
  getContentHeight: function() { return G.H - this.getContentTop(); },

  clampScroll: function() {
    const ch = this.data.contentHeight;
    const vh = this.getContentHeight();
    const maxScroll = Math.max(0, ch - vh);
    if (this.data.scrollY > maxScroll) this.data.scrollY = maxScroll;
    if (this.data.scrollY < 0) this.data.scrollY = 0;
  },

  buildButtons: function() {
    this.data.buttons = [];
    this.data.scrollY = 0;
    this.data.staticDraws = [];
    const SD = this.data.staticDraws;
    const recipes = AlchemySystem.getLearnedRecipes();
    
    // Section header in normal content flow (it was constructed with x/y
    // swapped, painting at the top edge over the fixed header instead).
    let y = this.getContentTop();
    const sectionHdr = UI.Button(14, y, G.W - 28, 26, '', 'transparent');
    sectionHdr._label = 'ALCHEMY';
    sectionHdr._color = R.colors.gold;
    sectionHdr.render = function(ctx) {
      R.roundRect(ctx, this.x, this.y, this.w, this.h, 6, R.colors.panel);
      R.textCenter(ctx, this._label, this.x + this.w / 2, this.y + this.h / 2 + 4, this._color, R.fonts.sm);
    };
    this.data.buttons.push(sectionHdr);
    y += 26 + 8;

    if (recipes.length === 0) {
      y += 10;
      // Explanatory empty-state panel: tell the player what populates this screen.
      SD.push({ render: function(ctx) {
        R.roundRect(ctx, 14, y, G.W - 28, 76, 8, R.colors.panel);
        ctx.strokeStyle = R.colors.borderHairline;
        ctx.lineWidth = 1;
        ctx.strokeRect(14.5, y + 0.5, G.W - 28 - 1, 76 - 1);
        R.textCenter(ctx, 'No potions yet', G.W / 2, y + 30, R.colors.gold, R.fonts.md);
        R.textCenter(ctx, 'Visit the Bazaar to buy ingredients.', G.W / 2, y + 52, R.colors.textSecondary, R.fonts.sm);
      }});
      y += 96;
    } else {
      // 3-column grid: 14px margin, 8px gap, 86px cards
      const gridCols = 3;
      const gridGap = 8;
      const mx = 14;
      const cw = (G.W - mx * 2 - gridGap * (gridCols - 1)) / gridCols;
      const ch = 96; // reserve a calm title/description/badge rhythm

      let idx = 0;
      for (const recipe of recipes) {
        const canCraft = AlchemySystem.canCraft(recipe.id);
        const c = idx % gridCols;
        const r = Math.floor(idx / gridCols);
        const bx = mx + c * (cw + gridGap);
        const by = y + r * (ch + gridGap);

        const btn = UI.Button(bx, by, cw, ch, '', canCraft ? R.colors.btnGold : R.colors.panel);
        btn._recipe = recipe;
        btn._canCraft = canCraft;
        btn.enabled = canCraft;
        btn.render = function(ctx) {
          const bx = this.x, by = this.y, bw = this.w, bh = this.h;
          const col = this._canCraft ? R.colors.semantic.activity : R.colors.semantic.surfaceElevated;
          R.roundRect(ctx, bx, by, bw, bh, R.radius.m, col);
          ctx.strokeStyle = R.colors.semantic.borderHairline;
          ctx.lineWidth = 1;
          ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
          
          // Tier badge (top-right)
          const tier = alchemyScene.getRecipeTier(this._recipe);
          alchemyScene.renderTierBadge(ctx, bx + bw, by, tier);
          
          R.textCenter(ctx, this._recipe.name, bx + bw / 2, by + 30, this._canCraft ? R.colors.gold : R.colors.textDim, R.fonts.md);
          ctx.font = R.fonts.xs;
          let desc = this._recipe.desc || '';
          while (desc.length > 1 && ctx.measureText(desc + '\u2026').width > bw - 12) desc = desc.slice(0, -1);
          R.textCenter(ctx, desc === this._recipe.desc ? desc : desc + '\u2026', bx + bw / 2, by + bh - 16, R.colors.textSecondary, R.fonts.xs);
          // Crafting cost badge
          if (this._canCraft) {
            R.roundRect(ctx, bx + bw - 18, by + 6, 14, 12, 6, R.colors.red);
            R.textCenter(ctx, '✓', bx + bw - 12, by + 12, R.colors.white, R.fonts.xs);
          }
        };
        btn.onClick = function() {
          const data = this._recipe;
          if (AlchemySystem.craft(data.id)) {
            Notify.show('Crafted ' + data.name + '!', 2);
            Audio.heal();
            alchemyScene.buildButtons();
          } else {
            Notify.show('Crafting failed!', 2);
            Audio.error();
          }
        };
        this.data.buttons.push(btn);
        idx++;
      }
      const rows = Math.ceil(recipes.length / gridCols);
      const shelfY = y + rows * (ch + gridGap);
      SD.push({ render: function(ctx) {
        R.roundRect(ctx, mx, shelfY, G.W - mx * 2, 56, R.radius.m, R.colors.semantic.surfaceElevated);
        ctx.strokeStyle = R.colors.semantic.borderHairline;
        ctx.lineWidth = 1;
        ctx.strokeRect(mx + 0.5, shelfY + 0.5, G.W - mx - 0.5, 55);
        R.text(ctx, 'INGREDIENT SHELF', mx + 12, shelfY + 18, R.colors.gold, R.fonts.xs);
        let shelfX = mx + 12;
        for (const [hid, herb] of Object.entries(HERB_GROWTH)) {
          R.text(ctx, herb.name + ' ' + AlchemySystem.getHerbCount(hid), shelfX, shelfY + 40, R.colors.textSecondary, R.fonts.xs);
          shelfX += 92;
        }
      }});
      y += rows * (ch + gridGap) + 72;
    }

    // Craft button - BtnGold 38px+ primary action
    const craftBtn = UI.Button(14, y, G.W - 28, 48, 'Brew Elixir', R.colors.btnGold);
    craftBtn.onClick = function() {
      // Find first craftable recipe and craft it
      const recipes = AlchemySystem.getLearnedRecipes();
      for (const recipe of recipes) {
        if (AlchemySystem.canCraft(recipe.id)) {
          if (AlchemySystem.craft(recipe.id)) {
            Notify.show('Crafted ' + recipe.name + '!', 2);
            Audio.heal();
            alchemyScene.buildButtons();
          } else {
            Notify.show('Crafting failed!', 2);
            Audio.error();
          }
          break;
        }
      }
    };
    this.data.buttons.push(craftBtn);
    y += 56;

    // Back button
    this.data.buttons.push(Scene.backButton(y + 6));
    y += 44;

    this.data.contentHeight = y;
  },

  update: function(dt) {
    Scene.scrollInput(this);
    UI.updateButtons(this.data.buttons, dt);
    UI.handleButtons(this.data.buttons, -this.data.scrollY);
  },

  render: function(ctx) {
    // Fixed header band (fully above the clip at getContentTop()=86).
    // Title used to sit at y=4 (clipped by the canvas edge), the subtitle
    // was drawn twice, and the herb panel straddled the clip boundary.
    R.roundRect(ctx, 10, 6, G.W - 20, 40, 6, R.colors.panel);
    R.textCenter(ctx, 'Alchemy Lab', G.W / 2, 26, R.colors.gold, R.fonts.sm);
    R.textCenter(ctx, 'Concoct magical elixirs', G.W / 2, 42, R.colors.textDim, R.fonts.sm);

    // Herb display row — live counts, fully inside the fixed band
    ctx.fillStyle = R.colors.panel;
    R.roundRect(ctx, 10, 50, G.W - 20, 28, 6, ctx.fillStyle);
    let hx = 20;
      for (const [hid, herb] of Object.entries(HERB_GROWTH)) {
        const count = AlchemySystem.getHerbCount(hid);
        R.text(ctx, herb.name + ': ' + count, hx, 68, R.colors.textPrimary, R.fonts.sm);
        hx += 90;
      }

    const top = this.getContentTop();
    Scene.clipContent(ctx, this);

    for (const b of this.data.buttons) b.render(ctx);
    Scene.drawStatic(ctx, this.data.staticDraws);

    ctx.restore();

    Scene.drawScrollbar(ctx, top, this.data.contentHeight, this.getContentHeight(), this.data.scrollY);
  }
});
