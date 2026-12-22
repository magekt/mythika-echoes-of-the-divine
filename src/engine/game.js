const Notify = {
  queue: [],
  achievements: [],
  show: function(msg, duration, color) {
    if (typeof Audio !== 'undefined' && Audio.toast) Audio.toast();
    if (this.queue.length >= 3) this.queue.shift();
    this.queue.push({ msg: msg || '', timer: duration || 2, color: color || R.colors.gold, age: 0, scene: (typeof G !== 'undefined' && G.state && G.state.scene) || null });
  },
  // Scene-scoped clearing (LAY-05): drops every regular toast so the previous
  // scene's messages never render over the new scene. Achievement banners live
  // in `achievements`, never in `queue`, and are deliberately untouched here.
  clearScene: function() { this.queue = []; },
  achievement: function(name, desc, icon) {
    this.achievements.push({ name, desc, icon, timer: 3.5, phase: 'in' });
    Audio.levelUp();
  },
  // Fold a message into at most two md-font lines that fit the 320px toast
  // (296px inner), ellipsizing the tail when it still overflows.
  wrap: function(ctx, msg) {
    ctx.font = R.fonts.md;
    const max = 296;
    const words = String(msg).split(/\s+/);
    const lines = [];
    let cur = '';
    let used = 0;
    for (; used < words.length; used++) {
      const test = cur ? cur + ' ' + words[used] : words[used];
      if (ctx.measureText(test).width <= max || !cur) {
        cur = test;
        continue;
      }
      if (lines.length === 1) break;
      lines.push(cur);
      cur = words[used];
    }
    if (cur && lines.length < 2) lines.push(cur);
    if (used < words.length && lines.length === 2) {
      let l2 = lines[1];
      while (l2.length > 1 && ctx.measureText(l2 + '\u2026').width > max) l2 = l2.slice(0, -1);
      lines[1] = l2.replace(/\s+\S*$/, '') + '\u2026';
    }
    return lines.length ? lines : [''];
  },
  update: function(dt) {
    for (let i = this.queue.length - 1; i >= 0; i--) {
      this.queue[i].timer -= dt;
      this.queue[i].age += dt;
      if (this.queue[i].timer <= 0) this.queue.splice(i, 1);
    }
    for (let i = this.achievements.length - 1; i >= 0; i--) {
      const a = this.achievements[i];
      a.timer -= dt;
      if (a.phase === 'in') {
        a.progress = Math.min(1, (a.progress || 0) + dt * 3);
        if (a.progress >= 1) a.phase = 'hold';
      } else if (a.timer < 0.2) {
        a.phase = 'out';
        // 200ms exit: subtler than the entrance, matching the toast family.
        a.progress = Math.max(0, a.timer * 5);
      }
      if (a.timer <= 0) this.achievements.splice(i, 1);
    }
  },
  render: function(ctx) {
    if (typeof window !== 'undefined' && window.__layoutHarness) window.__layoutHarness.overlay = true;
    try {
    const reduceMotion = R.reducedMotion();
    const toastLaneTop = Scene.toastLane().y;
    let ty = toastLaneTop - 50; // start above lane with margin
    const count = Math.min(this.queue.length, 3);
    for (let i = 0; i < count; i++) {
      const n = this.queue[i];
      // Enter: slide down 12px + fade over 150ms so toasts land, not pop.
      // Exit: fade over the final 180ms only — leaving should be subtler
      // than arriving (the old timer*2 window kept them half-visible for
      // 500ms, outliving their welcome).
      const enter = reduceMotion ? 1 : Math.min(1, n.age / 0.15);
      const alpha = Math.min(1, n.timer / 0.18) * enter;
      const lines = Notify.wrap(ctx, n.msg);
      const h = lines.length > 1 ? 40 : 26;
      const y = ty - (reduceMotion ? 0 : (1 - enter) * 12);
      ctx.globalAlpha = alpha;
      R.roundRect(ctx, 40, y, 320, h, 4, 'rgba(0,0,0,0.8)');
      if (lines.length > 1) {
        R.textCenter(ctx, lines[0], G.W / 2, y + 14, n.color, R.fonts.md);
        R.textCenter(ctx, lines[1], G.W / 2, y + 28, n.color, R.fonts.md);
      } else {
        R.textCenter(ctx, lines[0], G.W / 2, y + 17, n.color, R.fonts.md);
      }
      ctx.globalAlpha = 1;
      ty += h + 6;
    }
    // Show at most the 2 newest banners, stacked so simultaneous unlocks stay readable.
    const visible = this.achievements.slice(-2);
    for (let ai = 0; ai < visible.length; ai++) {
      const a = visible[ai];
      const alpha = a.phase === 'out' ? (a.progress || 0) : Math.min(1, (a.progress || 0) * 2);
      if (alpha <= 0) continue;
      // Slide-in mirrors the toast family: drops 12px while blooming in.
      const enterP = a.phase === 'in' ? Math.min(1, a.progress || 0) : 1;
      const y = 140 + ai * 68 - (R.reducedMotion() ? 0 : (1 - enterP) * 12);
      ctx.globalAlpha = alpha;
      R.roundRect(ctx, 50, y, 300, 60, 8, 'rgba(10,10,26,0.95)');
      R.roundRect(ctx, 50, y, 300, 60, 8, 'rgba(232,160,48,0.3)');
      ctx.strokeStyle = R.colors.gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const r = 8, x = 50, w = 300, h = 60;
      ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.stroke();
      R.textCenter(ctx, '\u2605 ACHIEVEMENT UNLOCKED \u2605', G.W / 2, y + 18, R.colors.gold, R.fonts.sm);
      R.textCenter(ctx, a.icon + ' ' + a.name, G.W / 2, y + 36, R.colors.white, R.fonts.md);
      R.textCenter(ctx, a.desc, G.W / 2, y + 52, R.colors.textDim, R.fonts.sm);
      ctx.globalAlpha = 1;
    }
    } finally { if (typeof window !== 'undefined' && window.__layoutHarness) window.__layoutHarness.overlay = false; }
  },
  clear: function() { this.queue = []; this.achievements = []; }
};

