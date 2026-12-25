// Sanctuary Home Screen - Dark fantasy cultivation RPG home screen
// Vision model: Portrait sanctuary with facility grid, resource bars,
// upgrade panel, quest card, and bottom navigation.
// Colors: Dark charcoal #0b0e18, gold/bronze/amber accents, celestial motifs.

const sanctuaryScene = Scene.create({
  name: 'sanctuary',
  data: {
    buttons: [],
    scrollY: 0,
    contentHeight: 0,
    selectedTab: 'sanctuary',
    ashramLevel: 1,
    realmName: 'Reairm Manyshya',
    stageText: 'Stage 1/16',
    gold: 50,
    flame: 30,
    hp: 160,
    maxHp: 160,
    mp: 20,
    maxMp: 20,
    cultRate: 1.50,
    pranaRate: 1.28,
    questActive: true,
    _bgAlpha: 0
  },

  enter: function() {
    this.data.buttons = [];
    this.data.scrollY = 0;
    this.data._bgAlpha = 0;
    this.data.selectedTab = 'sanctuary';
    this.buildButtons();
  },

  leave: function() {
    this.data.buttons = [];
    this.data.scrollY = 0;
  },

  getContentTop: function() { return 120; },
  getContentHeight: function() { return G.H - this.getContentTop() - this.navBarHeight; },

  clampScroll: function() {
    const ch = this.data.contentHeight;
    const vh = this.getContentHeight();
    const maxScroll = Math.max(0, ch - vh);
    if (this.data.scrollY > maxScroll) this.data.scrollY = maxScroll;
    if (this.data.scrollY < 0) this.data.scrollY = 0;
  },

  buildButtons: function() {
    this.data.buttons = [];

    // Bottom navigation bar items
    const navItems = [
      { text: 'Sanctuary', scene: 'sanctuary', icon: '\u2699' },
      { text: 'Cultivation', scene: 'cultivationScene', icon: '\u2727' },
      { text: 'Forge', scene: 'forge', icon: '\u2694' },
      { text: 'Progression', scene: 'journeyScene', icon: '\u2734' },
      { text: 'Menu', scene: 'settings', icon: '\u2630' }
    ];
    const navY = G.H - this.navBarHeight;
    const navW = G.W / navItems.length;

    navItems.forEach((item, i) => {
      const btn = UI.Button(i * navW, navY, navW, this.navBarHeight, '', 'transparent');
      btn._scene = item.scene;
      btn._icon = item.icon;
      btn._text = item.text;
      btn._active = (item.scene === this.data.selectedTab);
      btn.render = function(ctx) {
        const bx = this.x, by = this.y, bw = this.w, bh = this.h;
        ctx.fillStyle = this._active ? R.colors.semantic.surfaceElevated : R.colors.semantic.surfaceGlass;
        R.roundRect(ctx, bx, by, bw, bh, 0, ctx.fillStyle);
        ctx.strokeStyle = this._active ? R.colors.gold : R.colors.borderHairline;
        ctx.lineWidth = 2;
        ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
        const col = this._active ? R.colors.gold : R.colors.textDim;
        R.textCenter(ctx, this._icon, bx + bw / 2, by + 16, col, R.fonts.md);
        R.textCenter(ctx, this._text, bx + bw / 2, by + 34, col, R.fonts.sm);
      };
      btn.onClick = function() {
        if (this._scene && this._scene !== 'sanctuary') {
          gScene(this._scene, true);
        }
      };
      this.data.buttons.push(btn);
    });

    // Bottom center action buttons (play/pause, music, document)
    const centerX = G.W / 2;
    const btnY = G.H - this.navBarHeight - 50;

    const playBtn = UI.MagneticBtn(centerX - 110, btnY, 40, 40, '\u25B6', 'primary');
    playBtn.onClick = function() { Notify.show('Sanctuary active', 1.5, R.colors.gold); };
    this.data.buttons.push(playBtn);

    const pauseBtn = UI.MagneticBtn(centerX - 55, btnY, 40, 40, '\u275A\u275A', 'secondary');
    pauseBtn.onClick = function() { Notify.show('Paused', 1.5, R.colors.textDim); };
    this.data.buttons.push(pauseBtn);

    const musicBtn = UI.MagneticBtn(centerX + 15, btnY, 40, 40, '\u266A', 'secondary');
    musicBtn.onClick = function() { Notify.show('Music toggled', 1.5, R.colors.textDim); };
    this.data.buttons.push(musicBtn);

    const docBtn = UI.MagneticBtn(centerX + 70, btnY, 40, 40, '\u2667', 'secondary');
    docBtn.onClick = function() { Notify.show('Journal opened', 1.5, R.colors.textDim); };
    this.data.buttons.push(docBtn);

    y = this.getContentTop() + this.data.contentHeight + 20;
    this.data.contentHeight = y;
  },

  renderContent: function(ctx) {
    const cx = G.W / 2;
    const cy = G.H / 2;
    const gold = this.data.gold;
    const flame = this.data.flame;
    const realm = this.data.realmName;
    const stage = this.data.stageText;
    const lv = this.data.ashramLevel;

    // ---- Top status bar ----
    ctx.fillStyle = '#0b0e18';
    ctx.fillRect(0, 0, G.W, 24);
    ctx.fillStyle = R.colors.textDim;
    ctx.font = R.fonts.xs;
    ctx.textAlign = 'left';
    ctx.fillText('9:41', 14, 16);
    ctx.textAlign = 'right';
    ctx.fillText('\u26A1  \u26BD', G.W - 14, 16);

    // ---- Resource/header row ----
    const headerY = 34;
    ctx.fillStyle = '#0b0e18';
    ctx.fillRect(0, 24, G.W, headerY - 24);
    ctx.strokeStyle = R.colors.borderHairline;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, headerY - 1);
    ctx.lineTo(G.W, headerY - 1);
    ctx.stroke();

    // Gold counter
    R.text(ctx, gold + 'g', 16, headerY - 8, R.colors.goldLight, R.fonts.sm);
    // Flame counter
    R.text(ctx, flame, 70, headerY - 8, R.colors.goldDark, R.fonts.sm);

    // Realm title centered
    const realmW = ctx.measureText(realm).width;
    const stageW = ctx.measureText(stage).width;
    const realmX = cx - Math.max(realmW, stageW) / 2;
    R.text(ctx, realm, realmX, headerY - 8, R.colors.textPrimary, R.fonts.md);
    R.text(ctx, stage, cx - stageW / 2, headerY + 12, R.colors.textSecondary, R.fonts.xs);

    // Level badge right-aligned before settings
    const lvText = 'Lv.' + lv + ' On';
    const lvW = ctx.measureText(lvText).width;
    R.text(ctx, lvText, G.W - 70 - lvW, headerY - 8, R.colors.gold, R.fonts.sm);

    // Settings gear
    R.textCenter(ctx, '\u2699', G.W - 26, headerY - 4, R.colors.textDim, R.fonts.md);

    // ---- Decorative divider with star/diamond ----
    const divY = headerY + 20;
    ctx.strokeStyle = R.colors.goldLight;
    ctx.lineWidth = 1;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(cx - 60, divY);
    ctx.lineTo(cx - 12, divY);
    ctx.moveTo(cx + 12, divY);
    ctx.lineTo(G.W - 14, divY);
    ctx.stroke();
    ctx.setLineDash([]);
    // Center star/diamond motif
    ctx.fillStyle = R.colors.gold;
    ctx.beginPath();
    ctx.moveTo(cx, divY - 6);
    ctx.lineTo(cx + 3, divY);
    ctx.lineTo(cx, divY + 6);
    ctx.lineTo(cx - 3, divY);
    ctx.closePath();
    ctx.fill();

    // ---- Large centered page title ----
    R.textCenter(ctx, 'SANCTUARY', cx, divY + 44, R.colors.textPrimary, R.fonts.displayLg);

    // ---- Tab bar ----
    const tabY = divY + 80;
    const tabW = G.W / 4;
    const tabs = [
      { id: 'sanctuary', text: 'Sanctuary', active: this.data.selectedTab === 'sanctuary' },
      { id: 'cultivation', text: 'Cultivation', active: this.data.selectedTab === 'cultivation' },
      { id: 'forge', text: 'Forge', active: this.data.selectedTab === 'forge' },
      { id: 'progression', text: 'Progression', active: this.data.selectedTab === 'progression' }
    ];
    tabs.forEach((tab, i) => {
      const tx = i * tabW;
      const active = tab.active;
      ctx.fillStyle = active ? R.colors.gold : R.colors.semantic.surfaceGlass;
      R.roundRect(ctx, tx, tabY, tabW, 40, 0, ctx.fillStyle);
      if (active) {
        ctx.strokeStyle = R.colors.gold;
        ctx.lineWidth = 2;
        ctx.strokeRect(tx + 0.5, tabY + 0.5, tabW - 1, 39);
      }
      ctx.fillStyle = active ? R.colors.bg : R.colors.textDim;
      ctx.font = R.fonts.md;
      ctx.textAlign = 'center';
      ctx.fillText(tab.text, tx + tabW / 2, tabY + 26);
    });

    // ---- Resource bars ----
    const barY = tabY + 56;
    const barX = 14;
    const barW = G.W - 28;
    const barH = 14;

    // HP bar (red/orange gradient)
    ctx.fillStyle = '#1a1a30';
    R.roundRect(ctx, barX, barY, barW, barH, 4, ctx.fillStyle);
    const hpPct = this.data.hp / this.data.maxHp;
    ctx.fillStyle = R.colors.gold;
    R.roundRect(ctx, barX, barY, barW * hpPct, barH, 4, ctx.fillStyle);
    ctx.fillStyle = R.colors.textPrimary;
    ctx.font = R.fonts.xs;
    ctx.textAlign = 'center';
    ctx.fillText(this.data.hp + '/' + this.data.maxHp, barX + barW / 2, barY + barH / 2 + 3);

    // MP bar (blue/yellow gradient)
    const mpBarY = barY + 22;
    ctx.fillStyle = '#1a1a30';
    R.roundRect(ctx, barX, mpBarY, barW, barH, 4, ctx.fillStyle);
    const mpPct = this.data.mp / this.data.maxMp;
    ctx.fillStyle = R.colors.goldLight;
    R.roundRect(ctx, barX, mpBarY, barW * mpPct, barH, 4, ctx.fillStyle);
    ctx.fillStyle = R.colors.textPrimary;
    ctx.fillText(this.data.mp + '/' + this.data.maxMp, barX + barW / 2, mpBarY + barH / 2 + 3);

    // ---- Rate summary pill ----
    const pillY = mpBarY + 36;
    const pillW = 260, pillH = 32;
    const pillX = cx - pillW / 2;
    ctx.fillStyle = '#1a1a30';
    R.roundRect(ctx, pillX, pillY, pillW, pillH, 16, ctx.fillStyle);
    ctx.strokeStyle = R.colors.goldLight;
    ctx.lineWidth = 1;
    ctx.strokeRect(pillX + 0.5, pillY + 0.5, pillW - 1, pillH - 1);
    R.textCenter(ctx, 'Cultivation: +' + this.data.cultRate.toFixed(2) + '/hr', pillX + pillW * 0.33, pillY + 13, R.colors.gold, R.fonts.sm);
    R.textCenter(ctx, 'Prana: +' + this.data.pranaRate.toFixed(2) + '/hr', pillX + pillW * 0.67, pillY + 13, R.colors.goldLight, R.fonts.sm);
    ctx.textAlign = 'center';
    ctx.fillStyle = R.colors.borderHairline;
    ctx.beginPath();
    ctx.moveTo(pillX + pillW * 0.33, pillY + 6);
    ctx.lineTo(pillX + pillW * 0.33, pillY + pillH - 6);
    ctx.stroke();
    ctx.textAlign = 'left';

    // ---- Quest/event card ----
    const qY = pillY + pillH + 24;
    const qX = 14;
    const qW = G.W - 28;
    const qH = 74;
    ctx.fillStyle = '#1a1a30';
    R.roundRect(ctx, qX, qY, qW, qH, 10, ctx.fillStyle);
    ctx.strokeStyle = R.colors.gold;
    ctx.lineWidth = 2;
    ctx.strokeRect(qX + 0.5, qY + 0.5, qW - 1, qH - 1);
    R.text(ctx, 'PACT OF THE SHADOW WOLF', qX + 18, qY + 20, R.colors.gold, R.fonts.md);
    R.text(ctx, 'Journey - Tap to continue', qX + 18, qY + 42, R.colors.textSecondary, R.fonts.sm);
    // Glowing right-arrow button
    const arrowX = qX + qW - 46;
    const arrowY = qY + qH / 2;
    ctx.fillStyle = R.colors.gold;
    ctx.beginPath();
    ctx.moveTo(arrowX + 12, arrowY);
    ctx.lineTo(arrowX, arrowY - 10);
    ctx.lineTo(arrowX - 2, arrowY - 6);
    ctx.lineTo(arrowX + 6, arrowY);
    ctx.lineTo(arrowX - 2, arrowY + 6);
    ctx.lineTo(arrowX, arrowY + 10);
    ctx.closePath();
    ctx.fill();
    // Glow
    ctx.shadowColor = R.colors.gold;
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.shadowBlur = 0;

    // ---- Upgrade panel ----
    const uY = qY + qH + 24;
    const uH = 74;
    ctx.fillStyle = '#1a1a30';
    R.roundRect(ctx, qX, uY, qW, uH, 10, ctx.fillStyle);
    ctx.strokeStyle = R.colors.goldLight;
    ctx.lineWidth = 1;
    ctx.strokeRect(qX + 0.5, uY + 0.5, qW - 1, uH - 1);
    R.text(ctx, 'Upgrade Sanctuary Lv.1 \u2192 2', qX + 18, uY + 20, R.colors.gold, R.fonts.sm);
    R.text(ctx, '+0.05 cultivation/s  \u2022  +0.5 prana/s  \u2022  Unlocks new recipes', qX + 18, uY + 40, R.colors.textSecondary, R.fonts.xs);
    // Cost badges
    const costX = qX + qW - 140;
    R.fillStyle = R.colors.btnGold;
    R.roundRect(ctx, costX, uY + 12, 56, 24, 8, R.colors.btnGold);
    R.fillStyle = R.colors.bg;
    R.textCenter(ctx, '1000g', costX + 28, uY + 26, R.fonts.sm);
    R.fillStyle = R.colors.goldDark;
    R.roundRect(ctx, costX + 60, uY + 12, 56, 24, 8, R.colors.goldDark);
    R.fillStyle = R.colors.bg;
    R.textCenter(ctx, '5 DF', costX + 88, uY + 26, R.fonts.sm);
    // Upgrade CTA button
    const upgBtnW = 200, upgBtnH = 40;
    const upgBtnX = cx - upgBtnW / 2;
    const upgBtnY = uY + uH - 46;
    const canUpgrade = true;
    ctx.fillStyle = canUpgrade ? R.colors.btnGold : R.colors.btn;
    R.roundRect(ctx, upgBtnX, upgBtnY, upgBtnW, upgBtnH, 8, ctx.fillStyle);
    ctx.fillStyle = '#0b0e18';
    R.textCenter(ctx, 'UPGRADE SANCTUARY', upgBtnX + upgBtnW / 2, upgBtnY + upgBtnH / 2 + 2, R.fonts.md);

    // ---- Facilities section ----
    const fY = uY + uH + 32;
    R.text(ctx, 'SANCTUARY FACILITIES & BUTTONS', qX, fY, R.colors.gold, R.fonts.md);
    const fH = 86;
    const fGap = 8;
    const fCols = 3;
    const fMX = 14;
    const fCW = (G.W - fMX * 2 - fGap * (fCols - 1)) / fCols;
    const facilities = [
      { name: 'Library', sub: 'Study', icon: '\u2699', locked: false },
      { name: 'Garden', sub: 'Harvest', icon: '\u2727', locked: false },
      { name: 'Workshop', sub: 'Craft', icon: '\u2694', locked: false },
      { name: 'Meditation Hall', sub: 'Meditate', icon: '\u2727', locked: false },
      { name: 'Shrine', sub: 'Pray', icon: '\u2694', locked: false },
      { name: 'Treasury', sub: 'Collect', icon: '\u2699', locked: false },
      { name: 'Alchemy Lab', sub: 'Locked (Lv.2)', icon: '\u2694', locked: true },
      { name: 'Armory', sub: 'Locked (Lv.2)', icon: '\u2694', locked: true },
      { name: 'Sanctum', sub: 'Locked (Lv.3)', icon: '\u2694', locked: true }
    ];
    facilities.forEach((fac, i) => {
      const col = i % fCols;
      const row = Math.floor(i / fCols);
      const fx = fMX + col * (fCW + fGap);
      const fy = fY + row * (fH + fGap);
      const locked = fac.locked;
      ctx.fillStyle = locked ? '#1a1a2e' : '#1a1a30';
      R.roundRect(ctx, fx, fy, fCW, fH, 8, ctx.fillStyle);
      ctx.strokeStyle = locked ? R.colors.borderHairline : R.colors.goldLight;
      ctx.lineWidth = 1;
      ctx.strokeRect(fx + 0.5, fy + 0.5, fCW - 1, fH - 1);
      // Icon
      R.textCenter(ctx, fac.icon, fx + fCW / 2, fy + 20, locked ? R.colors.textDim : R.colors.gold, R.fonts.md);
      // Name
      R.textCenter(ctx, fac.name, fx + fCW / 2, fy + 40, locked ? R.colors.textDim : R.colors.textPrimary, R.fonts.sm);
      // Sub label
      R.textCenter(ctx, fac.sub, fx + fCW / 2, fy + 56, locked ? R.colors.textDim : R.colors.textSecondary, R.fonts.xs);
      if (locked) {
        ctx.fillStyle = R.colors.borderHairline;
        ctx.globalAlpha = 0.3;
        R.roundRect(ctx, fx + 2, fy + 2, fCW - 4, fH - 4, 6, ctx.fillStyle);
        ctx.globalAlpha = 1;
      }
    });

    // ---- Bottom fixed controls (play/pause, music, document) ----
    const ctrlY = G.H - this.navBarHeight - 54;
    const ctrlCX = cx;
    const playBtnY = ctrlY;
    const pauseBtnY = ctrlY;
    const musicBtnY = ctrlY;
    const docBtnY = ctrlY;
    // Draw fixed control buttons (they are also in this.data.buttons)
    // Rendered via button loop below

    ctx.restore();
  },

  render: function(ctx) {
    // Dark backdrop
    const bgAlpha = this.data._bgAlpha < 1 ? Math.min(1, this.data._bgAlpha + (G.dt || 0.016) * 2) : 1;
    this.data._bgAlpha = bgAlpha;
    ctx.fillStyle = '#0b0e18';
    ctx.fillRect(0, 0, G.W, G.H);

    // Starfield particles
    ctx.globalAlpha = 1;
    for (let i = 0; i < 30; i++) {
      const x = (i * 97) % G.W;
      const y = (i * 131) % G.H;
      const alpha = 0.3 + (i % 4) * 0.15;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = R.colors.gold;
      ctx.fillRect(x, y, 1, 1);
    }
    ctx.globalAlpha = 1;

    // Celestial decorative elements (subtle motifs)
    ctx.strokeStyle = R.colors.borderHairline;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.15;
    ctx.beginPath();
    ctx.arc(cx, cy - 100, 80, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 120, cy + 60, 40, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const top = this.getContentTop();
    const contentH = this.getContentHeight();
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, top, G.W, contentH);
    ctx.clip();
    ctx.translate(0, -this.data.scrollY);
    this.renderContent(ctx);
    ctx.restore();

    // Render navigation bar (always on top, unclipped)
    for (const b of this.data.buttons) {
      if (b._scene) b.render(ctx); // nav buttons
    }

    // Render bottom fixed controls (play/pause, music, document)
    const centerX = G.W / 2;
    const btnY = G.H - this.navBarHeight - 50;
    const btnW = 40, btnH = 40;
    const ctrlItems = [
      { x: centerX - 110, icon: '\u25B6' },
      { x: centerX - 55, icon: '\u275A\u275A' },
      { x: centerX + 15, icon: '\u266A' },
      { x: centerX + 70, icon: '\u2667' }
    ];
    ctrlItems.forEach(item => {
      ctx.fillStyle = R.colors.semantic.surfaceGlass;
      R.roundRect(ctx, item.x, btnY, btnW, btnH, 8, ctx.fillStyle);
      ctx.strokeStyle = R.colors.goldLight;
      ctx.lineWidth = 1;
      ctx.strokeRect(item.x + 0.5, btnY + 0.5, btnW - 1, btnH - 1);
      R.textCenter(ctx, item.icon, item.x + btnW / 2, btnY + btnH / 2 + 2, R.colors.textPrimary, R.fonts.md);
    });
  }
});
