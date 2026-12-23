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

const RecruitAccess = {
  costs: [800, 2500, 6000, 14000],  // cost indexed by current party length (1→4 heroes)
  status: function(heroId) {
    const party = G.state.party || [];
    const cost = RecruitAccess.costs[party.length - 1] || 14000;
    const gold = G.state.gold || 0;
    if (party.length >= 5) return { allowed: false, reason: 'Party is full (max 5)', cost: cost };
    if (party.some(h => h && h.id === heroId)) return { allowed: false, reason: heroId + ' already in party', cost: cost };
    if (gold < cost) return { allowed: false, reason: 'Need ' + cost + 'g (' + gold + 'g available)', cost: cost };
    return { allowed: true, reason: '', cost: cost };
  },
  enter: function(heroId) {
    const s = this.status(heroId);
    if (!s.allowed) return s;
    return { ...s, allowed: true };
  }
};

// Helper: get next action hint for party
function getNextPartyHint() {
  const party = G.state.party || [];
  if (!party.length) return 'Recruit your first hero to begin your journey.';

  // Check for heroes ready to equip
  for (const hero of party) {
    const inv = G.state.inventory || [];
    const hasWeapon = inv.some(i => i.type === 'weapon');
    const hasArmor = inv.some(i => i.type === 'armor');
    const hasAccessory = inv.some(i => i.type === 'accessory');
    if (!hero.weaponEquipped && hasWeapon) return 'Tap a hero → Equip Weapon to boost ATK.';
    if (!hero.armorEquipped && hasArmor) return 'Tap a hero → Equip Armor to boost DEF.';
    if (!hero.accessoryEquipped && hasAccessory) return 'Tap a hero → Equip Accessory to boost MAG.';
  }

  // Check for cultivation readiness
  for (const hero of party) {
    if (typeof CultivationSystem !== 'undefined' && CultivationSystem.canBreakthrough && CultivationSystem.canBreakthrough(hero)) {
      return 'Tap a hero → Cultivate to break through to the next realm.';
    }
  }

  return 'Manage your party: equip gear, cultivate, or recruit new heroes.';
}

// Helper: get contextual badge for hero
function getHeroBadge(hero) {
  // Check if hero can equip something
  const inv = G.state.inventory || [];
  const hasWeapon = inv.some(i => i.type === 'weapon');
  const hasArmor = inv.some(i => i.type === 'armor');
  const hasAccessory = inv.some(i => i.type === 'accessory');

  if (!hero.weaponEquipped && hasWeapon) {
    return UI.Feedback.ContextualBadge('ready', 'Can equip weapon', { x: 0, y: 0, size: 20 });
  }
  if (!hero.armorEquipped && hasArmor) {
    return UI.Feedback.ContextualBadge('ready', 'Can equip armor', { x: 0, y: 0, size: 20 });
  }
  if (!hero.accessoryEquipped && hasAccessory) {
    return UI.Feedback.ContextualBadge('ready', 'Can equip accessory', { x: 0, y: 0, size: 20 });
  }

  // Check cultivation readiness
  if (typeof CultivationSystem !== 'undefined' && CultivationSystem.canBreakthrough && CultivationSystem.canBreakthrough(hero)) {
    return UI.Feedback.ContextualBadge('ready', 'Breakthrough available', { x: 0, y: 0, size: 20 });
  }

  // Check if hero needs cultivation (progress)
  if (typeof CultivationSystem !== 'undefined' && CultivationSystem.getRealmProgress) {
    const prog = CultivationSystem.getRealmProgress(hero);
    if (prog && prog.current > 0 && prog.current < prog.needed) {
      return UI.Feedback.ContextualBadge('progress', 'Cultivation: ' + Math.floor(prog.current) + '/' + prog.needed, { x: 0, y: 0, size: 20 });
    }
  }

  return UI.Feedback.ContextualBadge('complete', 'Fully equipped', { x: 0, y: 0, size: 20 });
}

// Helper: gift list suffix for a hero (liked ♥, tier-locked 🔒<tier>).
// Defensive: absent BondSystem/HERO_GIFTS/ITEMS yields a plain label.
function giftSuffixFor(item, hero) {
  try {
    if (!item || !hero) return '';
    const table = (typeof HERO_GIFTS !== 'undefined' && HERO_GIFTS) ? HERO_GIFTS : null;
    const liked = !!(table && Array.isArray(table[hero.id]) && table[hero.id].indexOf(item.giftKey) !== -1);
    let suffix = liked ? ' ♥' : '';
    const gifts = (typeof ITEMS !== 'undefined' && ITEMS && ITEMS.gifts) ? ITEMS.gifts : null;
    const def = (gifts && item.giftKey && gifts[item.giftKey]) ? gifts[item.giftKey] : null;
    if (def && def.minTier && typeof BondSystem !== 'undefined' && BondSystem &&
        typeof BondSystem._tierMeets === 'function' && typeof BondSystem.valueFor === 'function') {
      if (!BondSystem._tierMeets(BondSystem.valueFor(hero.id), def.minTier)) {
        suffix += ' 🔒' + def.minTier;
      }
    }
    return suffix;
  } catch (e) {
    return '';
  }
}