const Fade = {
  alpha: 0,
  target: 0,
  speed: 4,
  pendingScene: null,
  update: function(dt) {
    if (this.alpha !== this.target) {
      let dir;
      const rm = R.reducedMotion && R.reducedMotion();
      if (rm) {
        this.alpha = this.target;
      } else {
        dir = this.target > this.alpha ? 1 : -1;
        this.alpha += dir * this.speed * dt;
      }
      // Float accumulation (alpha += speed * dt) can overshoot the target,
      // so strict equality (alpha === target) never holds — use reached-or
      // passed instead (restores pre-5cd716c3 behavior). Under reduced
      // motion alpha is snapped to target exactly, so the rm short-circuit
      // keeps that path working (dir is never read when rm is true).
      if (rm || (dir > 0 && this.alpha >= this.target) || (dir < 0 && this.alpha <= this.target)) {
        this.alpha = this.target;
        if (this.pendingScene) {
          const pending = this.pendingScene;
          const name = typeof pending === 'string' ? pending : pending.name;
          const enterOptions = typeof pending === 'string' ? undefined : pending.enterOptions;
          this.pendingScene = null;
          clearSceneToasts();
          Input.clear();
          UI.Modal.clearAll();
          // Leave old scene with error boundary protection
          if (G.currentScene) {
            _leaveSceneWithErrorBoundary(G.currentScene, G.state.scene);
          }
          G.currentScene = G.scenes[name];
          G.state.scene = name;
          // Wrap new scene's lifecycle methods with error boundaries
          _createSceneErrorWrappers(G.currentScene, name);
          // Enter new scene with error boundary protection
          _enterSceneWithErrorBoundary(G.currentScene, name, enterOptions);
          // Asymmetric legs: covering the screen is quick (150ms), the
          // reveal lets the new scene breathe (250ms).
          this.target = 0;
          this.speed = 4;
        }
      }
    }
  },
  render: function(ctx) {
    if (this.alpha > 0) {
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, G.W, G.H);
      ctx.globalAlpha = 1;
    }
  },
  toScene: function(name, enterOptions) {
    if (!name || !G.scenes[name]) return;
    if (this.pendingScene) return;
    this.pendingScene = { name: name, enterOptions: enterOptions };
    this.target = 1;
    this.speed = 6.7;
  }
};

// Welcome gift for every player (tune down later via this constant).
// `var` keeps it visible on globalThis for save.js and tests.
var WELCOME_GOLD = 9999;

function createDefaultGameState() {
  return {
    scene: 'title',
    player: null,
    party: [],
    inventory: [],
    gold: WELCOME_GOLD,
    karma: 0,
    divineFragments: 0,
    prana: 0,
    cultivationBase: 0,
    realm: 'manushya',
    realmStage: 1,
    rebirthCount: 0,
    ashramLevel: 1,
    perks: {},
    auras: [],
    equippedAuras: [],
    spiritBeasts: [],
    activeBeast: null,
    farmPlots: [],
    fishCaught: 0,
    alchemyRecipes: [],
    zoneProgress: {},
    zoneRewardLedger: {},
    tournamentWins: 0,
    totalPlayTime: 0,
    debugMode: false,
    flags: {},
    encounters: {},
    affinity: {},
    beastBond: { xp: {}, feed: { day: 0, counts: {} }, train: { day: 0, counts: {} }, trainCd: {} },
    world: {
      regions: {},
      landmarks: { discovered: {}, notified: {} },
      influence: {},
      narrativeEchoes: {},
      events: { active: {}, resolved: {} },
      transitions: {}
    },
    // v17.0 3D Gameplay Systems
    camera: { x: 1.5, y: 1.5, angle: 0, fov: Math.PI / 3 },
    fogOfWar: {},
    stealth: {},
    enemyAI: {},
    mapElements: {},
    // v17.1 UI/UX Polish & Responsiveness
    reduceMotion: false,
    rmUserSet: false,
    rmAutoDone: false,
    // v17.2 Save/Load Persistence Hardening
    saveVersion: 1,
    _migrationLog: [],
    // v23.0 First-Time User Onboarding
    onboarding: {
      currentStep: 'title',
      completedSteps: [],
      characterCreationSeen: false,
      welcomeSeen: false,
      ashramIntroSeen: false,
      travelMapIntroSeen: false,
      firstCombatTriggered: false,
      onboardingComplete: false,
      dismissedHints: {}
    },
    // v24.0 Platform & Deployment — PWA Foundation
    _syncQueue: [],
    _analytics: { events: [], lastFlush: 0 },
  }
}

// Gameplay scenes where QuickSaveFAB should be visible
const GAMEPLAY_SCENES = ['zoneExploration', 'combatScene', 'ashram', 'travelMap'];

// Pre-game/intro scenes render no top HUD (gold/prana/level/cultivation strip):
// per title.js the HUD belongs to in-game scenes only. Hiding it across the
// whole fresh-start journey (title -> characterCreate -> welcome) avoids a
// stale HUD flickering over the intro; gameplay and mid-game scenes keep it.
const PRE_GAME_SCENES = ['title', 'welcome', 'characterCreate'];

const G = {
  W: 400, H: 720,
  SCROLL_SPEED: 0.5,
  CONTENT_TOP: 116,
  canvas: null, ctx: null,
  state: createDefaultGameState(),
  createDefaultState: createDefaultGameState,
  frameCount: 0,
  dt: 0,
  lastTime: 0,
  currentScene: null,
  scenes: {},
  systems: {},
  ui: {},
  // Error boundary instances per scene (created on demand)
  _sceneErrorBoundaries: {}
};

