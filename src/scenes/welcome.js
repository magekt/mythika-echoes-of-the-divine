const welcomeScene = Scene.create({
  name: 'welcome',
  data: {
    buttons: [],
    particles: [],
    chapters: [
      { title: 'The Awakening', text: 'In the age of myths,\nthe divine echoed across the heavens\u2026', pause: 500 },
      { title: 'The Path', text: 'Now only embers remain.\nMount Meru awaits a new legend.', pause: 500 },
      { title: 'The Journey', text: 'You are the seeker.\nYour journey begins.', pause: 500 }
    ],
    chapterIndex: 0,
    chapterChars: 0,
    chapterTimer: 0,
    chapterDone: false,
    interChapterPause: 0,
    showingChapterTitle: false,
    introSpeed: 0.035,
    introDone: false,
    transitioning: false,
    transitionAlpha: 0,
    transitionOffset: 0,
    continuePulse: 0,
    chapterJustCompleted: false
  },

  enter: function() {
    this.data.chapterIndex = 0;
    this.data.chapterChars = 0;
    this.data.chapterTimer = 0;
    this.data.chapterDone = false;
    this.data.interChapterPause = 0;
    this.data.showingChapterTitle = false;
    this.data.introDone = false;
    this.data.transitioning = false;
    this.data.transitionAlpha = 0;
    this.data.transitionOffset = 0;
    this.data.continuePulse = 0;
    this.data.chapterJustCompleted = false;
    this.data.particles = [];
    for (let i = 0; i < 40; i++) {
      this.data.particles.push({
        x: Math.random() * G.W, y: Math.random() * G.H,
        vx: (Math.random() - 0.5) * 0.3, vy: -0.2 - Math.random() * 0.3,
        size: 1 + Math.random() * 2, alpha: 0.2 + Math.random() * 0.5
      });
    }
    this.data.buttons = [];
    const skipBtn = UI.Button(G.W - 70, 20, 50, 30, 'Skip Chapter', R.colors.btn, R.colors.btnHover, R.colors.white, 10);
    skipBtn.onClick = function() {
      welcomeScene.skipCurrentChapter();
    };
    this.data.buttons.push(skipBtn);
  },

  leave: function() {
    this._heroMoment = null;
    this.data.buttons = [];
    this.data.particles = [];
  },

  skipCurrentChapter: function() {
    if (this.data.transitioning) return;
    if (this.data.chapterChars < this.getCurrentChapterText().length) {
      this.data.chapterChars = this.getCurrentChapterText().length;
      this.data.chapterDone = true;
    } else if (this.data.chapterDone && this.data.interChapterPause > 0) {
      this.advanceChapter();
    } else if (this.data.introDone) {
      this.startTransition();
    }
  },

  advanceChapter: function() {
    this.data.chapterIndex++;
    if (this.data.chapterIndex >= this.data.chapters.length) {
      this.data.introDone = true;
      this.data.chapterIndex = this.data.chapters.length - 1;
    } else {
      this.data.chapterChars = 0;
      this.data.chapterTimer = 0;
      this.data.chapterDone = false;
      this.data.interChapterPause = 0;
      this.data.showingChapterTitle = true;
      this.data.chapterJustCompleted = false;
    }
    this.updateSkipButton();
  },

  getCurrentChapterText: function() {
    return this.data.chapters[this.data.chapterIndex]?.text || '';
  },

  getTotalChars: function() {
    let total = 0;
    for (const ch of this.data.chapters) total += ch.text.length;
    return total;
  },

  getProgressChars: function() {
    let done = 0;
    for (let i = 0; i < this.data.chapterIndex; i++) {
      done += this.data.chapters[i].text.length;
    }
    done += this.data.chapterChars;
    return done;
  },

  updateSkipButton: function() {
    if (this.data.buttons.length > 0) {
      const btn = this.data.buttons[0];
      if (this.data.introDone) {
        btn.text = 'Continue';
        btn.onClick = function() { welcomeScene.startTransition(); };
      } else {
        btn.text = 'Skip Chapter';
        btn.onClick = function() { welcomeScene.skipCurrentChapter(); };
      }
    }
  },

  // Post-intro destination: confirmCreate() initializes the fresh character
  // (party, gold, starter kit) BEFORE this intro plays, so continuing proceeds
  // to gameplay (ashram). Only a character-less arrival falls back to character
  // creation — that branch keeps the { transitionEnter: true } slide contract
  // consumed by characterCreate.enter() (and pinned by welcome_transition.test.js).
  _goPostIntro: function() {
    if (G.state.party && G.state.party.length > 0) {
      gScene('sanctuary', true);
    } else {
      gScene('characterCreate', false, { transitionEnter: true });
    }
  },

  startTransition: function() {
    if (R.reducedMotion()) {
      this.data.transitioning = true;
      this.data.transitionAlpha = 1;
      this.data.transitionOffset = -G.W;
      this._goPostIntro();
    } else {
      this.data.transitioning = true;
    }
  },

  update: function(dt) {
    for (const p of this.data.particles) {
      p.x += p.vx; p.y += p.vy;
      if (p.y < -10) { p.y = G.H + 10; p.x = Math.random() * G.W; }
    }

    if (this.data.transitioning) {
      if (R.reducedMotion()) {
        this.data.transitionAlpha = 1;
        this.data.transitionOffset = -G.W;
        if (!this.data._sceneSwitched) {
          this.data._sceneSwitched = true;
          this._goPostIntro();
        }
      } else {
        const transitionDuration = 0.4;
        const transitionSpeed = 1 / transitionDuration;
        const linearProgress = Math.min(1, this.data.transitionAlpha + dt * transitionSpeed);
        const easedProgress = 1 - Math.pow(1 - linearProgress, 3);
        this.data.transitionAlpha = easedProgress;
        this.data.transitionOffset = -G.W * easedProgress;
        if (this.data.transitionAlpha >= 0.5 && !this.data._sceneSwitched) {
          this.data._sceneSwitched = true;
          this._goPostIntro();
        }
      }
      UI.updateButtons(this.data.buttons, dt);
      UI.handleButtons(this.data.buttons);
      return;
    }

    const wasChapterDone = this.data.chapterDone;
    this.data.chapterTimer += dt;
    while (this.data.chapterTimer >= this.data.introSpeed) {
      this.data.chapterTimer -= this.data.introSpeed;
      if (this.data.chapterChars < this.getCurrentChapterText().length) {
        this.data.chapterChars++;
      } else {
        this.data.chapterDone = true;
        break;
      }
    }
    const chapterJustCompleted = !wasChapterDone && this.data.chapterDone;
    if (chapterJustCompleted) {
      this.data.chapterJustCompleted = true;
      // Use remaining chapterTimer as initial pause time (allows large dt to cover both typing and pause)
      this.data.interChapterPause = this.data.chapterTimer;
      this.data.chapterTimer = 0;
    }

    if (this.data.chapterDone && !chapterJustCompleted) {
      this.data.interChapterPause += dt;
      if (this.data.interChapterPause >= 100) {
        this.data.showingChapterTitle = true;
      }
      const chapterPauseSec = (this.data.chapters[this.data.chapterIndex]?.pause || 500) / 1000;
      if (this.data.interChapterPause >= chapterPauseSec || R.reducedMotion()) {
        if (this.data.chapterIndex < this.data.chapters.length - 1) {
          this.advanceChapter();
        } else {
          this.data.introDone = true;
          this.updateSkipButton();
        }
      }
    }

    if (this.data.introDone) {
      this.data.continuePulse += dt * 3;
    }

    const tap = Input.getTap();
    if (tap) {
      if (this.data.chapterChars < this.getCurrentChapterText().length) {
        this.data.chapterChars = this.getCurrentChapterText().length;
        this.data.chapterDone = true;
      } else if (this.data.introDone) {
        // introDone is checked BEFORE the inter-chapter pause skip: once the
        // final chapter completes, chapterDone stays true and interChapterPause
        // keeps growing forever (the last-chapter pause branch never resets it),
        // so the old ordering made this branch unreachable and "Tap to continue"
        // a dead end — every tap fell into advanceChapter()'s no-op intro path.
        Audio.menuSwoosh();
        G.state.onboarding.welcomeSeen = true;
        OnboardingSystem.advance('welcome');
        this.startTransition();
      } else if (this.data.chapterDone && this.data.interChapterPause > 0) {
        this.advanceChapter();
      }
    }
    UI.updateButtons(this.data.buttons, dt);
    UI.handleButtons(this.data.buttons);
  },

  render: function(ctx) {
    if (this.data.transitioning) {
      ctx.save();
      ctx.translate(this.data.transitionOffset, 0);
      this.renderContent(ctx);
      ctx.restore();
      ctx.fillStyle = 'rgba(0,0,0,' + this.data.transitionAlpha + ')';
      ctx.fillRect(0, 0, G.W, G.H);
      return;
    }

    this.renderContent(ctx);
  },

  renderContent: function(ctx) {
    for (const p of this.data.particles) {
      ctx.globalAlpha = p.alpha * 0.35;
      R.rect(ctx, p.x, p.y, p.size, p.size, R.colors.gold);
    }
    ctx.globalAlpha = 1;

    if (this.data.showingChapterTitle && !this.data.chapterDone) {
      const titleY = G.H / 2 - 60;
      R.textCenter(ctx, this.data.chapters[this.data.chapterIndex].title, G.W / 2, titleY, R.colors.gold, R.fonts.displaySm);
    }

    const shown = this.getCurrentChapterText().substring(0, this.data.chapterChars);
    const lines = shown.split('\n');
    const blockH = lines.length * 24;
    const startY = this.data.showingChapterTitle ? G.H / 2 - 20 : (G.H - blockH) / 2;
    // Anchor "Tap to continue" just below the last text line instead of at the
    // screen bottom (was a ~320px gap at G.H=720); the G.H - 40 floor keeps it
    // on-screen in short/landscape logical canvases.
    const lastLineY = startY + (lines.length - 1) * 24;
    const continueY = Math.min(lastLineY + 56, G.H - 40);
    for (let i = 0; i < lines.length; i++) {
      const isLast = i === lines.length - 1 && !this.data.chapterDone;
      ctx.globalAlpha = isLast ? 0.8 : 1;
      R.textCenter(ctx, lines[i] || ' ', G.W / 2, startY + i * 24,
        i < lines.length - 1 ? R.colors.textDim : R.colors.orange,
        i < lines.length - 1 ? R.fonts.sm : R.fonts.md);
    }
    ctx.globalAlpha = 1;

    const totalChars = this.getTotalChars();
    const progressChars = this.getProgressChars();
    const progress = totalChars > 0 ? progressChars / totalChars : 0;
    ctx.fillStyle = R.colors.blue;
    ctx.globalAlpha = 0.3;
    ctx.fillRect(60, G.H - 18, G.W - 120, 2);
    ctx.globalAlpha = 1;
    ctx.fillStyle = R.colors.orange;
    ctx.fillRect(60, G.H - 18, (G.W - 120) * progress, 2);

    if (this.data.introDone) {
      const pulseScale = 1 + Math.sin(this.data.continuePulse) * 0.05;
      ctx.save();
      ctx.translate(G.W / 2, continueY);
      ctx.scale(pulseScale, pulseScale);
      R.textCenter(ctx, 'Tap to continue', 0, 0, R.colors.gold, R.fonts.md);
      ctx.restore();
    } else if (progress >= 0.8 && !this.data.introDone) {
      ctx.globalAlpha = 0.4 + Math.sin(G.frameCount * 0.06) * 0.3;
      R.textCenter(ctx, 'Tap to continue', G.W / 2, continueY, R.colors.gold, R.fonts.md);
      ctx.globalAlpha = 1;
    }

    UI.updateButtons(this.data.buttons, 0);
    for (const b of this.data.buttons) b.render(ctx);
  }
});
