const titleScene = Scene.create({
  name: 'title',
  data: {
    buttons: [],
    particles: [],
    titleY: -100,
    titleSprite: null,
    titleSpriteW: null
  },

  // Import themeKit lazily (browser + Node)
  _tk: null,
  _getTK: function() {
    if (!this._tk) this._tk = (typeof globalThis !== 'undefined' && globalThis.UI && globalThis.UI.themeKit) ? globalThis.UI.themeKit : {};
    return this._tk;
  },

  enter: function() {
    this.data.layout = Scene.responsive();
    Audio.playAmbient('title');
    OnboardingSystem.init();
    OnboardingSystem.currentScene = 'title';
    OnboardingSystem.currentHintIndex = 0;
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
    if (!G.state.flags) G.state.flags = {};
    this.data._enterDur = G.state.flags.titleSeen ? 0.9 : 1.6;
    this.data._enterT = 0;
    this.data.titleSprite = null;
    this.data.titleSpriteW = null;
    this.data.buttons = [];

    const bw = 200, bh = 34, gap = 10;
    const cx = G.W / 2 - bw / 2;
    const btnY = G.H - 175;
    const tk = this._getTK();
    const newBtn = {
      x: cx, y: btnY, w: bw, h: bh,
      label: tk.ensureLabel('NEW GAME', 'NEW GAME'), _kind: 'primary',
      contains: function(px, py) {
        return px >= this.x && px <= this.x + this.w && py >= this.y && py <= this.y + this.h;
      }
    };
    newBtn.onClick = function() { gScene('characterCreate', true); };
    this.data.buttons.push(newBtn);

    if (SaveSystem.hasSave()) {
      const loadBtn = {
        x: cx, y: btnY + bh + gap, w: bw, h: bh,
        label: tk.ensureLabel('CONTINUE', 'CONTINUE'), _kind: 'secondary',
        contains: function(px, py) {
          return px >= this.x && px <= this.x + this.w && py >= this.y && py <= this.y + this.h;
        }
      };
      loadBtn.onClick = function() {
        SaveSystem.load();
        gScene('sanctuary', true);
      };
      this.data.buttons.push(loadBtn);
    }

    const footerY = G.H - 83;
    const versionY = footerY + 14;
    this.data._footerY = footerY;
    this.data._versionY = versionY;
  },

  leave: function() {
    this._heroMoment = null;
    this.data.buttons = [];
    this.data.particles = [];
    this.data.titleSprite = null;
    this.data.titleSpriteW = null;
    Audio.stopAmbient();
  },

  update: function(dt) {
    if (R.reducedMotion()) {
      this.data.titleY = 70;
      G.state.flags.titleSeen = true;
    } else {
      const dur = this.data._enterDur || 0.9;
      this.data._enterT = Math.min(dur, (this.data._enterT || 0) + dt);
      const ep = this.data._enterT / dur;
      const eased = 1 - Math.pow(1 - ep, 4);
      this.data.titleY = -80 + 150 * eased;
      if (ep >= 1) G.state.flags.titleSeen = true;
    }
    if (!R.reducedMotion()) {
      for (const p of this.data.particles) {
        p.x += p.vx; p.y += p.vy;
        if (p.y < -10) { p.y = G.H + 10; p.x = Math.random() * G.W; }
      }
    }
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
    // Dark backdrop
    ctx.fillStyle = '#0b0e18';
    ctx.fillRect(0, 0, G.W, G.H);

    // Starfield particles
    ctx.globalAlpha = 1;
    for (const p of this.data.particles) {
      ctx.globalAlpha = p.alpha;
      R.rect(ctx, p.x, p.y, p.size, p.size, p.color);
    }
    ctx.globalAlpha = 1;

    const ty = Math.floor(this.data.titleY);
    const cx = G.W / 2;
    const glowBlur = 24 + 4 * Math.sin(G.frameCount * 0.05);

    // Celestial crest / mandala emblem (gold-bordered circle with inner mark)
    ctx.save();
    ctx.shadowColor = R.colors.gold;
    ctx.shadowBlur = glowBlur;
    ctx.strokeStyle = R.colors.gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, ty + 40, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = R.colors.orange;
    ctx.fillRect(cx - 2, ty + 36, 4, 4);
    ctx.fillRect(cx + 2, ty + 36, 4, 4);
    ctx.restore();

    // Mandala decorative ring behind crest
    ctx.save();
    ctx.strokeStyle = R.colors.goldLight;
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(cx, ty + 42, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Bake the glowing wordmark once (lazy: needs G.dpr, set after boot)
    if (!this.data.titleSprite && typeof document !== 'undefined') {
      const dpr = G.dpr || 1;
      const sprW = Math.min(260, G.W - 32);
      // Pad canvas by glowBlur on all sides so drop-shadow isn't clipped at edges
      const shadowPad = Math.ceil(glowBlur) * dpr;
      const spr = document.createElement('canvas');
      spr.width = sprW * dpr + shadowPad * 2;
      spr.height = 56 * dpr + shadowPad * 2;
      const sc = spr.getContext('2d');
      sc.scale(dpr, dpr);
      sc.translate(shadowPad / dpr, shadowPad / dpr);
      sc.shadowColor = R.colors.orange;
      sc.shadowBlur = glowBlur;
      R.pixelText(sc, 'MYTHIKA', 4, 16, R.colors.gold, 7);
      this.data.titleSprite = spr;
      this.data.titleSpriteW = sprW;
      this.data.titleSpritePad = shadowPad / dpr;
      this.data.titleSpriteDpr = dpr;
    }
    const dpr = (typeof G !== 'undefined' && G.dpr) || (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
    if (this.data.titleSprite) {
      const spriteW = this.data.titleSpriteW || Math.min(260, G.W - 32);
      const spriteX = Math.max(16, G.W / 2 - spriteW / 2);
      const pad = this.data.titleSpritePad || 0;
      const sourceX = Math.round(pad * this.data.titleSpriteDpr);
      const sourceW = Math.min(spriteW * dpr, this.data.titleSprite.width - sourceX);
      ctx.drawImage(
        this.data.titleSprite,
        sourceX, Math.round(pad * this.data.titleSpriteDpr),  // source x,y (skip shadow padding)
        sourceW, 56 * dpr,           // source w,h (text-only region, clamped)
        spriteX, ty + 84,              // dest x,y
        spriteW, 56                    // dest w,h
      );
      ctx.shadowBlur = 0;
    }

    // Title subtitle (plain, no orange shadow bars across the header)
    const subTitle = 'ECHOES OF THE DIVINE';
    const subW = ctx.measureText(subTitle).width;
    const subX = Math.max(12, Math.min(G.W / 2 - subW / 2, G.W - subW - 12));
    R.text(ctx, subTitle, subX, ty + 150, R.colors.textDim, R.fonts.md);

    // Tagline
    const tagline = 'A Mythic Idle RPG';
    const tlW = ctx.measureText(tagline).width;
    const tlX = Math.max(12, Math.min(G.W / 2 - tlW / 2, G.W - tlW - 12));
    R.text(ctx, tagline, tlX, ty + 174, R.colors.textDim, R.fonts.sm);

    // Mountain/star backdrop hint (subtle silhouette line)
    ctx.save();
    ctx.strokeStyle = R.colors.borderHairline;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    const peakX = G.W / 2;
    ctx.moveTo(0, G.H - 150);
    ctx.lineTo(peakX - 40, G.H - 170);
    ctx.lineTo(peakX, G.H - 190);
    ctx.lineTo(peakX + 40, G.H - 170);
    ctx.lineTo(G.W, G.H - 140);
    ctx.stroke();
    ctx.restore();

    // Render buttons manually with themeKit: primary = goldGradient, secondary = dark outlined gold
    const tk = this._getTK();
    const tkC = tk && tk.colors ? tk.colors : {};
    for (const b of this.data.buttons) {
      ctx.save();
      ctx.translate(b.x, b.y);
      if (b._kind === 'primary') {
        const g = tk.goldGradient ? tk.goldGradient(ctx, 0, 0, b.w, b.h) : ctx.createLinearGradient(0, 0, b.w, b.h);
        if (g) ctx.fillStyle = g; else ctx.fillStyle = tkC && tkC.gold ? tkC.gold : '#e8a030';
        tk.card ? tk.card(ctx, 0, 0, b.w, b.h, { radius: 9, fill: tkC && tkC.goldDark ? tkC.goldDark : '#b07020' }) : ctx.fillRect(0, 0, b.w, b.h);
        ctx.fillStyle = '#0b0e18';
      } else {
        ctx.fillStyle = '#0b0e18';
        tk.card ? tk.card(ctx, 0, 0, b.w, b.h, { radius: 9, fill: '#0b0e18', stroke: tkC && tkC.gold ? tkC.gold : '#e8a030', strokeWidth: 2 }) : ctx.fillRect(0, 0, b.w, b.h);
        ctx.fillStyle = tkC && tkC.gold ? tkC.gold : '#e8a030';
      }
      ctx.font = R.fonts.md || '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.label, b.w / 2, b.h / 2 + 1);
      ctx.restore();
    }

    // Bottom footer: Enter the Cosmos / version (inside bottom border with padding, above the dock)
    R.textCenter(ctx, 'Enter the Cosmos', G.W / 2, this.data._footerY, R.colors.textDim, R.fonts.sm);
    R.textCenter(ctx, 'v26.0', G.W / 2, this.data._versionY, R.colors.textMuted, R.fonts.xs);

    // Title is pre-game
  }
});