// Initialize R.perf — Frame budget monitoring & auto quality scaling
// Target: 33ms/frame (30fps), warn at 25ms, auto-reduce at 20fps/15fps
// Called from gInit after R is guaranteed to be loaded
function initPerf() {
  if (R.perf) return; // Already initialized
  R.perf = {
    frameMs: 0,
    updateMs: 0,
    renderMs: 0,
    fps: 60,
    gcPause: 0,
    qualityLevel: 0, // 0=full, 1=reduced particles, 2=minimal effects
    _marks: {},
    _frameTimes: [],
    _warnThreshold: 25,
    _targetFrameMs: 33,
    _autoScaleEnabled: true,
    _lastAutoScaleCheck: 0,
    _consecutiveLow: 0,

    mark: function(name) {
      this._marks[name] = performance.now();
    },

    measure: function(name) {
      const start = this._marks[name];
      if (start === undefined) return 0;
      return performance.now() - start;
    },

    getReport: function() {
      const warnings = [];
      if (this.frameMs > this._warnThreshold) warnings.push('Frame budget exceeded: ' + this.frameMs.toFixed(1) + 'ms > ' + this._warnThreshold + 'ms');
      if (this.qualityLevel > 0) warnings.push('Quality reduced to level ' + this.qualityLevel);
      return {
        fps: Math.round(this.fps),
        frameMs: Math.round(this.frameMs * 10) / 10,
        updateMs: Math.round(this.updateMs * 10) / 10,
        renderMs: Math.round(this.renderMs * 10) / 10,
        qualityLevel: this.qualityLevel,
        warnings: warnings
      };
    },

    // Auto quality scaling: level 1 at 20fps, level 2 at 15fps
    // Hysteresis: require 2 consecutive 5s windows below threshold
    _checkAutoScale: function(currentFps, time) {
      if (!this._autoScaleEnabled) return;
      if (time - this._lastAutoScaleCheck < 5000) return;
      this._lastAutoScaleCheck = time;

      let targetLevel = this.qualityLevel;
      if (currentFps <= 15) targetLevel = 2;
      else if (currentFps <= 20) targetLevel = 1;
      else targetLevel = 0;

      if (targetLevel > this.qualityLevel) {
        this._consecutiveLow++;
        if (this._consecutiveLow >= 2) {
          this.qualityLevel = targetLevel;
          if (typeof Notify !== 'undefined' && Notify.show) {
            Notify.show('Quality reduced to maintain performance', 2.5, R.colors.orange);
          }
        }
      } else if (targetLevel < this.qualityLevel) {
        // Only increase quality if sustained good performance
        this._consecutiveLow = 0;
        if (currentFps >= 30 && this.qualityLevel > 0) {
          this.qualityLevel = Math.max(0, this.qualityLevel - 1);
        }
      } else {
        this._consecutiveLow = 0;
      }
    }
  };
}

// QuickSaveFAB instance - created after UI is loaded
G.quickSaveFAB = null;
function initQuickSaveFAB() {
  if (typeof UI !== 'undefined' && UI.QuickSaveFAB && !G.quickSaveFAB) {
    G.quickSaveFAB = UI.QuickSaveFAB({
      onSave: async function() {
        await SaveSystem.save();
        if (typeof UI !== 'undefined' && UI.Feedback) {
          UI.Feedback.Toast('Game saved', { variant: 'success' });
        }
      },
      visible: GAMEPLAY_SCENES.includes(G.state.scene)
    });
  }
}

function readSafeInsets() {
  var zero = { t: 0, r: 0, b: 0, l: 0 };
  try {
    if (typeof document === 'undefined' || typeof window === 'undefined') return zero;
    if (!document.body || !window.getComputedStyle) return zero;
    var probe = window._safeAreaProbe || null;
    if (!probe) {
      probe = document.createElement('div');
      probe.style.cssText = 'position:fixed;top:0;left:0;visibility:hidden;pointer-events:none;'
        + 'padding-top:env(safe-area-inset-top);padding-right:env(safe-area-inset-right);'
        + 'padding-bottom:env(safe-area-inset-bottom);padding-left:env(safe-area-inset-left);';
      document.body.appendChild(probe);
      window._safeAreaProbe = probe;
    }
    var cs = window.getComputedStyle(probe);
    var px = function (v) { var n = parseFloat(v); return (isFinite(n) && n > 0) ? n : 0; };
    return { t: px(cs.paddingTop), r: px(cs.paddingRight), b: px(cs.paddingBottom), l: px(cs.paddingLeft) };
  } catch (e) { return zero; }
}

function fitGame() {
  const el = document.getElementById('game-container');
  if (!el) return;
  // Real visual size: visualViewport excludes collapsing browser chrome;
  // fall back to innerWidth/innerHeight where it is unavailable.
  // Clamp so a zero-sized viewport (hidden iframe) can never collapse the game.
  var vv = (typeof window !== 'undefined' && window.visualViewport) ? window.visualViewport : null;
  var vw = Math.max(1, (vv && vv.width) || window.innerWidth || G.W);
  var vh = Math.max(1, (vv && vv.height) || window.innerHeight || G.H);
  var dims = computeViewportDims(vw, vh, (typeof window !== 'undefined' && window.devicePixelRatio) || 1, readSafeInsets());
  var phone = (dims.mode !== 'desktop');
  G.W = dims.W;
  G.H = dims.H;
  G.viewportProfile = vw > vh ? 'landscape' : (vw >= 800 ? 'wide-desktop' : (vw >= 500 ? 'large-portrait' : 'portrait'));
  if (phone) {
    // Fill modes: the container IS the viewport; canvas fills it via CSS.
    el.style.width = vw + 'px';
    el.style.height = vh + 'px';
    el.classList.add('fill');
    el.style.transform = 'none';
  } else {
    // Legacy desktop card: centered 400x720, scale capped at 1.
    el.style.width = '400px';
    el.style.height = '720px';
    el.classList.remove('fill');
    const scale = Math.max(0.2, Math.min(vw / 404, vh / 724, 1));
    el.style.transform = 'scale(' + String(scale) + ')';
    el.style.transformOrigin = 'center center';
  }
  // Per-refit DPR backing so text never goes stale-blurry after rotation/
  // resize. Guarded: skip the expensive canvas realloc when nothing changed.
  var last = G._lastFit || null;
  if (G.canvas && (!last || last.W !== dims.W || last.H !== dims.H || last.dpr !== dims.dpr)) {
    G.ctx = initDprBacking(G.canvas, dims.W, dims.H, dims.dpr);
    G.dpr = dims.dpr;
    G._lastFit = { W: dims.W, H: dims.H, dpr: dims.dpr };
  }
  // Landscape phones get a squeezed viewport; nudge the player upright (once).
  if (typeof Hints !== 'undefined' && window.innerHeight < 500 && window.innerWidth > window.innerHeight) {
    Hints.show('rotate', 'Rotate your device upright for the best experience.');
  }
}
if (typeof window !== 'undefined') window.fitGame = fitGame;

