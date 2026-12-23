const titleScene = Scene.create({
  name: 'title',
  data: {
    buttons: [],
    particles: [],
    titleY: -100
  },

  enter: function() {
    this.data.layout = Scene.responsive();
    Audio.playAmbient('title');
    OnboardingSystem.init();
    OnboardingSystem.currentScene = 'title';
    OnboardingSystem.currentHintIndex = 0;
    this.data.layout = Scene.responsive();
    Audio.playAmbient('title');
    this.data.particles = [];
    for (let i = 0; i < 40; i++) {
      const slow = i % 4 === 0;
      this.data.particles.push({
        x: Math.random() * G.W, y: Math.random() * G.H,
        vx: (Math.random() - 0.5) * 0.5, vy: slow ? (-0.3 - Math.random() * 0.5) * 0.3 : (-0.3 - Math.random() * 0.5),
        size: 1 + Math.random() * 2, alpha: 0.3 + Math.random() * 0.7,
        color: Math.random() < 0.5 ? R.colors.gold : R.colors.blue
      });
    }
    this.data.titleY = -100;
    // First-ever visit earns the full cinematic (1.6s); every later visit
    // keeps the brisk 900ms settle. Flag persists with the save.
    if (!G.state.flags) G.state.flags = {};
    this.data._enterDur = G.state.flags.titleSeen ? 0.9 : 1.6;
    this.data._enterT = 0;
    this.data.buttons = [];
    const bw = 200, bh = 38;
    const cx = G.W / 2 - bw / 2;
    const newBtn = UI.BtnGold(cx, 380, bw, bh, 'New Game');
    newBtn.onClick = function() { gScene('characterCreate', true); };
    this.data.buttons.push(newBtn);

    if (SaveSystem.hasSave()) {
      const loadBtn = UI.BtnGold(cx, 428, bw, bh, 'Continue');
      loadBtn.onClick = function() {
        SaveSystem.load();
        gScene('ashram', true);
      };
      this.data.buttons.push(loadBtn);
    }
  },

  leave: function() {
    this._heroMoment = null;
    this.data.buttons = [];
    this.data.particles = [];
    Audio.stopAmbient();
  },

  update: function(dt) {
    // Ease-out settle: fast arrival, soft landing — 1.6s cinematic on the
    // first-ever visit, 900ms afterwards. Instant under Reduce Motion.
    if (R.reducedMotion()) {
      this.data.titleY = 60;
      G.state.flags.titleSeen = true;
    } else {
      const dur = this.data._enterDur || 0.9;
      this.data._enterT = Math.min(dur, (this.data._enterT || 0) + dt);
      const ep = this.data._enterT / dur;
      const eased = 1 - Math.pow(1 - ep, 4);
      this.data.titleY = -100 + 160 * eased;
      if (ep >= 1) G.state.flags.titleSeen = true;
    }
    // Reduce Motion: particles render as a static starfield (no drift loop).
    if (!R.reducedMotion()) {
      for (const p of this.data.particles) {
        p.x += p.vx; p.y += p.vy;
        if (p.y < -10) { p.y = G.H + 10; p.x = Math.random() * G.W; }
      }
    }
    // Handle onboarding hint - only show after character creation
    const hint = OnboardingSystem.getHint('title', OnboardingSystem.currentHintIndex);
    if (hint && G.state.party && G.state.party.length > 0) {
      const tap = Input.getTap();
      if (tap) {
        OnboardingSystem.advance('title');
      }
    }
    UI.updateButtons(this.data.buttons, dt);
    UI.handleButtons(this.data.buttons);
  },

  render: function(ctx) {
    for (const p of this.data.particles) {
      ctx.globalAlpha = p.alpha;
      R.rect(ctx, p.x, p.y, p.size, p.size, p.color);
    }
    ctx.globalAlpha = 1;

    const ty = Math.floor(this.data.titleY);
    // Subtle glow pulse: shadowBlur oscillates between 20-28 via sine wave
    const glowBlur = 24 + 4 * Math.sin(G.frameCount * 0.05);

    // Clamp crest width inside 400px logical frame (never clip horizontally)
    const crestW = Math.min(208, G.W - 24);
    const crestX = Math.max(12, G.W / 2 - crestW / 2);

    // Bake the glowing wordmark once (lazy: needs G.dpr, set after boot)
    if (!this.data.titleSprite && typeof document !== 'undefined' && G.dpr) {
      const spr = document.createElement('canvas');
      spr.width = crestW * G.dpr;
      spr.height = 72 * G.dpr;
      const sc = spr.getContext('2d');
      sc.scale(G.dpr, G.dpr);
      sc.shadowColor = R.colors.orange;
      sc.shadowBlur = glowBlur;
      R.pixelText(sc, 'MYTHIKA', 20, 18, R.colors.gold, 6);
      this.data.titleSprite = spr;
      this.data.titleSpriteW = crestW;
    }
    if (this.data.titleSprite) {
      ctx.shadowBlur = glowBlur;
      const spriteW = this.data.titleSpriteW || crestW;
      ctx.drawImage(this.data.titleSprite, 0, 0, spriteW, 72, crestX, ty - 18, spriteW, 72);
      ctx.shadowBlur = 0;
    } else {
      ctx.shadowColor = R.colors.orange;
      ctx.shadowBlur = glowBlur;
      const fontW = ctx.measureText('MYTHIKA').width || 160;
      R.pixelText(ctx, 'MYTHIKA', G.W / 2 - fontW / 2, ty, R.colors.gold, 6);
      ctx.shadowBlur = 0;
    }

    // Subtitle — clamp inside frame to prevent right-edge clipping on narrow screens
    const subTitle = 'Echoes of the Divine';
    const subW = ctx.measureText(subTitle).width;
    const subX = Math.max(12, Math.min(G.W / 2 - subW / 2, G.W - subW - 12));
    R.text(ctx, subTitle, subX, ty + 46, R.colors.textDim, R.fonts.md);

    // Dragon silhouette — centered, clamped
    const dragonSize = Math.min(40, G.W / 10);
    R.drawEnemy(ctx, 'dragon', G.W / 2, ty + 94, dragonSize, false);

    // Realm subtitle — clamped
    const realmText = 'Mount Meru';
    const realmW = ctx.measureText(realmText).width;
    R.textCenter(ctx, realmText, G.W / 2, ty + 132, R.colors.textDim, R.fonts.sm);

    for (const b of this.data.buttons) b.render(ctx);
    // Title is pre-game — HUD (gold/level) belongs to in-game scenes only
    // (ashram, exploration, etc.). Removed to prevent overlap with wordmark.

    // Render onboarding hint — only after character creation
    const hint = OnboardingSystem.getHint('title', OnboardingSystem.currentHintIndex);
    if (hint && G.state.party && G.state.party.length > 0) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      R.roundRect(ctx, G.W / 2 - 150, G.H / 2 + 50, 300, 60, 8, R.colors.semantic.overlay);
      ctx.strokeStyle = R.colors.gold;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(G.W / 2 - 149.5, G.H / 2 + 50.5, 299, 59);
      R.textCenter(ctx, hint.text, G.W / 2, G.H / 2 + 85, R.colors.gold, R.fonts.md);
      ctx.restore();
    }

    const ver = UI.TextDim(G.W / 2, G.H - 20, 'v24.0 - A Mythic Idle RPG');
    ver.render(ctx);
  }
});
