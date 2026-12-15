const ENLIGHTENMENT_STORIES = {
  meditate: {
    story: 'You sit cross-legged amidst the remnants of battle. The prana flows through you like a warm river, cleansing your chakras.',
    buff: 1.2, timer: 60
  },
  pushOn: {
    story: 'You grit your teeth and push forward, channeling the thrill of combat into relentless growth. Experience floods your being.',
    buff: 0.9, xpBuff: 1.15, timer: 60
  },
  rest: {
    story: 'You lay down your weapon and breathe deep. The gentle hum of the earth restores your spirit at a measured pace.',
    buff: 1.1, timer: 90
  }
};

const ENCOUNTER_STORIES = {
  aryavarta: [
    'The tall grass rustles as something stirs within the golden fields...',
    'A flock of startled birds erupts from the treeline ahead.',
    'The scent of wildflowers mixes with the iron tang of blood.',
    'Footsteps echo on the ancient stone path winding through the plains.'
  ],
  dandaka: [
    'The twisted trees groan as dark energy seeps through the canopy...',
    'Whispers in an ancient tongue slither through the gloom.',
    'Blue fireflies scatter as a presence emerges from the shadows.',
    'The very air grows heavy with centuries of untold sorrow.'
  ],
  meru: [
    'A cold wind howls across the jagged peaks, carrying the cries of elemental spirits...',
    'The snow beneath your feet cracks, revealing ancient ice rituals.',
    'Lightning splits the sky as the mountain tests your resolve.',
    'A shimmering aura surrounds the summit — the elementals are watching.'
  ],
  patala: [
    'The heat grows unbearable as you descend into the infernal depths...',
    'Lava bubbles cast an eerie crimson glow on the stone pillars.',
    'The wails of the damned echo through the cavernous darkness.',
    'Asura runes pulse on the walls, marking this as their domain.'
  ],
  svarga: [
    'Celestial light pierces through the clouds as you step onto the heavenly plane...',
    'The melody of a divine veena resonates through the golden halls.',
    'Fragrant garlands litter the marble pathways of the abandoned celestial court.',
    'A bolt of divine energy crackles across the pristine sky.'
  ]
};
const combatScene = Scene.create({
  name: 'combatScene',
  data: {
    heroes: [],
    enemies: [],
    turnState: 'start',
    log: [],
    selectedSkill: null,
    selectedEnemy: null,
    buttons: [],
    actionButtons: [],
    enemyButtons: [],
    result: null,
    fleeAttempted: false,
    damageFlash: 0,
    autoBattle: false,
    encounterStory: '',
    beastSkillUsed: false,
    beastCooldown: 0,
    scrollY: 0,
    turnCount: 0,
    enemyIntent: null,
    reactionRemaining: 0,
    reactionDuration: 1.3,
    reactionResolved: false,
    reactionTimer: null,
    reactionAutoTimer: null,
    enemyTimer: null,
    autoTimer: null,
    _bgAlpha: 0,
    _enemyType: null
  },

  enter: function() {
    Hints.show('combat', 'Tap a foe on the right to target it. Chained hits build combo damage.');
    const zone = G.state.currentZone;
    if (G.state.isBossFight && typeof ZoneRewardSystem !== 'undefined') ZoneRewardSystem.clearPending();
    const musicMap = { aryavarta: 'combat_dark', dandaka: 'combat_dark', meru: 'combat_dark', patala: 'combat_dark', svarga: 'combat_boss' };
    Audio.playAmbient(musicMap[zone] || 'combat_dark');
    this.data.heroes = JSON.parse(JSON.stringify(G.state.party.filter(h => h.hp > 0)));
    for (const h of this.data.heroes) {
      h.ai = h.ai || {};
      h.ai.renderX = h.x || 10;
      h.ai.renderY = h.y || 7.5;
    }
    this.data.enemies = JSON.parse(JSON.stringify(G.state.currentEnemies || []));
    if (this.data.enemies.length === 0) {
      this.data.log.push('No enemies found — returning to Ashram.');
      this.data.runId = (this.data.runId || 0) + 1;
      const emptyRunId = this.data.runId;
      this.data.enemyTimer = setTimeout(function(){
        combatScene.data.enemyTimer = null;
        if (G.currentScene === combatScene && combatScene.data.runId === emptyRunId) gScene('ashram', true);
      }, 600);
      return;
    }
    // Determine enemy type for background
    const firstEnemy = this.data.enemies.find(e => e.hp > 0);
    this.data._enemyType = firstEnemy ? firstEnemy.id : 'default';
    this.data._bgAlpha = 0;
    // Register combat background slot
    R.Backgrounds.registerSlot('combat:' + this.data._enemyType);
    // Initialize 3D raycaster for combat (simple arena)
    if (typeof Rasterizer !== 'undefined') {
      Rasterizer.init(G.ctx, G.W, G.H);
      const zoneData = ZONES[zone] || ZONES.aryavarta;
      const r3d = zoneData.render3d || {};
      // Simple combat arena map
      const combatMap = [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
      ];
      Rasterizer.setMap(combatMap, r3d.floorColor, r3d.ceilingColor);
      Rasterizer.setPlayer(10, 7.5, 0);
    }
    
    this.data.beastSkillUsed = false;
    this.data.beastCooldown = 0;
    this.data.turnCount = 0;
    this.data.runId = (this.data.runId || 0) + 1;   // invalidates timers from a previous battle
    this.clearCombatTimers();
    const stories = ENCOUNTER_STORIES[zone] || ENCOUNTER_STORIES.aryavarta;
    this.data.encounterStory = stories[Math.floor(Math.random() * stories.length)];
    this.data.log = ['Battle begins!'];
    this.data.selectedSkill = null;
    this.data.buttons = [];
    this.data.actionButtons = [];
    this.data.result = null;
    this.data.damageFlash = 0;
    this.data.showEnlightenment = false;
    this.data.autoBattle = false;
    this.data.scrollY = 0;
    this.data.selectedEnemy = null;
    this.data.enemyButtons = [];
    this.data.enemyIntent = null;
    this.data.reactionRemaining = 0;
    this.data.reactionResolved = false;

    Combat.startBattle(this.data.heroes, this.data.enemies);
    // Initialize stealth for all combatants (STL-01, STL-03)
    if (typeof StealthSystem !== 'undefined') {
      for (const hero of this.data.heroes) {
        StealthSystem.initEntity(hero.id, 20, 6); // Heroes start with some stealth
      }
      for (const enemy of this.data.enemies) {
        StealthSystem.initEntity(enemy.id, 0, 5); // Enemies have detection radius
      }
      // Initialize distractions array
      this.data.distractions = [];
    }
    // Initialize positioning for combat (POS-01 through POS-05)
    if (typeof PositioningSystem !== 'undefined') {
      const zone = G.state.currentZone;
      PositioningSystem.initZoneCover(zone, ZONES[zone]?.map || ZONES.aryavarta.map);
    }
    // Initialize Enemy AI with 3D awareness (AI-01–05)
    if (typeof EnemyAI !== 'undefined') {
      for (const enemy of this.data.enemies) {
        EnemyAI.initEnemy(enemy.id, enemy);
      }
      // Restore AI state from save (Phase 92 — AI state persistence)
      if (!G.state.enemyAI) G.state.enemyAI = {};
      // Validate save state integrity (Phase 101 — Save version tracking & validation)
      const validation = SaveSystem.validateSave(G.state);
      if (!validation.valid) {
        Notify.show('Save validation failed: ' + validation.reason, 2, R.colors.textDim);
        return false;
      }
      EnemyAI.deserialize(G.state.enemyAI);
      // Reset desperateUsed for fresh battle (Phase 94 — battle state reset)
      for (const enemy of this.data.enemies) {
        if (enemy.ai) enemy.ai.desperateUsed = false;
      }
    }
    // Phase 24 combat bonds: surface applied tier/synergy bonuses in the log
    // (display only — Combat owns the numbers).
    try {
      const bonuses = Combat.bondBonuses || [];
      if (bonuses.length > 0) {
        for (const b of bonuses) {
          let tierName = '';
          try {
            if (typeof BondSystem !== 'undefined' && BondSystem.tierFor && BondSystem.valueFor) {
              tierName = ' (' + BondSystem.tierFor(BondSystem.valueFor(b.heroId)) + ')';
            }
          } catch (e) {}
          let line = 'Bond: ' + b.name + ' +' + b.passive + ' ' + String(b.roleStat).toUpperCase() + tierName;
          if (b.lingering) line += ' · lingering';
          if (b.synergy) line += ' · Synergy: ' + b.synergy;
          this.data.log.push(line);
        }
        if (typeof UI !== 'undefined' && UI.Feedback) UI.Feedback.Toast('Bond bonuses active (' + bonuses.length + ')', { color: R.colors.gold, icon: '★' });
      }
    } catch (e) {}
    const firstAlive = this.data.enemies.find(e => e.hp > 0);
    if (firstAlive) this.data.selectedEnemy = firstAlive;
    // Handle first battle tour: advance to step 1 ("Tap Melee Attack to strike") on combat enter
    if (TourSystem.active === 'firstBattle' && TourSystem.step === 0) {
      TourSystem.advance();
    }
    const firstActor = Combat.getCurrentActor();
    if (firstActor && firstActor.type === 'hero') {
      this.data.turnState = 'playerTurn';
      this.buildActionButtons();
    } else {
      this.data.turnState = 'enemyTurn';
      if (firstActor) this.doEnemyTurn(firstActor);
    }
  },

  leave: function() {
    this.data.runId = (this.data.runId || 0) + 1;
    this.clearCombatTimers();
    this._heroMoment = null;
    this._fluidNav = null;
    this.data.buttons = [];
    this.data.actionButtons = [];
    this.data.enemyButtons = [];
    this.data.log = [];
    this.data.heroes = [];
    this.data.enemies = [];
    this.data.enemyIntent = null;
    Audio.stopAmbient();
  },

  clearCombatTimers: function() {
    if (this.data.reactionTimer) clearTimeout(this.data.reactionTimer);
    if (this.data.reactionAutoTimer) clearTimeout(this.data.reactionAutoTimer);
    if (this.data.enemyTimer) clearTimeout(this.data.enemyTimer);
    if (this.data.autoTimer) clearTimeout(this.data.autoTimer);
    this.data.reactionTimer = null;
    this.data.reactionAutoTimer = null;
    this.data.enemyTimer = null;
    this.data.autoTimer = null;
  },

  getActionAreaTop: function() { return 248; },
  getActionAreaHeight: function() { 
    const toastLaneTop = Scene.toastLane().y;
    return toastLaneTop - this.getActionAreaTop();
  },

  // The logical combat surface is divided into state-owned bands.  Normal
  // feedback uses the log band; reaction owns the intent band instead; result
  // owns the lower outcome band and never reuses live combat controls.
  // Band discipline: no overlaps at 1, 3, 5 heroes. Each band has explicit start/end.
  getCombatLayout: function() {
    const actionTop = this.getActionAreaTop();
    return {
      header: { x: 10, y: 4, w: G.W - 20, h: 50 },
      roster: { x: 8, y: 58, w: G.W - 16, h: 110 },
      intent: { x: 12, y: 172, w: G.W - 24, h: 50 },
      log: { x: 14, y: 226, w: G.W - 28, h: 18 },
      actions: { x: 8, y: actionTop, w: G.W - 16, h: this.getActionAreaHeight() },
      result: { x: 12, y: actionTop, w: G.W - 24, h: this.getActionAreaHeight() }
    };
  },

  clampScroll: function() {
    if (this.data.actionButtons.length === 0) return;
    const logH = Math.min(4, this.data.log.length) * 18 + 20;
    const contentH = logH + this.data.actionButtons.length * 46 + 30;
    const maxScroll = Math.max(0, contentH - this.getActionAreaHeight());
    if (this.data.scrollY > maxScroll) this.data.scrollY = maxScroll;
    if (this.data.scrollY < 0) this.data.scrollY = 0;
  },

  buildActionButtons: function() {
    this.data.buttons = [];
    this.data.actionButtons = [];
    this.data.scrollY = 0;

    if (this.data.turnState === 'reactionWindow') {
      const intent = this.data.enemyIntent;
      let reactionY = 38;
      const addReaction = function(label, action, color) {
        const btn = UI.Button(20, reactionY, G.W - 40, 44, label, color || R.colors.btn);
        btn.onClick = function() { combatScene.resolveReactionAction(action); };
        combatScene.data.actionButtons.push(btn);
        reactionY += 46;
      };
      addReaction('Parry  |  precise melee answer', 'parry', R.colors.blue);
      if (intent && intent.attackType === 'melee') {
        addReaction('Melee Dodge  |  evade the strike', 'meleeDodge', R.colors.green);
      } else {
        addReaction('Projectile Dodge  |  evade the attack', 'projectileDodge', R.colors.green);
        addReaction('Cover  |  reduce ranged damage', 'cover', R.colors.blue);
      }
      addReaction('Guard  |  reduce incoming damage', 'guard', R.colors.btnGold);
      if (intent && intent.interruptible) addReaction('Interrupt  |  stop the technique', 'interrupt', R.colors.red);
    } else if (this.data.turnState === 'playerTurn') {
      const actor = Combat.getCurrentActor();
      if (actor && actor.type === 'hero') {
        const hero = actor.ref;
        const skills = hero.skills || [];
        let y = 38;

        const atkBtn = UI.BtnGold(20, y, G.W / 2 - 26, 44, 'Melee Attack');
        atkBtn.onClick = function() { combatScene.doPlayerAttack(null, 'melee'); };
        this.data.actionButtons.push(atkBtn);

        // Sneak button (STL-03) — toggle stealth mode
        const isStealthed = typeof StealthSystem !== 'undefined' && StealthSystem.isStealthed(hero.id);
        const sneakBtn = UI.Button(G.W / 2 + 6, y, G.W / 2 - 26, 44, isStealthed ? 'Stand Up' : 'Sneak', isStealthed ? R.colors.blue : R.colors.btn);
        sneakBtn.onClick = function() {
          const nowStealthed = typeof StealthSystem !== 'undefined' && StealthSystem.isStealthed(hero.id);
          if (typeof StealthSystem !== 'undefined') {
            StealthSystem.setStealth(hero.id, !nowStealthed);
            combatScene.data.log.push(nowStealthed ? hero.name + ' stands up.' : hero.name + ' enters stealth.');
            if (nowStealthed) StealthSystem.breakStealth(hero.id);
          }
          combatScene.buildActionButtons();
        };
        this.data.actionButtons.push(sneakBtn);
        y += 46;

        const defBtn = UI.Button(20, y, G.W / 2 - 26, 44, 'Guard');
        defBtn.onClick = function() { combatScene.doDefend(); };
        this.data.actionButtons.push(defBtn);

        const rangedBtn = UI.Button(G.W / 2 + 6, y, G.W / 2 - 26, 44, 'Ranged Attack', R.colors.blue);
        rangedBtn.onClick = function() { combatScene.doPlayerAttack(null, 'ranged'); };
        this.data.actionButtons.push(rangedBtn);
        y += 46;

        if (hero.weaponType === 'bow' || (hero.skillTypes || []).indexOf('ranged') >= 0) {
          const rangedBtn = UI.Button(20, y, G.W - 40, 44, 'Ranged Attack', R.colors.blue);
          rangedBtn.onClick = function() { combatScene.doPlayerAttack(null, 'ranged'); };
          this.data.actionButtons.push(rangedBtn);
          y += 46;
        }

        for (const skill of skills) {
          const label = skill.name + ' (' + (skill.cost || 0) + ' MP)';
          const btn = UI.Button(20, y, G.W - 40, 44, label);
          btn.data = skill;
          btn.enabled = hero.mp >= (skill.cost || 0);
          btn.onClick = function() { combatScene.doPlayerAttack(this.data); };
          this.data.actionButtons.push(btn);
          y += 46;
        }

        // Throw Stone — distraction (STL-05)
        const distractBtn = UI.Button(20, y, G.W - 40, 44, 'Throw Stone', R.colors.blue);
        distractBtn.onClick = function() {
          const actor = Combat.getCurrentActor();
          if (actor && actor.type === 'hero') {
            const hero = actor.ref;
            if (typeof StealthSystem !== 'undefined') {
              const distraction = StealthSystem.createDistraction(
                { x: hero.x || 10, y: hero.y || 7.5 },
                50, // intensity
                5   // duration
              );
              combatScene.data.distractions.push(distraction);
              combatScene.data.log.push(hero.name + ' throws a stone to create a distraction.');
              StealthSystem.makeNoise(hero.id, 30, { x: hero.x || 10, y: hero.y || 7.5 });
            }
            combatScene.advanceTurn();
          }
        };
        this.data.actionButtons.push(distractBtn);
        y += 46;

        // Zone Control — create area denial (POS-03)
        const zoneBtn = UI.Button(20, y, G.W - 40, 44, 'Zone Control', R.colors.purple);
        zoneBtn.onClick = function() {
          const actor = Combat.getCurrentActor();
          if (actor && actor.type === 'hero') {
            const hero = actor.ref;
            if (typeof PositioningSystem !== 'undefined') {
              // Create zone at target enemy position
              const target = combatScene.data.selectedEnemy;
              if (target) {
                PositioningSystem.createZoneControl(
                  G.state.currentZone,
                  target.x || 10, target.y || 7.5,
                  2, // radius
                  'slow', // type
                  hero.id,
                  3, // duration
                  { slow: PositioningSystem.defaults.zoneControlSlow, damagePerTick: PositioningSystem.defaults.zoneControlDamagePerTick }
                );
                combatScene.data.log.push(hero.name + ' creates a Zone of Control at ' + target.name + '!');
              }
            }
            combatScene.advanceTurn();
          }
        };
        this.data.actionButtons.push(zoneBtn);
        y += 46;

        const consumables = (G.state.inventory || []).filter(function(item) {
          return item && item.type === 'consumable' && (item.qty === undefined || item.qty > 0);
        }).slice(0, 4);
        for (const item of consumables) {
          const itemBtn = UI.Button(20, y, G.W - 40, 44, 'Item: ' + item.name, R.colors.green);
          itemBtn.data = item;
          itemBtn.onClick = function() { combatScene.doUseItem(this.data); };
          this.data.actionButtons.push(itemBtn);
          y += 46;
        }

        const beast = (G.state.spiritBeasts || []).find(b => b.id === G.state.activeBeast);
        if (beast) {
          if (this.data.beastCooldown <= 0) {
            const beastLabel = 'Beast: ' + beast.name + ' \u2192 ' + beast.skill;
            const beastBtn = UI.Button(20, y, G.W - 40, 44, beastLabel, R.colors.green);
            beastBtn.onClick = function() { combatScene.doBeastSkill(); };
            this.data.actionButtons.push(beastBtn);
            y += 46;
          } else {
            const cdLabel = this.data.beastSkillUsed ? 'Beast: ' + beast.name + ' (used)' : 'Beast: ' + beast.name + ' (' + this.data.beastCooldown + 't)';
            const cdBtn = UI.Button(20, y, G.W - 40, 44, cdLabel, R.colors.btn);
            cdBtn.enabled = false;
            this.data.actionButtons.push(cdBtn);
            y += 46;
          }
        }

        // Phase 25 signature combos: one duo button when a Legend pair is able.
        // Display only — Combat.performSignatureCombo owns execution. No new
        // visual layer: result flows through the existing log band + Toast.
        try {
          if (typeof BondSystem !== 'undefined' && BondSystem && typeof BondSystem.comboAvailable === 'function') {
            const orderedIds = this.data.heroes.map(function(h) { return h && h.id; });
            let playerId = orderedIds[0];
            try {
              if (typeof G !== 'undefined' && G && G.state && G.state.player && G.state.player.id) playerId = G.state.player.id;
            } catch (e) {}
            const avail = BondSystem.comboAvailable(hero.id, orderedIds, playerId);
            if (avail && avail.available) {
              const partner = this.data.heroes.find(function(h) { return h && h.id === avail.partnerId && h.hp > 0; });
              if (partner) {
                let comboName = 'Duo Skill';
                try {
                  const def = BondSystem.comboFor(hero.id);
                  if (def && def.name) comboName = def.name;
                } catch (e) {}
                const duoBtn = UI.BtnGold(20, y, G.W - 40, 44, 'Duo: ' + comboName + ' (' + partner.name + ')');
                duoBtn.onClick = function() { combatScene.doSignatureCombo(); };
                this.data.actionButtons.push(duoBtn);
                y += 46;
              }
            }
          }
        } catch (e) {}

        y += 4;

        const autoBtn = UI.Button(20, y, (G.W - 40) / 2 - 3, 44, this.data.autoBattle ? 'Auto: ON' : 'Auto: OFF', this.data.autoBattle ? R.colors.green : R.colors.btn);
        autoBtn.onClick = function() {
          combatScene.data.autoBattle = !combatScene.data.autoBattle;
          combatScene.buildActionButtons();
          if (combatScene.data.autoBattle) combatScene.doAutoTurn();
        };
        this.data.actionButtons.push(autoBtn);

        const flee = UI.Button(G.W / 2 + 3, y, (G.W - 40) / 2 - 3, 44, 'Flee');
        flee.onClick = function() { combatScene.doFlee(); };
        this.data.actionButtons.push(flee);

        this.data.enemyButtons = [];
        let ey = 6;
        for (const enemy of this.data.enemies) {
          if (enemy.hp <= 0) continue;
          const isSelected = this.data.selectedEnemy === enemy;
          const btn = UI.Button(G.W - 62, ey, 56, 38, enemy.name.substring(0, 5), isSelected ? R.colors.btnGold : R.colors.btn, null, null, 5);
          btn._enemyRef = enemy;
          btn.onClick = (function(e) {
            return function() {
              combatScene.data.selectedEnemy = e;
              combatScene.buildActionButtons();
            };
          })(enemy);
          this.data.enemyButtons.push(btn);
          ey += 32;
        }
      }
    } else if (this.data.turnState === 'result') {
      const btn = UI.BtnGold(100, 10, 200, 42, 'Continue');
      btn.onClick = function() {
        gScene('ashram', true);
      };
      this.data.actionButtons.push(btn);
    }
  },

  doAutoTurn: function() {
    if (!this.data.autoBattle || this.data.turnState !== 'playerTurn') return;
    const actor = Combat.getCurrentActor();
    if (!actor || actor.type !== 'hero') return;
    const hero = actor.ref;
    const skills = hero.skills || [];
    const usableSkills = skills.filter(s => hero.mp >= (s.cost || 0));
    if (usableSkills.length > 0 && Math.random() < 0.4) {
      const skill = usableSkills[Math.floor(Math.random() * usableSkills.length)];
      this.doPlayerAttack(skill);
    } else {
      this.doPlayerAttack(null);
    }
  },

  doBeastSkill: function() {
    const beast = (G.state.spiritBeasts || []).find(b => b.id === G.state.activeBeast);
    if (!beast) return;
    const beastData = SPIRIT_BEASTS[beast.id];
    if (!beastData) return;
    const skill = beastData.skill;

    // Phase 27 beast power (BST-02): bond hearts raise skill potency.
    // Guarded read; absent BeastBond = legacy magnitudes, no aura.
    var bondHeart = 0, bondMult = 1, bondAura = null;
    try {
      if (typeof BeastBond !== 'undefined' && BeastBond) {
        if (typeof BeastBond.potencyFor === 'function') {
          var p = BeastBond.potencyFor(beast.id);
          if (p && typeof p === 'object') {
            bondHeart = Math.max(0, Math.min(3, Math.floor(Number(p.heart)) || 0));
            bondMult = Number(p.mult);
            if (!Number.isFinite(bondMult) || bondMult < 1) bondMult = 1;
          }
        }
        if (typeof BeastBond.auraFor === 'function') bondAura = BeastBond.auraFor(beast.id) || null;
      }
    } catch (e) { bondHeart = 0; bondMult = 1; bondAura = null; }

    switch (skill) {
      case 'Howl':
        for (const h of this.data.heroes) {
          if (h.hp > 0) Combat.applyBuff(h, 'atkBuff', 1 + 0.10 * bondMult, 3);
        }
        this.data.log.push('Beast: Howl — Party ATK +10% for 3 turns');
        break;

      case 'Venom Bite': {
        let t = this.data.selectedEnemy;
        if (!t || t.hp <= 0) t = Combat.getRandomEnemy();
        if (t) { Combat.applyAilment(t, 'visha', 3 + bondHeart); this.data.log.push('Beast: Venom Bite — ' + t.name + ' poisoned!'); }
        break;
      }

      case 'Dark Veil':
        for (const e of this.data.enemies) {
          if (e.hp > 0) Combat.applyBuff(e, 'accDebuff', 1 - 0.15 * bondMult, 3);
        }
        this.data.log.push('Beast: Dark Veil — Enemy accuracy reduced');
        break;

      case 'Fortify':
        for (const h of this.data.heroes) {
          if (h.hp > 0) Combat.applyBuff(h, 'defBuff', 1 + 0.20 * bondMult, 3);
        }
        this.data.log.push('Beast: Fortify — Party DEF +20% for 3 turns');
        break;

      case 'Spirit Flame': {
        let t = this.data.selectedEnemy;
        if (!t || t.hp <= 0) t = Combat.getRandomEnemy();
        if (t) {
          const dmg = Math.max(1, Math.floor(25 * (1 + (beast.mag || 1) * 0.1) * bondMult));
          t.hp -= dmg;
          if (t.hp < 0) t.hp = 0;
          if (t.hp <= 0) this.deathBurstAt(t, false);
          this.data.log.push('Beast: Spirit Flame — ' + t.name + ' takes ' + dmg + ' damage');
        }
        break;
      }

      case 'Tempest': {
        const tempestDmg = Math.max(1, Math.floor(40 * (1 + (beast.mag || 1) * 0.1) * bondMult));
        for (const e of this.data.enemies) {
          if (e.hp <= 0) continue;
          e.hp -= tempestDmg;
          if (e.hp < 0) e.hp = 0;
          if (e.hp <= 0) this.deathBurstAt(e, false);
        }
        this.data.log.push('Beast: ' + beast.name + ' — Tempest AoE ' + tempestDmg + ' wind dmg to all');
        R.screenShake(6, 0.3);
        break;
      }

      case 'Rebirth Flame': {
        const fallen = this.data.heroes.find(h => h.hp <= 0);
        if (fallen) {
          fallen.hp = Math.floor(fallen.maxHp * (0.30 + 0.05 * bondHeart));
          this.data.log.push('Beast: Rebirth Flame — ' + fallen.name + ' revived with 30% HP!');
          this.data.beastSkillUsed = true;
          this.data.beastCooldown = 999;
        } else {
          this.data.log.push('No fallen allies to revive!');
          this.buildActionButtons();
          return;
        }
        break;
      }

      case 'Shell Guard': {
        const t = Combat.getRandomHero();
        if (t) {
          Combat.applyBuff(t, 'shield', Math.floor(20 * bondMult), 2);
          this.data.log.push('Beast: Shell Guard — ' + t.name + ' shielded for 20 damage');
        }
        break;
      }

      case 'Rending Claw': {
        let t = this.data.selectedEnemy;
        if (!t || t.hp <= 0) t = Combat.getRandomEnemy();
        if (t) {
          const dmg = Math.max(1, Math.floor(30 * (1 + (beast.str || 1) * 0.1) * bondMult));
          t.hp -= dmg;
          if (t.hp < 0) t.hp = 0;
          if (t.hp <= 0) this.deathBurstAt(t, false);
          Combat.applyAilment(t, 'rakta', 3 + bondHeart);
          this.data.log.push('Beast: Rending Claw — ' + t.name + ' takes ' + dmg + ' damage + Bleed!');
        }
        break;
      }

      case 'Mirage': {
        let t = this.data.selectedEnemy;
        if (!t || t.hp <= 0) t = Combat.getRandomEnemy();
        if (t) {
          Combat.applyAilment(t, 'confuse', 1 + bondHeart);
          this.data.log.push('Beast: Mirage — ' + t.name + ' confused!');
        }
        break;
      }
    }

    // Phase 27 beast power: heart-2 aura fires on skill use (BST-02).
    // Combat authority: buffs via Combat.applyBuff, heals clamped on clones.
    try {
      if (bondAura && bondAura.effect && typeof Combat !== 'undefined' && Combat) {
        const fx = bondAura.effect;
        const living = this.data.heroes.filter(function(h) { return h && h.hp > 0; });
        if (fx.kind === 'heal' && Number.isFinite(Number(fx.amount))) {
          const amt = Math.max(0, Math.floor(Number(fx.amount)));
          for (const h of living) h.hp = Math.min(h.maxHp || h.hp, h.hp + amt);
          this.data.log.push('Beast aura: ' + bondAura.name + ' — party mended');
        } else if (fx.kind === 'shield' && living.length > 0 && typeof Combat.applyBuff === 'function') {
          Combat.applyBuff(living[Math.floor(Math.random() * living.length)], 'shield', Math.max(0, Math.floor(Number(fx.amount))), 2);
          this.data.log.push('Beast aura: ' + bondAura.name + ' — ally warded');
        } else if (fx.kind === 'buff' && (fx.buff === 'atkBuff' || fx.buff === 'defBuff') && typeof Combat.applyBuff === 'function') {
          const val = Number(fx.value) || 1;
          const turns = Math.max(1, Math.floor(Number(fx.turns)) || 1);
          for (const h of living) Combat.applyBuff(h, fx.buff, val, turns);
          this.data.log.push('Beast aura: ' + bondAura.name + ' — party empowered');
        }
      }
    } catch (e) {}

    if (!this.data.beastSkillUsed) this.data.beastCooldown = 2;
    Combat.checkBattleEnd();
    if (Combat.battleOver) {
      this.endBattle();
    } else {
      this.advanceTurn();
    }
  },

  // Spawn a death burst at an entity's battlefield position.
  deathBurstAt: function(entity, isHero) {
    let x, y;
    if (isHero) {
      const idx = Math.max(0, this.data.heroes.indexOf(entity));
      x = idx * 70 + 30;
      y = 50;
    } else {
      const idx = Math.max(0, this.data.enemies.indexOf(entity));
      x = 370 - idx * 70;
      y = 50;
    }
    R.deathBurst(x, y, isHero ? R.colors.blue : R.colors.red);
  },

  resolveReactionAction: function(action, forcedGrade) {
    if (this.data.turnState !== 'reactionWindow' || this.data.reactionResolved || !this.data.enemyIntent) return false;
    this.data.reactionResolved = true;
    if (this.data.reactionTimer) clearTimeout(this.data.reactionTimer);
    if (this.data.reactionAutoTimer) clearTimeout(this.data.reactionAutoTimer);
    this.data.reactionTimer = null;
    this.data.reactionAutoTimer = null;
    const elapsed = this.data.reactionDuration - this.data.reactionRemaining;
    const grade = forcedGrade || Combat.getTimingGrade(elapsed, this.data.reactionDuration);
    const intent = this.data.enemyIntent;
    const result = Combat.resolveReaction(intent, action, grade);
    const target = intent.target;
    const enemy = intent.enemy;
    const gradeText = grade.toUpperCase();
    if (result.outcome === 'evade') {
      this.data.log.push(target.name + ' ' + action + ' ' + gradeText + ' — evaded ' + intent.name + '!');
    } else if (result.outcome === 'parry') {
      this.data.log.push(target.name + ' parried ' + intent.name + ' (' + gradeText + ') — no damage');
    } else if (result.outcome === 'interrupt') {
      this.data.log.push(target.name + ' interrupted ' + intent.name + ' (' + gradeText + ')');
    } else if (result.dmg > 0) {
      const resultWord = result.outcome === 'mitigation' ? 'mitigated' : 'failed to stop';
      this.data.log.push(target.name + ' ' + resultWord + ' ' + intent.name + ' (' + gradeText + ') for ' + result.dmg + ' damage');
    } else {
      this.data.log.push(target.name + ' ' + gradeText + ' — ' + intent.name + ' had no effect');
    }
    if (result.counter && result.counter.dmg > 0) {
      this.data.log.push('Counter! ' + target.name + ' hits ' + enemy.name + ' for ' + result.counter.dmg);
      if (enemy.hp <= 0) this.deathBurstAt(enemy, false);
    }
    if (result.dmg > 0) {
      const enemyIdx = this.data.enemies.indexOf(enemy);
      const targetIdx = this.data.heroes.findIndex(h => h.id === target.id);
      R.fireProjectile(370 - enemyIdx * 70, 50, targetIdx * 70 + 30, 50, R.colors.red, 200, 'spear');
      const reactionFxRunId = this.data.runId;
      const reactionElement = enemy.ailment === 'agni' ? 'fire' : enemy.ailment === 'shila' ? 'ice' : enemy.ailment === 'vayu' ? 'lightning' : enemy.ailment === 'vajra' ? 'lightning' : 'dark';
      setTimeout(function() {
        if (G.currentScene === combatScene && combatScene.data.runId === reactionFxRunId) {
          R.damageNumber(G.ctx, targetIdx * 70 + 30, 30, result.dmg, R.colors.red, { element: reactionElement, crit: result.isCrit || false });
          if (typeof R.elementBurst === 'function') R.elementBurst(targetIdx * 70 + 30, 30, reactionElement, result.isCrit || false);
        }
      }, 200);
      if (target.hp <= 0) this.deathBurstAt(target, true);
      R.screenShake(3, 0.15);
    }
    this.data.enemyIntent = null;
    this.data.turnState = 'enemyTurn';
    if (Combat.battleOver) this.endBattle();
    else this.advanceTurn();
    return true;
  },

  doUseItem: function(item) {
    const actor = Combat.getCurrentActor();
    if (!actor || actor.type !== 'hero' || !item) return;
    const index = (G.state.inventory || []).indexOf(item);
    if (index < 0 || (item.qty !== undefined && item.qty <= 0)) return;
    // Track tutorial flag for HP potion usage
    if (item.name === 'HP Potion') {
      G.state.tourSeen = G.state.tourSeen || {};
      if (!G.state.tourSeen.tutorialFlags) G.state.tourSeen.tutorialFlags = {};
      G.state.tourSeen.tutorialFlags.usedHpPotion = true;
    }
    applyItemEffect(item, actor.ref);
    Economy.removeItem(index);
    this.data.log.push(actor.ref.name + ' uses ' + item.name + '.');
    Audio.heal();
    this.advanceTurn();
  },

  doPlayerAttack: function(skill, attackMode) {
    const actor = Combat.getCurrentActor();
    if (!actor || actor.type !== 'hero') return;
    const hero = actor.ref;
    if (skill && skill.cost) {
      if (hero.mp < skill.cost) return;
      hero.mp -= skill.cost;
    }
    // Track tutorial flag for melee attack or Gandiva Shot
    if (!skill) {
      G.state.tourSeen = G.state.tourSeen || {};
      if (!G.state.tourSeen.tutorialFlags) G.state.tourSeen.tutorialFlags = {};
      G.state.tourSeen.tutorialFlags.usedMeleeAttack = true;
    } else if (skill.name === 'Gandiva Shot') {
      G.state.tourSeen = G.state.tourSeen || {};
      if (!G.state.tourSeen.tutorialFlags) G.state.tourSeen.tutorialFlags = {};
      G.state.tourSeen.tutorialFlags.usedGandivaShot = true;
    }
    let target = this.data.selectedEnemy;
    if (!target || target.hp <= 0) {
      target = Combat.getRandomEnemy();
    }
    if (!target) return;

    if (skill && skill.heal) {
      for (const h of this.data.heroes) {
        if (h.hp > 0) {
          const healAmt = Math.floor(h.maxHp * skill.heal);
          h.hp = Math.min(h.maxHp, h.hp + healAmt);
        }
      }
      this.data.log.push(hero.name + ' uses ' + skill.name + ' — party healed!');
      this.data.damageFlash = 0.2;
      this.advanceTurn();
      return;
    }

    // Check for backstab (STL-04): attacking from stealth behind target
    let isBackstab = false;
    let backstabMultiplier = 1.0;
    if (typeof StealthSystem !== 'undefined' && StealthSystem.isStealthed(hero.id) && !skill) {
      // Only melee attacks from stealth can backstab
      const heroStealth = StealthSystem.entityStealth[hero.id];
      const targetStealth = StealthSystem.entityStealth[target.id];
      if (heroStealth && heroStealth.isHidden) {
        // Backstab requires LOS to target (can't backstab through walls) — Phase 93
        const hasLOS = typeof Rasterizer !== 'undefined' && Rasterizer.hasLineOfSight
          ? Rasterizer.hasLineOfSight(hero.x, hero.y, target.x, target.y)
          : true;
        if (hasLOS && StealthSystem.canBackstab(hero.id, target.id, hero.angle || 0, target.angle || Math.PI)) {
          isBackstab = true;
          backstabMultiplier = StealthSystem.getBackstabMultiplier();
        }
      }
    }

    const result = Combat.performAttack(hero, target, skill);
    // Apply positioning modifiers (POS-01 through POS-05) using synced map positions — Phase 93
    let finalDmg = result.dmg;
    if (typeof PositioningSystem !== 'undefined') {
      const mods = PositioningSystem.calculateAttackModifiers(hero, target, G.state.currentZone, attackMode === 'ranged');
      finalDmg = Math.floor(finalDmg * mods.damageMultiplier / Math.max(0.1, mods.defenseMultiplier));
      if (mods.source.length > 0) {
        this.data.log.push('[' + mods.source.join(', ') + ']');
      }
    }
    // Apply backstab multiplier
    if (isBackstab) {
      finalDmg = Math.floor(finalDmg * backstabMultiplier);
      this.data.log.push(hero.name + ' BACKSTABS ' + target.name + ' for ' + finalDmg + ' damage!');
    } else {
      const modeText = attackMode === 'ranged' ? ' with a ranged attack' : '';
      this.data.log.push(hero.name + modeText + ' attacks ' + target.name + ' for ' + finalDmg + (result.isCrit ? ' CRIT!' : ''));
    }
    // Apply final damage
    target.hp -= finalDmg;
    this.data.damageFlash = 0.2;
    if (target.hp <= 0) this.deathBurstAt(target, false);
    // Attacking breaks stealth (STL-03)
    if (typeof StealthSystem !== 'undefined') {
      StealthSystem.breakStealth(hero.id);
      // Make noise on attack
      StealthSystem.makeNoise(hero.id, 60, { x: hero.x || 10, y: hero.y || 7.5 });
    }
    const heroIdx = this.data.heroes.findIndex(h => h.id === hero.id);
    const heroX = Math.max(0, heroIdx) * 70 + 30;
    const heroY = 50;
    const enemyIdx = this.data.enemies.indexOf(target);
    const enemyX = 370 - enemyIdx * 70;
    const enemyY = 50;
    const weaponType = hero.weaponType || 'bow';
    const projType = weaponType === 'bow' ? 'arrow' : weaponType === 'spear' ? 'spear' : 'mace';
    R.fireProjectile(heroX, heroY, enemyX, enemyY, result.isCrit ? R.colors.goldLight : R.colors.gold, 250, projType);
    const playerFxRunId = this.data.runId;
    const playerElement = hero.ailment === 'agni' ? 'fire' : hero.ailment === 'shila' ? 'ice' : hero.ailment === 'vayu' ? 'lightning' : hero.ailment === 'vajra' ? 'lightning' : 'dark';
    setTimeout(function() {
      if (G.currentScene === combatScene && combatScene.data.runId === playerFxRunId) {
        R.damageNumber(G.ctx, enemyX, enemyY - 20, result.dmg, result.isCrit ? R.colors.gold : R.colors.red, { element: playerElement, crit: result.isCrit });
        if (typeof R.elementBurst === 'function') R.elementBurst(enemyX, enemyY - 20, playerElement, result.isCrit);
      }
    }, 200);
    if (target.hp <= 0) this.deathBurstAt(target, false);

    // Battle Wizard: an offensive skill follows up with a half-strength second strike.
    if (hero.dualCast && skill && !skill.heal && target.hp > 0) {
      const echo = JSON.parse(JSON.stringify(skill));
      echo.dmg = (skill.dmg || 1) * 0.5;
      const r2 = Combat.performAttack(hero, target, echo);
      this.data.log.push('Dual cast! ' + hero.name + ' strikes again for ' + r2.dmg);
      if (target.hp <= 0) this.deathBurstAt(target, false);
    }
    R.screenShake(result.isCrit ? 8 : 4, result.isCrit ? 0.4 : 0.2);
    this.advanceTurn();
  },

  doSignatureCombo: function() {
    // Phase 25: execute the current hero's Legend duo skill through Combat
    // authority. Feedback reuses the existing log band + Toast only.
    const actor = Combat.getCurrentActor();
    if (!actor || actor.type !== 'hero' || this.data.turnState !== 'playerTurn') return;
    const hero = actor.ref;
    if (!hero || hero.hp <= 0) return;
    let avail = null;
    try {
      if (typeof BondSystem === 'undefined' || !BondSystem || typeof BondSystem.comboAvailable !== 'function') return;
      const orderedIds = this.data.heroes.map(function(h) { return h && h.id; });
      let playerId = orderedIds[0];
      try {
        if (typeof G !== 'undefined' && G && G.state && G.state.player && G.state.player.id) playerId = G.state.player.id;
      } catch (e) {}
      avail = BondSystem.comboAvailable(hero.id, orderedIds, playerId);
    } catch (e) { return; }
    if (!avail || !avail.available) return;
    const partner = this.data.heroes.find(function(h) { return h && h.id === avail.partnerId && h.hp > 0; });
    if (!partner) return;
    let target = this.data.selectedEnemy;
    if (!target || target.hp <= 0) target = Combat.getRandomEnemy();
    let result = null;
    try {
      result = Combat.performSignatureCombo(hero, partner, { target: target });
    } catch (e) { result = null; }
    if (!result || !result.ok) {
      this.data.log.push(hero.name + ' + ' + partner.name + ': the duo falters — no opening.');
      this.advanceTurn();
      return;
    }
    for (const line of (result.lines || []).slice(0, 2)) this.data.log.push(line);
    if (typeof UI !== 'undefined' && UI.Feedback) UI.Feedback.Toast(result.name + ' unleashed!', { color: R.colors.gold, icon: '★' });
    try { Audio.skill(); } catch (e) {}
    this.data.damageFlash = 0.2;
    this.advanceTurn();
  },

  doDefend: function() {
    const actor = Combat.getCurrentActor();
    if (!actor || actor.type !== 'hero') return;
    const hero = actor.ref;
    // Track tutorial flag for Guard usage
    G.state.tourSeen = G.state.tourSeen || {};
    if (!G.state.tourSeen.tutorialFlags) G.state.tourSeen.tutorialFlags = {};
    G.state.tourSeen.tutorialFlags.usedGuard = true;
    Combat.applyBuff(hero, 'defBuff', 1.5, 1);
    this.data.log.push(hero.name + ' defends!');
    this.advanceTurn();
  },

  doFlee: function() {
    if (G.state.isBossFight) {
      this.data.log.push('Cannot flee from a boss!');
      if (typeof UI !== 'undefined' && UI.Feedback) UI.Feedback.Toast('Cannot flee from a boss!', { color: R.colors.danger, icon: '🔒' });
      return;
    }
    if (Math.random() < 0.5) {
      this.data.log.push('Fled successfully!');
      if (typeof ZoneRewardSystem !== 'undefined') ZoneRewardSystem.clearPending();
      G.state.fledCombat = true;
      gScene('ashram');
    } else {
      this.data.log.push('Failed to flee!');
      this.advanceTurn();
    }
  },

  advanceTurn: function() {
    if (this.data.autoTimer) {
      clearTimeout(this.data.autoTimer);
      this.data.autoTimer = null;
    }
    Combat.nextTurn();
    this.data.buttons = [];
    this.data.actionButtons = [];
    if (this.data.beastCooldown > 0) this.data.beastCooldown--;
    if (!this.data.enemies.some(e => e === this.data.selectedEnemy && e.hp > 0)) {
      this.data.selectedEnemy = this.data.enemies.find(e => e.hp > 0) || null;
    }
    if (Combat.battleOver) {
      this.endBattle();
      return;
    }
    const actor = Combat.getCurrentActor();
    if (actor && actor.type !== 'enemy') this.data.turnCount++;
    if (actor && actor.type === 'enemy') {
      this.data.turnState = 'enemyTurn';
      this.doEnemyTurn(actor);
    } else {
      this.data.turnState = 'playerTurn';
      this.buildActionButtons();
      if (this.data.autoBattle) {
        var autoRunId = this.data.runId;
        this.data.autoTimer = setTimeout(function() {
          combatScene.data.autoTimer = null;
          if (G.currentScene !== combatScene || combatScene.data.runId !== autoRunId) return;
          combatScene.doAutoTurn();
        }, 300);
      }
    }
  },

  doEnemyTurn: function(actor) {
    const enemy = actor.ref;
    
    // Stealth detection (STL-02): Enemy checks if it can detect heroes
    let detectedHeroes = this.data.heroes.filter(h => h.hp > 0);
    if (typeof StealthSystem !== 'undefined') {
      // Create position objects for enemies (simplified positions)
      const enemyPos = { x: 10, y: 7.5 }; // Enemy position in arena
      const enemyAngle = 0; // Facing forward
      
      // Check for distractions first (STL-05)
      if (this.data.distractions && this.data.distractions.length > 0) {
        for (const dist of this.data.distractions) {
          if (!dist.investigated && StealthSystem.checkDistraction(enemy.id, dist, enemyPos)) {
            // Enemy investigates distraction
            this.data.log.push(enemy.name + ' investigates a noise...');
            StealthSystem.markDistractionInvestigated(dist);
            var enemyRunId = this.data.runId;
            this.data.enemyTimer = setTimeout(function() {
              combatScene.data.enemyTimer = null;
              if (G.currentScene !== combatScene || combatScene.data.runId !== enemyRunId) return;
              combatScene.advanceTurn();
            }, 500);
            return;
          }
        }
      }
      
      // Detect heroes using LOS + stealth
      detectedHeroes = StealthSystem.getDetectedEntities(
        enemy.id,
        enemyPos,
        enemyAngle,
        this.data.heroes.filter(h => h.hp > 0).map(h => ({ id: h.id, x: 10, y: 7.5 })) // Simplified hero positions
      );
      
      // If no heroes detected, enemy might attack randomly or wait
      if (detectedHeroes.length === 0) {
        this.data.log.push(enemy.name + ' cannot detect any targets!');
        // Still prepare intent but with random target
        const intent = Combat.prepareEnemyIntent(enemy);
        if (!intent.target || intent.target.hp <= 0) {
          intent.target = this.data.heroes.find(h => h.hp > 0) || this.data.heroes[0];
        }
        this.data.enemyIntent = intent;
      } else {
        // Filter intent to only target detected heroes
        const intent = Combat.prepareEnemyIntent(enemy);
        if (intent.target && !detectedHeroes.find(h => h.id === intent.target.id)) {
          // Target not detected, pick a detected one
          intent.target = detectedHeroes[Math.floor(Math.random() * detectedHeroes.length)];
        }
        this.data.enemyIntent = intent;
      }
    } else {
      // No stealth system, use normal intent
      this.data.enemyIntent = Combat.prepareEnemyIntent(enemy);
    }
    
    if (this.data.enemyIntent.skipped) {
      if (this.data.enemyIntent.skipped === 'stunned') this.data.log.push(enemy.name + ' is stunned and skips its turn!');
      else if (this.data.enemyIntent.skipped === 'confused') this.data.log.push(enemy.name + ' is confused and skips its turn!');
      else this.data.log.push(enemy.name + ' has no target!');
      var enemyRunId = this.data.runId;
      this.data.enemyTimer = setTimeout(function() {
        combatScene.data.enemyTimer = null;
        if (G.currentScene !== combatScene || combatScene.data.runId !== enemyRunId) return;
        combatScene.advanceTurn();
      }, 500);
      return;
    }

    this.data.turnState = 'reactionWindow';
    this.data.reactionResolved = false;
    this.data.reactionDuration = 1.3;
    this.data.reactionRemaining = this.data.reactionDuration;
    this.buildActionButtons();
    var reactionRunId = this.data.runId;
    var intentVersion = intent.version;
    this.data.reactionTimer = setTimeout(function() {
      if (G.currentScene !== combatScene || combatScene.data.runId !== reactionRunId ||
          !combatScene.data.enemyIntent || combatScene.data.enemyIntent.version !== intentVersion) return;
      combatScene.resolveReactionAction('guard', 'missed');
    }, this.data.reactionDuration * 1000);
    if (this.data.autoBattle) {
      this.data.reactionAutoTimer = setTimeout(function() {
        if (G.currentScene !== combatScene || combatScene.data.runId !== reactionRunId || combatScene.data.reactionResolved) return;
        combatScene.resolveReactionAction('guard');
      }, 160);
    }
  },

  endBattle: function() {
    this.data.turnState = 'result';
    const won = this.data.enemies.every(e => e.hp <= 0);
    // Phase 24 combat bonds: linger lasts exactly one completed battle —
    // consume here so both victory and defeat advance the bookkeeping.
    // Never blocks the result path.
    try {
      if (typeof BondSystem !== 'undefined' && BondSystem.consumeLingerAfterBattle) {
        const lingerCleared = BondSystem.consumeLingerAfterBattle();
        if (lingerCleared > 0 && typeof UI !== 'undefined' && UI.Feedback) {
          UI.Feedback.Toast('Lingering bond faded (' + lingerCleared + ')', { color: R.colors.textDim, icon: '🌙' });
        }
      }
    } catch (e) {}
    const isBossFight = !!G.state.isBossFight;
    const heroes = this.data.heroes;
    const totalHp = heroes.reduce((s, h) => s + Math.max(0, h.hp), 0);
    const totalMax = heroes.reduce((s, h) => s + Math.max(1, h.maxHp), 0);
    Progression.adjustChallenge({
      won: won,
      hpPct: totalHp / totalMax,
      turnsPerEnemy: this.data.turnCount / Math.max(1, this.data.enemies.length)
    });
    this.data.buttons = [];
    this.data.enemyButtons = [];
    this.data.actionButtons = [];
    Combat.awardBeastXP();
      if (won) {
        // Check if this was the first battle
        const isFirstBattle = TourSystem.active === 'firstBattle' && !G.state.tourSeen?.firstBattle;
        let gainedGold, xpPerHero;
        
        if (isFirstBattle) {
          // First battle fixed rewards: 50 XP per hero, 15 gold total
          xpPerHero = 50;
          gainedGold = 15;
          Economy.addGold(gainedGold);
          // Mark first battle as complete
          G.state.tourSeen = G.state.tourSeen || {};
          G.state.tourSeen.firstBattle = true;
          // Grant first combat affinity bonus
          if (typeof BondSystem !== 'undefined' && BondSystem.addFirstCombatBonus) {
            BondSystem.addFirstCombatBonus();
          }
          // Advance tour to final step (victory)
          TourSystem.advance();
        } else {
          const loot = Combat.getLoot();
          gainedGold = Math.floor(loot.gold * (1 + Progression.perkValue('kirti') / 100));
          const dream = (typeof AURAS !== 'undefined' && AURAS.getTotal) ? AURAS.getTotal('dreamReward') : 0;
          if (dream) gainedGold = Math.floor(gainedGold * (1 + dream / 100));
          Economy.addGold(gainedGold);
          xpPerHero = Math.floor(loot.xp / Math.max(1, this.data.heroes.filter(h => h.hp > 0).length));
        }
        // Ticker state: the result screen counts these up over ~0.5s.
        this.data.rewards = { gold: gainedGold, xp: xpPerHero, shownG: 0, shownX: 0 };
        if (!isFirstBattle) {
          Progression.addPartyXP(xpPerHero);
        } else {
          // For first battle, add XP directly
          Progression.addPartyXP(xpPerHero);
        }
      for (const e of this.data.enemies) {
        if (e.hp <= 0) QuestSystem.trackKill(e.id, G.state.currentZone, !!e.isBoss);
      }
      this.data.log.push('Victory! Gained ' + loot.gold + ' gold, ' + xpPerHero + ' XP each');
      if (typeof UI !== 'undefined' && UI.Feedback) UI.Feedback.Toast('Victory! +' + loot.gold + 'g, +' + xpPerHero + ' XP', { color: R.colors.gold, icon: '★' });

      let zoneReward = null;
      if (typeof ZoneRewardSystem !== 'undefined') {
        zoneReward = isBossFight
          ? ZoneRewardSystem.completeZone(G.state.currentZone)
          : ZoneRewardSystem.commitPendingProgress();
        for (const message of zoneReward.messages || []) this.data.log.push(message);
        if (zoneReward.changed && zoneReward.messages && zoneReward.messages.length) {
          const visibleMessages = zoneReward.completionReward ? zoneReward.messages.slice(-2) : zoneReward.messages;
          Notify.show(visibleMessages.join(' | '), 5, R.colors.gold);
        }
      }
      if (!isBossFight && zoneReward) {
        const committedAmount = Math.max(0, (zoneReward.progress || 0) - (zoneReward.previousProgress || 0));
        if (committedAmount > 0) QuestSystem.trackExplore(G.state.currentZone, committedAmount);
      }
      
      const droppedLoot = [];
      // Track zone kill count for guaranteed first-kill drops (Phase 77)
      if (!G.state.zoneKillCount) G.state.zoneKillCount = {};
      if (!G.state.zoneKillCount[G.state.currentZone]) G.state.zoneKillCount[G.state.currentZone] = 0;
      for (const e of this.data.enemies) {
        if (e.hp <= 0) {
          G.state.zoneKillCount[G.state.currentZone] = (G.state.zoneKillCount[G.state.currentZone] || 0) + 1;
          const isFirstFewKills = G.state.zoneKillCount[G.state.currentZone] <= 3;
          const items = generateLoot(G.state.currentZone, e.level, isFirstFewKills);
          droppedLoot.push(...items);
        }
      }
      if (droppedLoot.length > 0) {
        if (!G.state.inventory) G.state.inventory = [];
        for (const item of droppedLoot) {
          G.state.inventory.push(item);
          this.data.log.push('Found: ' + item.name + ' (' + item.rarityName + ')');
        }
      }
      if (isBossFight) {
        if (!G.state.flags) G.state.flags = {};
        G.state.flags.bossesDefeated = (G.state.flags.bossesDefeated || 0) + 1;
        G.state.flags['boss_' + G.state.currentZone] = true;
        this.data.log.push('Boss defeated!');
        if (typeof Influence !== 'undefined' && Influence.applyAction) {
          const inf = Influence.applyAction('boss_defeat', G.state.currentZone, G.state.currentZone);
          if (inf.changed && inf.to.control !== inf.from.control) {
            this.data.log.push('Region influence shifted: ' + inf.to.control);
            if (typeof Notify !== 'undefined') Notify.show('Boss defeated! ' + G.state.currentZone + ' shifts to ' + inf.to.control, 4, R.colors.gold);
          }
        }
      }
      if (G.state.isBossFight) G.state.isBossFight = false;
      if (leveled) { this.data.log.push('Level up!'); R.triggerLevelUp(); }
      AchievementSystem.check();
      if (Math.random() < 0.15) {
        const zoneBeastPools = {
          aryavarta: ['wolf', 'serpent'],
          dandaka: ['owl', 'turtle'],
          meru: ['bear', 'tiger'],
          patala: ['fox', 'phoenix'],
          svarga: ['dragon', 'kitsune']
        };
        const pool = zoneBeastPools[G.state.currentZone] || ['wolf', 'serpent'];
        const bid = pool[Math.floor(Math.random() * pool.length)];
        const beast = createBeastState(bid);
        if (beast && !G.state.spiritBeasts.some(b => b.id === bid)) {
          G.state.spiritBeasts.push(beast);
          this.data.log.push('A ' + beast.name + ' spirit bond formed!');
          Hints.show('beast', 'A spirit beast joined you — activate it from Beasts at the Ashram.');
        }
      }
      for (let i = 0; i < G.state.party.length; i++) {
        const orig = G.state.party[i];
        if (orig.hp <= 0) continue;
        const combatHero = this.data.heroes.find(h => h.id === orig.id);
        if (combatHero) {
          orig.hp = Math.min(combatHero.hp, orig.maxHp);
          orig.mp = combatHero.mp;
        }
      }
      if (zoneReward && zoneReward.changed) SaveSystem.save();
      this.data.result = { won: true };
      this.data.showEnlightenment = true;
      this.buildEnlightenmentButtons();
    } else {
      if (typeof ZoneRewardSystem !== 'undefined') ZoneRewardSystem.clearPending();
      this.data.log.push('Defeated! Retreating to Ashram...');
      if (typeof UI !== 'undefined' && UI.Feedback) UI.Feedback.Toast('Defeated — retreating to Ashram.', { color: R.colors.danger, icon: '✚' });
      for (const h of G.state.party) h.hp = Math.floor(h.maxHp * 0.3);
      this.data.result = { won: false };
      if (G.state.isBossFight) G.state.isBossFight = false;
      this.buildContinueButton();
    }
  },

  buildEnlightenmentButtons: function() {
    this.data.actionButtons = [];
    this.data.scrollY = 0;
    this.data.restResult = null;
    const enlightenments = [
      { id: 'meditate', text: 'Meditate: Still your mind', story: ENLIGHTENMENT_STORIES.meditate.story, buff: 1.2, timer: 60,
        effect: function() { return 'Cultivation +20% for 60s'; } },
      { id: 'pushOn', text: 'Push On: Relentless drive', story: ENLIGHTENMENT_STORIES.pushOn.story, buff: 0.9, xpBuff: 1.15, timer: 60,
        effect: function() { return 'XP +15%, Cultivation -10% for 60s'; } },
      { id: 'rest', text: 'Rest: Recover your spirit', story: ENLIGHTENMENT_STORIES.rest.story, buff: 1.1, timer: 90,
        effect: function(r) {
          if (r && (r.hpGain > 0 || r.mpGain > 0)) {
            return 'Party restored +' + r.hpGain + ' HP / +' + r.mpGain + ' MP \u00b7 Cultivation +10% for 90s';
          }
          if (r) return 'Party already at full strength \u00b7 Cultivation +10% for 90s';
          return 'Cultivation +10% for 90s';
        } }
    ];
    let y = 6;
    for (const e of enlightenments) {
      const btn = UI.Button(20, y, G.W - 40, 48, e.text, R.colors.btnGold);
      btn.onClick = (function(opt) {
        return function() {
          G.state.enlightenmentBuff = opt.buff;
          G.state.enlightenmentTimer = opt.timer;
          if (opt.xpBuff) G.state.xpBuff = opt.xpBuff;
          else G.state.xpBuff = null;
          if (opt.id === 'rest') {
            // Rest keeps its promise: restore the living party (+40% maxHp,
            // +60% maxMp). Dead heroes stay dead, matching the victory sync.
            // Totals are kept for the effect toast.
            let hpGain = 0, mpGain = 0;
            for (const p of G.state.party) {
              if (p.hp <= 0) continue;
              const dh = Math.min(p.maxHp - p.hp, Math.round(p.maxHp * 0.4));
              const dm = Math.min(p.maxMp - p.mp, Math.round(p.maxMp * 0.6));
              hpGain += dh; mpGain += dm;
              p.hp += dh; p.mp += dm;
              const h = combatScene.data.heroes.find(function(x) { return x.id === p.id; });
              if (h && h.hp > 0) { h.hp = p.hp; h.mp = p.mp; }
            }
            combatScene.data.restResult = { hpGain: hpGain, mpGain: mpGain };
          }
          // Effect first (actionable), story second (flavor) — the toast
          // queue stacks them in that order.
          Notify.show(opt.effect(combatScene.data.restResult), 3, R.colors.gold);
          Notify.show('"' + opt.story + '"', 3.5, R.colors.blueLight);
          combatScene.data.showEnlightenment = false;
          combatScene.buildContinueButton();
        };
      })(e);
      this.data.actionButtons.push(btn);
      y += 54;
    }
    const decline = UI.Button(20, y, G.W - 40, 28, 'Decline Blessing', R.colors.btn, null, null, 10);
    decline.onClick = function() {
      combatScene.data.showEnlightenment = false;
      combatScene.buildContinueButton();
    };
    this.data.actionButtons.push(decline);
    y += 34;
    this.data.enemyButtons = [];
  },

  buildContinueButton: function() {
    this.data.actionButtons = [];
    this.data.scrollY = 0;
    const btn = UI.BtnGold(60, 6, 280, 42, 'Continue');
    btn.onClick = function() {
      if (combatScene.data.result && combatScene.data.result.won && G.state.returnToExploration) {
        gScene('zoneExploration', true);
      } else {
        gScene('ashram', true);
      }
    };
    this.data.actionButtons.push(btn);
  },

  update: function(dt) {
    if (this.data.damageFlash > 0) this.data.damageFlash -= dt;
    if (typeof CombatFX !== 'undefined') CombatFX.update(dt);
    if (typeof R !== 'undefined' && R.updateElementBursts) R.updateElementBursts(dt);
    // Update stealth noise decay (STL-01, STL-03)
    if (typeof StealthSystem !== 'undefined') {
      for (const hero of this.data.heroes) {
        StealthSystem.updateNoise(hero.id, dt);
      }
      for (const enemy of this.data.enemies) {
        StealthSystem.updateNoise(enemy.id, dt);
      }
      // Update distractions (STL-05)
      if (this.data.distractions) {
        for (const dist of this.data.distractions) {
          if (dist.duration && Date.now() - dist.startTime > dist.duration * 1000) {
            dist.expired = true;
          }
        }
        this.data.distractions = this.data.distractions.filter(d => !d.expired);
      }
    }
    // Update Enemy AI with 3D awareness (AI-01–05)
    if (typeof EnemyAI !== 'undefined' && this.data.turnState === 'enemyTurn') {
      EnemyAI.updateAll(Combat, G.state.currentZone, dt);
      // Persist AI state to save (Phase 92 — AI state persistence)
      G.state.enemyAI = EnemyAI.serialize();
    }
    // Victory ticker: count gold/XP up over ~0.5s (feedback, not motion —
    // runs under Reduce Motion too).
    const rw = this.data.rewards;
    if (rw && (rw.shownG < rw.gold || rw.shownX < rw.xp)) {
      const k = Math.min(1, dt * 5);
      rw.shownG = Math.min(rw.gold, rw.shownG + Math.max(1, rw.gold * k));
      rw.shownX = Math.min(rw.xp, rw.shownX + Math.max(1, rw.xp * k));
    }
    if (this.data.turnState === 'reactionWindow' && !this.data.reactionResolved) {
      this.data.reactionRemaining = Math.max(0, this.data.reactionRemaining - dt);
      if (this.data.reactionRemaining <= 0) this.resolveReactionAction('guard', 'missed');
    }
    Scene.scrollInput(this);
    UI.updateButtons(this.data.actionButtons, dt);
    UI.updateButtons(this.data.enemyButtons, dt);
    UI.updateButtons(this.data.buttons, dt);
    UI.handleButtons(this.data.actionButtons, this.getActionAreaTop() - 6 - this.data.scrollY);
    UI.handleButtons(this.data.enemyButtons);
    if (this.data.buttons.length > 0) UI.handleButtons(this.data.buttons);
  },

  render: function(ctx) {
    const layout = this.getCombatLayout();
    const reducedMotion = (typeof R !== 'undefined' && R.reducedMotion && R.reducedMotion()) || (G.state && G.state.reduceMotion);

    // Render 3D world first (before 2D UI)
    if (!reducedMotion && typeof Rasterizer !== 'undefined') {
      Rasterizer.render();
    }

    // Render background first (behind everything)
    const bgAlpha = this.data._bgAlpha < 1 ? Math.min(1, this.data._bgAlpha + (G.dt || 0.016) * 2) : 1;
    this.data._bgAlpha = bgAlpha;
    R.Backgrounds.renderBackground(ctx, 'combat:' + this.data._enemyType, bgAlpha);

    // Render enemy character moment (center-top behind intent band)
    R.Backgrounds.renderCharacterMoment(ctx, 'combat:' + this.data._enemyType, G.W / 2 - 50, 200, 100, 100, bgAlpha * 0.4);

    if (this.data.damageFlash > 0) {
      ctx.fillStyle = R.colors.subtleWhite;
      ctx.fillRect(0, 0, G.W, G.H);
    }

    R.roundRect(ctx, layout.header.x, layout.header.y, layout.header.w, layout.header.h, 8, R.colors.panel);
    ctx.strokeStyle = R.colors.borderHairline;
    ctx.lineWidth = 1;
    ctx.strokeRect(10.5, 4.5, G.W - 21, 51);

    R.textCenter(ctx, '\u2694 Combat ' + (G.state.isBossFight ? '\u2605 BOSS' : ''), G.W / 2, 20, G.state.isBossFight ? R.colors.red : R.colors.gold, R.fonts.lg);

    if (this.data.turnState === 'playerTurn') {
      const currentActor = Combat.getCurrentActor();
      if (currentActor && currentActor.ref) {
        // Gold background strip for player turn
        R.roundRect(ctx, G.W / 2 - 70, 34, 140, 16, R.radius.m, R.colors.gold);
        R.textCenter(ctx, '\u25B6 ' + currentActor.ref.name + '\'s Turn', G.W / 2, 42, R.colors.white, R.fonts.md);
      }
      if (Combat.comboCount >= 2) {
        const multiplier = 1.0 + Math.min(10, Combat.comboCount - 1) * 0.1;
        // Gold combo text (not red — gold feels more rewarding)
        const comboText = 'COMBO x' + Combat.comboCount + ' (' + multiplier.toFixed(1) + 'x DMG)';
        // Subtle glow effect: draw background rect first, then text
        ctx.fillStyle = R.colors.gold;
        ctx.globalAlpha = 0.3;
        ctx.fillRect(G.W / 2 - 60, 58, 120, 24);
        ctx.globalAlpha = 1;
        R.textCenter(ctx, comboText, G.W / 2, 62, R.colors.gold, R.fonts.sm);
      }
    } else if (this.data.turnState === 'enemyTurn') {
      // Red background strip for enemy turn
      R.roundRect(ctx, G.W / 2 - 70, 34, 140, 16, R.radius.m, R.colors.red);
      R.textCenter(ctx, '\u25C0 Enemy Turn', G.W / 2, 42, R.colors.white, R.fonts.md);
    }

    // Enemy display area - PremiumShell panel with selected enemy sprite, name, HP bar
    const selectedEnemy = this.data.enemies.find(e => e.hp > 0);
    if (selectedEnemy) {
      const panelW = 170;
      const panelH = 68;
      const panelX = G.W - panelW;
      const panelY = 112;
      const premiumShell = UI.PremiumShell(panelX, panelY, panelW, panelH, { outerR: 16 });
      premiumShell.render(ctx);
      const content = premiumShell.contentRect();
      
      // Enemy sprite
      if (selectedEnemy.sprite) {
        R.drawEnemy(ctx, selectedEnemy.id, content.x + content.w / 2, content.y + 10, 22);
      }
      R.textCenter(ctx, selectedEnemy.name, content.x + content.w / 2, content.y + 36, selectedEnemy.hp > 0 ? R.colors.red : R.colors.textDim, R.fonts.lg);

      // HP bar inside panel
      const hpBar = UI.ProgressBar(content.x + 20, content.y + 46, content.w - 40, 8, R.colors.gold, R.colors.borderHairline);
      hpBar.setProgress(selectedEnemy.hp, selectedEnemy.maxHp);
      hpBar.render(ctx);
      R.textCenter(ctx, Math.floor(selectedEnemy.hp) + '/' + selectedEnemy.maxHp, content.x + content.w / 2, content.y + 56, R.colors.white, R.fonts.sm);
    }
    
    for (const h of this.data.heroes) {
      // Sync hero render position to map position with interpolation (Phase 93)
      const hai = h.ai || {};
      const hTargetX = h.x !== undefined ? h.x : 10;
      const hTargetY = h.y !== undefined ? h.y : 7.5;
      hai.renderX = hai.renderX !== undefined ? hai.renderX : hTargetX;
      hai.renderY = hai.renderY !== undefined ? hai.renderY : hTargetY;
      const hdx = hTargetX - hai.renderX;
      const hdy = hTargetY - hai.renderY;
      const hdist = Math.sqrt(hdx * hdx + hdy * hdy);
      if (hdist > 0.1) {
        const hstep = Math.min(hdist, 2.0 * G.dt);
        hai.renderX += (hdx / hdist) * hstep;
        hai.renderY += (hdy / hdist) * hstep;
      } else {
        hai.renderX = hTargetX;
        hai.renderY = hTargetY;
      }

      // Responsive positioning (Phase 99): scale map coordinates to viewport
      const layout = Scene.responsive ? Scene.responsive() : { primary: { x: 40, y: G.H - 92, w: G.W - 80, h: 48 } };
      const scale = R.responsiveScale(1, 0.5, 2);
      const hScreenX = Math.min(G.W - 40, Math.max(40, hai.renderX * 20 * scale));
      const hScreenY = Math.min(G.H - 60, Math.max(80, hai.renderY * 20 * scale));

      UI.HeroSurface.renderCompact(ctx, hScreenX - 12, hScreenY - 4, 82 * scale, 62 * scale, h);
      const col = h.hp > 0 ? R.colors.text : R.colors.textDim;
      R.drawHero(ctx, h.id, hScreenX, hScreenY, 22 * scale);
      R.textCenter(ctx, h.name, hScreenX, hScreenY + 30 * scale, col, R.fonts.sm);
      if (h.hp > 0) {
        const hpBarW = 48 * scale;
        const hpBarH = 8 * scale;
        const hpBar = UI.ProgressBar(hScreenX - hpBarW / 2, hScreenY + 34 * scale, hpBarW, hpBarH, R.colors.gold, R.colors.borderHairline);
        hpBar.setProgress(h.hp, h.maxHp);
        hpBar.render(ctx);
        const mpBar = UI.ProgressBar(hScreenX - hpBarW / 2, hScreenY + 40 * scale, hpBarW, hpBarH, R.colors.mp, R.colors.borderHairline);
        mpBar.setProgress(h.mp, h.maxMp);
        mpBar.render(ctx);
        R.textCenter(ctx, Math.floor(h.hp) + '/' + h.maxHp, hScreenX, hScreenY + 48 * scale, R.colors.white, R.fonts.sm);
        R.textCenter(ctx, Math.floor(h.mp) + '/' + h.maxMp, hScreenX, hScreenY + 54 * scale, R.colors.white, R.fonts.sm);
      }
      const buffStr = [];
      if (h.buffs) {
        if (h.buffs.defBuff) buffStr.push('DEF+');
        if (h.buffs.shield) buffStr.push('Shield');
      }
      const ailStr = h.ailments ? Object.keys(h.ailments).join(',') : '';
      if (buffStr.length || ailStr) {
        ctx.fillStyle = R.colors.textDim;
        ctx.font = R.fonts.sm;
        R.textCenter(ctx, (buffStr.length ? buffStr.join(' ') : '') + (ailStr ? ' [' + ailStr + ']' : ''), hScreenX, hScreenY + 48 * scale, R.colors.textDim, R.fonts.sm);
      }
    }

    for (const e of this.data.enemies) {
      // Sync render position to map position with interpolation (Phase 93)
      const ai = e.ai || {};
      const targetX = e.x !== undefined ? e.x : 0;
      const targetY = e.y !== undefined ? e.y : 0;
      ai.renderX = ai.renderX !== undefined ? ai.renderX : targetX;
      ai.renderY = ai.renderY !== undefined ? ai.renderY : targetY;
      const dx = targetX - ai.renderX;
      const dy = targetY - ai.renderY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 0.1) {
        const step = Math.min(dist, 2.0 * G.dt);
        ai.renderX += (dx / dist) * step;
        ai.renderY += (dy / dist) * step;
      } else {
      ai.renderX = targetX;
      ai.renderY = targetY;
      }

      // Responsive positioning (Phase 99): scale map coordinates to viewport
      const layout = Scene.responsive ? Scene.responsive() : { primary: { x: 40, y: G.H - 92, w: G.W - 80, h: 48 } };
      const eScale = R.responsiveScale(1, 0.5, 2);
      const screenX = Math.min(G.W - 40, Math.max(40, ai.renderX * 20 * eScale));
      const screenY = Math.min(G.H - 60, Math.max(80, ai.renderY * 20 * eScale));

      R.drawEnemy(ctx, e.id, screenX - 12, screenY, 22 * eScale);
      R.textCenter(ctx, e.name, screenX - 12, screenY + 30 * eScale, e.hp > 0 ? R.colors.red : R.colors.textDim, R.fonts.sm);
      if (e.hp > 0) {
        if (typeof e._ghostHp !== 'number' || e.hp > e._ghostHp) e._ghostHp = e.hp;
        e._ghostHp = reducedMotion ? e.hp : e._ghostHp + (e.hp - e._ghostHp) * Math.min(1, G.dt * 6);
        const hpBarW = 48 * eScale;
        const hpBarH = 4 * eScale;
        R.roundRect(ctx, screenX - hpBarW / 2, screenY + 34 * eScale, hpBarW, hpBarH, 2, R.colors.damageBarBackground);
        const gw = hpBarW * Math.min(1, Math.max(0, e._ghostHp / e.maxHp));
        if (gw > 0) R.roundRect(ctx, screenX - hpBarW / 2, screenY + 34 * eScale, gw, hpBarH, 2, R.colors.white);
        R.roundRect(ctx, screenX - hpBarW / 2, screenY + 34 * eScale, hpBarW * Math.min(1, Math.max(0, e.hp / e.maxHp)), hpBarH, 2, R.colors.hp);
      }
      const ailStr = e.ailments ? Object.keys(e.ailments).join(',') : '';
      if (ailStr) {
        R.textCenter(ctx, '[' + ailStr + ']', screenX - 12, screenY + 44 * eScale, R.colors.textDim, R.fonts.sm);
      }
    }
    if (this.data.turnState === 'reactionWindow' && this.data.enemyIntent) {
      const intent = this.data.enemyIntent;
      const remain = Math.max(0, this.data.reactionRemaining);
      const pct = remain / Math.max(0.1, this.data.reactionDuration);
      R.roundRect(ctx, layout.intent.x, layout.intent.y, layout.intent.w, layout.intent.h, 8, R.colors.overlayDark);
      ctx.strokeStyle = intent.attackType === 'ranged' ? R.colors.blue : R.colors.red;
      ctx.lineWidth = 1;
      ctx.strokeRect(layout.intent.x + 0.5, layout.intent.y + 0.5, layout.intent.w - 1, layout.intent.h - 1);
      R.text(ctx, 'INCOMING ' + intent.attackType.toUpperCase(), 22, 202, R.colors.red, R.fonts.xs);
      R.text(ctx, intent.name + ' -> ' + intent.target.name, 22, 220, R.colors.text, R.fonts.md);
      R.roundRect(ctx, 22, 225, G.W - 44, 6, 3, R.colors.damageBarBackground);
      R.roundRect(ctx, 22, 225, (G.W - 44) * pct, 6, 3, pct > 0.38 ? R.colors.gold : R.colors.red);
      R.textRight(ctx, remain.toFixed(1) + 's  PERFECT / GOOD / LATE', G.W - 22, 202, R.colors.textDim, R.fonts.xs);
    }
    for (const b of this.data.enemyButtons) b.render(ctx);
    // Fixed combat log (does not scroll with action list). The reaction intent
    // panel occupies this same vertical band, so suppress the log while it is
    // visible instead of drawing two layers on top of each other.
    if (this.data.turnState !== 'reactionWindow' && this.data.turnState !== 'result') {
      const logSlice = this.data.log.slice(-4);
      let logY = layout.log.y;
      for (const msg of logSlice) {
        // 8px padding inside panel for text breathing room
        R.roundRect(ctx, 14, logY - 1, G.W - 28, 24, 3, R.colors.panel);
        R.textCenter(ctx, msg, G.W / 2, logY + 15, R.colors.text, R.fonts.xs);
        logY += 18;
      }
    }

    const top = layout.actions.y + 4;
    ctx.save();
    ctx.beginPath();
    ctx.rect(layout.actions.x, layout.actions.y, layout.actions.w, layout.actions.h);
    ctx.clip();
    ctx.translate(0, top - 6 - this.data.scrollY);
    
    // Draw subtle separator lines between action categories.
    if (this.data.actionButtons.length > 2) {
      ctx.strokeStyle = R.colors.borderHairline;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(8, 84);
      ctx.lineTo(G.W - 8, 84);
      ctx.stroke();
    }
    // Separator 2: after Skills category (after top 2 buttons + all skill buttons)
    const skillCount = (Combat.getCurrentActor() && Combat.getCurrentActor().type === 'hero') 
      ? (Combat.getCurrentActor().ref.skills || []).length : 0;
    const skillsSepY = 38 + 46 * (2 + skillCount);
    if (skillCount > 0) {
      ctx.strokeStyle = R.colors.borderHairline;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(8, skillsSepY);
      ctx.lineTo(G.W - 8, skillsSepY);
      ctx.stroke();
    }

    const actionContentH = this.data.actionButtons.length * 46 + 120;
    R.roundRect(ctx, 10, 6, G.W - 20, actionContentH, 8, R.colors.overlayDark);

    const logLine = this.data.encounterStory && this.data.turnState !== 'result' ? this.data.encounterStory : '';
    if (logLine) {
      ctx.fillStyle = R.colors.overlayMuted;
      R.roundRect(ctx, 12, 10, G.W - 24, 20, 4, ctx.fillStyle);
      R.textCenter(ctx, logLine, G.W / 2, 23, R.colors.textDim, R.fonts.sm);
    }

    let ly = 34;

    // Visible action buttons for this frame (all branches below position
    // them sequentially). Was an undefined bare `vis` — every render threw
    // here, skipping restore() and corrupting the canvas state each frame.
    const vis = this.data.actionButtons;

    if (this.data.showEnlightenment) {
      ly += 4;
      for (const b of vis) {
        b.y = ly;
        b.render(ctx);
        ly += 56;
      }
    } else if (this.data.turnState === 'enemyTurn') {
      ly += 8;
      ctx.fillStyle = R.colors.overlayMedium;
      R.roundRect(ctx, 80, ly, 240, 28, 6, ctx.fillStyle);
      R.textCenter(ctx, 'Enemy is acting...', G.W / 2, ly + 19, R.colors.textDim, R.fonts.md);
    } else if (this.data.turnState !== 'result') {
      ly += 4;
      for (const b of vis) {
        b.y = ly;
        b.render(ctx);
        ly += Math.max(46, b.h + 2);
      }
    }

    if (this.data.turnState === 'result' && !this.data.showEnlightenment) {
      if (this.data.heroes[0]) UI.HeroSurface.renderResult(ctx, layout.result.x, layout.result.y + 8, layout.result.w, 76, this.data.heroes[0]);
      R.textCenter(ctx, this.data.result && this.data.result.won ? 'Victory — rewards secured' : 'Defeat — retreat to safety', G.W / 2, ly, this.data.result && this.data.result.won ? R.colors.gold : R.colors.red, R.fonts.md);
      ly += 24;
      ly += 8;
      if (this.data.rewards) {
        const rw = this.data.rewards;
        R.textCenter(ctx, '+' + Math.floor(rw.shownG) + 'g   \u00b7   +' + Math.floor(rw.shownX) + ' XP', G.W / 2, ly + 14, R.colors.gold, R.fonts.lg);
        ly += 34;
      }
      for (const b of vis) {
        b.y = ly;
        b.render(ctx);
        ly += 50;
      }
    }

    ctx.restore();

    if (this.data.actionButtons.length > 0) {
      const logH2 = Math.min(4, this.data.log.length) * 18 + 20;
      const contentH2 = logH2 + this.data.actionButtons.length * 46 + 30;
      const maxScroll = Math.max(1, contentH2 - this.getActionAreaHeight());
      if (maxScroll > 0 && this.data.actionButtons.length > 1) {
        const vh = this.getActionAreaHeight();
        const ratio = vh / contentH2;
        const barH = Math.max(16, ratio * vh);
        const maxTrack = vh - barH;
        const scrollFrac = this.data.scrollY / maxScroll;
        const barY = top + scrollFrac * maxTrack;
        R.roundRect(ctx, G.W - 4, barY, 3, barH, 2, R.colors.goldMuted);
      }
    }

    Audio.musicVolume(Combat.battleOver ? 1.0 : 0.7);
    if (typeof CombatFX !== 'undefined') CombatFX.render(ctx);
    if (typeof R !== 'undefined' && R.renderElementBursts) R.renderElementBursts(ctx);
  }
});

// Expose on window for script-tag loading (e.g., boot test harness)
if (typeof window !== 'undefined') {
  window.combatScene = combatScene;
}

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { combatScene };
}