function gInit() {  G.canvas = document.getElementById('game-canvas');
  if (window.console) console.log('[Mythika] gInit: starting');
  fitGame();
  // Canvas backing flows through fitGame → initDprBacking (per-refit DPR),
  // while ALL game code keeps using logical G.W/G.H coordinates.
  initSceneManager();
  if (window.console) console.log('[Mythika] gInit: SceneManager initialized');
  initInput();
  if (window.console) console.log('[Mythika] gInit: Input initialized');
  initAudio();
  if (window.console) console.log('[Mythika] gInit: Audio initialized');
  if (typeof Audio !== 'undefined' && Audio.loadPrefs) Audio.loadPrefs();
  if (typeof ZoneArt !== 'undefined') ZoneArt.registerAll();
  // Initialize QuickSaveFAB after UI systems are loaded
  initQuickSaveFAB();
  // Initialize R.perf after R is loaded
  initPerf();
  G.lastTime = performance.now();
  // Perf probe: only active when loaded with ?probe (harness --fps mode).
  G._probe = /[?&]probe/.test(location.search);
  G._fpsT = G.lastTime;
  G._fpsN = 0;
  // Adaptive Reduce Motion windows (O4) run for everyone, silently.
  G._perfT = G.lastTime;
  G._perfN = 0;
  // Show loading overlay with minimum 500ms display duration (LOAD-01)
  // G._bootStart is set in main.js bootGame() before scene enter
  if (typeof LoadingOverlay !== 'undefined') {
    LoadingOverlay.show();
  }
  // Input-chain self-test (?probe&selftest): drives a synthetic tap through
  // the real pipeline onto a Forge button and logs every stage, so input
  // regressions are diagnosable from the harness alone.
  if (G._probe && /[?&]selftest/.test(location.search)) {
    setTimeout(function() {
      try {
        SaveSystem.load();
      } catch (e3) {}
      gScene('ashram');
      setTimeout(function() {
        gScene('forge');
        setTimeout(function() {
          const b = forgeScene.data.buttons[0];
          const stage = {
            scene: G.state.scene,
            modalActive: !!UI.Modal.active,
            btnCount: forgeScene.data.buttons.length,
            btn0: b ? { x: b.x, y: b.y, w: b.w, h: b.h, enabled: b.enabled, text: b.text } : null,
            scrollY: forgeScene.data.scrollY
          };
          if (b) {
            Input._lastTapAt = -Infinity;
            Input.clicks = [];
            Input._pushTap({ x: b.x + b.w / 2, y: b.y + b.h / 2, t: 'click' });
            stage.queued = Input.clicks.length;
            stage.consumedByUpdate = false;
            const t0 = Date.now();
            const iv = setInterval(function() {
              stage.selectedHero = !!forgeScene.data.selectedHero;
              stage.lastFireAge = b._lastFire ? Date.now() - b._lastFire : null;
              if (!stage.consumedByUpdate && b._lastFire) {
                stage.consumedByUpdate = true;
                stage.clickFxAlive = R.clickFx.length;
                console.log('[Mythika] selftest ' + JSON.stringify(stage));
              }
              if (Date.now() - t0 > 1500 || stage.selectedHero) {
                clearInterval(iv);
                console.log('[Mythika] selftest-final ' + JSON.stringify(stage));
              }
            }, 120);
          } else {
            console.log('[Mythika] selftest ' + JSON.stringify(stage));
          }
        }, 700);
      }, 400);
      // Phase 2: re-tapping equipment's active tab must spawn the blocked
      // stone-glass FX (and never a valid tick).
      setTimeout(function() {
        gScene('equipment');
        setTimeout(function() {
          const tb = equipmentScene.data.buttons.find(function(b2) { return b2.text === 'Inventory'; });
          if (!tb) { console.log('[Mythika] selftest2 {"error":"no tab button"}'); return; }
          Input._lastTapAt = -Infinity;
          Input.clicks = [];
          const glassBefore = R.clickFx.filter(function(f2) { return f2.type === 'glass'; }).length;
          Input._pushTap({ x: tb.x + tb.w / 2, y: tb.y + tb.h / 2, t: 'click' });
          setTimeout(function() {
            const glassAfter = R.clickFx.filter(function(f2) { return f2.type === 'glass'; }).length;
            console.log('[Mythika] selftest2 ' + JSON.stringify({
              blockedOK: glassAfter > glassBefore
            }));
          }, 400);
        }, 500);
      }, 2400);
    }, 900);
  }
  gLoop(performance.now());
  // ?probe&map: boot directly into the travel map for map-specific FPS measurement
  if (G._probe && /[?&]map/.test(location.search)) {
    setTimeout(function() {
      SaveSystem.load();
      gScene('travelMap');
    }, 100);
  }
  // Boot beacon: lets the verification harness (and devtools) confirm the
  // loop actually started on this device/DPR.
  console.log('[Mythika] booted dpr=' + G.dpr);
}

function gLoop(time) {
  // Watchdog: schedule first, then isolate the frame. An exception anywhere
  // in update/render used to kill the rAF chain silently — now the error is
  // logged, surfaced once as a toast, and the game recovers. A long
  // consecutive-error streak stops the toast spam but never the loop.
  requestAnimationFrame(gLoop);
  try {
    gLoopFrame(time);
    G._errStreak = 0;
  } catch (err) {
    G._errStreak = (G._errStreak || 0) + 1;
    
    // Attempt auto-recovery via Recovery module
    let recoveryResult = { recovered: false, reason: 'unknown-pattern' };
    if (typeof Recovery !== 'undefined' && Recovery.handleSceneError) {
      recoveryResult = Recovery.handleSceneError(G.state.scene || 'unknown', err);
    }
    
    if (recoveryResult.recovered) {
      // Auto-recovery succeeded
      if (G._errStreak === 1) {
        try {
          Notify.show('Auto-recovery: ' + recoveryResult.message, 2.5, R.colors.blueLight);
        } catch (e2) {}
      }
      G._errStreak = 0; // Reset streak on successful recovery
    } else {
      // Report to ErrorReporter for centralized capture
      if (typeof ErrorReporter !== 'undefined' && ErrorReporter.capture) {
        ErrorReporter.capture(err, {
          scene: G.state.scene || 'unknown',
          userAction: 'game-loop',
          gameState: G.state,
          phase: 'game-loop'
        });
      } else if (G._errStreak <= 3 && window.console && console.error) {
        console.error('[Mythika] loop error #' + G._errStreak, err);
      }
      
      if (G._errStreak === 1 || G._errStreak === 25) {
        try {
          Notify.show('Recovered from an internal error (' + G._errStreak + ')', 2.5, R.colors.red);
        } catch (e2) {}
      }
    }
  }
}

