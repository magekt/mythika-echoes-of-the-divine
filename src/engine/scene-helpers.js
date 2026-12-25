// Scene helpers: shared implementations for patterns repeated across scenes.
//
// Conventions every scrollable scene follows:
//   data.staticDraws : array of draw entries built in build*(), rendered every frame
//                      by Scene.drawStatic() INSIDE the clip/translate (so they scroll
//                      with content and survive the per-frame clearRect).
//   clampScroll()    : clamps data.scrollY against data.contentHeight.
//   Modal guard      : `if (UI.Modal.active) { UI.Modal.handleInput(); return; }`
//                      at the very top of update().
(function() {

  // Render static draws recorded by a scene's build functions.
  // Entry shapes:
  //   { text:       [str, x, y, color, font] }
  //   { textCenter: [str, x, y, color, font] }
  //   { rect:  [x, y, w, h, radius, fill], stroke: [x, y, w, h, color], lw: 2 }
  Scene.drawStatic = function(ctx, draws) {
    for (const d of draws || []) {
      if (d.text) {
        R.text(ctx, d.text[0], d.text[1], d.text[2], d.text[3], d.text[4]);
      } else if (d.textCenter) {
        R.textCenter(ctx, d.textCenter[0], d.textCenter[1], d.textCenter[2], d.textCenter[3], d.textCenter[4]);
      } else if (d.rect) {
        R.roundRect(ctx, d.rect[0], d.rect[1], d.rect[2], d.rect[3], d.rect[4], d.rect[5]);
        if (d.stroke) {
          ctx.strokeStyle = d.stroke[4];
          ctx.lineWidth = d.lw || 2;
          ctx.strokeRect(d.stroke[0], d.stroke[1], d.stroke[2], d.stroke[3]);
        }
      }
    }
  };

  // Standard wheel/touch scroll handling for scenes with data.scrollY + clampScroll().
  Scene.scrollInput = function(scene) {
    const sd = Input.getScrollDelta();
    if (sd) {
      scene.data.scrollY += sd * G.SCROLL_SPEED;
      scene.clampScroll();
    }
  };

  // Right-edge scrollbar thumb for a scrolled content area.
  // minBar: minimum thumb height in px (default 16; ashram/characterCreate use 18).
  Scene.drawScrollbar = function(ctx, top, contentHeight, viewportH, scrollY, minBar) {
    if (!(contentHeight > viewportH)) return;
    const ratio = viewportH / contentHeight;
    const barH = Math.max(minBar || 16, ratio * viewportH);
    const maxTrack = viewportH - barH;
    const scrollFrac = scrollY / Math.max(1, contentHeight - viewportH);
    const barY = top + scrollFrac * maxTrack;
    R.roundRect(ctx, G.W - 5, barY, 4, barH, 2, 'rgba(232,160,48,0.4)');
  };

  // Human-readable name for an equipped-gear slot that may hold an object,
  // a legacy string, or nothing.
  Scene.gearLabel = function(slot) {
    return (slot && slot.name) || slot || 'None';
  };

  // Viewport culling for long button lists: buttons store build-time y and are
  // rendered under translate(0, -scrollY), so a button is on-screen when its
  // span intersects [scrollY, scrollY + viewportH]. Keeps huge inventories cheap.
  Scene.cullButtons = function(buttons, scrollY, viewportH) {
    const visible = [];
    for (const b of buttons) {
      if (b.y + b.h >= scrollY && b.y <= scrollY + viewportH) visible.push(b);
    }
    return visible;
  };

  // Standard top panel: background + hairline border + centered gold title.
  // Scene-specific sub-lines stay in the scene's render().
  Scene.drawHeader = function(ctx, h, title, titleY) {
    R.roundRect(ctx, 10, 6, G.W - 20, h, 8, R.colors.panel);
    ctx.strokeStyle = 'rgba(232,160,48,0.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(10.5, 6.5, G.W - 21, h - 1);
    // Bezel depth: a 1px light catches the top inner edge and a 1px shade
    // seats the bottom one — machined-panel feel with zero blur cost.
    R.rect(ctx, 12, 7, G.W - 24, 1, 'rgba(255,255,255,0.06)');
    R.rect(ctx, 12, 5 + h, G.W - 24, 1, 'rgba(0,0,0,0.35)');
    if (title) R.textCenter(ctx, title, G.W / 2, titleY || 22, R.colors.gold, R.fonts.lg);
  };

  Scene.responsive = function(viewport) {
    const w = Math.max(1, Number(viewport && viewport.width) || G.W);
    const h = Math.max(1, Number(viewport && viewport.height) || G.H);
    const shortDim = Math.min(w, h);
    const isTablet = shortDim >= 600 && shortDim <= 1024;

    let profile;
    if (w > h) {
      profile = isTablet ? 'tablet-land' : 'landscape';
    } else if (shortDim >= 600) {
      profile = 'tablet';
    } else if (w >= 800) {
      profile = 'wide-desktop';
    } else if (w >= 500) {
      profile = 'large-portrait';
    } else {
      profile = 'portrait';
    }

    // Fall back to hardcoded values when R is not available (e.g. in tests)
    const Rsp = (typeof R !== 'undefined' && R.spacing) ? R.spacing : { s: 8, m: 16, xl: 32 };

    if (profile === 'landscape' || profile === 'tablet-land') {
      return { profile, safe: { x: 14, y: Rsp.s, w: G.W - 28, h: G.H - Rsp.m }, header: { x: 14, y: 6, w: G.W - 28, h: 56 }, primary: { x: 40, y: G.H - 80, w: G.W - 80, h: 40 }, back: { x: 40, y: G.H - 34, w: G.W - 80, h: 28 } };
    }
    if (profile === 'tablet') {
      return { profile, safe: { x: 14, y: 10, w: G.W - 28, h: G.H - 20 }, header: { x: 14, y: Rsp.s, w: G.W - 28, h: 88 }, primary: { x: 40, y: G.H - 100, w: G.W - 80, h: 56 }, back: { x: 40, y: G.H - 48, w: G.W - 80, h: Rsp.xl } };
    }
    return { profile, safe: { x: 14, y: 10, w: G.W - 28, h: G.H - 20 }, header: { x: 14, y: Rsp.s, w: G.W - 28, h: 72 }, primary: { x: 40, y: G.H - 92, w: G.W - 80, h: 48 }, back: { x: 40, y: G.H - 40, w: G.W - 80, h: Rsp.xl } };
  };
  Scene.contextHeader = function(ctx, title, context, opts) {
    const box = (opts && opts.rect) || Scene.responsive().header;
    Scene.drawHeader(ctx, box.h, title, box.y + 20);
    if (context) R.textCenter(ctx, context, G.W / 2, box.y + 50, R.colors.textSecondary, R.fonts.sm);
    return box;
  };
  Scene.primaryAction = function(label, action, opts) {
    const o = opts || {}, r = o.rect || Scene.responsive().primary;
    const b = UI.MagneticBtn(r.x, r.y, r.w, r.h, label, { variant: o.variant || 'primary' });
    b.onClick = action || function() {};
    b._grammarRole = 'primary';
    return b;
  };
  Scene.recoverableState = function(opts) {
    const o = opts || {}, y = o.y || 330;
    return { kind: o.kind || 'empty', label: o.title || 'Nothing to show', hint: o.hint || 'Try another path.', ctaLabel: o.ctaLabel, ctaAction: o.ctaAction || function() {}, render: function(ctx) {
      R.textCenter(ctx, this.label, G.W / 2, y, R.colors.gold, R.fonts.md);
      R.textCenter(ctx, this.hint, G.W / 2, y + 22, R.colors.textSecondary, R.fonts.sm);
      if (this.ctaLabel) Scene.primaryAction(this.ctaLabel, this.ctaAction, { rect: { x: 70, y: y + 42, w: G.W - 140, h: 44 } }).render(ctx);
    } };
  };
  Scene.grammarState = Scene.recoverableState;

  // save + clip to the scrollable content band + translate by -scrollY.
  // Caller MUST ctx.restore() after drawing its content.
  Scene.clipContent = function(ctx, scene) {
    const top = scene.getContentTop();
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, top, G.W, scene.getContentHeight());
    ctx.clip();
    ctx.translate(0, -scene.data.scrollY);
  };

  // Standard bottom-of-list back button.
  // opts: { label: 'Back to Sanctuary', target: 'sanctuary', fade: false }
  Scene.backButton = function(y, opts) {
    const o = opts || {};
    const target = o.target || 'sanctuary';
    const btn = UI.Button(60, y, G.W - 120, 30, o.label || 'Back to Sanctuary', R.colors.btnGold);
    btn.onClick = function() {
      Scene.navigate(target, { fade: !!o.fade, enterOptions: target === 'sanctuary' ? { restoreScroll: true } : undefined });
    };
    return btn;
  };
  Scene.navigate = function(target, opts) {
    const o = opts || {}, known = target && G.scenes && G.scenes[target] ? target : 'sanctuary';
    if (target !== known && typeof Notify !== 'undefined') Notify.show('Destination unavailable — returning to Sanctuary.', 2, R.colors.red);
    gScene(known, !!o.fade, o.enterOptions);
    return known;
  };

  // ============================================================================
  // PREMIUM SCENE COMPONENTS
  // ============================================================================

  // Hero Moment - for key scenes (Ashram, Journey, Combat, CharacterCreate)
  Scene.HeroMoment = function(opts) {
    const { title, subtitle, ctaLabel, ctaAction, eyebrow, accent } = opts;
    // REV-04: construct the CTA ONCE at scene enter / first use. cx and the
    // layout y are deterministic (cx from G.W at init, y fixed by opts), so the
    // button is stable — no per-frame allocation. Position is set relative to
    // the known layout; render() only drives update(dt) + render(ctx).
    const cx = G.W/2;
    let y = 40;
    if (eyebrow) { y += 40; }
    y += 40; // display headline block
    y += 40; // subtext block
    const ctaBtn = ctaLabel ? UI.MagneticBtn(cx - 120, y, 240, 52, ctaLabel) : null;
    if (ctaBtn) {
      ctaBtn.onClick = ctaAction;
      if (ctaBtn.setTrailingIcon) ctaBtn.setTrailingIcon('arrow-right');
    }

    return {
      update: function(dt) {
        if (ctaBtn && ctaBtn.update) ctaBtn.update(dt);
      },
      render: function(ctx) {
        // Eyebrow (optional, max 1 per 3 sections) - using gold accent
        if (eyebrow) {
          R.roundRect(ctx, cx - 80, y - 80, 160, 24, 12, 'rgba(232,160,48,0.12)');
          R.textCenter(ctx, eyebrow, cx, y - 64, accent || R.colors.gold, R.fonts.sm);
        }
        // Display serif headline - using displaySm (18px PP Editorial New)
        R.textCenter(ctx, title, cx, y - 40, R.colors.textPrimary, R.fonts.displaySm);
        // Subtext (max 20 words) - using textSecondary color
        R.textCenter(ctx, subtitle, cx, y, R.colors.textSecondary, R.fonts.md);
        // Primary CTA — pre-constructed, driven per frame (no allocation).
        if (ctaBtn) ctaBtn.render(ctx);
      }
    };
  };

  // REV-02: Full-screen scene-entrance reveal. Replaces the old near-instant
  // 0.12s entrances. The returned object exposes { t, update, render } where:
  //   - `t` advances 0→1 over 0.4s (>= the 0.35s requirement).
  //   - `render(ctx, fn)` applies easePremium(t) to alpha + a 20px upward fade,
  //     then invokes fn(ctx) INSIDE the transformed context. Under reduced
  //     motion it snaps t to 1 immediately (no blur/fade).
  // Construct ONCE at scene enter / first use; call update(dt) + render(ctx,fn)
  // per frame (do not re-allocate).
  Scene.entranceReveal = function() {
    const DURATION = 400; // ms
    let t = 0;
    let done = false;
    const snap = R.reducedMotion ? R.reducedMotion() : false;
    if (snap) { t = 1; done = true; }

    return {
      get t() { return t; },
      set t(v) { t = v; },
      update: function(dt, dtReal) {
        if (done) return;
        // Prefer real elapsed time when available (dtReal in seconds); fall
        // back to dt (seconds). Advance over DURATION ms.
        const sec = (typeof dtReal === 'number' && isFinite(dtReal)) ? dtReal : dt;
        t += sec * 1000 / DURATION;
        if (t >= 1) { t = 1; done = true; }
      },
      render: function(ctx, fn) {
        const reduce = R.reducedMotion ? R.reducedMotion() : false;
        const e = R.easePremium ? R.easePremium(t) : t;
        if (!reduce) {
          ctx.save();
          ctx.globalAlpha = e;
          ctx.translate(0, 20 * (1 - e));
          ctx.filter = `blur(${(1 - e) * 8}px)`;
          if (fn) fn(ctx);
          ctx.restore();
          ctx.filter = 'none';
        } else if (fn) {
          fn(ctx);
        }
      }
    };
  };

  // Scroll Reveal Stagger - for entry animations
  Scene.ScrollReveal = function() {
    const reduce = R.reducedMotion ? R.reducedMotion() : false;
    const elements = [];
    
    return {
      register: function(el, opts = {}) {
        if (reduce) { el._revealed = true; return; }
        const { delay = 0, y = 24, blur = 8, duration = 800 } = opts;
        el._revealState = { opacity: 0, y, blur, progress: 0 };
        el._revealOpts = { delay, duration };
        elements.push(el);
      },
      update: function(dt) {
        elements.forEach(el => {
          if (el._revealed) return;
          const inView = el.y < G.H + 100 && el.y + el.h > -100;
          if (inView && !el._revealStarted) {
            el._revealStarted = true;
            el._revealStart = (typeof performance !== 'undefined' ? performance.now() : Date.now());
            // REV-03: reduced motion skips the delay entirely — mark revealed now.
            if (R.reducedMotion ? R.reducedMotion() : false) {
              el._revealed = true;
            }
          }
          // REV-03: replace setTimeout with elapsed-time state so stagger
          // delays track game-frame time and survive pauses/scene switches.
          if (el._revealStarted && !el._revealed) {
            const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
            if (now - el._revealStart >= el._revealOpts.delay * 1000) {
              el._revealed = true;
            }
          }
          if (el._revealed) {
            el._revealState.progress = Math.min(1, el._revealState.progress + dt * 1000 / el._revealOpts.duration);
            const p = el._revealState.progress;
            const ease = 1 - Math.pow(1 - p, 3);
            el._revealState.opacity = ease;
            el._revealState.y = el._revealState.y * (1 - ease);
            el._revealState.blur = el._revealState.blur * (1 - ease);
          }
        });
      },
      apply: function(ctx, el, renderFn) {
        // REV-01: save/restore must BRACKET the child content. The previous
        // implementation restored the context BEFORE the child was rendered,
        // so alpha/translate/filter never actually affected the drawn content.
        // Now the caller passes a renderFn that draws the child INSIDE the
        // transformed context, and we restore only after it completes.
        if (!el._revealState) { if (renderFn) renderFn(ctx); return; }
        ctx.save();
        ctx.globalAlpha = el._revealState.opacity;
        ctx.translate(0, el._revealState.y);
        ctx.filter = `blur(${el._revealState.blur}px)`;
        if (renderFn) renderFn(ctx);
        ctx.restore();
        ctx.filter = 'none';
      }
    };
  };

  // Fluid Island Nav Morph
  Scene.FluidNav = function() {
    const navItems = [
      { text: 'Map', scene: 'travelMap', icon: '▶' },
      { text: 'Party', scene: 'party', icon: '☺' },
      { text: 'Shop', scene: 'bazaar', icon: '⚙' },
      { text: 'Rest', scene: '', icon: '♪' },
      { text: 'More', scene: 'settings', icon: '≡' }
    ];
    
    let expanded = false;
    const spring = { rotation: 0, targetRotation: 0, stagger: [] };

    // Label mode state (per D-01): 'icon' or 'icon+label'
    // Default: 'icon' on mobile (portrait), 'icon+label' on desktop/tablet (landscape/wide)
    let currentLabelMode = (G.state.ui && G.state.ui.fluidNavLabelMode) || (G.W > G.H ? 'icon+label' : 'icon');
    
    // Long-press tracking for label mode toggle
    let pressTimers = new Map();

    // Active indicator spring (per D-02)
    let activeIndex = navItems.findIndex(item => item.scene === G.state.scene);
    if (activeIndex < 0) activeIndex = 0;
    const indicatorSpring = {
      value: activeIndex,
      velocity: 0,
      _springFn: R.spring({ stiffness: 300, damping: 30, target: activeIndex })
    };

    // ========================================================================
    // SWIPE GESTURE HINTS (per D-03)
    // ========================================================================
    const swipeHints = (G.state.ui && G.state.ui.swipeHints) || {};
    let currentScene = G.state.scene || 'travelMap';
    let hintTimeout = null;
    let hintVisible = false;
    let hintAnimProgress = 0; // for fade in/out animation

    // Scenes that have horizontal swipe navigation
    const swipeNavScenes = new Set(['travelMap', 'party', 'bazaar', 'ashram', 'settings']);

    function showHint() {
      if (!swipeNavScenes.has(currentScene)) return;
      if (swipeHints[currentScene]) return; // already shown
      hintVisible = true;
      hintAnimProgress = 0;
      hintTimeout = setTimeout(hideHint, 5000); // 5s timeout per spec
    }

    function hideHint() {
      hintVisible = false;
      if (hintTimeout) { clearTimeout(hintTimeout); hintTimeout = null; }
      swipeHints[currentScene] = true;
      if (!G.state.ui) G.state.ui = {};
      G.state.ui.swipeHints = swipeHints;
      SaveSystem.queueWrite();
    }

    // Detect swipe direction for hint dismissal
    let lastSwipe = null;

    // ========================================================================
    // UNIFIED BADGE CONSOLIDATION (per D-04)
    // ========================================================================
    // Badge priority: urgent > event > message > info
    const badgePriority = {
      urgent: { weight: 4, color: R.colors.semantic.danger, label: '!' },    // critical alerts
      event: { weight: 3, color: R.colors.semantic.gold, label: '★' },       // live events
      message: { weight: 2, color: R.colors.semantic.info, label: '✉' },    // unread messages
      info: { weight: 1, color: R.colors.semantic.info, label: '•' }         // generic
    };

    function collectBadges() {
      const badges = {};
      
      // Messages: check G.state.messages or Notify queue
      const unreadMsg = (G.state.messages && G.state.messages.filter(m => !m.read).length) || 0;
      if (unreadMsg > 0) badges.party = { type: 'message', count: unreadMsg };
      
      // Events: check G.state.worldEvents or active events
      const activeEvents = (G.state.worldEvents && G.state.worldEvents.filter(e => e.active).length) || 0;
      if (activeEvents > 0) badges.travelMap = { type: 'event', count: activeEvents };
      
      // Quest updates: check G.state.quests for new/completed. quests is a
      // dictionary keyed by quest id (QuestSystem.init), so count matching
      // values; an array shape is tolerated defensively.
      let questUpdates = 0;
      if (G.state.quests) {
        const questList = Array.isArray(G.state.quests)
          ? G.state.quests
          : Object.values(G.state.quests);
        questUpdates = questList.filter((q) => q && (q.new || q.completed)).length;
      }
      if (questUpdates > 0) badges.ashram = { type: 'info', count: questUpdates };
      
      // Cultivation/Shop updates (placeholder for future)
      
      return badges;
    }

    function computeBadgeForItem(itemIndex) {
      const item = navItems[itemIndex];
      const badges = collectBadges();
      const itemBadge = badges[item.scene];
      if (!itemBadge) return null;
      
      // Return badge config with count capped at 99
      return {
        count: Math.min(99, itemBadge.count),
        color: badgePriority[itemBadge.type].color,
        label: badgePriority[itemBadge.type].label
      };
    }

    const collapsedLayout = function() {
      const pillW = 280, pillH = 44;
      const pillX = G.W / 2 - pillW / 2;
      // Keep the floating pill clear of the bottom dock/nav strip (navBarHeight: 44)
      const pillY = G.H - pillH - 12 - 44;
      const rowW = pillW - 44;
      return {
        pillW: pillW,
        pillH: pillH,
        pillX: pillX,
        pillY: pillY,
        itemW: rowW / 4,
        rowX: pillX,
        hamburgerX: pillX + pillW - 36,
        hamburgerY: pillY + 8,
        hamburgerW: 20
      };
    };

    const expandedRowY = function(index, animated) {
      const baseY = G.H / 2 - 60 + index * 50;
      if (!animated) return baseY;
      const itemState = spring.stagger[index];
      return baseY + (itemState ? (1 - itemState.progress) * 30 : 0);
    };

    const activateItem = function(item) {
      if (item.scene === '') {
        for (const h of G.state.party) {
          h.hp = h.maxHp;
          h.mp = h.maxMp;
        }
        Notify.show('Party restored to full vitality', 2, R.colors.green);
        return;
      }
      gScene(item.scene, true);
    };

    // Toggle label mode (per D-01)
    const toggleLabelMode = function() {
      currentLabelMode = currentLabelMode === 'icon' ? 'icon+label' : 'icon';
      if (!G.state.ui) G.state.ui = {};
      G.state.ui.fluidNavLabelMode = currentLabelMode;
      SaveSystem.queueWrite(); // persist
      R.stoneHit(G.W / 2, G.H - 30); // visual feedback
    };
    
    return {
      toggle: function() {
        expanded = !expanded;
        spring.targetRotation = expanded ? 45 : 0;
        spring.stagger = navItems.map((_, i) => ({ progress: 0, delay: i * 100 }));
      },
      
      toggleLabelMode: toggleLabelMode,
      
      getLabelMode: function() { return currentLabelMode; },
      update: function(dt) {
        spring.rotation += (spring.targetRotation - spring.rotation) * Math.min(1, dt * 10);
        spring.stagger.forEach((s, i) => {
          if (expanded) {
            s.progress = Math.min(1, s.progress + dt * 1000 / 600);
          } else {
            s.progress = Math.max(0, s.progress - dt * 1000 / 300);
          }
        });
        // Clean up expired press timers
        for (const [key, timer] of pressTimers) {
          if (timer.expires < Date.now()) {
            pressTimers.delete(key);
          }
        }
        // Long-press detection for label mode toggle (per D-01)
        if (!expanded && Input.isLongPressing && Input.isLongPressing()) {
          const pos = Input.getLongPressPos();
          if (pos) {
            const layout = collapsedLayout();
            if (pos.y >= layout.pillY && pos.y <= layout.pillY + layout.pillH &&
                pos.x >= layout.rowX && pos.x < layout.rowX + layout.itemW * 4) {
              const index = Math.floor((pos.x - layout.rowX) / layout.itemW);
              if (index >= 0 && index < 4) {
                toggleLabelMode();
                // Clear long-press state to avoid repeated toggles
                Input._longPressActive = false;
              }
            }
          }
        }
        // Active indicator spring (per D-02)
        const newActiveIndex = navItems.findIndex(item => item.scene === G.state.scene);
        if (newActiveIndex >= 0 && newActiveIndex !== activeIndex) {
          activeIndex = newActiveIndex;
          indicatorSpring._springFn.target = activeIndex;
        }
        if (R.reducedMotion && R.reducedMotion()) {
          indicatorSpring.value = indicatorSpring._springFn.target;
        } else {
          R.spring.step(indicatorSpring, dt);
        }

        // ====================================================================
        // Swipe hint logic (per D-03)
        // ====================================================================
        // Detect scene change and trigger hint for new scene
        if (G.state.scene !== currentScene) {
          currentScene = G.state.scene;
          if (hintTimeout) { clearTimeout(hintTimeout); hintTimeout = null; }
          // Defer to next frame to let scene settle
          setTimeout(showHint, 100);
        }

        // Animate hint fade in/out
        if (hintVisible) {
          hintAnimProgress = Math.min(1, hintAnimProgress + dt * 1000 / 300); // 300ms fade in
        } else if (hintAnimProgress > 0) {
          hintAnimProgress = Math.max(0, hintAnimProgress - dt * 1000 / 300); // 300ms fade out
        }

        // Check for swipe to dismiss hint
        const swipe = Input.getSwipe();
        if (swipe && hintVisible) {
          hideHint();
        }
      },
      render: function(ctx) {
        if (!expanded) {
          const layout = collapsedLayout();
          const pillW = layout.pillW, pillH = layout.pillH;
          const x = layout.pillX, y = layout.pillY;
          R.roundRect(ctx, x, y, pillW, pillH, 22, 'rgba(26,26,48,0.9)');
          ctx.strokeStyle = 'rgba(232,160,48,0.2)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x+0.5, y+0.5, pillW-1, pillH-1);
          // Four primary destinations share the row; the fifth slot belongs
          // to the hamburger (it toggles the full menu, duplicating 'More',
          // whose icon used to collide with the hamburger lines). The active
          // scene's icon renders gold for wayfinding.
          const rowItems = navItems.slice(0, 4);
          rowItems.forEach((item, i) => {
            const ix = layout.rowX + layout.itemW * i + layout.itemW / 2;
            const active = G.state.scene === item.scene;
            const col = active ? R.colors.gold : R.colors.textDim;
            if (currentLabelMode === 'icon+label') {
              // Icon at y + 18, label at y + 40 (12px font)
              R.textCenter(ctx, item.icon, ix, y + 18, col, R.fonts.lg);
              R.textCenter(ctx, item.text, ix, y + 40, col, R.fonts.sm);
            } else {
              // Icon only at y + 28 (centered vertically)
              R.textCenter(ctx, item.icon, ix, y + 28, col, R.fonts.lg);
            }
            
            // Draw badge if present (per D-04)
            const badge = computeBadgeForItem(i);
            if (badge) {
              const badgeX = layout.rowX + layout.itemW * i + layout.itemW - 10;
              const badgeY = layout.pillY + 6;
              const badgeR = 8;
              ctx.fillStyle = badge.color;
              ctx.beginPath();
              ctx.arc(badgeX, badgeY, badgeR, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#fff';
              ctx.font = '10px "Geist", sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              const countText = badge.count >= 99 ? '99+' : badge.count.toString();
              ctx.fillText(countText, badgeX, badgeY + 1);
            }
          });
          // Animated active indicator (per D-02): 4px gold bar at bottom of pill
          const indicatorX = layout.rowX + indicatorSpring.value * layout.itemW;
          const indicatorY = y + pillH - 4;
          ctx.fillStyle = R.colors.gold;
          ctx.fillRect(indicatorX, indicatorY, layout.itemW, 4);
          const hx = layout.hamburgerX, hy = layout.hamburgerY;
          const lineW = layout.hamburgerW;
          ctx.strokeStyle = R.colors.gold;
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.save();
          ctx.translate(hx + lineW/2, hy + 6);
          ctx.rotate(spring.rotation * Math.PI/180);
          ctx.beginPath(); ctx.moveTo(-lineW/2, 0); ctx.lineTo(lineW/2, 0); ctx.stroke();
          ctx.restore();
          ctx.save();
          ctx.translate(hx + lineW/2, hy + 14);
          ctx.rotate(-spring.rotation * Math.PI/180);
          ctx.beginPath(); ctx.moveTo(-lineW/2, 0); ctx.lineTo(lineW/2, 0); ctx.stroke();
          ctx.restore();
          if (!expanded) {
            ctx.beginPath(); ctx.moveTo(hx, hy + 22); ctx.lineTo(hx + lineW, hy + 22); ctx.stroke();
          }
        } else {
          ctx.fillStyle = 'rgba(0,0,0,0.85)';
          ctx.fillRect(0, 0, G.W, G.H);
          navItems.forEach((item, i) => {
            const s = spring.stagger[i];
            const y = expandedRowY(i, true);
            const alpha = s.progress;
            ctx.globalAlpha = alpha;
            R.textCenter(ctx, item.icon + '  ' + item.text, G.W/2, y, R.colors.gold, R.fonts.lg);
          });
          ctx.globalAlpha = 1;
        }

        // ====================================================================
        // Swipe hint overlay (per D-03)
        // ====================================================================
        if (hintVisible || hintAnimProgress > 0) {
          const alpha = hintAnimProgress * (R.reducedMotion && R.reducedMotion() ? 1 : 1);
          if (alpha <= 0) return;
          
          ctx.save();
          ctx.globalAlpha = alpha;
          
          // Determine hint position based on scene (left or right edge)
          const isLeftEdge = ['travelMap', 'party'].includes(currentScene);
          const hintX = isLeftEdge ? 16 : G.W - 16 - 120; // right-aligned for right-edge scenes
          const hintY = G.H / 2 - 24;
          const hintW = 120;
          const hintH = 48;
          
          // Background pill
          R.roundRect(ctx, hintX, hintY, hintW, hintH, 24, R.colors.semantic.surfaceGlass);
          ctx.strokeStyle = 'rgba(232,160,48,0.3)';
          ctx.lineWidth = 1;
          ctx.strokeRect(hintX + 0.5, hintY + 0.5, hintW - 1, hintH - 1);
          
          // Arrow indicator
          const arrowX = isLeftEdge ? hintX + 20 : hintX + hintW - 20;
          const arrowY = hintY + hintH / 2;
          ctx.fillStyle = R.colors.gold;
          ctx.font = R.fonts.lg;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(isLeftEdge ? '\u2190' : '\u2192', arrowX, arrowY);
          
          // Text
          const textX = isLeftEdge ? arrowX + 20 : arrowX - 60;
          ctx.font = R.fonts.sm;
          ctx.fillStyle = R.colors.textDim;
          ctx.textAlign = isLeftEdge ? 'left' : 'right';
          ctx.fillText('Swipe to', textX, arrowY - 10);
          ctx.fillText('navigate', textX, arrowY + 10);
          
          ctx.restore();
        }
      },
      handleTap: function(x, y) {
        // Dismiss swipe hint on any tap (per D-03)
        if (hintVisible) { hideHint(); return true; }
        
        if (!expanded) {
          const layout = collapsedLayout();
          const inPillY = y >= layout.pillY && y <= layout.pillY + layout.pillH;
          const inHamburger = x >= layout.hamburgerX - 8 &&
            x <= layout.hamburgerX + layout.hamburgerW + 8 &&
            y >= layout.hamburgerY - 6 &&
            y <= layout.hamburgerY + 28;

          if (inHamburger && inPillY) {
            this.toggle();
            return true;
          }
          if (inPillY && x >= layout.rowX && x < layout.rowX + layout.itemW * 4) {
            const index = Math.floor((x - layout.rowX) / layout.itemW);
            
            // Check if tap is on badge area (top-right of item) (per D-04)
            const badge = computeBadgeForItem(index);
            if (badge) {
              const badgeX = layout.rowX + layout.itemW * index + layout.itemW - 10;
              const badgeY = layout.pillY + 6;
              const badgeR = 12; // slightly larger hit area
              const dx = x - badgeX;
              const dy = y - badgeY;
              if (dx * dx + dy * dy <= badgeR * badgeR) {
                // Badge tapped - navigate to source scene
                activateItem(navItems[index]);
                return true;
              }
            }
            
            activateItem(navItems[index]);
            return true;
          }
        } else {
          for (let i = 0; i < navItems.length; i++) {
            const itemY = expandedRowY(i, true);
            if (x >= 24 && x <= G.W - 24 && Math.abs(y - itemY) <= 22) {
              activateItem(navItems[i]);
              this.toggle();
              return true;
            }
          }
          return true;
        }
        return false;
      }
    };
  };

  // Empty State Illustrations
  Scene.EmptyState = function(opts) {
    const { type, title, hint, ctaLabel, ctaAction } = opts;
    const illustrations = {
      journey: function(ctx, cx, cy) {
        ctx.strokeStyle = 'rgba(232,160,48,0.4)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy - 20, 30, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - 15, cy - 20); ctx.lineTo(cx + 15, cy - 20);
        ctx.moveTo(cx - 10, cy - 30); ctx.lineTo(cx + 10, cy - 30);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(232,160,48,0.3)';
        ctx.beginPath();
        ctx.moveTo(cx + 25, cy - 40); ctx.lineTo(cx + 40, cy - 55);
        ctx.stroke();
      },
      beast: function(ctx, cx, cy) {
        ctx.fillStyle = 'rgba(232,160,48,0.3)';
        ctx.beginPath(); ctx.arc(cx, cy - 10, 8, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx - 10, cy - 20, 4, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + 10, cy - 20, 4, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx - 5, cy - 30, 4, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + 5, cy - 30, 4, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = 'rgba(232,160,48,0.2)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
          ctx.arc(cx, cy, 20 + i * 10, 0, Math.PI * 1.5);
        }
        ctx.stroke();
      },
      recipe: function(ctx, cx, cy) {
        ctx.strokeStyle = 'rgba(232,160,48,0.4)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx - 12, cy + 20); ctx.lineTo(cx - 12, cy - 20);
        ctx.lineTo(cx + 12, cy - 20); ctx.lineTo(cx + 12, cy + 20);
        ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy - 25, 6, 0, Math.PI*2); ctx.stroke();
        ctx.fillStyle = 'rgba(48,200,48,0.5)';
        ctx.beginPath();
        ctx.ellipse(cx, cy - 35, 6, 12, -0.3, 0, Math.PI*2); ctx.fill();
      }
    };
    
    // REV-04: construct the CTA ONCE at factory time. cx/cy derive from
    // G.W/G.H (stable at init) and type is fixed, so the button instance is
    // reusable — render() only drives update(dt) + render(ctx), no allocation.
    const cx = G.W/2, cy = G.H/2 - 40;
    const ctaBtn = ctaLabel ? UI.MagneticBtn(cx - 90, cy + 100, 180, 40, ctaLabel) : null;
    if (ctaBtn) {
      ctaBtn.onClick = ctaAction;
    }

    return {
      update: function(dt) {
        if (ctaBtn && ctaBtn.update) ctaBtn.update(dt);
      },
      render: function(ctx) {
        illustrations[type]?.(ctx, cx, cy);
        R.textCenter(ctx, title, cx, cy + 50, R.colors.gold, R.fonts.md);
        R.textCenter(ctx, hint, cx, cy + 70, R.colors.textDim, R.fonts.sm);
        if (ctaBtn) ctaBtn.render(ctx);
      }
    };
  };

  // Toast lane: reserved space where notification toasts and guidance render.
  // Both viewports: portrait 400x720 (logical) and landscape 720x400 (logical).
  // Returns { x, y, w, h } in logical coordinates.
  Scene.toastLane = function() {
    // Bottom 120px: y:600-720 in portrait (400x720)
    // Landscape: y:(G.H - 120) to G.H
    const laneHeight = 120;
    const laneY = G.H - laneHeight;
    return {
      x: 0,
      y: laneY,
      w: G.W,
      h: laneHeight
    };
  };

})();