// Helper: player-facing copy for a gift denial reason.
function giftDenialCopy(reason, hero, item, need) {
  const name = hero ? hero.name : 'They';
  const itemName = item ? item.name : 'gift';
  if (reason === 'not_liked') return name + ' has no fondness for ' + itemName + '.';
  if (reason === 'tier_locked') return itemName + ' stirs only a ' + (need || 'higher') + '+ bond.';
  if (reason === 'capped') return name + ' needs time — gifts rest for now.';
  if (reason === 'no_item') return 'No ' + itemName + ' left.';
  if (reason === 'not_recruited' || reason === 'inactive') return name + ' must stand with you to receive gifts.';
  if (reason === 'maxed') return 'Your bond with ' + name + ' cannot deepen further.';
  return 'The gift finds no purchase.';
}

const partyScene = Scene.create({
  name: 'party',
  data: {
    selectedHero: null,
    buttons: [],
    staticDraws: [],
    view: 'list',
    itemsView: false,
    equipSlot: null,
    scrollY: 0,
    contentHeight: 0,
    recruitCosts: RecruitAccess.costs,
    _bgAlpha: 0
  },

  enter: function() {
    this.data.selectedHero = null;
    this.data.view = 'list';
    this.data.itemsView = false;
    this.data.equipSlot = null;
    this.data.scrollY = 0;
    this.data._bgAlpha = 0;
    R.Backgrounds.registerSlot('ashram');
    this.buildList();
  },

  leave: function() {
    this._heroMoment = null;
    this._fluidNav = null;
    this.data.buttons = [];
    this.data.staticDraws = [];
    this.data.selectedHero = null;
    this.data.scrollY = 0;
  },

  getContentTop: function() { return G.CONTENT_TOP; },
  getContentHeight: function() {
    // The detail view has no bottom navigation bar. Reclaim that reserved
    // band so the final 48px action remains readable on the first render.
    const bottomInset = this.data.view === 'detail' && !this.data.itemsView ? 8 : 44;
    return G.H - this.getContentTop() - bottomInset;
  },

  clampScroll: function() {
    const ch = this.data.contentHeight;
    const vh = this.getContentHeight();
    const maxScroll = Math.max(0, ch - vh);
    if (this.data.scrollY > maxScroll) this.data.scrollY = maxScroll;
    if (this.data.scrollY < 0) this.data.scrollY = 0;
  },

  buildList: function() {
    this.data.buttons = [];
    this.data.scrollY = 0;
    let y = this.getContentTop();

    // --- Heroes Section Header (26px, panel bg, gold accent) ---
    const secHh = 26;
    const hdr = UI.Button(14, y, G.W - 28, secHh, '', 'transparent');
    hdr._label = 'My Party';
    hdr._color = R.colors.gold;
    hdr.render = function(ctx) {
      R.roundRect(ctx, this.x, this.y, this.w, this.h, 6, R.colors.panel);
      R.textCenter(ctx, this._label, this.x + this.w / 2, this.y + this.h / 2 + 4, this._color, R.fonts.sm);
    };
    this.data.buttons.push(hdr);
    y += secHh + 8;

    // Explanatory empty-state panel when the party has no companions yet.
    if (!G.state.party || G.state.party.length === 0) {
      const empty = UI.Button(14, y, G.W - 28, 76, '', R.colors.panel);
      empty.render = function(ctx) {
        R.roundRect(ctx, this.x, this.y, this.w, this.h, 8, R.colors.panel);
        ctx.strokeStyle = R.colors.borderHairline;
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x + 0.5, this.y + 0.5, this.w - 1, this.h - 1);
        R.textCenter(ctx, 'No companions yet', G.W / 2, this.y + 30, R.colors.gold, R.fonts.md);
        R.textCenter(ctx, 'Explore zones to recruit heroes.', G.W / 2, this.y + 52, R.colors.textSecondary, R.fonts.sm);
      };
      this.data.buttons.push(empty);
      y += 76 + 8;
    }

    // --- 3-Column Grid Cards (86px height per design system) ---
    // Since party list is effectively 1-column on mobile, use 86px cards
    // with full-width layout matching the grid pattern
    const cardH = 86; // was 66px — upgraded for tap target (44×44 minimum)

    // Inline hint for next action (equip/cultivate) - stored for reuse
    this.data.nextHint = UI.Feedback.InlineHint('party-next-action', getNextPartyHint(), {
      x: 14,
      y: y - 4,
      w: G.W - 28,
      accentColor: R.colors.accent
    });

    for (const hero of G.state.party) {
      const alive = hero.hp > 0;
      const btn = UI.Button(14, y, G.W - 28, cardH, '', alive ? R.colors.semantic.surfaceElevated : R.colors.semantic.surfaceObsidian);
      btn._hero = hero;
      btn._alive = alive;

      // Contextual badge on hero card
      const badge = getHeroBadge(hero);
      btn._badge = badge;

      btn.render = function(ctx) {
        UI.HeroSurface.renderCompact(ctx, this.x, this.y, this.w, this.h, this._hero);
        const bx = this.x, by = this.y, bw = this.w, bh = this.h;
        R.roundRect(ctx, bx, by, bw, bh, 8, this._alive ? R.colors.semantic.surfaceElevated : R.colors.semantic.surfaceObsidian);
        ctx.strokeStyle = R.colors.borderHairline;
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
        if (!this._alive) ctx.globalAlpha = 0.5;
        // Sprite gutter (left 64px): sprite + its auto label stay clear of
        // all text and bars (previously the sprite bled past the card edge).
        R.drawHero(ctx, this._hero.id, bx + 30, by + 16, 28);
        const tx = bx + 64;
        const right = bx + bw - 14;
        const textW = Math.max(0, right - tx - 8);
        ctx.font = R.fonts.xs;
        const hpValue = Math.floor(this._hero.hp) + '/' + this._hero.maxHp;
        const mpValue = Math.floor(this._hero.mp) + '/' + this._hero.maxMp;
        const valueGutter = Math.max(44, Math.ceil(Math.max(ctx.measureText(hpValue).width, ctx.measureText(mpValue).width)) + 8);
        const statBarW = Math.max(0, right - tx - valueGutter);
        ctx.font = R.fonts.md;
        let heroName = this._hero.name;
        while (heroName.length > 1 && ctx.measureText(heroName + '\u2026').width > textW) heroName = heroName.slice(0, -1);
        R.text(ctx, heroName === this._hero.name ? heroName : heroName + '\u2026', tx, by + 22, this._alive ? R.colors.gold : R.colors.textDim, R.fonts.md);
        const cls = this._hero.role + (this._hero.className ? ' ' + this._hero.className : '');
        ctx.font = R.fonts.sm;
        const fullClassText = 'Lv.' + this._hero.level + ' ' + cls;
        let classText = fullClassText;
        while (classText.length > 1 && ctx.measureText(classText + '\u2026').width > textW) classText = classText.slice(0, -1);
        R.text(ctx, classText === fullClassText ? classText : classText + '\u2026', tx, by + 40, R.colors.text, R.fonts.sm);
        const hpPct = this._hero.hp / Math.max(1, this._hero.maxHp);
        const mpPct = this._hero.mp / Math.max(1, this._hero.maxMp);
        // HP bar with its value reserved in the right gutter (never painted over)
        R.roundRect(ctx, tx, by + 50, statBarW, 8, 4, R.colors.borderHairline);
        ctx.fillStyle = R.colors.hp;
        R.roundRect(ctx, tx, by + 50, Math.max(0, statBarW * hpPct), 8, 4, ctx.fillStyle);
        R.text(ctx, hpValue, right, by + 58, R.colors.white, R.fonts.xs, 'right');
        // MP bar, same pattern
        R.roundRect(ctx, tx, by + 62, statBarW, 8, 4, R.colors.blueDark);
        ctx.fillStyle = R.colors.mp;
        R.roundRect(ctx, tx, by + 62, Math.max(0, statBarW * mpPct), 8, 4, ctx.fillStyle);
        R.text(ctx, mpValue, right, by + 70, R.colors.white, R.fonts.xs, 'right');
        ctx.globalAlpha = 1;

        // Render contextual badge
        if (this._badge && this._badge.visible) {
          this._badge.x = bx + bw - this._badge.size - 8;
          this._badge.y = by + 8;
          this._badge.update(G.dt || 0.016);
          this._badge.render(ctx);
        }
      };
      btn.onClick = function() { partyScene.selectHero(this._hero); };
      this.data.buttons.push(btn);
      y += cardH + 8;
    }

    // Recruit Hall: grow the party toward the full pantheon (max 5 heroes).
    const recruitStatus = RecruitAccess.status(null);  // null = just checking capacity + gold
    if (recruitStatus.cost !== undefined) {
      // Primary action button: minimum 38px height, prefer 38px
      const rec = UI.Button(14, y + 4, G.W - 28, 38, 'Recruit Hero (' + recruitStatus.cost + 'g)', recruitStatus.allowed ? R.colors.btnGold : R.colors.btn);
      rec.enabled = recruitStatus.allowed;
      rec.onClick = function() {
        partyScene.data.view = 'recruit';
        partyScene.data.selectedHero = null;
        partyScene.data.itemsView = false;
        partyScene.data.scrollY = 0;
        partyScene.buildRecruitList();
      };
      this.data.buttons.push(rec);
      y += 44;
    }

    // Back to Ashram button - Primary action (38px minimum height)
    const back = UI.Button(60, y + 6, G.W - 120, 38, 'Back to Ashram', R.colors.btnGold);
    back.onClick = function() { gScene('ashram', true, { restoreScroll: true }); };
    this.data.buttons.push(back);
    y += 48;

    this.data.contentHeight = y;
  },

  // Recruit Hall: pick from heroes not yet in the party.
  buildRecruitList: function() {
    this.data.buttons = [];
    this.data.scrollY = 0;
    this.data.staticDraws = [];
    const SD = this.data.staticDraws;
    let y = this.getContentTop();

    const recruitInfo = RecruitAccess.status(null);
    const cost = recruitInfo.cost;
    const inParty = G.state.party.map(x => x.id);
    SD.push({ text: ['Recruit joins at 60% of your leader\'s level — ' + cost + 'g', 18, y + 8, R.colors.gold, R.fonts.sm] });
    y += 24;

    for (const hid of Object.keys(HEROES)) {
      if (inParty.indexOf(hid) !== -1) continue;
      const heroStatus = RecruitAccess.status(hid);
      if (!heroStatus.allowed && heroStatus.reason.indexOf('already') !== -1) continue;
      const heroDef = HEROES[hid];
      const btn = UI.Button(14, y, G.W - 28, 54, '', heroStatus.allowed ? R.colors.panel : R.colors.btn);
      btn._hid = hid;
      btn.enabled = heroStatus.allowed;
      btn.render = function(ctx) {
        const bx = this.x, by = this.y, bw = this.w, bh = this.h;
        R.roundRect(ctx, bx, by, bw, bh, 6, R.colors.panel);
        ctx.strokeStyle = R.colors.borderHairline;
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
        R.drawHero(ctx, this._hid, bx + 10, by + 8, 20);
        R.text(ctx, heroDef ? HEROES[this._hid].name : this._hid, bx + 40, by + 16, R.colors.gold, R.fonts.md);
        R.text(ctx, (heroDef ? HEROES[this._hid].role + ': ' : '') + (heroDef ? HEROES[this._hid].desc : ''), bx + 40, by + 34, R.colors.textDim, R.fonts.xs);
      };
      btn.onClick = function() { partyScene.recruitHero(this._hid); };
      this.data.buttons.push(btn);
      y += 62;
    }

    const back = UI.Button(60, y + 8, G.W - 120, 30, 'Back to Party', R.colors.btnGold);
    back.onClick = function() {
      partyScene.data.view = 'list';
      partyScene.data.scrollY = 0;
      partyScene.buildList();
    };
    this.data.buttons.push(back);
    y += 44;

    this.data.contentHeight = y;
  },

  recruitHero: function(hid) {
    const gate = RecruitAccess.enter(hid);
    if (!gate.allowed) {
      UI.Feedback.Toast(gate.reason, { color: R.colors.danger, icon: '🔒' });
      return false;
    }
    const cost = gate.cost;
    if (!Economy.spendGoldOrNotify(cost)) return false;

    const recruit = createHeroState(hid);
    // Allies arrive seasoned: 60% of the leader's level, via real level-ups.
    // Clamp to the Lv.50 cap and bound the loop — an over-levelled leader
    // (crafted/migrated save) must never hang the main thread here.
    const target = Math.min(50, Math.max(1, Math.floor((G.state.player ? G.state.player.level : 1) * 0.6)));
    let guard = 0;
    while (recruit.level < target && guard++ < 60) {
      Progression.addXP(recruit, Progression.xpForLevel(recruit.level));
    }
    recruit.hp = recruit.maxHp;
    recruit.mp = recruit.maxMp;

    G.state.party.push(recruit);
    try {
      if (typeof BondSystem !== 'undefined' && BondSystem && typeof BondSystem.ensureSeed === 'function') {
        BondSystem.ensureSeed(hid);
      }
      // Seed recruit-scene availability: clear any stale completion flag so
      // BondSystem.bondAvailable(hid) offers bond_<hid>_recruit.
      if (G.state && G.state.flags && typeof G.state.flags === 'object') {
        delete G.state.flags['bond_' + hid + '_recruit'];
      }
    } catch (e) {}
    UI.Feedback.Toast(recruit.name + ' joins your party!', { color: R.colors.gold, icon: '★', duration: 3 });
    try {
      UI.Feedback.Toast('A bond scene awaits ' + recruit.name + '!', { color: R.colors.gold, icon: '💬', duration: 3 });
    } catch (e) {}
    Audio.levelUp();
    Hints.show('recruit', 'Allies fight alongside you automatically in every battle.');
    AchievementSystem.check();
    this.data.view = 'list';
    this.data.scrollY = 0;
    this.buildList();
  },

  selectHero: function(hero) {    this.data.selectedHero = hero;
    this.data.view = 'detail';
    this.data.itemsView = false;
    this.data.equipSlot = null;
    this.data.scrollY = 0;
    this.buildDetail();
  },

  getDetailInfoHeight: function() {
    const hero = this.data.selectedHero;
    if (!hero) return 0;
    // Keep this in lockstep with renderDetailInfo(). The previous estimate
    // omitted the three equipment rows, which placed the action controls on
    // top of the lower half of the hero panel.
    let h = 196;
    if (hero.skills && hero.skills.length) {
      h += 16;
      h += hero.skills.length * 14;
      if (hero.signalSkill) h += 16;
    }
    if (hero.regenHpPct || hero.mpRegen || hero.baseCrit || hero.elementalDmgPct || hero.ailmentDurationBonus || hero.partyHpBuff) {
      h += 16;
      let count = 0;
      if (hero.baseCrit) count++;
      if (hero.elementalDmgPct) count++;
      if (hero.ailmentDurationBonus) count++;
      if (hero.regenHpPct) count++;
      if (hero.mpRegen) count++;
      if (hero.partyHpBuff) count++;
      h += count * 14;
    }
    return h;
  },

  getDetailActionLayout: function() {
    const infoBottom = this.getContentTop() + this.getDetailInfoHeight();
    const panelY = infoBottom + 8;
    const topPad = 16;
    const buttonH = 48;
    const gap = 8;
    const firstButtonY = panelY + topPad;
    const actionCount = 7;
    const panelH = topPad + actionCount * buttonH + (actionCount - 1) * gap + 12;

    return {
      panelY: panelY,
      panelH: panelH,
      firstButtonY: firstButtonY,
      buttonH: buttonH,
      gap: gap,
      contentHeight: panelY + panelH + 8
    };
  },

  renderDetailInfo: function(ctx, offsetY) {
    const hero = this.data.selectedHero;
    if (!hero) return;
    let y = offsetY;

    const infoShell = UI.PremiumShell(10, y, G.W - 20, 110, {
      outerR: R.radius.l,
      innerR: R.radius.m,
      outerBg: R.colors.surfaceElevated,
      outerBorder: R.colors.borderHairline,
      innerBg: R.colors.panel,
      innerHighlight: R.colors.subtleWhite
    });
    infoShell.render(ctx);

    let hy = y + 12;
    R.drawHero(ctx, hero.id, 22, hy, 28);
    R.text(ctx, hero.name, 58, hy + 10, R.colors.gold, R.fonts.lg);
    const titleStr = hero.title || '';
    const clsStr = hero.role + (hero.className ? ' [' + hero.className + ']' : '');
    R.text(ctx, 'Lv.' + hero.level + ' ' + clsStr, 58, hy + 30, R.colors.text, R.fonts.sm);
    if (titleStr) R.text(ctx, '"' + titleStr + '"', 58, hy + 44, R.colors.textDim, R.fonts.sm);

    const hpPct = hero.hp / Math.max(1, hero.maxHp);
    const mpPct = hero.mp / Math.max(1, hero.maxMp);
    R.roundRect(ctx, 58, hy + 52, 160, 5, 2, R.colors.damageBarBackground);
    R.roundRect(ctx, 58, hy + 52, Math.max(0, 160 * hpPct), 5, 2, R.colors.hp);
    R.text(ctx, Math.floor(hero.hp) + '/' + hero.maxHp, 220, hy + 56, R.colors.white, R.fonts.xs);
    R.roundRect(ctx, 58, hy + 60, 160, 5, 2, R.colors.blueDark);
    R.roundRect(ctx, 58, hy + 60, Math.max(0, 160 * mpPct), 5, 2, R.colors.mp);
    R.text(ctx, Math.floor(hero.mp) + '/' + hero.maxMp, 220, hy + 64, R.colors.white, R.fonts.xs);

    y += 116;

    const statLine = 'STR:' + hero.str + '  AGI:' + hero.agi + '  MAG:' + hero.mag + '  DEF:' + hero.def;
    R.text(ctx, statLine, 18, y, R.colors.text, R.fonts.sm);
    y += 18;

    const wepName = Scene.gearLabel(hero.weaponEquipped);
    const weaponAtk = hero.weaponEquipped && hero.weaponEquipped.atk || 0;
    const equipLine = 'Weapon: ' + wepName + ' (Lv.' + hero.weaponLvl + ')' + (weaponAtk ? ' +' + weaponAtk + ' ATK' : '');
    R.text(ctx, equipLine, 18, y, R.colors.textDim, R.fonts.sm);
    y += 14;
    const armName = Scene.gearLabel(hero.armorEquipped);
    const armorDef = hero.armorEquipped && hero.armorEquipped.def || 0;
    R.text(ctx, 'Armor: ' + armName + ' (Lv.' + hero.armorLvl + ')' + (armorDef ? ' +' + armorDef + ' DEF' : ''), 18, y, R.colors.textDim, R.fonts.sm);
    y += 14;
    const accName = Scene.gearLabel(hero.accessoryEquipped);
    const accessoryMag = hero.accessoryEquipped && hero.accessoryEquipped.mag || 0;
    R.text(ctx, 'Accessory: ' + accName + ' (Lv.' + hero.accessoryLvl + ')' + (accessoryMag ? ' +' + accessoryMag + ' MAG' : ''), 18, y, R.colors.textDim, R.fonts.sm);
    y += 20;

    if (hero.skills && hero.skills.length) {
      R.text(ctx, 'Skills:', 18, y, R.colors.gold, R.fonts.sm);
      y += 16;
      for (const s of hero.skills) {
        R.text(ctx, '\u25C6 ' + s.name + ': ' + s.desc, 22, y, R.colors.text, R.fonts.sm);
        y += 14;
      }
      if (hero.signalSkill) {
        R.text(ctx, '\u2605 Signal: ' + hero.signalSkill.name, 22, y, R.colors.gold, R.fonts.sm);
        y += 16;
      }
    }

    if (hero.regenHpPct || hero.mpRegen || hero.baseCrit || hero.elementalDmgPct || hero.ailmentDurationBonus || hero.partyHpBuff) {
      R.text(ctx, 'Passives:', 18, y, R.colors.gold, R.fonts.sm);
      y += 16;
      if (hero.baseCrit) { R.text(ctx, '  CRIT: ' + hero.baseCrit + '%', 22, y, R.colors.textDim, R.fonts.sm); y += 14; }
      if (hero.elementalDmgPct) { R.text(ctx, '  Elemental: +' + hero.elementalDmgPct + '%', 22, y, R.colors.textDim, R.fonts.sm); y += 14; }
      if (hero.ailmentDurationBonus) { R.text(ctx, '  Ailment Duration: +' + hero.ailmentDurationBonus + ' turns', 22, y, R.colors.textDim, R.fonts.sm); y += 14; }
      if (hero.regenHpPct) { R.text(ctx, '  HP Regen: ' + hero.regenHpPct + '%/turn', 22, y, R.colors.textDim, R.fonts.sm); y += 14; }
      if (hero.mpRegen) { R.text(ctx, '  MP Regen: ' + hero.mpRegen + '/turn', 22, y, R.colors.textDim, R.fonts.sm); y += 14; }
      if (hero.partyHpBuff) { R.text(ctx, '  Party HP: +' + hero.partyHpBuff + '%', 22, y, R.colors.textDim, R.fonts.sm); y += 14; }
    }
  },

  buildDetail: function() {
    this.data.buttons = [];
    this.data.scrollY = 0;
    const hero = this.data.selectedHero;
    const heroSurface = UI.HeroSurface.getModel(hero, 'detail');
    const layout = this.getDetailActionLayout();
    let y = layout.firstButtonY;

    const drawActionBorder = function(ctx, btn) {
      const x = btn.x + 0.5;
      const y = btn.y + 0.5;
      const w = btn.w - 1;
      const h = btn.h - 1;
      const r = R.radius.m;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.stroke();
    };

    const makeActionButton = function(label, color, hoverColor, textColor) {
      const btn = UI.Button(20, y, G.W - 40, layout.buttonH, label, color, hoverColor, textColor);
      const baseRender = btn.render;
      btn.render = function(ctx) {
        baseRender.call(this, ctx);
        // Secondary actions get a quiet hairline so the group reads as a
        // deliberate control surface without competing with the primary CTA.
        if (this.color !== R.colors.btnGold) {
          ctx.strokeStyle = this._pressed ? R.colors.accent : R.colors.borderHairline;
          ctx.lineWidth = this._pressed ? 2 : 1;
          drawActionBorder(ctx, this);
        }
      };
      partyScene.data.buttons.push(btn);
      y += layout.buttonH + layout.gap;
      return btn;
    };

    const useItemBtn = makeActionButton('Use Item', R.colors.btnGold, R.colors.orangeLight, R.colors.bg);
    useItemBtn.onClick = function() {
      partyScene.data.itemsView = true;
      partyScene.data.equipSlot = null;
      partyScene.data.scrollY = 0;
      partyScene.buildItemList('consumable');
    };

    // Phase 29 hero gifts: Give Gift routes through BondSystem.giveGift
    // (sole gifting authority; the scene never writes affinity/flags and
    // never removes inventory — Economy owns consumption inside giveGift).
    const giftBtn = makeActionButton(
      'Give Gift 🎁',
      R.colors.surfaceElevated,
      R.colors.btnHover,
      R.colors.textPrimary
    );
    giftBtn.onClick = function() {
      partyScene.data.itemsView = true;
      partyScene.data.equipSlot = 'gift';
      partyScene.data.scrollY = 0;
      partyScene.buildItemList('gift');
    };

    const equipWeaponBtn = makeActionButton(
      'Equip Weapon (' + Scene.gearLabel(hero.weaponEquipped) + ')',
      R.colors.surfaceElevated,
      R.colors.btnHover,
      R.colors.textPrimary
    );
    equipWeaponBtn.onClick = function() {
      partyScene.data.itemsView = true;
      partyScene.data.equipSlot = 'weapon';
      partyScene.data.scrollY = 0;
      partyScene.buildItemList('weapon');
    };

    const equipArmorBtn = makeActionButton(
      'Equip Armor (' + Scene.gearLabel(hero.armorEquipped) + ')',
      R.colors.surfaceElevated,
      R.colors.btnHover,
      R.colors.textPrimary
    );
    equipArmorBtn.onClick = function() {
      partyScene.data.itemsView = true;
      partyScene.data.equipSlot = 'armor';
      partyScene.data.scrollY = 0;
      partyScene.buildItemList('armor');
    };

    const equipAccBtn = makeActionButton(
      'Equip Accessory (' + Scene.gearLabel(hero.accessoryEquipped) + ')',
      R.colors.surfaceElevated,
      R.colors.btnHover,
      R.colors.textPrimary
    );
    equipAccBtn.onClick = function() {
      partyScene.data.itemsView = true;
      partyScene.data.equipSlot = 'accessory';
      partyScene.data.scrollY = 0;
      partyScene.buildItemList('accessory');
    };

    // Phase 24 combat bonds: bench keeps bonuses for one battle (linger),
    // returning clears them. Wired to BondSystem.setActive (canonical writer).
    const benched = hero.active === false;
    const benchBtn = makeActionButton(
      (benched ? 'Return ' + hero.name + ' to Party' : 'Bench ' + hero.name),
      R.colors.surfaceElevated,
      R.colors.btnHover,
      R.colors.textPrimary
    );
    benchBtn.onClick = function() {
      const target = partyScene.data.selectedHero.active !== false ? false : true;
      let lingering = false;
      try {
        if (typeof BondSystem !== 'undefined' && BondSystem.setActive) {
          const r = BondSystem.setActive(partyScene.data.selectedHero.id, target);
          lingering = !!(r && r.lingering);
        } else {
          partyScene.data.selectedHero.active = target;
        }
      } catch (e) {
        partyScene.data.selectedHero.active = target;
      }
      partyScene.data.selectedHero.active = target;
      if (target === false) {
        if (lingering) UI.Feedback.Toast('Benched — bond lingers one battle', { color: R.colors.gold, icon: '🌙' });
        else UI.Feedback.Toast('Benched — bond bonuses off', { color: R.colors.textDim, icon: '🌙' });
      } else {
        UI.Feedback.Toast(partyScene.data.selectedHero.name + ' returns to the party!', { color: R.colors.gold, icon: '★' });
      }
      Audio.click();
      partyScene.buildDetail();
    };

    const back = UI.Button(20, y, G.W - 40, layout.buttonH, 'Back to Party', R.colors.surface, R.colors.btnHover, R.colors.textPrimary);
    const backBaseRender = back.render;
    back.render = function(ctx) {
      backBaseRender.call(this, ctx);
      ctx.strokeStyle = this._pressed ? R.colors.accent : R.colors.borderHairline;
      ctx.lineWidth = this._pressed ? 2 : 1;
      drawActionBorder(ctx, this);
    };
    back.onClick = function() {
      partyScene.data.view = 'list';
      partyScene.data.itemsView = false;
      partyScene.data.scrollY = 0;
      partyScene.buildList();
    };
    this.data.buttons.push(back);
    this.data.contentHeight = layout.contentHeight;
  },

  buildItemList: function(filterType) {
    this.data.buttons = [];
    this.data.scrollY = 0;
    this.data.staticDraws = [];
    const SD = this.data.staticDraws;
    const hero = this.data.selectedHero;
    let y = this.getContentTop();

    const items = G.state.inventory.filter(function(item) {
      if (filterType === 'weapon' && item.type === 'weapon') return true;
      if (filterType === 'armor' && item.type === 'armor') return true;
      if (filterType === 'accessory' && item.type === 'accessory') return true;
      if (filterType === 'consumable' && item.type === 'consumable') return true;
      if (filterType === 'gift' && item.type === 'gift') return true;
      return false;
    });

    SD.push({ text: ['Select ' + filterType + ' for ' + hero.name, 18, y + 8, R.colors.gold, R.fonts.sm] });
    y += 22;

    if (items.length === 0) {
      SD.push({ text: ['No ' + filterType + 's available.', 18, y, R.colors.textDim, R.fonts.sm] });
      y += 20;
    } else {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const idx = G.state.inventory.indexOf(item);
        const qtyStr = item.qty && item.qty > 1 ? ' x' + item.qty : '';
        let label = item.name + qtyStr;
        let comparison = '';
        if (filterType !== 'consumable') {
          const equipped = hero[filterType + 'Equipped'] || {};
          const currentAtk = equipped.atk || 0;
          const currentDef = equipped.def || 0;
          const currentMag = equipped.mag || 0;
          const newAtk = item.atk || 0;
          const newDef = item.def || 0;
          const newMag = item.mag || 0;
          const diffs = [];
          if (newAtk !== currentAtk) diffs.push((newAtk > currentAtk ? '+' : '') + (newAtk - currentAtk) + ' ATK');
          if (newDef !== currentDef) diffs.push((newDef > currentDef ? '+' : '') + (newDef - currentDef) + ' DEF');
          if (newMag !== currentMag) diffs.push((newMag > currentMag ? '+' : '') + (newMag - currentMag) + ' MAG');
          if (diffs.length) comparison = ' (' + diffs.join(', ') + ')';
        }
        const btn = UI.Button(14, y, G.W - 28, 28, label + comparison, R.colors.btnGold);
        btn._item = item;
        btn._idx = idx;
        btn._type = filterType;
        btn._hero = hero;
        if (filterType === 'gift') {
          // Liked / tier-locked indicators ride on the label (no stat diffs
          // for gifts — the render splits on ' (' so plain suffixes are safe).
          btn.text = label + giftSuffixFor(item, hero);
        }
        btn.render = function(ctx) {
          const bx = this.x, by = this.y, bw = this.w, bh = this.h;
          R.roundRect(ctx, bx, by, bw, bh, 4, R.colors.btnGold);
          ctx.fillStyle = this._type === 'consumable' ? R.colors.green : R.colors.blue;
          R.roundRect(ctx, bx, by, 4, bh, 0, ctx.fillStyle);
          const text = this.text || '';
          const parenIdx = text.lastIndexOf(' (');
          if (parenIdx > 0) {
            R.text(ctx, text.substring(0, parenIdx), bx + 12, by + 16, R.colors.white, R.fonts.sm);
            const diffText = text.substring(parenIdx);
            const diffColor = diffText.includes('+') ? R.colors.green : (diffText.includes('-') ? R.colors.red : R.colors.textDim);
            ctx.font = R.fonts.sm;
            const mainW = ctx.measureText(text.substring(0, parenIdx)).width;
            R.text(ctx, diffText, bx + 12 + mainW, by + 16, diffColor, R.fonts.sm);
          } else {
            R.text(ctx, text, bx + 12, by + 16, R.colors.white, R.fonts.sm);
          }
        };
        btn.onClick = (function(item, idx, hero, filterType) {
          return function() {
            if (filterType === 'consumable') {
              applyItemEffect(item, hero);
              Economy.removeItem(idx);
              UI.Feedback.Toast('Used ' + item.name + ' on ' + hero.name + '!', { color: R.colors.success, icon: '✓' });
              Audio.heal();
              partyScene.data.itemsView = false;
              partyScene.data.scrollY = 0;
              partyScene.buildDetail();
            } else if (filterType === 'weapon' || filterType === 'armor' || filterType === 'accessory') {
              const result = EquipmentSystem.equip(hero, item);
              if (!result.ok) {
                const message = result.reason === 'incompatible-weapon'
                  ? hero.name + ' cannot use ' + item.name + '!'
                  : 'Cannot equip ' + item.name + '.';
                UI.Feedback.Toast(message, { color: R.colors.danger, icon: '🔒' });
                Audio.error();
                return;
              }
              UI.Feedback.Toast('Equipped ' + item.name + '!', { color: R.colors.success, icon: '✓' });
              Audio.click();
              partyScene.data.itemsView = false;
              partyScene.data.scrollY = 0;
              partyScene.buildDetail();
            } else if (filterType === 'gift') {
              let res = null;
              try {
                if (typeof BondSystem !== 'undefined' && BondSystem && typeof BondSystem.giveGift === 'function') {
                  res = BondSystem.giveGift(hero.id, item.giftKey);
                }
              } catch (e) {
                res = null;
              }
              if (!res || typeof res !== 'object') {
                UI.Feedback.Toast('Gifting unavailable right now.', { color: R.colors.danger, icon: '🔒' });
                Audio.error();
                return;
              }
              if (res.ok) {
                UI.Feedback.Toast('+' + res.applied + ' bond with ' + hero.name + '!', { color: R.colors.success, icon: '🎁' });
                if (res.tierUp) {
                  let tierName = 'a new tier';
                  try {
                    if (typeof BondSystem !== 'undefined' && BondSystem.tierFor && BondSystem.valueFor) {
                      tierName = BondSystem.tierFor(BondSystem.valueFor(hero.id));
                    }
                  } catch (e) {}
                  UI.Feedback.Toast(hero.name + ' reaches ' + tierName + '!', { color: R.colors.gold, icon: '★', duration: 3 });
                }
                Audio.heal();
                partyScene.data.itemsView = false;
                partyScene.data.scrollY = 0;
                partyScene.buildDetail();
              } else {
                UI.Feedback.Toast(giftDenialCopy(res.reason, hero, item, res.need), { color: R.colors.danger, icon: '🔒' });
                Audio.error();
              }
            }
          };
        })(item, idx, hero, filterType);
        this.data.buttons.push(btn);
        y += 34;
      }
    }

    y += 6;
    const back = UI.Button(60, y, G.W - 120, 30, 'Back', R.colors.btnGold);
    back.onClick = function() {
      partyScene.data.itemsView = false;
      partyScene.data.scrollY = 0;
      partyScene.buildDetail();
    };
    this.data.buttons.push(back);
    y += 44;

    this.data.contentHeight = y;
  },

  update: function(dt) {
    Scene.scrollInput(this);
    UI.updateButtons(this.data.buttons, dt);
    UI.handleButtons(this.data.buttons, -this.data.scrollY);
  },