function gLoopFrame(time) {
  // Frame timing: measure total frame time
  const frameStart = performance.now();

  G.dt = Math.min((time - G.lastTime) / 1000, 0.05);
  G.lastTime = time;
  G.frameCount++;
  G.state.totalPlayTime += G.dt;
  Notify.update(G.dt);
  if (typeof UI !== 'undefined' && UI.Feedback && UI.Feedback.updateToasts) UI.Feedback.updateToasts(G.dt);
  R.updateEffects(G.dt);
  R.updateProjectiles(G.dt);
  R.updateLevelUp(G.dt);
  R.updateClickFx(G.dt);
  if (G.state.enlightenmentTimer > 0) {
    G.state.enlightenmentTimer -= G.dt;
    if (G.state.enlightenmentTimer <= 0) {
      G.state.enlightenmentBuff = null;
      G.state.enlightenmentTimer = 0;
      G.state.xpBuff = null;
    }
  }
  Fade.update(G.dt);
  // Update lazy load error fallback if present
  if (G._lazyLoadFallback && G._lazyLoadFallback.update) {
    G._lazyLoadFallback.update(G.dt);
  }
  // Handle input for lazy load fallback (full-screen overlay captures all clicks)
  if (G._lazyLoadFallback && G._lazyLoadFallback.contains && G._lazyLoadFallback.click) {
    const tap = Input.getTap && Input.getTap();
    if (tap && G._lazyLoadFallback.contains(tap.x, tap.y)) {
      G._lazyLoadFallback.click(tap.x, tap.y);
      // Fallback handled the click, skip scene update
    } else if (tap) {
      // Put the tap back if fallback didn't handle it
      // (Input.getTap consumes the tap, so we need to re-queue it)
      // Actually, Input.getTap shifts the click, so we can't easily put it back.
      // Instead, we'll use Input.peekTap to check without consuming
    }
  }
  // Better approach: use peekTap to check without consuming
  if (G._lazyLoadFallback && G._lazyLoadFallback.contains && G._lazyLoadFallback.click) {
    const tap = Input.peekTap && Input.peekTap();
    if (tap && G._lazyLoadFallback.contains(tap.x, tap.y)) {
      // Consume the tap and handle it
      Input.getTap && Input.getTap();
      G._lazyLoadFallback.click(tap.x, tap.y);
      // Fallback handled the click, skip scene update
    } else {
      // No fallback click, proceed with normal scene update
      if (UI.Modal.active) UI.updateButtons(UI.Modal.active._buttonList, G.dt);
      if (typeof FarmSystem !== 'undefined' && FarmSystem.tick) FarmSystem.tick(G.dt);
      if (typeof WorldEvents !== 'undefined' && WorldEvents.tick) WorldEvents.tick(G.dt);
      if (G.currentScene) _updateSceneWithErrorBoundary(G.dt, G.currentScene, G.state.scene);
    }
  } else {
    // No fallback active, proceed with normal scene update
    if (UI.Modal.active) UI.updateButtons(UI.Modal.active._buttonList, G.dt);
    if (typeof FarmSystem !== 'undefined' && FarmSystem.tick) FarmSystem.tick(G.dt);
    if (typeof WorldEvents !== 'undefined' && WorldEvents.tick) WorldEvents.tick(G.dt);
    if (G.currentScene) _updateSceneWithErrorBoundary(G.dt, G.currentScene, G.state.scene);
  }

  // Measure update phase time
  const updateEnd = performance.now();
  R.perf.updateMs = updateEnd - frameStart;

  G.ctx.clearRect(0, 0, G.W, G.H);
  G.ctx.save();
  G.ctx.translate(R.shakeX, R.shakeY);
  drawBackground();
  // 3D world rendering (Phase 81)
  if (typeof Rasterizer !== 'undefined') Rasterizer.render();
  if (G.currentScene) _renderSceneWithErrorBoundary(G.ctx, G.currentScene, G.state.scene);
  G.ctx.restore();
  R.renderProjectiles(G.ctx);
  R.renderEffects(G.ctx);
  R.renderClickFx(G.ctx);
  R.renderLevelUp(G.ctx);
  R.renderEnlightenmentAura(G.ctx, G.dt);
  if (G.state.enlightenmentTimer > 0) {
    const mins = Math.floor(G.state.enlightenmentTimer / 60);
    const secs = Math.floor(G.state.enlightenmentTimer % 60);
    const timeStr = 'ENLIGHTENED ' + mins + ':' + (secs < 10 ? '0' : '') + secs;
    R.roundRect(G.ctx, G.W - 140, 4, 136, 18, 4, 'rgba(232,160,48,0.85)');
    R.textCenter(G.ctx, timeStr, G.W - 72, 16, '#0a0a1a', R.fonts.sm);
  }
  Fade.render(G.ctx);
  // Render lazy load error fallback if present (full-screen overlay)
  if (G._lazyLoadFallback && G._lazyLoadFallback.render) {
    G._lazyLoadFallback.render(G.ctx);
  }
  Notify.render(G.ctx);
  if (typeof UI !== 'undefined' && UI.Feedback && UI.Feedback.renderToasts) UI.Feedback.renderToasts(G.ctx);
  // QuickSaveFAB rendered before HUD so it stays on top of FX/fade/notifications
  // but below HUD, and is never displaced by screen shake.
  if (G.quickSaveFAB && G.quickSaveFAB.visible) {
    G.quickSaveFAB.update(G.dt);
    G.quickSaveFAB.render(G.ctx);
  }
  // HUD rendered last so it stays on top of all FX, fade, notifications and toasts,
  // and is never displaced by screen shake (shake transform was popped before this point).
  if (typeof UI !== 'undefined' && UI.HUD && !PRE_GAME_SCENES.includes(G.state.scene)) UI.HUD().render(G.ctx);
  // Auto-save indicator at top-center during gameplay scenes only
  if (GAMEPLAY_SCENES.includes(G.state.scene) && typeof R !== 'undefined' && R.renderAutoSaveIndicator) {
    R.renderAutoSaveIndicator(G.ctx);
  }
  // Input ready: dismiss the loading overlay (min 500ms, LOAD-01). Retried
  // until ready because the first gLoop frame runs synchronously in gInit
  // before main.js sets Input._ready; a one-shot frameCount===1 gate strands it.
    if (!G._loaderHideDone && Input._ready) {
      G._loaderHideDone = true;
      const minBootMs = 500;
      const bootStart = G._bootStart || 0;
      const elapsed = bootStart ? performance.now() - bootStart : 0;
      const delay = Math.max(0, minBootMs - elapsed);
      
      // Also remove the legacy CSS loading class as a fallback
      const el = document.getElementById('game-container');
      if (el && el.classList.contains('loading')) {
        el.classList.add('out');
        setTimeout(function() { el.classList.remove('loading', 'out'); }, delay);
      }
      
      // Hide the new LoadingOverlay component
      if (typeof LoadingOverlay !== 'undefined') {
        if (delay > 0) {
          setTimeout(function() { LoadingOverlay.hide(); }, delay);
        } else {
          LoadingOverlay.hide();
        }
      }
    }

  // Measure render phase time
  const renderEnd = performance.now();
  R.perf.renderMs = renderEnd - updateEnd;

  // Total frame time
  const frameEnd = performance.now();
  R.perf.frameMs = frameEnd - frameStart;

  // Rolling FPS average over 60 frames
  R.perf._frameTimes.push(R.perf.frameMs);
  if (R.perf._frameTimes.length > 60) R.perf._frameTimes.shift();
  const avgFrameMs = R.perf._frameTimes.reduce((a, b) => a + b, 0) / R.perf._frameTimes.length;
  R.perf.fps = 1000 / avgFrameMs;

  if (G._probe && time - G._fpsT >= 5000) {
    console.log('[Mythika] fps=' + Math.round((G.frameCount - G._fpsN) * 1000 / (time - G._fpsT)));
    // Also log R.perf report for ?probe diagnostics
    console.log('[Mythika] perf=' + JSON.stringify(R.perf.getReport()));
    G._fpsT = time;
    G._fpsN = G.frameCount;
  }

// Adaptive Reduce Motion (O4): two consecutive sub-30fps windows on a
// device whose player never picked a motion setting flips the toggle once
// and says so. A manual choice always wins.
if (time - G._perfT >= 5000) {
  const fps = Math.round((G.frameCount - G._perfN) * 1000 / (time - G._perfT));
  G._perfT = time;
  G._perfN = G.frameCount;
  if (!G.state.rmAutoDone && !G.state.rmUserSet && !R.reducedMotion() && G.frameCount > 60) {
    if (fps < 30) {
      G._lowStreak = (G._lowStreak || 0) + 1;
      if (G._lowStreak >= 2) {
        G.state.reduceMotion = true;
        G.state.rmAutoDone = true;
        Notify.show('Performance mode on — animations reduced', 3, R.colors.blueLight);
      }
    } else {
      G._lowStreak = 0;
    }
  }
  // Auto quality scaling check
  R.perf._checkAutoScale(fps, time);
}
// (Scheduling lives in gLoop's watchdog — do not re-schedule here.)
}

