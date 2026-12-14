const zoneExplorationScene = Scene.create({
  name: 'zoneExploration',
  data: {
    zoneId: null,
    zone: null,
    exploring: true,
    encounterTimer: 0,
    totalEncounterTimer: 0,
    progressGained: 0,
    log: [],
    buttons: [],
    state: 'exploring',
    zoneComplete: false,
    scrollY: 0,
    contentHeight: 0,
    _bgAlpha: 0,

    // New: encounter state
    currentEnemy: null,
    enemyHpPct: 0,
    lootItems: []
  },

  enter: function() {
    this.data.layout = Scene.responsive();
    if (typeof ZoneRewardSystem !== 'undefined') ZoneRewardSystem.normalize();
    this.data.zoneId = G.state.currentZone;
    this.data.zone = ZONES[this.data.zoneId];
    // Reset kill count for new zone entry (Phase 77: guaranteed first-kill drops)
    if (!G.state.zoneKillCount) G.state.zoneKillCount = {};
    G.state.zoneKillCount[this.data.zoneId] = 0;
    // Defensive: a stale/missing currentZone must not crash the scene.
    if (!this.data.zone) {
      Notify.show('No zone selected — returning to the map.', 2, R.colors.red);
      if (typeof UI !== 'undefined' && UI.Feedback) UI.Feedback.Toast('No zone selected — returning to the map.', { color: R.colors.danger, icon: '🔒' });
      gScene('travelMap', true);
      return;
    }
    if (!ZoneAccess.status(this.data.zoneId).allowed) {
      Notify.show('This zone is still locked.', 2, R.colors.warning);
      if (typeof UI !== 'undefined' && UI.Feedback) UI.Feedback.Toast('This zone is still locked.', { color: R.colors.danger, icon: '🔒' });
      gScene('travelMap', true);
      return;
    }
    this.data.exploring = true;
    this.data.encounterTimer = 2 + Math.random() * 2;
    this.data.totalEncounterTimer = this.data.encounterTimer;
    this.data.progressGained = 0;
    this.data.log = ['Entering ' + this.data.zone.name + '...'];
    this.data.state = 'exploring';
    // Onboarding integration for first combat
    if (G.state.onboarding && !G.state.onboarding.firstCombatTriggered) {
      OnboardingSystem.currentScene = 'firstCombat';
      OnboardingSystem.currentHintIndex = 0;
    }
    // Check for scripted first battle in Aryavarta
    if (!G.state.tourSeen?.firstBattle && this.data.zoneId === 'aryavarta') {
      this.triggerFirstBattle();
      return;
    }
    TourSystem.start('firstBattle');
    this.data.zoneComplete = (G.state.zoneProgress[this.data.zoneId] || 0) >= 100;
    this.data.scrollY = 0;
    this.data.currentEnemy = null;
    this.data.enemyHpPct = 0;
    this.data.lootItems = [];
    this.data._bgAlpha = 0;
    // Register zone background slot
    R.Backgrounds.registerSlot('zone:' + this.data.zoneId);
    // Initialize 3D raycaster for this zone
    if (typeof Rasterizer !== 'undefined' && this.data.zone.map) {
      Rasterizer.init(G.ctx, G.W, G.H);
      const r3d = this.data.zone.render3d || {};
      Rasterizer.setMap(this.data.zone.map, r3d.floorColor, r3d.ceilingColor);
      // Set player position in center of map
      const mapW = this.data.zone.map[0].length;
      const mapH = this.data.zone.map.length;
      Rasterizer.setPlayer(mapW / 2, mapH / 2, 0);
    }
    // Use boss arena map when in boss fight (MAP-02)
    if (G.state.isBossFight && typeof MapGenerator !== 'undefined' && this.data.zone) {
      const bossMap = MapGenerator.generateBossArena(this.data.zoneId);
      if (bossMap) {
        const r3d = this.data.zone.render3d || {};
        Rasterizer.setMap(bossMap, r3d.floorColor, r3d.ceilingColor);
        const mW = bossMap[0].length;
        const mH = bossMap.length;
        Rasterizer.setPlayer(mW / 2, mH / 2, 0);
        if (typeof PositioningSystem !== 'undefined') {
          PositioningSystem.initZoneCover(this.data.zoneId, bossMap);
        }
      }
    }
    // Initialize fog of war (LOS-04)
    if (typeof FogOfWar !== 'undefined' && this.data.zone.map) {
      const mapW = this.data.zone.map[0].length;
      const mapH = this.data.zone.map.length;
      FogOfWar.init(this.data.zoneId, mapW, mapH);
      // Restore explored state from save if available
      if (G.state.fogOfWar && G.state.fogOfWar[this.data.zoneId]) {
        FogOfWar.deserialize(G.state.fogOfWar);
      }
    }
    // Restore stealth state (INT-01)
    if (typeof StealthSystem !== 'undefined' && G.state.stealth) {
      StealthSystem.deserialize(G.state.stealth);
    }
    // Restore enemy AI memory (INT-01)
    if (typeof EnemyAI !== 'undefined' && G.state.enemyAI && G.state.enemyAI[this.data.zoneId]) {
      EnemyAI.deserialize(G.state.enemyAI[this.data.zoneId]);
    }
    // Restore map elements (INT-01)
    if (typeof MapGenerator !== 'undefined' && G.state.mapElements) {
      MapGenerator.deserialize({ elements: G.state.mapElements });
    }
    // Initialize positioning cover data (POS-01)
    // Initialize positioning cover data (POS-01)
    if (typeof PositioningSystem !== 'undefined' && this.data.zone.map) {
      PositioningSystem.initZoneCover(this.data.zoneId, this.data.zone.map);
    }
    this.buildButtons();
  },

  leave: function() {
    this.data.buttons = [];
    this.data.log = [];
    this.data.zone = null;
    this.data.zoneId = null;
    this.data.currentEnemy = null;
    this.data.enemyHpPct = 0;
    this.data.lootItems = [];
  },

  getContentTop: function() { return 134; },
  getContentHeight: function() { return G.H - this.getContentTop(); },

  clampScroll: function() {
    const ch = this.data.contentHeight;
    const vh = this.getContentHeight();
    const maxScroll = Math.max(0, ch - vh);
    if (this.data.scrollY > maxScroll) this.data.scrollY = maxScroll;
    if (this.data.scrollY < 0) this.data.scrollY = 0;
  },

  // ── Build the full zone exploration UI ──────────────────────────
  updateButtonStates: function() {
    // Update action button enabled states based on encounter state
    const hasEnemy = this.data.currentEnemy !== null;
    for (const btn of this.data.buttons) {
      if (btn._isActionButton) {
        btn.enabled = hasEnemy;
      }
    }
  },

  buildButtons: function() {
    this.data.buttons = [];
    this.data.scrollY = 0;

    // --- Zone Info Header (26px height, panel bg, accent label) ---
    // Design: 26px height, R.colors.panel bg, accent color label
    const hh = 26;
    const hdr = UI.Button(14, 134, G.W - 28, hh, '', 'transparent');
    hdr._label = this.data.zone.name;
    hdr._description = this.data.zone.desc;
    hdr._color = R.colors.gold;
    hdr.render = function(ctx) {
      R.roundRect(ctx, this.x, this.y, this.w, this.h, R.radius.m, R.colors.panel);
      R.textCenter(ctx, this._label, this.x + this.w / 2, this.y + this.h / 2 + 4, this._color, R.fonts.sm);
      // Description line below label
      R.textCenter(ctx, this._description, this.x + this.w / 2, this.y + this.h - 4, R.colors.textDim, R.fonts.xs);
    };
    this.data.buttons.push(hdr);

    // --- Encounter Panel (card: 86px height, R.radius.m, 8px gap, R.colors.surface) ---
    // Design: Cards 86px height, 8px gap, 14px margin, R.radius.m (8px)
    const encY = this.getContentTop() + hh + 14;  // 134 + 26 + 14 = 174
    const encCard = UI.Button(14, encY, G.W - 28, 86, '', 'transparent');
    encCard._currentEnemy = this.data.currentEnemy;
    encCard._enemyHpPct = this.data.enemyHpPct;
    encCard.render = function(ctx) {
      const bx = this.x, by = this.y, bw = this.w, bh = this.h;
      R.roundRect(ctx, bx, by, bw, bh, R.radius.m, R.colors.surface);
      ctx.strokeStyle = R.colors.borderHairline;
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);

      // Enemy name / sprite area
      if (this._currentEnemy) {
        const enemy = this._currentEnemy;
        // Enemy name
        R.textCenter(ctx, enemy.name, bx + bw / 2, by + 22, R.colors.gold, R.fonts.md);
        // HP bar: 8px height, accentMuted track, borderFocus fill
        const hpBarY = by + 44;
        R.roundRect(ctx, bx + 12, hpBarY, bw - 24, 8, R.radius.s, R.colors.accentMuted);
        const fillW = (bw - 24) * Math.max(0, Math.min(1, this._enemyHpPct));
        if (fillW > 0) {
          R.roundRect(ctx, bx + 12, hpBarY, fillW, 8, R.radius.s, R.colors.borderFocus);
        }
        R.textCenter(ctx, Math.floor(enemy.hp) + '/' + enemy.maxHp, bx + bw / 2, hpBarY + 12, R.colors.white, R.fonts.xs);
      } else {
        R.textCenter(ctx, 'No encounter', bx + bw / 2, by + 22, R.colors.textDim, R.fonts.sm);
      }
    };
    this.data.buttons.push(encCard);

    // --- Action Buttons (Attack, Skill, Flee - 44px+ height, BtnGold for primary) ---
    // Design: minimum 38px height for primary actions, 44×44 touch targets
    // Using 44px to satisfy both the 38px minimum and 44×44 touch target rule
    const btnY = encY + 86 + 14;  // 174 + 86 + 14 = 274
    // 3 buttons across with 8px gap, total width = G.W - 28(margin) - 8(gap) = G.W - 36
    // Each button width: (G.W - 36 - 8) / 3 = (G.W - 44) / 3 for spacing, or just divide evenly
    // Using the pattern: buttons start at 14px margin, then space evenly
    const btnGroupWidth = G.W - 28 - 8;  // 28px side margins, 8px gap between 3 buttons
    const btnW = Math.floor(btnGroupWidth / 3);  // equal width, will have slight gap if not perfect
    const btnGap = (btnGroupWidth - 3 * btnW) / 4;  // 4 gaps: left of first, between, between, right of last

    // Attack button - primary, BtnGold
    const attackBtn = UI.BtnGold(14 + btnGap, btnY, btnW, 44, 'Attack');
    attackBtn._isActionButton = true;
    attackBtn.enabled = !!this.data.currentEnemy;
    attackBtn.onClick = function() {
      zoneExplorationScene.triggerEncounter();
    };
    this.data.buttons.push(attackBtn);

    // Skill button
    const skillBtn = UI.Button(14 + btnGap + btnW + btnGap, btnY, btnW, 44, 'Skill');
    skillBtn._isActionButton = true;
    skillBtn.enabled = !!this.data.currentEnemy;
    skillBtn.onClick = function() {
      Notify.show('Skill selection coming soon', 2, R.colors.blueLight);
    };
    this.data.buttons.push(skillBtn);

    // Flee button
    const fleeBtn = UI.Button(14 + btnGap + 2 * (btnW + btnGap), btnY, btnW, 44, 'Flee');
    fleeBtn._isActionButton = true;
    fleeBtn.enabled = !!this.data.currentEnemy;
    fleeBtn.onClick = function() {
      gScene('travelMap', true);
    };
    this.data.buttons.push(fleeBtn);

    // --- Drop/Loot Display (cards, 86px height, if any items found) ---
    // Design: Cards 86px height, 8px gap, 14px margin, R.radius.m (8px)
    const lootY = btnY + 44 + 14;  // 274 + 44 + 14 = 332
    if (this.data.lootItems && this.data.lootItems.length > 0) {
      const gridCols = 3;
      const gridGap = 8;
      const mx = 14;  // 14px margin each side
      const cw = (G.W - mx * 2 - gridGap * (gridCols - 1)) / gridCols;
      const ch = 86;  // loot card height matches card design rule

      let idx = 0;
      for (const item of this.data.lootItems) {
        const c = idx % gridCols;
        const r = Math.floor(idx / gridCols);
        const bx = mx + c * (cw + gridGap);
        const by = lootY + r * (ch + gridGap);

        const btn = UI.Button(bx, by, cw, ch, '', 'transparent');
        btn._item = item;
        btn.render = function(ctx) {
          R.roundRect(ctx, this.x, this.y, this.w, this.h, R.radius.m, R.colors.surface);
          ctx.strokeStyle = R.colors.semantic.borderHairline;
          ctx.lineWidth = 1;
          ctx.strokeRect(this.x + 0.5, this.y + 0.5, this.w - 1, this.h - 1);
          // Item icon
          const icon = item.icon || '?';
          R.textCenter(ctx, icon, this.x + this.w / 2, this.y + 28, R.colors.gold, R.fonts.xl);
          // Item name
          R.textCenter(ctx, item.name || 'Unknown', this.x + this.w / 2, this.y + this.h - 12, R.colors.textDim, R.fonts.sm);
        };
        btn.onClick = function() {
          // TODO: show item details
        };
        this.data.buttons.push(btn);
        idx++;
      }
      // Advance y past the loot grid
      const lootRows = Math.ceil(this.data.lootItems.length / gridCols);
      lootY += lootRows * (ch + gridGap) + 10;
    }

    // --- Log History (scrollable) ---
    // Log entries added as buttons; Scene.cullButtons + clipContent handles scrolling
    const logY = (this.data.lootItems && this.data.lootItems.length > 0)
      ? (lootY + 86 + 14)  // after loot grid if present
      : (btnY + 44 + 14);  // after action buttons if no loot
    let y = logY;

      const logSlice = this.data.log.slice(-6);
      for (const msg of logSlice) {
        const logBtn = UI.Button(14, y, G.W - 28, 18, '', 'transparent', null, null, 15);
        logBtn._logMsg = msg;
        logBtn.render = function(ctx) {
          ctx.fillStyle = R.colors.semantic.overlayMuted;
          R.roundRect(ctx, this.x, this.y, this.w, this.h, 3, ctx.fillStyle);
          R.textCenter(ctx, this._logMsg, this.x + this.w / 2, this.y + 11, R.colors.textPrimary, R.fonts.sm);
        };
        this.data.buttons.push(logBtn);
        y += 20;
      }

    // --- Back/Leave button (standard back button pattern) ---
    // Design: standard back button, 44px height minimum
    const backY = y + 8;
    const backBtn = UI.Button(14, backY, G.W - 28, 44, 'Back to Map');
    backBtn.onClick = function() { gScene('travelMap', true); };
    this.data.buttons.push(backBtn);
    y += 44 + 6;  // 44px button + 6px gap

    this.data.contentHeight = y;
  },

  checkZoneComplete: function() {
    const pct = G.state.zoneProgress[this.data.zoneId] || 0;
    if (pct >= 100 && !this.data.zoneComplete) {
      this.data.zoneComplete = true;
      this.data.log.push('Zone fully explored!');
    }
  },

  triggerEncounter: function() {
    const playerLvl = G.state.player ? G.state.player.level : 1;
    let enemy = getZoneEnemy(this.data.zoneId, playerLvl);
    let pctGain = 5 + Math.floor(Math.random() * 15);
    let isMiniBoss = false;

    Progression.applyDifficulty([enemy]);

    if (Math.random() < 0.25 && !G.state.isBossFight) {
      enemy = Progression.createEliteVariant(enemy);
      pctGain = Math.floor(pctGain * 1.5);
      isMiniBoss = true;
      this.data.log.push('A formidable ' + enemy.name + ' appears!');
    }

    this.data.progressGained = pctGain;
    if (typeof ZoneRewardSystem !== 'undefined') {
      ZoneRewardSystem.beginPending(this.data.zoneId, pctGain);
    }
    G.state.currentEnemies = [enemy];
    G.state.isBossFight = false;
    G.state.returnToExploration = true;
    this.data.currentEnemy = enemy;
    this.data.enemyHpPct = enemy.hp / enemy.maxHp * 100;
    this.updateButtonStates();
    gScene('combatScene');
  },

  triggerFirstBattle: function() {
    // Create scripted Bandit encounter with tuned stats: HP 30, damage 8-12 (str 10)
    const firstBattleEnemy = createEnemyState('bandit', 1, 1, true);
    // Override with first battle stats
    firstBattleEnemy.hp = 30;
    firstBattleEnemy.maxHp = 30;
    firstBattleEnemy.str = 10;

    this.data.log.push('A Bandit blocks your path!');
    this.data.progressGained = 5; // Small progress for first battle
    G.state.currentEnemies = [firstBattleEnemy];
    G.state.isBossFight = false;
    G.state.returnToExploration = true;
    this.data.currentEnemy = firstBattleEnemy;
    this.data.enemyHpPct = 100;
    this.updateButtonStates();
    TourSystem.start('firstBattle');
    gScene('combatScene');
  },

  update: function(dt) {
    if (TourSystem.isActive()) {
      const wasFirstBattle = TourSystem.active === 'firstBattle';
      const tap = Input.peekTap();
      if (tap) {
        Input.getTap();
        TourSystem.advance();
        if (!TourSystem.isActive() && wasFirstBattle && G.state.onboarding) {
          // First battle tour completed
          G.state.onboarding.firstCombatTriggered = true;
          G.state.onboarding.onboardingComplete = true;
          OnboardingSystem.advance('firstCombat');
        }
      }
      UI.updateButtons(this.data.buttons, dt);
      return;
    }
    if (!this.data.zone) return;
    if (this.data.state === 'exploring' && !this.data.zoneComplete) {
      this.data.encounterTimer -= dt;
      if (this.data.encounterTimer <= 0) {
        // Narrative encounter roll — replaces one enemy slot if eligible
        const narrId = (typeof EncounterTrigger !== 'undefined' && EncounterTrigger.rollZone) ? EncounterTrigger.rollZone(this.data.zoneId) : null;
        if (narrId) {
          this.data.log.push('Something stirs in the ' + (this.data.zone ? this.data.zone.name : 'wilds') + '...');
          // Living Zones tease (Phase 28): standard encounters hint at deeper
          // bonds; variant (lz_) rolls need no tease. Toast only, never blocks.
          try {
            if (typeof narrId === 'string' && narrId.indexOf('lz_') !== 0
              && typeof LivingZones !== 'undefined' && LivingZones && typeof LivingZones.teaseFor === 'function') {
              const tease = LivingZones.teaseFor(this.data.zoneId);
              if (typeof tease === 'string' && tease.length > 0) {
                if (typeof Notify !== 'undefined' && Notify && typeof Notify.show === 'function') {
                  Notify.show(tease, 4);
                } else if (typeof UI !== 'undefined' && UI && UI.Feedback && typeof UI.Feedback.Toast === 'function') {
                  UI.Feedback.Toast(tease, { icon: '💬', duration: 4 });
                }
              }
            }
          } catch (e) {}
          gScene('encounterScene', true, { encounterId: narrId, origin: 'zoneExploration' });
          this.data.encounterTimer = 2 + Math.random() * 2;
          this.data.totalEncounterTimer = this.data.encounterTimer;
          return;
        }
        this.data.log.push('An enemy appears!');
        this.triggerEncounter();
        this.data.encounterTimer = 2 + Math.random() * 2;
        this.data.totalEncounterTimer = this.data.encounterTimer;
      }
    }
    // Sync camera from 3D raycaster to save state
    if (typeof Rasterizer !== 'undefined' && Rasterizer.getPlayer) {
      const p = Rasterizer.getPlayer();
      if (G.state.camera) {
        G.state.camera.x = p.x;
        G.state.camera.y = p.y;
        G.state.camera.angle = p.angle;
      }
      // Update fog of war vision (LOS-04)
      if (typeof FogOfWar !== 'undefined' && this.data.zone.map) {
        const mapW = this.data.zone.map[0].length;
        const mapH = this.data.zone.map.length;
        FogOfWar.updateVision(this.data.zoneId, p.x, p.y, p.angle, mapW, mapH, 8);
        // Save fog of war state
        if (!G.state.fogOfWar) G.state.fogOfWar = {};
        G.state.fogOfWar[this.data.zoneId] = FogOfWar.serialize()[this.data.zoneId];
      }
      // Sync stealth state (INT-01)
      if (typeof StealthSystem !== 'undefined' && G.state.stealth) {
        G.state.stealth = StealthSystem.serialize();
      }
      // Sync enemy AI memory (INT-01)
      if (typeof EnemyAI !== 'undefined') {
        if (!G.state.enemyAI) G.state.enemyAI = {};
        G.state.enemyAI[this.data.zoneId] = EnemyAI.serialize ? EnemyAI.serialize() : {};
      }
      // Sync map elements (INT-01)
      if (typeof MapGenerator !== 'undefined') {
        const mapData = MapGenerator.serialize();
        if (mapData && mapData.elements) {
          if (!G.state.mapElements) G.state.mapElements = {};
          G.state.mapElements = mapData.elements;
        }
      }
    }
    Scene.scrollInput(this);
    UI.updateButtons(this.data.buttons, dt);
    UI.handleButtons(this.data.buttons, -this.data.scrollY);
  },

  render: function(ctx) {
    if (!this.data.zone) return;

    // Render 3D world first (before 2D UI)
    const reducedMotion = (typeof R !== 'undefined' && R.reducedMotion && R.reducedMotion()) || (G.state && G.state.reduceMotion);
    if (!reducedMotion && typeof Rasterizer !== 'undefined') {
      Rasterizer.render();
    }

    // Render enemy AI vision overlay (INT-03: AI awareness visible on minimap)
    if (!reducedMotion && typeof EnemyAI !== 'undefined' && !R.reducedMotion) {
      // AI position markers are shown on the minimap — handled by minimap rendering below
    }

    // Render background first (behind everything)
    const bgAlpha = this.data._bgAlpha < 1 ? Math.min(1, this.data._bgAlpha + (G.dt || 0.016) * 2) : 1;
    this.data._bgAlpha = bgAlpha;
    R.Backgrounds.renderBackground(ctx, 'zone:' + this.data.zoneId, bgAlpha);

    // Render journey moment in side gutter
    R.Backgrounds.renderCharacterMoment(ctx, 'zone:' + this.data.zoneId, G.W - 80, 150, 60, 100, bgAlpha * 0.3);

    Scene.drawHeader(ctx, 122, this.data.zone.name, 24);

    // Exploration progress bar
    const pct = G.state.zoneProgress[this.data.zoneId] || 0;
    const pb = UI.ProgressBar(40, 56, G.W - 80, 12, R.colors.gold, R.colors.borderHairline);
    pb.setProgress(pct, 100);
    pb.text = '';
    pb.render(ctx);
    R.textCenter(ctx, 'Exploration: ' + pct + '%', G.W / 2, 74, R.colors.text, R.fonts.sm);

    if (this.data.zoneComplete) {
      R.textCenter(ctx, '\u2713 Zone Complete!', G.W / 2, 94, R.colors.green, R.fonts.md);
      R.textCenter(ctx, 'All mysteries unveiled', G.W / 2, 112, R.colors.textDim, R.fonts.sm);
    } else {
      const frac = Math.max(0, Math.min(1, this.data.encounterTimer / this.data.totalEncounterTimer));
      R.roundRect(ctx, 40, 88, G.W - 80, 6, 3, R.colors.accentMuted);
      R.roundRect(ctx, 40, 88, (G.W - 80) * frac, 6, 3, R.colors.borderFocus);
      R.textCenter(ctx, 'Next encounter: ' + this.data.encounterTimer.toFixed(1) + 's', G.W / 2, 104, R.colors.textDim, R.fonts.sm);
      R.textCenter(ctx, 'Exploring ' + this.data.zone.name + '...', G.W / 2, 118, R.colors.text, R.fonts.sm);
    }

    // Minimap with fog of war (LOS-03, LOS-04)
    if (typeof FogOfWar !== 'undefined' && this.data.zone.map) {
      const mapW = this.data.zone.map[0].length;
      const mapH = this.data.zone.map.length;
      const tileSize = 4;
      const mapWidth = mapW * tileSize;
      const mapHeight = mapH * tileSize;
      const offsetX = G.W - mapWidth - 10;
      const offsetY = 90;

      // Map background
      ctx.fillStyle = R.colors.bg;
      ctx.globalAlpha = 0.8;
      R.roundRect(ctx, offsetX - 2, offsetY - 2, mapWidth + 4, mapHeight + 4, 4, ctx.fillStyle);
      ctx.globalAlpha = 1;

      // Render explored map using MapGenerator (MAP-05)
      if (typeof MapGenerator !== 'undefined') {
        const explored = FogOfWar.explored[this.data.zoneId];
        MapGenerator.renderMinimap(ctx, this.data.zoneId, this.data.zone.map, explored, tileSize, offsetX, offsetY);
      } else {
        // Fallback: direct fog of war rendering
        FogOfWar.renderExploredMap(ctx, this.data.zoneId, mapW, mapH, tileSize, offsetX, offsetY);
      }

      // Render vision cone
      FogOfWar.renderVisionCone(ctx, mapW, mapH, tileSize, offsetX, offsetY);

      // Player position
      if (typeof Rasterizer !== 'undefined' && Rasterizer.getPlayer) {
        const p = Rasterizer.getPlayer();
        ctx.fillStyle = R.colors.gold;
        ctx.beginPath();
        ctx.arc(offsetX + p.x * tileSize, offsetY + p.y * tileSize, 3, 0, Math.PI * 2);
        ctx.fill();
        // Facing direction
        ctx.strokeStyle = R.colors.gold;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(offsetX + p.x * tileSize, offsetY + p.y * tileSize);
        ctx.lineTo(
          offsetX + (p.x + Math.cos(p.angle) * 2) * tileSize,
          offsetY + (p.y + Math.sin(p.angle) * 2) * tileSize
        );
        ctx.stroke();
      }
    }

    // Clip content for scrollable UI
    const top = this.getContentTop();
    Scene.clipContent(ctx, this);

    let ly = top + 4;

    // Log entries rendered as static text in the clip region
    const logSlice = this.data.log.slice(-6);
    for (const msg of logSlice) {
      ctx.fillStyle = R.colors.semantic.overlayMuted;
      R.roundRect(ctx, 12, ly - 1, G.W - 24, 16, 3, ctx.fillStyle);
      R.textCenter(ctx, msg, G.W / 2, ly + 11, R.colors.textPrimary, R.fonts.sm);
      ly += 18;
    }

    // Render visible buttons (culling handles scroll)
    const vis = Scene.cullButtons(this.data.buttons, this.data.scrollY, this.getContentHeight());
    for (const b of vis) b.render(ctx);

    ctx.restore();

    Scene.drawScrollbar(ctx, top, this.data.contentHeight, this.getContentHeight(), this.data.scrollY, 18);
    if (typeof TourSystem !== 'undefined') TourSystem.render(ctx);
  }
});
