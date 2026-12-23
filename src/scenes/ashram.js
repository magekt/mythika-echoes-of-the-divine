const ashramScene = Scene.create({
  name: 'ashram',
  data: {
    buttons: [],
    infoText: '',
    popup: null,
    scrollY: 0,
    contentHeight: 0,
    _bgAlpha: 0,
    // Progression tree data
    progressionNodes: [],
    progressionLines: [],
    selectedNode: null,
    treeVisible: true,
    unlockTooltip: null,
    rateTooltip: null
  },

  // Helper: Compute rate breakdown for tooltip
  getRateBreakdown: function() {
    const cultTotal = CultivationSystem.getCultivationPerSecond();
    const pranaTotal = CultivationSystem.getPranaPerSecond();
    
    // Base rates (ashram level 1)
    const cultBase = 0.05;
    const pranaBase = 0.5;
    
    // Building bonuses (ashram level - 1) * per level
    const ashramLv = G.state.ashramLevel || 1;
    const cultBuildings = Math.max(0, (ashramLv - 1) * 0.05);
    const pranaBuildings = Math.max(0, (ashramLv - 1) * 0.5);
    
    // Accessory bonuses
    const hero = (G.state.party || [])[0];
    const accMag = hero && hero.accessoryEquipped && hero.accessoryEquipped.mag ? hero.accessoryEquipped.mag : 0;
    const cultBonuses = accMag * 0.5;
    const pranaBonuses = accMag * 0.3;
    
    // Spirit beast bonuses
    const activeBeast = (G.state.spiritBeasts || []).find(b => b.id === G.state.activeBeast);
    const beastCult = activeBeast ? activeBeast.level * 0.1 : 0;
    const beastPrana = activeBeast ? activeBeast.level * 0.05 : 0;
    
    return {
      cultivation: {
        total: cultTotal,
        base: cultBase,
        buildings: cultBuildings,
        bonuses: cultBonuses + beastCult
      },
      prana: {
        total: pranaTotal,
        base: pranaBase,
        buildings: pranaBuildings,
        bonuses: pranaBonuses + beastPrana
      }
    };
  },

  // Compute incremental progress for a menu item. Returns {cur, target, pct, label}
  // or null when the item has no meaningful progress metric.
  getItemProgress: function(item) {
    const s = G.state;
    const party = s.party || [];
    const hero = party[0];
    const inventory = s.inventory || [];
    const beasts = s.spiritBeasts || [];
    const zoneProgress = s.zoneProgress || {};
    const flags = s.flags || {};

    switch (item.text) {
      case 'Travel': {
        let maxPct = 0;
        for (const zid of Object.keys(ZONES)) {
          const pct = zoneProgress[zid] || 0;
          if (pct > maxPct) maxPct = pct;
        }
        return { cur: maxPct, target: 100, pct: maxPct / 100, label: maxPct + '% zones' };
      }
      case 'Party': {
        const sp = hero && hero.skillPoints ? hero.skillPoints : 0;
        return { cur: sp, target: 5, pct: Math.min(1, sp / 5), label: sp + ' skill pts' };
      }
      case 'Cultivate': {
        const rate = CultivationSystem.getCultivationPerSecond();
        return { cur: rate, target: 1, pct: Math.min(1, rate), label: '+' + rate.toFixed(2) + '/hr' };
      }
      case 'Alchemy': {
        const total = (typeof ALCHEMY_RECIPES !== 'undefined' ? ALCHEMY_RECIPES.length : 0);
        const known = (s.alchemyRecipes || []).length;
        return { cur: known, target: total, pct: total > 0 ? known / total : 0, label: known + '/' + total };
      }
      case 'Forge': {
        const equipped = (hero ? (hero.weaponEquipped ? 1 : 0) + (hero.armorEquipped ? 1 : 0) + (hero.accessoryEquipped ? 1 : 0) : 0);
        return { cur: equipped, target: 3, pct: equipped / 3, label: equipped + '/3 slots' };
      }
      case 'Beasts': {
        const active = beasts.find(b => b.id === s.activeBeast);
        const lvl = active ? active.level : 0;
        return { cur: lvl, target: 10, pct: lvl / 10, label: 'Lv.' + lvl };
      }
      case 'Farm': {
        const plots = s.farmPlots || [];
        const ready = plots.filter(p => p.ready).length;
        return { cur: ready, target: plots.length, pct: plots.length > 0 ? ready / plots.length : 0, label: ready + ' ready' };
      }
      case 'Fishing': {
        const caught = s.fishCaught || 0;
        return { cur: caught, target: 20, pct: Math.min(1, caught / 20), label: caught + '/20 fish' };
      }
      case 'Journeys': {
        const active = s.journeys && s.journeys.active;
        const prog = active ? JourneySystem.getProgress(active) : null;
        const pct = prog && prog.nodeId ? 0.5 : (prog && prog.completed ? 1 : 0);
        return { cur: pct * 100, target: 100, pct: pct, label: active ? 'Active' : 'None' };
      }
      case 'Bazaar': {
        const inv = inventory.filter(i => i.type === 'weapon' || i.type === 'armor' || i.type === 'accessory').length;
        return { cur: inv, target: 10, pct: Math.min(1, inv / 10), label: inv + ' items' };
      }
      case 'Equipment': {
        const slots = ['weapon', 'armor', 'accessory'];
        const filled = slots.filter(slot => hero && hero[slot + 'Equipped']).length;
        return { cur: filled, target: 3, pct: filled / 3, label: filled + '/3 equipped' };
      }
      case 'Tourney': {
        const wins = s.tournamentWins || 0;
        return { cur: wins, target: 10, pct: Math.min(1, wins / 10), label: wins + ' wins' };
      }
      case 'Quests': {
        // Quest log progress
        return null;
      }
      case 'Achieve': {
        const allAch = (typeof AchievementSystem !== 'undefined' ? AchievementSystem.getAll() : []);
        const unlocked = allAch.filter(a => a.progress.unlocked).length;
        return { cur: unlocked, target: allAch.length, pct: allAch.length > 0 ? unlocked / allAch.length : 0, label: unlocked + '/' + allAch.length };
      }
      case 'Trials': {
        const best = s.trialBest || 0;
        return { cur: best, target: 25, pct: Math.min(1, best / 25), label: 'Best: ' + best };
      }
      case 'Rebirth': {
        const count = s.rebirthCount || 0;
        return { cur: count, target: 5, pct: Math.min(1, count / 5), label: count + ' rebirths' };
      }
      default:
        return null;
    }
  },

  enter: function(options) {
    this.data.layout = Scene.responsive();
    Hints.show('welcome', 'Welcome to your Ashram. Tap Travel to begin your journey.');
    if ((G.state.gold || 0) >= 100) Hints.show('bazaar', 'You have coin to spend — the Bazaar buys and sells gear.');
    Audio.playAmbient('ashram');
    this.data.popup = null;
    this.data._bgAlpha = 0;
    R.Backgrounds.registerSlot('ashram');
    this.buildMenu(!!(options && options.restoreScroll));
    SaveSystem.startAutoSave();
    // Initialize progression tree
    this.initProgressionTree();
    // Onboarding integration
    if (G.state.onboarding && !G.state.onboarding.ashramIntroSeen) {
      OnboardingSystem.currentScene = 'ashram';
      OnboardingSystem.currentHintIndex = 0;
      TourSystem.start('ashramIntro');
    }
  },

  // Progression tree initialization
  initProgressionTree: function() {
    const ashramLv = G.state.ashramLevel || 1;
    const nodes = [];
    const lines = [];
    const radius = 20;
    const centerX = G.W / 2;
    const tierY = [316, 436, 556, 676];
    const tierSpacing = 112;

    // Tier 0: Ashram Level 1 (base) — always completed
    nodes.push({
      id: 'ashram1',
      label: 'Ashram Lv.1',
      tier: 0,
      x: centerX,
      y: tierY[0],
      radius: radius,
      state: 'completed',
      requirements: '',
      unlocks: 'Base cultivation +0.05/s, prana +0.5/s',
      buildingType: 'ashram'
    });

    // Tier 1: Unlocked at Ashram Lv.2
    const tier1Unlocked = ashramLv >= 2;
    const tier1Y = tierY[1];
    const tier1Count = 3;
    const tier1StartX = centerX - (tier1Count - 1) * tierSpacing / 2;
    
    // Shrine Lv.2
    nodes.push({
      id: 'shrine2',
      label: 'Shrine Lv.2',
      tier: 1,
      x: tier1StartX,
      y: tier1Y,
      radius: radius,
      state: tier1Unlocked ? 'available' : 'locked',
      requirements: 'Requires: Ashram Lv.2',
      unlocks: 'Unlocks: +0.5 prana/s, Basic recipes',
      buildingType: 'shrine'
    });
    lines.push({ fromNodeId: 'ashram1', toNodeId: 'shrine2' });

    // Garden Lv.1
    nodes.push({
      id: 'garden1',
      label: 'Garden Lv.1',
      tier: 1,
      x: tier1StartX + tierSpacing,
      y: tier1Y,
      radius: radius,
      state: tier1Unlocked ? 'available' : 'locked',
      requirements: 'Requires: Ashram Lv.2',
      unlocks: 'Unlocks: +0.05 cult/s, cultivation plots',
      buildingType: 'garden'
    });
    lines.push({ fromNodeId: 'ashram1', toNodeId: 'garden1' });

    // Workshop Lv.1
    nodes.push({
      id: 'workshop1',
      label: 'Workshop Lv.1',
      tier: 1,
      x: tier1StartX + tierSpacing * 2,
      y: tier1Y,
      radius: radius,
      state: tier1Unlocked ? 'available' : 'locked',
      requirements: 'Requires: Ashram Lv.2',
      unlocks: 'Unlocks: Forge recipes, equipment crafting',
      buildingType: 'workshop'
    });
    lines.push({ fromNodeId: 'ashram1', toNodeId: 'workshop1' });

    // Tier 2: Unlocked at Ashram Lv.3
    const tier2Unlocked = ashramLv >= 3;
    const tier2Y = tierY[2];
    const tier2Count = 3;
    const tier2StartX = centerX - (tier2Count - 1) * tierSpacing / 2;

    // Library Lv.1
    nodes.push({
      id: 'library1',
      label: 'Library Lv.1',
      tier: 2,
      x: tier2StartX,
      y: tier2Y,
      radius: radius,
      state: tier2Unlocked ? 'available' : 'locked',
      requirements: 'Requires: Ashram Lv.3',
      unlocks: 'Unlocks: Alchemy recipes, knowledge',
      buildingType: 'library'
    });
    lines.push({ fromNodeId: 'shrine2', toNodeId: 'library1' });

    // Meditation Hall Lv.1
    nodes.push({
      id: 'meditation1',
      label: 'Meditation Hall',
      tier: 2,
      x: tier2StartX + tierSpacing,
      y: tier2Y,
      radius: radius,
      state: tier2Unlocked ? 'available' : 'locked',
      requirements: 'Requires: Ashram Lv.3',
      unlocks: 'Unlocks: +1.0 prana/s, breakthrough bonus',
      buildingType: 'meditation'
    });
    lines.push({ fromNodeId: 'garden1', toNodeId: 'meditation1' });

    // Shrine Lv.3
    nodes.push({
      id: 'shrine3',
      label: 'Shrine Lv.3',
      tier: 2,
      x: tier2StartX + tierSpacing * 2,
      y: tier2Y,
      radius: radius,
      state: tier2Unlocked ? 'available' : 'locked',
      requirements: 'Requires: Ashram Lv.3',
      unlocks: 'Unlocks: Advanced recipes, +1.0 prana/s',
      buildingType: 'shrine'
    });
    lines.push({ fromNodeId: 'workshop1', toNodeId: 'shrine3' });

    // Tier 3: Unlocked at Ashram Lv.4+
    const tier3Unlocked = ashramLv >= 4;
    const tier3Y = tierY[3];
    const tier3Count = 2;
    const tier3StartX = centerX - (tier3Count - 1) * tierSpacing / 2;

    // Advanced Library
    nodes.push({
      id: 'library2',
      label: 'Library Lv.2',
      tier: 3,
      x: tier3StartX,
      y: tier3Y,
      radius: radius,
      state: tier3Unlocked ? 'available' : 'locked',
      requirements: 'Requires: Ashram Lv.4',
      unlocks: 'Unlocks: Masterwork recipes, +0.1 cult/s',
      buildingType: 'library'
    });
    lines.push({ fromNodeId: 'library1', toNodeId: 'library2' });

    // Advanced Meditation
    nodes.push({
      id: 'meditation2',
      label: 'Meditation Hall Lv.2',
      tier: 3,
      x: tier3StartX + tierSpacing,
      y: tier3Y,
      radius: radius,
      state: tier3Unlocked ? 'available' : 'locked',
      requirements: 'Requires: Ashram Lv.4',
      unlocks: 'Unlocks: +2.0 prana/s, auto-cultivate',
      buildingType: 'meditation'
    });
    lines.push({ fromNodeId: 'meditation1', toNodeId: 'meditation2' });

    // Clamp lowest tier above bottom dock: node.y + radius + labelHeight <= G.H - navBarHeight - 24
    const dockClear = G.H - this.navBarHeight - 24;
    const labelHeight = 10;
    for (const node of nodes) {
      if (node.y + node.radius + labelHeight > dockClear) {
        node.y = Math.min(node.y, dockClear - node.radius - labelHeight);
      }
    }

    this.data.progressionNodes = nodes;
    this.data.progressionLines = lines;
    this.data.selectedNode = null;
    this.data.treeVisible = true;
  },

  // Render the progression tree
  renderProgressionTree: function(ctx) {
    if (!this.data.treeVisible) return;

    const nodes = this.data.progressionNodes;
    const lines = this.data.progressionLines;
    const rm = R.reducedMotion ? R.reducedMotion() : false;
    const frame = G.frameCount || 0;

    const offset = this.data.progressionTreeOffset || 0;
    ctx.save();
    ctx.translate(0, offset);

    // Draw connecting lines
    ctx.strokeStyle = R.colors.borderHairline;
    ctx.lineWidth = 2;
    for (const line of lines) {
      const from = nodes.find(n => n.id === line.fromNodeId);
      const to = nodes.find(n => n.id === line.toNodeId);
      if (from && to) {
        ctx.beginPath();
        ctx.moveTo(from.x, from.y + from.radius);
        ctx.lineTo(to.x, to.y - to.radius - 4);
        ctx.stroke();
      }
    }

    // Draw nodes
    for (const node of nodes) {
      const pulse = !rm && node.state === 'available' && (Math.sin(frame * 0.1) * 0.5 + 0.5) > 0.5;
      let borderColor;
      let borderWidth = 3;
      let fillColor = R.colors.surface;
      let glow = false;

      switch (node.state) {
        case 'completed':
          borderColor = R.colors.gold;
          borderWidth = 3;
          fillColor = 'rgba(232,160,48,0.15)';
          break;
        case 'available':
          borderColor = pulse ? R.colors.gold : R.colors.goldLight;
          borderWidth = pulse ? 4 : 3;
          fillColor = 'rgba(232,160,48,0.08)';
          glow = pulse;
          break;
        case 'locked':
        default:
          borderColor = R.colors.textMuted;
          borderWidth = 2;
          fillColor = 'rgba(26,26,48,0.4)';
          break;
      }

      // Node glow for available state
      if (glow) {
        ctx.shadowColor = R.colors.gold;
        ctx.shadowBlur = 10 + Math.sin(frame * 0.15) * 5;
      } else {
        ctx.shadowBlur = 0;
      }

      // Node circle background
      ctx.fillStyle = fillColor;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fill();

      // Inner completion ring (0-100% of node fill)
      if (node.state === 'available' || node.state === 'completed') {
        const completion = node.state === 'completed' ? 1 : 0.6;
        const ringR = node.radius - 4;
        const endAngle = -Math.PI / 2 + completion * 2 * Math.PI;
        ctx.beginPath();
        ctx.arc(node.x, node.y, ringR, -Math.PI / 2, endAngle);
        ctx.lineTo(node.x, node.y);
        ctx.closePath();
        ctx.fillStyle = node.state === 'completed' ? R.colors.gold : R.colors.goldLight;
        ctx.globalAlpha = 0.5;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Node border
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = borderWidth;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Node label
      const labelColor = node.state === 'locked' ? R.colors.textMuted : R.colors.textPrimary;
      R.textCenter(ctx, node.label, node.x, node.y + 4, labelColor, R.fonts.xs);

      // Unlock indicator dot for available nodes
      if (node.state === 'available') {
        ctx.fillStyle = R.colors.gold;
        ctx.beginPath();
        ctx.arc(node.x + node.radius - 6, node.y - node.radius + 6, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  },

  leave: function() {
    SaveSystem.stopAutoSave();
    this._fluidNav = null;
    this.data.buttons = [];
    this.data.navButtons = [];
    this.data.popup = null;
    this.data.unlockTooltip = null;
    this.data.rateTooltip = null;
  },

  navBarHeight: 44,
  // Content starts below distinct fixed bands: identity/stats, resources,
  // optional zone/journey context, then the rate summary.
  // Keep scrollable actions below the fixed rate summary.
  getContentTop: function() { return this.data.contentTop || 336; },
  getContentHeight: function() { return G.H - this.getContentTop() - this.navBarHeight; },

  clampScroll: function() {
    const ch = this.data.contentHeight;
    const vh = this.getContentHeight();
    const maxScroll = Math.max(0, ch - vh);
    if (this.data.scrollY > maxScroll) this.data.scrollY = maxScroll;
    if (this.data.scrollY < 0) this.data.scrollY = 0;
  },

  buildNavButtons: function() {
    this.data.navButtons = [];
    const navItems = [
      { text: 'Map', scene: 'travelMap', icon: '\u25B6' },
      { text: 'Party', scene: 'party', icon: '\u263A' },
      { text: 'Shop', scene: 'bazaar', icon: '\u2699' },
      { text: 'Rest', scene: '', icon: '\u266B' },
      { text: 'More', scene: 'settings', icon: '\u2630' }
    ];
    const navY = G.H - this.navBarHeight;
    const navW = G.W / navItems.length;
    for (let i = 0; i < navItems.length; i++) {
      const item = navItems[i];
      const btn = UI.Button(i * navW, navY, navW, this.navBarHeight, '', 'transparent');
      btn._scene = item.scene;
      btn._icon = item.icon;
      btn._text = item.text;
      btn.render = function(ctx) {
        const bx = this.x, by = this.y, bw = this.w, bh = this.h;
        ctx.fillStyle = R.colors.semantic.surfaceGlass;
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = R.colors.semantic.borderHairline;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bx, by); ctx.lineTo(bx + bw, by);
        ctx.stroke();
        const active = G.state.scene === this._scene;
        const col = active ? R.colors.gold : R.colors.textDim;
        R.textCenter(ctx, this._icon, bx + bw / 2, by + 18, col, R.fonts.lg);
        R.textCenter(ctx, this._text, bx + bw / 2, by + 34, col, R.fonts.sm);

        let badge = 0;
        if (this._text === 'Map') {
          for (const [id, zone] of Object.entries(ZONES)) {
            const pct = G.state.zoneProgress[id] || 0;
            if (pct < 100 && ZoneAccess.status(id).allowed) badge++;
          }
        } else if (this._text === 'Party') {
          const hero = G.state.player;
          if (hero && hero.skillPoints && hero.skillPoints > 0) badge = hero.skillPoints;
        }
        if (badge > 0) {
          R.roundRect(ctx, bx + bw - 18, by + 2, 16, 14, 7, R.colors.red);
          R.textCenter(ctx, badge.toString(), bx + bw - 10, by + 12, R.colors.white, R.fonts.sm);
        }
      };
      btn.onClick = function() {
        if (this._scene === '') {
          for (const h of G.state.party) {
            h.hp = h.maxHp;
            h.mp = h.maxMp;
          }
          Notify.show('Party restored to full vitality', 2, R.colors.green);
        } else {
          gScene(this._scene, true);
        }
      };
      this.data.navButtons.push(btn);
    }
  },

  buildMenu: function(preserveScroll) {
    this.data.buttons = [];
    if (!preserveScroll) this.data.scrollY = 0;
    this.buildNavButtons();

    const sections = [
      {
        label: 'PROGRESSION', color: R.colors.orange,
        items: [
          { text: 'Travel', scene: 'travelMap', icon: '\u25B6' },
          { text: 'Party', scene: 'party', icon: '\u263A' },
          { text: 'Cultivate', scene: 'cultivationScene', icon: '\u2727' }
        ]
      },
      {
        label: 'ACTIVITIES', color: R.colors.semantic.activity,
        items: [
          { text: 'Alchemy', scene: 'alchemyScene', icon: '\u2606' },
          { text: 'Forge', scene: 'forge', icon: '\u2694' },
          { text: 'Beasts', scene: 'spiritBeast', icon: '\u2603' },
          { text: 'Farm', scene: 'farm', icon: '\u2618' },
          { text: 'Fishing', scene: 'fishing', icon: '\u2248' },
          { text: 'Journeys', scene: 'journeyScene', icon: '\u2726' }
        ]
      },
      {
        label: 'SERVICES', color: R.colors.semantic.activityMuted,
        items: [
          { text: 'Bazaar', scene: 'bazaar', icon: '\u2699' },
          { text: 'Equipment', scene: 'equipment', icon: '\u2694' },
          { text: 'Tourney', scene: 'tournament', icon: '\u2605' },
          { text: 'Quests', scene: 'questLog', icon: '\u2713' },
          { text: 'Achieve', scene: 'achievements', icon: '\u2605' }
        ]
      },
      {
        label: 'UTILITY', color: R.colors.textDim,
        items: (function() {
          var items = [
            { text: 'Rest', scene: '', icon: '\u266B' },
            { text: 'Trials', scene: 'trials', icon: '\u2666', badge: G.state.trialBest || null },
            { text: 'Rebirth', scene: 'punarjanma', icon: '\u21BB' },
            { text: 'Settings', scene: 'settings', icon: '\u2630' }
          ];
          if (/[?&]debug(?:&|$)/.test(window.location.search)) {
            items.push({ text: 'Debug', scene: 'debug', icon: '\u25A0' });
          }
          return items;
        })()
      }
    ];

    const hasJourney = !!(G.state.journeys && G.state.journeys.active &&
      JOURNEYS[G.state.journeys.active] && !JourneySystem.isCompleted(G.state.journeys.active));
    this.data.contentTop = hasJourney ? 348 : 316;
    let y = this.getContentTop();

    // Ashram Upgrade: steeper curve 1000*lv^1.5 gold + 5*lv DF → +0.05 cult/s, +0.5 prana/s & unlocks recipe tiers
    {
      const lv = G.state.ashramLevel || 1;
      const nextGold = Math.floor(1000 * Math.pow(lv, 1.5));
      const nextDF = 5 * lv;
      const canUpgrade = (G.state.gold || 0) >= nextGold && (G.state.divineFragments || 0) >= nextDF;
      const btn = UI.Button(14, y, G.W - 28, 44, '', canUpgrade ? R.colors.btnGold : R.colors.btn);
      btn._lv = lv;
      btn._nextGold = nextGold;
      btn._nextDF = nextDF;
      btn._canUpgrade = canUpgrade;
      btn.enabled = true;
      btn.render = function(ctx) {
        const bx = this.x, by = this.y, bw = this.w, bh = this.h;
        R.roundRect(ctx, bx, by, bw, bh, 6, this._canUpgrade ? R.colors.btnGold : R.colors.btn);
        const lvText = 'Upgrade Ashram Lv.' + this._lv + ' \u2192 ' + (this._lv + 1);
        const costText = '(' + this._nextGold + 'g + ' + this._nextDF + ' DF)';
        const fullLabel = lvText + '  ' + costText;
        // Truncate full label if it overflows button width
        const labelFont = R.fonts.sm;
        let labelDraw = fullLabel;
        if (ctx.measureText(fullLabel).width > bw - 12) {
          labelDraw = lvText;
          if (ctx.measureText(labelDraw).width > bw - 12) {
            labelDraw = 'Upgrade Ashram Lv.' + this._lv;
          }
        }
        R.textCenter(ctx, labelDraw, bx + bw / 2, by + 17, this._canUpgrade ? R.colors.textPrimary : R.colors.textDim, labelFont);
        R.textCenter(ctx, '+0.05 cultivation/s, +0.5 prana/s & unlocks recipes', bx + bw / 2, by + 34, this._canUpgrade ? R.colors.goldLight : R.colors.textDark, R.fonts.xs);
      };
      btn.onClick = function() {
        const lv2 = G.state.ashramLevel || 1;
        const costG = Math.floor(1000 * Math.pow(lv2, 1.5));
        const costDF = 5 * lv2;
        if ((G.state.gold || 0) < costG || (G.state.divineFragments || 0) < costDF) {
          Notify.show('Need ' + costG + 'g + ' + costDF + ' DF', 2, R.colors.red);
          return false;
        }
        Economy.spendGold(costG);
        Economy.spendDivineFragments(costDF);
        G.state.ashramLevel = lv2 + 1;
        Notify.show('Ashram upgraded to Lv.' + G.state.ashramLevel + '!', 2, R.colors.gold);
        Audio.levelUp();
        ashramScene.buildMenu();
      };
      this.data.buttons.push(btn);
      y += 50;
    }

    // 3-column section grid — uses the sections[] array defined above
    const gridCols = 3;
    const gridGap = 8;
    const mx = 14;
    const cw = (G.W - mx * 2 - gridGap * (gridCols - 1)) / gridCols;
    const ch = 86; // was 70

    for (const section of sections) {
      // Section header bar — colored pill with accent strip
      const hh = 26;
      const hdr = UI.Button(mx, y, G.W - mx * 2, hh, '', 'transparent');
      hdr._label = section.label;
      hdr._color = section.color;
      hdr.render = function(ctx) {
        // Colored background pill
        R.roundRect(ctx, this.x, this.y, this.w, this.h, 6, R.colors.panel);
        // Left accent strip
        ctx.fillStyle = this._color;
        ctx.fillRect(this.x + 2, this.y + 2, 4, this.h - 4);
        // Section label — letter-spaced, uppercase feel
        ctx.save();
        ctx.font = R.fonts.sm;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = this._color;
        const label = this._label;
        const letterSpaced = label.split('').join('  ');
        const labelW = ctx.measureText(letterSpaced).width;
        R.textCenter(ctx, letterSpaced, this.x + this.w / 2, this.y + this.h / 2 + 2, this._color, R.fonts.sm);
        ctx.restore();
      };
      this.data.buttons.push(hdr);
      y += hh + 8;

      // 3-column cards
      let idx = 0;
      for (const item of section.items) {
        const c = idx % gridCols;
        const r = Math.floor(idx / gridCols);
        const bx = mx + c * (cw + gridGap);
        const by = y + r * (ch + gridGap);

        const btn = UI.Button(bx, by, cw, ch, '', 'transparent');
        btn._item = item;
        btn._scene = item.scene;
        btn._accent = section.color;
        btn._pressed = false;
        // Compute incremental progress for this card
        btn._progress = this.getItemProgress ? this.getItemProgress(item) : null;
        // Notification badge: progress at target, or item-level badge override
        let badgeText = null;
        if (btn._progress && btn._progress.pct >= 1) badgeText = '✓';
        else if (item.badge) badgeText = item.badge;
        btn._badge = badgeText;
        btn.render = function(ctx) {
          const fill = this._pressed ? R.colors.semantic.surfaceElevated : R.colors.surface;
          const border = this._pressed ? R.colors.semantic.borderFocus : R.colors.semantic.borderHairline;
          R.roundRect(ctx, this.x, this.y, this.w, this.h, 8, fill);
          ctx.strokeStyle = border;
          ctx.lineWidth = this._pressed ? 2 : 1;
          ctx.strokeRect(this.x + 0.5, this.y + 0.5, this.w - 1, this.h - 1);

          // Left accent strip — category color
          ctx.fillStyle = this._accent;
          ctx.fillRect(this.x + 1, this.y + 1, 5, this.h - 2);

          // Icon — top center, nudged left if badge present to avoid overlap
          const accentAlpha = this._pressed ? 1 : 0.85;
          const accColor = this._accent === R.colors.textDim ? R.colors.textDim : this._accent;
          const badgeW = this._badge ? ctx.measureText(this._badge).width + 6 : 0;
          const iconX = this._badge ? Math.min(this.x + this.w / 2, this.x + this.w - badgeW - 10) : this.x + this.w / 2;
          R.textCenter(ctx, this._item.icon, iconX, this.y + 30, accColor, R.fonts.xl);

          // Name — below icon (high-contrast ink, truncated to fit card width minus badge)
          const nameFont = R.fonts.sm;
          const nameText = this._item.text;
          const badgeRight = this._badge ? this.x + this.w - 8 : this.x + this.w;
          const nameMaxW = Math.min(this.w - 12, badgeRight - 10 - (this.x + 10));
          let nameDraw = nameText;
          if (ctx.measureText(nameText).width > nameMaxW) {
            nameDraw = nameText.slice(0, -1) + '\u2026';
            while (ctx.measureText(nameDraw).width > nameMaxW && nameDraw.length > 1) {
              nameDraw = nameDraw.slice(0, -2) + '\u2026';
            }
          }
          R.textCenter(ctx, nameDraw, this.x + this.w / 2, this.y + this.h - 26, R.colors.textPrimary, nameFont);

          // Progress bar — bottom of card
          if (this._progress) {
            const barY = this.y + this.h - 10;
            const barH = 4;
            const barW = this.w - 20;
            const barX = this.x + 10;
            R.roundRect(ctx, barX, barY, barW, barH, 2, R.colors.semantic.accentMuted);
            const fillW = barW * this._progress.pct;
            if (fillW > 0) {
              R.roundRect(ctx, barX, barY, fillW, barH, 2, this._accent);
            }
            // Progress label — small text above bar
            R.textCenter(ctx, this._progress.label, this.x + this.w / 2, barY - 6, accColor, R.fonts.xs);
          }

          // Badge — top right
          if (this._badge) {
            R.text(ctx, this._badge, this.x + this.w - 8, this.y + 14, R.colors.gold, R.fonts.xs, 'right');
          }
        };
        btn.onClick = function() {
          if (this._scene === '') {
            for (const h of G.state.party) { h.hp = h.maxHp; h.mp = h.maxMp; }
            Notify.show('Party restored to full vitality', 2, R.colors.green);
          } else {
            gScene(this._scene, true);
          }
        };
        // Press feedback via input handling
        const origContains = btn.contains;
        btn.handlePress = function(x, y, active) {
          this._pressed = active;
        };
        this.data.buttons.push(btn);
        idx++;
      }
      const rows = Math.ceil(section.items.length / gridCols);
      y += rows * (ch + gridGap) + 10;
    }

    // Keep the shrine/progression tree as its own scroll chapter after the
    // menu cards, never painted across the Activities header or cards.
    const firstNodeY = this.data.progressionNodes[0] ? this.data.progressionNodes[0].y : y;
    this.data.progressionTreeOffset = y + 20 - firstNodeY;
    const treeBottom = this.data.progressionNodes.reduce(function(bottom, node) {
      return Math.max(bottom, node.y + node.radius + this.data.progressionTreeOffset);
    }.bind(this), y + 20);
    this.data.contentHeight = Math.max(y + 20 + 250, treeBottom + 24);
    this.clampScroll();
  },

  update: function(dt) {
    CultivationSystem.tick(dt);
    if (UI.Modal.active) { UI.Modal.handleInput(); return; }
    if (this.data.popup) {
      this.data.popup.handleInput();
      return;
    }
    // Handle onboarding tour
    if (TourSystem.isActive() && TourSystem.active === 'ashramIntro') {
      const tap = Input.peekTap();
      if (tap) {
        Input.getTap();
        TourSystem.advance();
        if (!TourSystem.isActive() && G.state.onboarding) {
          G.state.onboarding.ashramIntroSeen = true;
          OnboardingSystem.advance('ashram');
        }
      }
      UI.updateButtons(this.data.buttons, dt);
      return;
    }
    Scene.scrollInput(this);
    const swipe = Input.getSwipe();
    if (swipe === 'left' || swipe === 'right') {
      const scenes = ['ashram', 'travelMap', 'party', 'cultivationScene', 'alchemyScene', 'spiritBeast', 'bazaar', 'farm', 'fishing', 'tournament', 'questLog', 'achievements', 'settings'];
      const idx = scenes.indexOf('ashram');
      let next = 'ashram';
      if (swipe === 'left' && idx < scenes.length - 1) next = scenes[idx + 1];
      else if (swipe === 'right' && idx > 0) next = scenes[idx - 1];
      if (G.scenes[next]) gScene(next);
      return;
    }
    UI.updateButtons(this.data.buttons, dt);
    // Update fluid nav
    if (this._fluidNav) this._fluidNav.update(dt);
    // Handle fluid nav tap
    const tap = Input.peekTap();
    if (tap && this._fluidNav && this._fluidNav.handleTap(tap.x, tap.y)) {
      Input.getTap();
    }
    // Handle progression tree tap
    const progTap = Input.peekTap();
    if (progTap && this.data.treeVisible) {
      const node = this.hitTestProgressionNode(progTap.x, progTap.y);
      if (node) {
        Input.getTap();
        if (node.state === 'locked') {
          this.data.selectedNode = node;
          // Show unlock tooltip
          this.data.unlockTooltip = UI.Feedback.UnlockTooltip(node.x, node.y + (this.data.progressionTreeOffset || 0), {
            requirement: node.requirements,
            benefit: node.unlocks,
            nodeLabel: node.label
          });
        } else {
          this.data.selectedNode = null;
          this.data.unlockTooltip = null;
        }
      } else if (this.data.selectedNode) {
        // Tap outside node - clear selection and tooltip
        this.data.selectedNode = null;
        this.data.unlockTooltip = null;
      }
    }
    // Update unlock tooltip (handles tap-outside dismissal)
    if (this.data.unlockTooltip) {
      this.data.unlockTooltip.update(G.dt || 0.016);
      if (!this.data.unlockTooltip.visible) {
        this.data.unlockTooltip = null;
        this.data.selectedNode = null;
      }
    }

    // Update rate tooltip (handles tap-outside dismissal)
    if (this.data.rateTooltip) {
      this.data.rateTooltip.update(G.dt || 0.016);
      if (!this.data.rateTooltip.visible) {
        this.data.rateTooltip = null;
      }
    }

    // Handle tap on rate panel
    const rateTap = Input.peekTap();
    if (rateTap && this.data.ratePanelBounds) {
      const b = this.data.ratePanelBounds;
      if (rateTap.x >= b.x && rateTap.x <= b.x + b.w && rateTap.y >= b.y && rateTap.y <= b.y + b.h) {
        Input.getTap();
        const breakdown = this.getRateBreakdown();
        const centerX = b.x + b.w / 2;
        const centerY = b.y + b.h / 2;
        this.data.rateTooltip = UI.Feedback.RateBreakdownTooltip(centerX, centerY, breakdown);
      }
    }

    UI.handleButtons(this.data.buttons, -this.data.scrollY);
    UI.Modal.handleInput();
  },

  // Hit test for progression tree nodes
  hitTestProgressionNode: function(x, y) {
    for (const node of this.data.progressionNodes) {
      const dx = x - node.x;
      const dy = y - (node.y + (this.data.progressionTreeOffset || 0));
      if (dx * dx + dy * dy <= node.radius * node.radius) {
        return node;
      }
    }
    return null;
  },

  render: function(ctx) {
    const realm = REALMS.find(r => r.id === G.state.realm) || REALMS[0];

    // Render background first (behind everything)
    const bgAlpha = this.data._bgAlpha < 1 ? Math.min(1, this.data._bgAlpha + (G.dt || 0.016) * 2) : 1;
    this.data._bgAlpha = bgAlpha;
    R.Backgrounds.renderBackground(ctx, 'ashram', bgAlpha);

    // Render character moment (architecture silhouette in top gutter)
    R.Backgrounds.renderCharacterMoment(ctx, 'ashram', 20, 100, 80, 120, bgAlpha * 0.3);

    // Render noise/grain overlay for editorial luxury feel
    R.renderNoise(ctx);

    // Fixed header bands (unclipped) — stacked with no overlaps:
    // header 20-76, stats 88-184 (player only), resources 192-214,
    // zone 218 (when active). Scrollable content starts below at getContentTop().
    {
      const cx = G.W/2;
      R.roundRect(ctx, cx - 80, 20, 160, 24, 12, R.colors.semantic.borderHairline);
      R.textCenter(ctx, 'Lv.' + (G.state.ashramLevel || 1), cx, 36, R.colors.gold, R.fonts.sm);
      R.textCenter(ctx, 'Ashram', cx, 64, R.colors.textPrimary, R.fonts.displaySm);
      R.textCenter(ctx, 'Sanctuary • Cultivate • Forge', cx, 82, R.colors.textSecondary, R.fonts.sm);
    }

    // Player stats panel with PremiumShell (88-184; all children inside)
    const p = G.state.player;
    if (p) {
      const hpPct = Math.max(0, Math.min(100, Math.floor(p.hp / Math.max(1, p.maxHp) * 100)));
      const mpPct = Math.max(0, Math.min(100, Math.floor(p.mp / Math.max(1, p.maxMp) * 100)));

      const statsShell = UI.PremiumShell(10, 88, G.W - 20, 96, { outerR: 16 });
      statsShell.render(ctx);
      const content = statsShell.contentRect();

      R.textCenter(ctx, p.name + ' \u2014 Lv.' + p.level + ' ' + (p.className || ''), content.x + content.w/2, content.y + 10, R.colors.textPrimary, R.fonts.md);
      R.textCenter(ctx, 'Realm: ' + realm.name + ' (Stage ' + G.state.realmStage + '/' + realm.stages + ')', content.x + content.w/2, content.y + 26, R.colors.textSecondary, R.fonts.sm);

      // HP bar
      R.roundRect(ctx, content.x + 12, content.y + 36, content.w - 24, 8, 4, R.colors.semantic.hpBarBackground);
      ctx.fillStyle = p.hp > 0 ? R.colors.hp : R.colors.textDark;
      R.roundRect(ctx, content.x + 12, content.y + 36, Math.max(0, (content.w - 24) * hpPct / 100), 8, 4, ctx.fillStyle);
      const hpLabel = Math.floor(p.hp) + '/' + p.maxHp;
      const hpLabelW = ctx.measureText(hpLabel).width;
      const hpMaxW = content.w - 24;
      let hpDraw = hpLabel;
      if (hpLabelW > hpMaxW) {
        const curStr = Math.floor(p.hp).toString();
        const maxStr = p.maxHp.toString();
        if (ctx.measureText(curStr + '/…').width <= hpMaxW) hpDraw = curStr + '/…';
        else if (ctx.measureText('…/' + maxStr).width <= hpMaxW) hpDraw = '…/' + maxStr;
        else hpDraw = '…/…';
      }
      R.textCenter(ctx, hpDraw, content.x + content.w/2, content.y + 50, R.colors.textPrimary, R.fonts.sm);

      // MP bar
      R.roundRect(ctx, content.x + 12, content.y + 52, content.w - 24, 6, 3, R.colors.semantic.damageBarBackground);
      ctx.fillStyle = mpPct > 0 ? R.colors.mp : R.colors.textDark;
      R.roundRect(ctx, content.x + 12, content.y + 52, Math.max(0, (content.w - 24) * mpPct / 100), 6, 3, ctx.fillStyle);
      const mpLabel = Math.floor(p.mp) + '/' + p.maxMp;
      const mpLabelW = ctx.measureText(mpLabel).width;
      const mpMaxW = content.w - 24;
      let mpDraw = mpLabel;
      if (mpLabelW > mpMaxW) {
        const curStr = Math.floor(p.mp).toString();
        const maxStr = p.maxMp.toString();
        if (ctx.measureText(curStr + '/…').width <= mpMaxW) mpDraw = curStr + '/…';
        else if (ctx.measureText('…/' + maxStr).width <= mpMaxW) mpDraw = '…/' + maxStr;
        else mpDraw = '…/…';
      }
      R.textCenter(ctx, mpDraw, content.x + content.w/2, content.y + 68, R.colors.textPrimary, R.fonts.sm);
    }

    // Single-line resources row — pill badges with subtle pulse on change
    {
      const frame = G.frameCount || 0;
      const pulse = Math.sin(frame * 0.1) * 0.05 + 0.95;
      const resW = 100;
      const resH = 22;
       const resY = 196;
      const resGap = 8;
      const totalW = resW * 3 + resGap * 2;
      const startX = G.W / 2 - totalW / 2;

      const resources = [
        { icon: '\u26A1', label: Math.floor(G.state.gold || 0) + 'g', color: R.colors.gold, x: startX },
        { icon: '\u2727', label: Math.floor(G.state.karma || 0), color: R.colors.blueLight, x: startX + resW + resGap },
        { icon: '\u2606', label: Math.floor(G.state.divineFragments || 0) + ' DF', color: R.colors.orange, x: startX + (resW + resGap) * 2 }
      ];

      for (const r of resources) {
        // Pulse bg when value > 0
        const bgAlpha = r.label !== '0g' && r.label !== '0' && r.label !== '0 DF' ? 0.15 : 0.05;
        R.roundRect(ctx, r.x, resY, resW, resH, 6, R.colors.overlayDark);
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 1;
        ctx.strokeRect(r.x + 0.5, resY + 0.5, resW - 1, resH - 1);
        ctx.globalAlpha = pulse;
        // Icon left-aligned inside pill, label right-aligned — prevents collisions on narrow screens
        R.text(ctx, r.icon, r.x + 10, resY + resH / 2 + 2, r.color, R.fonts.sm);
        ctx.save();
        ctx.font = R.fonts.sm;
        ctx.fontVariantNumeric = 'tabular-nums';
        ctx.textAlign = 'right';
        ctx.fillStyle = R.colors.textPrimary;
        ctx.fillText(r.label, r.x + resW - 10, resY + resH / 2 + 2);
        ctx.restore();
        ctx.globalAlpha = 1;
      }
    }

    if (G.state.currentZone) {
      const zoneName = ZONES[G.state.currentZone] ? ZONES[G.state.currentZone].name : G.state.currentZone;
      const zonePct = G.state.zoneProgress[G.state.currentZone] || 0;
       R.textCenter(ctx, 'Zone: ' + zoneName + ' (' + zonePct + '%)', G.W / 2, 212, R.colors.textDim, R.fonts.sm);
    }

    if (G.state.journeys && G.state.journeys.active) {
      const aj = JOURNEYS[G.state.journeys.active];
      if (aj && !JourneySystem.isCompleted(G.state.journeys.active)) {
         R.roundRect(ctx, G.W/2 - 100, 226, 200, 28, 8, R.colors.semantic.goldMuted);
        ctx.strokeStyle = R.colors.gold;
        ctx.lineWidth = 1;
        ctx.beginPath();
         const rj = 8, xj = G.W/2 - 100, yj = 226, wj = 200, hj = 28;
         ctx.moveTo(xj + rj, yj); ctx.lineTo(xj + wj - rj, yj);
         ctx.quadraticCurveTo(xj + wj, yj, xj + wj, yj + rj);
         ctx.lineTo(xj + wj, yj + hj - rj);
         ctx.quadraticCurveTo(xj + wj, yj + hj, xj + wj - rj, yj + hj);
         ctx.lineTo(xj + rj, yj + hj);
         ctx.quadraticCurveTo(xj, yj + hj, xj, yj + rj);
         ctx.lineTo(xj, yj);
         ctx.quadraticCurveTo(xj, yj, xj + rj, yj);
         ctx.closePath(); ctx.stroke();
          R.textCenter(ctx, aj.icon + ' ' + aj.name, G.W/2, 236, R.colors.gold, R.fonts.sm);
          R.textCenter(ctx, 'Journey — tap to continue', G.W/2, 248, R.colors.textDim, R.fonts.xs);
      }
    }

    // Rate display panel (y≈280, below journey info)
    {
      const panelX = 14;
      const panelY = G.state.journeys && G.state.journeys.active ? 274 : 242;
      const panelW = G.W - 28;
      const panelH = 44;
      
      // Panel background
      R.roundRect(ctx, panelX, panelY, panelW, panelH, R.radius.m, R.colors.semantic.surface);
      ctx.strokeStyle = R.colors.semantic.borderHairline;
      ctx.lineWidth = 1;
      ctx.strokeRect(panelX + 0.5, panelY + 0.5, panelW - 1, panelH - 1);
      
      // Get current rates
      const cultRate = CultivationSystem.getCultivationPerSecond();
      const pranaRate = CultivationSystem.getPranaPerSecond();
      
      // Left: Cultivation rate (gold)
      R.text(ctx, 'Cultivation: +' + cultRate.toFixed(2) + '/hr', panelX + 16, panelY + panelH / 2 + 4, R.colors.gold, R.fonts.sm);
      
      // Right: Prana rate (blue)
      const pranaText = 'Prana: +' + pranaRate.toFixed(1) + '/hr';
      const pranaTextWidth = ctx.measureText(pranaText).width;
      const pranaX = (pranaTextWidth + 32 <= panelW) ? (panelX + panelW - pranaTextWidth - 16) : (panelX + 16);
      R.text(ctx, pranaText, pranaX, panelY + panelH / 2 + 4, R.colors.semantic.activityMuted, R.fonts.sm);
      
      // Store panel bounds for tap detection
      this.data.ratePanelBounds = { x: panelX, y: panelY, w: panelW, h: panelH };
    }

    // Render unlock tooltip if visible
    if (this.data.unlockTooltip && this.data.unlockTooltip.visible) {
      this.data.unlockTooltip.render(ctx);
    }

    const top = this.getContentTop();
    const contentH = this.getContentHeight();
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, top, G.W, contentH);
    ctx.clip();
    ctx.translate(0, -this.data.scrollY);

    const vis = Scene.cullButtons(this.data.buttons, this.data.scrollY, this.getContentHeight());
    for (const b of vis) b.render(ctx);

    // Render progression tree inside scrollable content (below rate panel, above sections)
    this.renderProgressionTree(ctx);

    ctx.restore();

    Scene.drawScrollbar(ctx, top, this.data.contentHeight, contentH, this.data.scrollY, 18);

    // Render FluidNav instead of static navButtons
    if (!this._fluidNav) {
      this._fluidNav = Scene.FluidNav();
    }
    this._fluidNav.update(1/60); // approximate dt
    this._fluidNav.render(ctx);

    UI.Modal.render(ctx);
    if (this.data.popup) this.data.popup.render(ctx);
    // Render onboarding tour callout
    if (typeof TourSystem !== 'undefined' && TourSystem.isActive() && TourSystem.active === 'ashramIntro') {
      TourSystem.render(ctx);
    }
  }
});