function drawBackground() {
  const ctx = G.ctx;
  let bgColor = R.colors.bg;
  let bgColor2 = R.colors.bg2;
  if (G.state.scene === 'combatScene' && G.state.currentZone) {
    bgColor = R.zoneBgColor(G.state.currentZone);
    bgColor2 = bgColor;
  }
  const grad = ctx.createLinearGradient(0, 0, 0, G.H);
  grad.addColorStop(0, bgColor);
  grad.addColorStop(0.5, bgColor2);
  grad.addColorStop(1, bgColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, G.W, G.H);
}

// Scene enter() runs build code that can throw; a dead enter must never
// leave a screen with zero buttons — log it, say so, keep the scene alive.
function safeEnter(scene, enterOptions) {
  try {
    if (scene && scene.enter) scene.enter(enterOptions);
  } catch (err) {
    // Attempt auto-recovery via Recovery module
    let recoveryResult = { recovered: false, reason: 'unknown-pattern' };
    if (typeof Recovery !== 'undefined' && Recovery.handleSceneError) {
      recoveryResult = Recovery.handleSceneError(G.state.scene || 'unknown', err);
    }
    
    if (recoveryResult.recovered) {
      // Auto-recovery succeeded
      try { Notify.show('Auto-recovery: ' + recoveryResult.message, 2.5, R.colors.blueLight); } catch (e4) {}
    } else {
      if (typeof ErrorReporter !== 'undefined' && ErrorReporter.capture) {
        ErrorReporter.capture(err, {
          scene: G.state.scene || 'unknown',
          userAction: 'scene-enter',
          gameState: G.state,
          phase: 'scene-enter'
        });
      } else if (window.console && console.error) {
        console.error('[Mythika] enter error in ' + (G.state.scene || '?'), err);
      }
      try { Notify.show('A screen failed to finish loading', 2.5, R.colors.red); } catch (e4) {}
    }
  }
}

// Error Boundary integration for scene lifecycle methods
// Each scene gets an ErrorBoundary instance that catches errors in render/update/enter/leave
// and renders a fallback UI with retry/go home options.

function _getSceneErrorBoundary(sceneName) {
  if (!G._sceneErrorBoundaries[sceneName]) {
    if (typeof UI !== 'undefined' && UI.ErrorBoundary) {
      G._sceneErrorBoundaries[sceneName] = UI.ErrorBoundary({
        children: null,
        sceneName: sceneName
      });
    }
  }
  return G._sceneErrorBoundaries[sceneName];
}

function _wrapSceneMethod(scene, methodName, sceneName, phase) {
  const originalMethod = scene[methodName];
  if (!originalMethod) return function() {};
  
  return function(...args) {
    try {
      return originalMethod.apply(scene, args);
    } catch (err) {
      const eb = _getSceneErrorBoundary(sceneName);
      if (eb) {
        const timestamp = new Date().toISOString();
        const errorData = {
          timestamp: timestamp,
          scene: sceneName,
          phase: phase,
          error: err.message,
          stack: err.stack
        };
        if (window.console && console.error) {
          console.error('[Mythika] Scene Error:', JSON.stringify(errorData, null, 2));
        }
        eb.componentDidCatch(err, { componentStack: err.stack || 'N/A' });
      } else {
        // Fallback if ErrorBoundary not available
        if (window.console && console.error) {
          console.error('[Mythika] ' + phase + ' error in ' + sceneName, err);
        }
      }
      // Re-throw to prevent silent failures in non-render paths
      if (phase !== 'render') throw err;
    }
  };
}

function _createSceneErrorWrappers(scene, sceneName) {
  if (!scene) return scene;
  
  // Wrap lifecycle methods with error boundary
  scene._ebRender = _wrapSceneMethod(scene, 'render', sceneName, 'render');
  scene._ebUpdate = _wrapSceneMethod(scene, 'update', sceneName, 'update');
  scene._ebEnter = _wrapSceneMethod(scene, 'enter', sceneName, 'enter');
  scene._ebLeave = _wrapSceneMethod(scene, 'leave', sceneName, 'leave');
  
  return scene;
}