render: function(ctx) {
    // Render background first (behind everything)
    const bgAlpha = this.data._bgAlpha < 1 ? Math.min(1, this.data._bgAlpha + (G.dt || 0.016) * 2) : 1;
    this.data._bgAlpha = bgAlpha;
    R.Backgrounds.renderBackground(ctx, 'ashram', bgAlpha);

    // Render hero character moment in detail view right gutter (low opacity)
    if (this.data.view === 'detail' && this.data.selectedHero) {
      R.Backgrounds.renderCharacterMoment(ctx, 'hero:' + this.data.selectedHero.id, G.W - 140, 150, 120, 180, bgAlpha * 0.15);
    }

    if (this.data.view === 'list') {
      Scene.drawHeader(ctx, 62);
      R.textCenter(ctx, 'Party', G.W / 2, 24, R.colors.gold, R.fonts.lg);
      R.textCenter(ctx, 'Tap a hero to manage:', G.W / 2, 48, R.colors.text, R.fonts.sm);

      const top = this.getContentTop();
      Scene.clipContent(ctx, this);
    for (const b of this.data.buttons) b.render(ctx);
    ctx.restore();

      Scene.drawScrollbar(ctx, top, this.data.contentHeight, this.getContentHeight(), this.data.scrollY);

    } else if (this.data.itemsView) {
      const hero = this.data.selectedHero;
      Scene.drawHeader(ctx, 62);
      R.textCenter(ctx, hero.name + ' — Items', G.W / 2, 24, R.colors.gold, R.fonts.lg);
      R.textCenter(ctx, 'Inventory: ' + G.state.inventory.length + ' items', G.W / 2, 48, R.colors.text, R.fonts.sm);

      const top = this.getContentTop();
      Scene.clipContent(ctx, this);
      for (const b of Scene.cullButtons(this.data.buttons, this.data.scrollY, this.getContentHeight())) b.render(ctx);
      Scene.drawStatic(ctx, this.data.staticDraws);
      ctx.restore();

      Scene.drawScrollbar(ctx, top, this.data.contentHeight, this.getContentHeight(), this.data.scrollY);

    } else if (this.data.view === 'recruit') {
      Scene.drawHeader(ctx, 62);
      R.textCenter(ctx, 'Recruit Heroes', G.W / 2, 24, R.colors.gold, R.fonts.lg);
      R.textCenter(ctx, 'Choose an ally to recruit:', G.W / 2, 48, R.colors.text, R.fonts.sm);

      const top = this.getContentTop();
      Scene.clipContent(ctx, this);
      for (const b of Scene.cullButtons(this.data.buttons, this.data.scrollY, this.getContentHeight())) b.render(ctx);
      Scene.drawStatic(ctx, this.data.staticDraws);
      ctx.restore();

      Scene.drawScrollbar(ctx, top, this.data.contentHeight, this.getContentHeight(), this.data.scrollY);

    } else {
      const hero = this.data.selectedHero;
      Scene.drawHeader(ctx, 62);
      R.textCenter(ctx, hero.name + ' — ' + (hero.title || ''), G.W / 2, 24, R.colors.gold, R.fonts.lg);
      R.textCenter(ctx, 'Inventory: ' + G.state.inventory.length + ' items', G.W / 2, 48, R.colors.text, R.fonts.sm);

      const top = this.getContentTop();
      Scene.clipContent(ctx, this);
      this.renderDetailInfo(ctx, this.getContentTop());
      const actionLayout = this.getDetailActionLayout();
      const actionShell = UI.PremiumShell(14, actionLayout.panelY, G.W - 28, actionLayout.panelH, {
        outerR: R.radius.l,
        innerR: R.radius.m,
        outerBg: R.colors.surfaceElevated,
        outerBorder: R.colors.borderHairline,
        innerBg: R.colors.surface,
        innerHighlight: R.colors.subtleWhite
      });
      actionShell.render(ctx);
      for (const b of this.data.buttons) b.render(ctx);
      ctx.restore();

      Scene.drawScrollbar(ctx, top, this.data.contentHeight, this.getContentHeight(), this.data.scrollY);
    }

    // Render inline hint in list view (reuse stored instance)
    if (this.data.view === 'list' && this.data.nextHint && this.data.nextHint.visible) {
      this.data.nextHint.update(G.dt || 0.016);
      this.data.nextHint.render(ctx);
    }
  }
});