function _renderSceneWithErrorBoundary(ctx, scene, sceneName) {
  const eb = _getSceneErrorBoundary(sceneName);
  if (!eb) {
    // No ErrorBoundary available, render directly
    if (scene && scene.render) scene.render(ctx);
    return;
  }
  
  // Update the ErrorBoundary's children to a renderer that calls the scene's render
  eb.children = {
    render: function(ctx) {
      if (scene && scene._ebRender) scene._ebRender(ctx);
      else if (scene && scene.render) scene.render(ctx);
    },
    update: function(dt) {
      if (scene && scene._ebUpdate) scene._ebUpdate(dt);
      else if (scene && scene.update) scene.update(dt);
    }
  };
  
  // Render the ErrorBoundary (it will either render the scene or the fallback)
  eb.render(ctx);
}

function _updateSceneWithErrorBoundary(dt, scene, sceneName) {
  const eb = _getSceneErrorBoundary(sceneName);
  if (!eb) {
    if (scene && scene.update) scene.update(dt);
    return;
  }
  
  if (scene && scene._ebUpdate) scene._ebUpdate(dt);
  else if (scene && scene.update) scene.update(dt);
  
  // Also update the ErrorBoundary itself (for fallback animations)
  if (eb.update) eb.update(dt);
}

function _enterSceneWithErrorBoundary(scene, sceneName, enterOptions) {
  const eb = _getSceneErrorBoundary(sceneName);
  if (!eb) {
    if (scene && scene.enter) scene.enter(enterOptions);
    return;
  }
  
  if (scene && scene._ebEnter) scene._ebEnter(enterOptions);
  else if (scene && scene.enter) scene.enter(enterOptions);
}

function _leaveSceneWithErrorBoundary(scene, sceneName) {
  if (!scene) return;
  
  if (scene._ebLeave) scene._ebLeave();
  else if (scene.leave) scene.leave();
}

// Single choke point for scene-scoped toast lifetime (LAY-05): drops stale
// toasts from BOTH toast systems on every transition. Achievement banners
// survive by design (Notify.clearScene never touches Notify.achievements;
// Feedback has no achievement concept). Clearing is idempotent, so the
// immediate path (swap here) and the deferred path (swap in Fade.update)
// each observe exactly-once clearing per transition even though both sites
// call this helper — the second clear of an already-empty queue is a no-op.
// Note: navigation.js calls Fade.toScene directly, bypassing gScene, which
// is why the Fade.update swap site must also clear.
function clearSceneToasts() {
  if (typeof Notify !== 'undefined' && Notify.clearScene) Notify.clearScene();
  try {
    if (typeof UI !== 'undefined' && UI.Feedback && UI.Feedback.clearSceneToasts) UI.Feedback.clearSceneToasts();
  } catch (e) {}
}

// Lazy scene names set for quick lookup (populated by main.js)
var LAZY_SCENE_NAMES = window.LAZY_SCENE_NAMES || new Set();

function gScene(name, fade, enterOptions) {
  // Clear stale toasts first so the redirect notice below (a transition
  // message describing the new scene) is the only toast that survives.
  clearSceneToasts();
  if (!G.scenes[name] && !LAZY_SCENE_NAMES.has(name)) { if (typeof Notify !== 'undefined') Notify.show('Destination unavailable — returning to Ashram.', 2, R.colors.red); name = G.scenes.ashram ? 'ashram' : 'title'; }
  
  // Handle lazy scene loading
  if (LAZY_SCENE_NAMES.has(name)) {
    // Lazy scene not yet loaded - load it first
    return (async function() {
      const result = await window.ensureSceneLoaded(name);
      if (result.success) {
        // Scene is now registered, proceed with normal transition
        _doSceneTransition(name, fade, enterOptions);
      } else {
        // Lazy load failed - show ErrorFallback UI with retry/go home/refresh options
        _showLazyLoadErrorFallback(result, fade, enterOptions);
      }
    })();
  }
  
  // Critical scene - proceed immediately
  _doSceneTransition(name, fade, enterOptions);
}

function _showLazyLoadErrorFallback(errorResult, fade, enterOptions) {
  const sceneName = errorResult.sceneName || 'unknown';
  const errorMessage = errorResult.errorMessage || 'Unknown error';
  const errorStack = errorResult.errorStack || '';
  
  // Create a synthetic error object for ErrorFallback
  const syntheticError = new Error(errorMessage);
  syntheticError.stack = errorStack;
  
  // Attempt auto-recovery via Recovery module
  let recoveryResult = { recovered: false, reason: 'unknown-pattern' };
  if (typeof Recovery !== 'undefined' && Recovery.handleSceneError) {
    recoveryResult = Recovery.handleSceneError(sceneName, syntheticError);
  }
  
  if (recoveryResult.recovered) {
    // Auto-recovery succeeded - show toast and retry
    if (typeof Notify !== 'undefined') {
      Notify.show('Auto-recovery: ' + recoveryResult.message, 2.5, R.colors.blueLight);
    }
    // Retry loading the same scene
    if (typeof gScene !== 'undefined') {
      gScene(sceneName, false);
    }
    return;
  }
  
  // Log structured error for ErrorReporter
  if (typeof ErrorReporter !== 'undefined' && ErrorReporter.capture) {
    ErrorReporter.capture(syntheticError, {
      scene: sceneName,
      userAction: 'scene-transition',
      gameState: G.state,
      phase: 'lazy-load'
    });
  } else {
    // Fallback logging if ErrorReporter not available
    const timestamp = new Date().toISOString();
    const errorData = {
      timestamp: timestamp,
      sceneName: sceneName,
      error: errorMessage,
      stack: errorStack,
      phase: 'lazy-load'
    };
    if (window.console && console.error) {
      console.error('[Mythika] Lazy Load Error:', JSON.stringify(errorData, null, 2));
    }
  }
  
  // Check if user previously chose "Don't ask again" for this error
  const errorKey = syntheticError.name + ':' + syntheticError.message.slice(0, 50);
  const dontAskKey = 'mythika_dont_ask_' + btoa(errorKey).replace(/[^a-zA-Z0-9]/g, '').slice(0, 32);
  const dontAsk = sessionStorage.getItem(dontAskKey) === 'true';
  
  if (dontAsk) {
    // User chose not to see this dialog - just show toast and go to ashram
    if (typeof Notify !== 'undefined') {
      Notify.show('Failed to load ' + sceneName + ' — returning to Ashram', 2.5, '#c83030');
    }
    if (!G.currentScene && G.scenes.ashram) {
      _doSceneTransition('ashram', fade, enterOptions);
    }
    return;
  }
  
  // Create RecoveryDialog for manual override
  if (typeof UI !== 'undefined' && UI.RecoveryDialog) {
    const dialog = UI.RecoveryDialog({
      error: syntheticError,
      recoveryResult: recoveryResult,
      onForceReset: function() {
        G._lazyLoadFallback = null;
        if (typeof Recovery !== 'undefined' && Recovery.forceReset) {
          Recovery.forceReset();
        }
      },
      onGoHome: function() {
        G._lazyLoadFallback = null;
        if (typeof gScene !== 'undefined') {
          gScene('ashram', false);
        }
      },
      onDismiss: function() {
        // Show ErrorFallback with retry/go home/refresh options
        G._lazyLoadFallback = UI.ErrorFallback({
          error: syntheticError,
          sceneName: sceneName,
          onRetry: function() {
            G._lazyLoadFallback = null;
            if (typeof gScene !== 'undefined') {
              gScene(sceneName, false);
            }
          },
          onGoHome: function() {
            G._lazyLoadFallback = null;
            if (typeof gScene !== 'undefined') {
              gScene('ashram', false);
            }
          },
          onRefresh: function() {
            window.location.reload();
          }
        });
      },
      onDontAskAgain: function(checked) {
        // Handled by RecoveryDialog internally via sessionStorage
      }
    });
    
    // Store fallback on G so it gets rendered and updated
    G._lazyLoadFallback = dialog;
  } else {
    // Fallback if ErrorFallback not available - show toast and go to ashram
    if (typeof Notify !== 'undefined') {
      Notify.show('Failed to load ' + sceneName + ' — returning to Ashram', 2.5, '#c83030');
    }
    if (!G.currentScene && G.scenes.ashram) {
      _doSceneTransition('ashram', fade, enterOptions);
    }
  }
}

function _doSceneTransition(name, fade, enterOptions) {
  // QuickSaveFAB visibility: hide when leaving gameplay scenes, show when entering
  const wasGameplay = G.currentScene && GAMEPLAY_SCENES.includes(G.state.scene);
  const willBeGameplay = GAMEPLAY_SCENES.includes(name);
  if (wasGameplay && !willBeGameplay && G.quickSaveFAB) {
    G.quickSaveFAB.hide();
  } else if (!wasGameplay && willBeGameplay && G.quickSaveFAB) {
    G.quickSaveFAB.show();
  }
  
  Input.clear();
  UI.Modal.clearAll();
  // Reduced motion: skip Fade veil entirely for instant scene swap.
  const rm = R.reducedMotion && R.reducedMotion();
  
  // Leave current scene with error boundary protection
  if (G.currentScene) {
    _leaveSceneWithErrorBoundary(G.currentScene, G.state.scene);
  }
  
  // Set up new scene
  G.currentScene = G.scenes[name];
  G.state.scene = name;
  
  // Wrap new scene's lifecycle methods with error boundaries
  _createSceneErrorWrappers(G.currentScene, name);
  
  // Navigation gets the shared transition veil by default; explicit false is
  // retained for debug/bootstrap flows that need an immediate scene swap.
  if (fade !== false && G.currentScene && !rm) {
    Fade.toScene(name, enterOptions);
  } else {
    _enterSceneWithErrorBoundary(G.currentScene, name, enterOptions);
  }
}

// Boot ownership lives in main.js bootGame(): it fires immediately on script
// parse and re-enters via this load safety-net (idempotent via G._booted).
// Refit is trailing-edge debounced: resize/orientation/visualViewport bursts
// schedule one fitGame 100ms after the last event (G._refitT), and fitGame
// itself skips the canvas realloc when W/H/dpr are unchanged — event bursts
// can never realloc the canvas per-event (T-42-01).
G._refitT = null;
function scheduleRefit() {
  if (G._refitT) clearTimeout(G._refitT);
  G._refitT = setTimeout(function () { G._refitT = null; fitGame(); }, 100);
}
// Stored by reference so cleanup removes exactly what was added.
G._resizeHandler = scheduleRefit;
G._orientationHandler = scheduleRefit;
window.addEventListener('resize', G._resizeHandler);
window.addEventListener('orientationchange', G._orientationHandler);
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', G._resizeHandler);
  window.visualViewport.addEventListener('scroll', G._orientationHandler);
}

G.cleanupEventListeners = function() {
  window.removeEventListener('resize', G._resizeHandler);
  window.removeEventListener('orientationchange', G._orientationHandler);
  if (window.visualViewport) {
    window.visualViewport.removeEventListener('resize', G._resizeHandler);
    window.visualViewport.removeEventListener('scroll', G._orientationHandler);
  }
  if (G._refitT) { clearTimeout(G._refitT); G._refitT = null; }
  G._resizeHandler = null;
  G._orientationHandler = null;
};

// Pagehide cleanup
document.addEventListener('pagehide', function() {
  G.cleanupEventListeners();
  if (typeof Audio !== 'undefined' && Audio.cleanup) Audio.cleanup();
  if (typeof SaveSystem !== 'undefined' && SaveSystem.stopAutoSave) SaveSystem.stopAutoSave();
  G.flushAnalytics();
});

// Analytics queue — v24.0 PWA Foundation
G.flushAnalytics = function() {
  if (!G.state || !G.state._analytics || G.state._analytics.events.length === 0) return;
  if (!navigator.onLine) return;
  var events = G.state._analytics.events.splice(0);
  var payload = JSON.stringify({ events: events, ts: Date.now() });
  if (navigator.sendBeacon) {
    navigator.sendBeacon('/api/analytics', payload);
  } else {
    fetch('/api/analytics', { method: 'POST', body: payload, keepalive: true }).catch(function() {});
  }
  G.state._analytics.lastFlush = Date.now();
};

G.enqueueAnalytics = function(eventType, data) {
  if (!G.state || !G.state._analytics) return;
  G.state._analytics.events.push({ t: eventType, d: data || {}, ts: Date.now() });
  if (G.state._analytics.events.length >= 50 && navigator.onLine) G.flushAnalytics();
};

// Flush analytics queue when back online
window.addEventListener('online', function() {
  if (typeof G !== 'undefined' && G.flushAnalytics) G.flushAnalytics();
});
