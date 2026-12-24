// Import themeKit from UI namespace (browser + Node)
function getThemeKit() {
  return (typeof globalThis !== 'undefined' && globalThis.UI && globalThis.UI.themeKit)
    ? globalThis.UI.themeKit
    : {};
}
var tk = getThemeKit();
var tkC = tk.colors || {};

const characterCreateScene = Scene.create({
  name: 'characterCreate',
  data: {
    step: 0,
    selectedClass: null,
    selectedHero: 'arjuna',
    heroName: 'Arjuna',
    buttons: [],
    infoText: '',
    scrollY: 0,
    contentHeight: 0,
    transitionEnter: false,
    transitionOffset: 0,
    transitionAlpha: 1
  },

  enter: function(data) {
    this.data.step = 0;
    this.data.selectedClass = null;
    this.data.selectedHero = 'arjuna';
    this.data.heroName = 'Arjuna';
    this.data.buttons = [];
    this.data.infoText = '';
    this.data.scrollY = 0;
    this.data.contentHeight = 0;
    this.data.transitionEnter = data && data.transitionEnter === true;
    this.data.transitionOffset = this.data.transitionEnter ? G.W : 0;
    this.data.transitionAlpha = this.data.transitionEnter ? 1 : 1;
    this.buildClassButtons();
  },

  leave: function() {
    this._heroMoment = null;
    this.data.buttons = [];
    this.data.scrollY = 0;
  },

  getContentTop: function() { return 74; },
  getContentHeight: function() { return G.H - this.getContentTop(); },

  clampScroll: function() {
    const ch = this.data.contentHeight;
    const vh = this.getContentHeight();
    const maxScroll = Math.max(0, ch - vh);
    if (this.data.scrollY > maxScroll) this.data.scrollY = maxScroll;
    if (this.data.scrollY < 0) this.data.scrollY = 0;
  },

  update: function(dt) {
    if (this.data.transitionEnter) {
      if (R.reducedMotion()) {
        this.data.transitionOffset = 0;
        this.data.transitionEnter = false;
      } else {
        const transitionDuration = 0.4;
        const transitionSpeed = 1 / transitionDuration;
        const progress = 1 - this.data.transitionOffset / G.W;
        const newProgress = Math.min(1, progress + dt * transitionSpeed);
        const easeOutCubic = 1 - Math.pow(1 - newProgress, 3);
        this.data.transitionOffset = G.W * (1 - easeOutCubic);
        if (this.data.transitionOffset <= 0) {
          this.data.transitionOffset = 0;
          this.data.transitionEnter = false;
        }
      }
    }

    if (UI.Modal.active) { UI.Modal.handleInput(); return; }
    Scene.scrollInput(this);
    UI.updateButtons(this.data.buttons, dt);
    UI.handleButtons(this.data.buttons, -this.data.scrollY);

    // Skill card hover detection and tooltip management (step 0 only)
    if (this.data.step === 0 && !UI.Modal.active) {
      const inputX = G.inputX || 0;
      const inputY = (G.inputY || 0) - this.getContentTop() + this.data.scrollY;
      let hoveredCard = null;
      for (const b of this.data.buttons) {
        if (b.updateHover && b.updateHover(inputX, inputY)) {
          hoveredCard = b;
        }
      }
      // Manage tooltip
      if (hoveredCard && hoveredCard !== this.data._hoveredSkillCard) {
        this.data._hoveredSkillCard = hoveredCard;
        const skill = hoveredCard.skill;
        const anchorX = hoveredCard.x + hoveredCard.w / 2;
        const anchorY = hoveredCard.y;
        const tooltip = UI.PreviewTooltip(anchorX, anchorY, {
          name: skill.name,
          icon: skill.icon,
          description: skill.desc,
          damage: skill.dmg > 0 ? skill.dmg : 0,
          healing: skill.dmg < 0 ? Math.abs(skill.dmg) : 0,
          ailment: skill.ailment,
          ailmentName: skill.ailment,
          cost: skill.cost,
          mag: skill.dmg !== 0 // use mag for cost type display
        }, { anchorW: hoveredCard.w, anchorH: hoveredCard.h });
        this.data._skillCardTooltips = [tooltip];
      } else if (!hoveredCard && this.data._hoveredSkillCard) {
        this.data._hoveredSkillCard = null;
        this.data._skillCardTooltips = [];
      }
      // Update tooltip
      for (const tt of (this.data._skillCardTooltips || [])) {
        if (tt._updateHook) tt._updateHook(dt, tt);
      }
    }

    // Signal skill preview hover detection and tooltip management (step 1 only)
    if (this.data.step === 1 && !UI.Modal.active) {
      const inputX = G.inputX || 0;
      const inputY = (G.inputY || 0) - this.getContentTop() + this.data.scrollY;
      let hoveredSignal = null;
      for (const b of this.data.buttons) {
        if (b.signalSkill && b.updateHover && b.updateHover(inputX, inputY)) {
          hoveredSignal = b;
        }
      }
      // Manage tooltip
      if (hoveredSignal && hoveredSignal !== this.data._hoveredSignalPreview) {
        this.data._hoveredSignalPreview = hoveredSignal;
        const ss = hoveredSignal.signalSkill;
        const hero = HEROES[hoveredSignal._hid];
        const anchorX = hoveredSignal.x + hoveredSignal.w / 2;
        const anchorY = hoveredSignal.y;
        const tooltip = UI.PreviewTooltip(anchorX, anchorY, {
          name: ss.name,
          icon: ss.icon,
          description: ss.desc,
          damage: ss.dmg > 0 ? ss.dmg : 0,
          ailment: hero.ailment,
          ailmentName: hero.ailmentName,
          cost: ss.cost,
          cooldown: ss.cooldown,
          multiplier: ss.dmg,
          effects: ss.dmg >= 3.5 ? ['True damage (ignores DEF)'] : (ss.hits > 1 ? ['Hits all enemies'] : [])
        }, { anchorW: hoveredSignal.w, anchorH: hoveredSignal.h });
        this.data._signalPreviewTooltips = [tooltip];
      } else if (!hoveredSignal && this.data._hoveredSignalPreview) {
        this.data._hoveredSignalPreview = null;
        this.data._signalPreviewTooltips = [];
      }
      // Update tooltip
      for (const tt of (this.data._signalPreviewTooltips || [])) {
        if (tt._updateHook) tt._updateHook(dt, tt);
      }
    }
  },

  render: function(ctx) {
    if (this.data.transitionEnter && this.data.transitionOffset !== 0) {
      ctx.save();
      ctx.translate(this.data.transitionOffset, 0);
      this.renderContent(ctx);
      ctx.restore();
      return;
    }

    this.renderContent(ctx);
  },

  renderContent: function(ctx) {
    R.textCenter(ctx, 'Create Your Legend', G.W / 2, 22, R.colors.orange, R.fonts.lg);

    const steps = ['Path', 'Hero'];
    for (let i = 0; i < steps.length; i++) {
      const cx = 45 + i * 88;
      const isCurrent = i === this.data.step;
      const isDone = i < this.data.step;
      if (i > 0) {
        ctx.fillStyle = isDone ? R.colors.green : R.colors.semantic.borderHairline;
        ctx.fillRect(cx - 56, 40, 40, 2);
      }
      ctx.fillStyle = isDone ? R.colors.green : (isCurrent ? R.colors.orange : R.colors.textDark);
      ctx.beginPath();
      ctx.arc(cx - 8, 41, 7, 0, Math.PI * 2);
      ctx.fill();
      if (isDone || isCurrent) {
        ctx.fillStyle = R.colors.bg;
        R.textCenter(ctx, isDone ? '\u2713' : String(i + 1), cx - 8, 45, R.colors.bg, R.fonts.sm);
      }
      ctx.fillStyle = isCurrent ? R.colors.orange : (isDone ? R.colors.green : R.colors.textDim);
      R.textCenter(ctx, steps[i], cx - 8, 55, ctx.fillStyle, R.fonts.sm);
    }
    ctx.fillStyle = R.colors.semantic.borderHairline;
    ctx.fillRect(15, 66, G.W - 30, 1);

    const top = this.getContentTop();
    Scene.clipContent(ctx, this);

    if (this.data.step === 0) {
      R.textCenter(ctx, 'Choose your spiritual path', G.W / 2, 86, R.colors.textPrimary, R.fonts.md);
    } else if (this.data.step === 1) {
      const cls = CLASS_DATA[this.data.selectedClass];
      const icon = { kshatriya: '\u2694', rishi: '\u2727', yogi: '\u262F' }[this.data.selectedClass] || '';
      if (cls) {
        R.textCenter(ctx, cls.name + ' path selected', G.W / 2, 80, R.colors.blueLight, R.fonts.sm);
      }
      R.textCenter(ctx, 'Choose your hero', G.W / 2, 98, R.colors.textPrimary, R.fonts.md);
    }

    for (const b of this.data.buttons) b.render(ctx);

    // Render skill card tooltips (step 0 only)
    if (this.data.step === 0) {
      for (const tt of (this.data._skillCardTooltips || [])) {
        if (tt._renderHook) tt._renderHook(ctx, tt);
      }
    }
    // Render signal skill preview tooltips (step 1 only)
    if (this.data.step === 1) {
      for (const tt of (this.data._signalPreviewTooltips || [])) {
        if (tt._renderHook) tt._renderHook(ctx, tt);
      }
    }

    ctx.restore();

    Scene.drawScrollbar(ctx, top, this.data.contentHeight, this.getContentHeight(), this.data.scrollY, 18);
    UI.Modal.render(ctx);
  },

  buildClassButtons: function() {
    this.data.buttons = [];
    this.data.scrollY = 0;
    this.data._skillCardTooltips = [];
    this.data._hoveredSkillCard = null;
    let y = 108;
    const icons = { kshatriya: '\u2694', rishi: '\u2727', yogi: '\u262F' };
    const accents = { kshatriya: R.colors.orange, rishi: R.colors.blue, yogi: R.colors.green };
    const tagColorMap = {
      Tank: R.colors.info, DPS: R.colors.danger, Support: R.colors.success,
      Control: R.colors.warning, Burst: R.colors.gold, Sustain: R.colors.info
    };
    for (const [id, cls] of Object.entries(CLASS_DATA)) {
      const icon = icons[id] || '\u25CF';
      const accent = accents[id] || R.colors.blue;
      const btn = UI.Button(12, y, 376, 80, tk.ensureLabel(cls.name, cls.name), R.colors.btn);
      btn._id = id;
      btn.render = function(ctx) {
        const bx = this.x, by = this.y, bw = this.w, bh = this.h;
        const isSelected = characterCreateScene.data.selectedClass === this._id;
        const bg = isSelected ? R.colors.semantic.accentMuted : R.colors.btn;
        R.roundRect(ctx, bx, by, bw, bh, 8, bg);
        ctx.strokeStyle = isSelected ? accent : R.colors.blue;
        ctx.globalAlpha = 0.3;
        ctx.lineWidth = isSelected ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(bx + 8, by); ctx.lineTo(bx + bw - 8, by);
        ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + 8);
        ctx.lineTo(bx + bw, by + bh - 8);
        ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - 8, by + bh);
        ctx.lineTo(bx + 8, by + bh);
        ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - 8);
        ctx.lineTo(bx, by + 8);
        ctx.quadraticCurveTo(bx, by, bx + 8, by);
        ctx.closePath();
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = accent;
        ctx.fillRect(bx + 4, by + 6, 4, bh - 12);
        const clsName = icon + '  ' + cls.name;
        const clsNameW = ctx.measureText(clsName).width;
        const maxClsW = bw - 36;
        const clsNameDraw = clsNameW > maxClsW ? icon + '  ' + cls.name.substring(0, Math.max(0, cls.name.length - 3)) + '…' : clsName;
        R.text(ctx, clsNameDraw, bx + 18, by + 20, tkC.textPrimary, R.fonts.md);
        const descText = cls.desc + ' \u2014 ' + cls.focus;
        const descW = ctx.measureText(descText).width;
        const maxDescW = bw - 36;
        const descDraw = descW > maxDescW ? cls.desc.substring(0, Math.max(0, cls.desc.length - 3)) + '…' : descText;
        R.text(ctx, descDraw, bx + 18, by + 40, R.colors.textDim, R.fonts.sm);
        let pillsRendered = false;
        if (cls.playstyle && cls.playstyle.length) {
          let tx = bx + 18;
          for (const tag of cls.playstyle) {
            const tagColor = tagColorMap[tag] || R.colors.textDim;
            const tagW = ctx.measureText(tag).width + R.spacing.s * 2;
            if (tx + tagW > bx + bw - 14) break;
            R.roundRect(ctx, tx, by + 62, tagW, 18, R.radius.s, tagColor);
            R.textCenter(ctx, tag, tx + tagW / 2, by + 70, R.colors.white, R.fonts.xs);
            tx += tagW + R.spacing.xs;
            pillsRendered = true;
          }
        }
        const sb = cls.startBonus;
        const bonusParts = [];
        if (sb.hp) bonusParts.push('HP+' + sb.hp);
        if (sb.str) bonusParts.push('STR+' + sb.str);
        if (sb.mag) bonusParts.push('MAG+' + sb.mag);
        if (sb.mp) bonusParts.push('MP+' + sb.mp);
        const bonusStr = bonusParts.join(' ');
        const maxBonusW = bw - 36;
        const bonusDraw = ctx.measureText(bonusStr).width > maxBonusW ? bonusStr.substring(0, Math.max(0, bonusStr.length - 3)) + '…' : bonusStr;
        // Stat line on its own row below pills (pill bottom = by + 80): bonusY = by + 86 (6px gap)
        const bonusY = pillsRendered ? by + 86 : by + 76;
        R.text(ctx, bonusDraw, bx + 18, bonusY, R.colors.blueLight, R.fonts.sm);
        const seen = G.state.glossSeen || {};
        const shownGlosses = [];
        if (!seen.__step0GlossesShown) {
          // Gloss labels on their own row below stat line: glossY = by + 104 (zero vertical overlap)
          const glossY = by + 104;
          for (const label of ['HP','STR','MAG','MP']) {
            const g = GlossSystem.gloss(label);
            if (g) { R.text(ctx, g, bx + 18, glossY, R.colors.textDim, R.fonts.xs); shownGlosses.push(label); }
          }
          G.state.glossSeen = G.state.glossSeen || {};
          G.state.glossSeen.__step0GlossesShown = true;
        }
      };
      btn.onClick = function() {
        characterCreateScene.data.selectedClass = this._id;
        characterCreateScene.data.step = 1;
        characterCreateScene.buildHeroButtons();
      };
      const previewBtn = UI.Button(btn.x + btn.w - 50, btn.y + 10, 40, 40, '👁', R.colors.btn, R.colors.btnHover, R.colors.white, 8);
      previewBtn._id = id;
      previewBtn.onClick = function() {
        UI.Modal.open(ClassPreviewModal(cls));
      };
      this.data.buttons.push(btn);
      this.data.buttons.push(previewBtn);

      // Skill cards below class button — centered within button bounds (button: x=20, w=G.W-40)
      const skillY = y + 88;
      const skillCardW = 100;
      const skillCardH = 70;
      const skillGap = 8;
      const btnBx = 20;
      const btnBw = G.W - 40;
      const skillCount = cls.skills ? cls.skills.length : 0;
      const totalSkillW = skillCardW * skillCount + skillGap * Math.max(0, skillCount - 1);
      let skillsStartX = btnBx + (btnBw - totalSkillW) / 2;
      skillsStartX = Math.max(btnBx + 10, Math.min(skillsStartX, btnBx + btnBw - 10 - totalSkillW));
      if (cls.skills && cls.skills.length) {
        for (let si = 0; si < cls.skills.length; si++) {
          const skill = cls.skills[si];
          const sx = skillsStartX + si * (skillCardW + skillGap);
          const skillCard = {
            x: sx, y: skillY, w: skillCardW, h: skillCardH,
            skill: skill, _hovered: false,
            contains: function(px, py) {
              return px >= this.x && px <= this.x + this.w && py >= this.y && py <= this.y + this.h;
            }
          };
          skillCard.render = function(ctx) {
            const isHovered = this._hovered;
            R.roundRect(ctx, this.x, this.y, this.w, this.h, R.radius.s, R.colors.surfaceElevated);
            ctx.strokeStyle = isHovered ? R.colors.gold : R.colors.borderHairline;
            ctx.lineWidth = isHovered ? 2 : 1;
            ctx.strokeRect(this.x + 0.5, this.y + 0.5, this.w - 1, this.h - 1);
            // Icon
            ctx.font = R.fonts.displayMd;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(this.skill.icon, this.x + this.w / 2, this.y + 22);
            // Name
            R.textCenter(ctx, this.skill.name, this.x + this.w / 2, this.y + 42, R.colors.textPrimary, R.fonts.sm);
            // Tags row — clamp badges inside card bounds (skillCardW = 100)
            let tx = this.x + R.spacing.xs;
            const ty = this.y + 56;
            const rightEdge = this.x + this.w - R.spacing.xs;
            let overflow = false;
            if (this.skill.dmg !== 0 && !overflow) {
              const dmgColor = this.skill.dmg > 0 ? R.colors.danger : R.colors.success;
              const dmgLabel = this.skill.dmg > 0 ? (this.skill.dmg.toFixed(1) + 'x') : ('Heal ' + Math.abs(this.skill.dmg * 100).toFixed(0) + '%');
              const dmgW = ctx.measureText(dmgLabel).width + R.spacing.s;
              if (tx + dmgW <= rightEdge) {
                R.roundRect(ctx, tx, ty, dmgW, 14, R.radius.xs, dmgColor);
                R.textCenter(ctx, dmgLabel, tx + dmgW / 2, ty + 10, R.colors.white, R.fonts.xs);
                tx += dmgW + R.spacing.xs;
              } else {
                overflow = true;
              }
            }
            if (this.skill.ailment && !overflow) {
              const ailW = ctx.measureText(this.skill.ailment).width + R.spacing.s;
              if (tx + ailW <= rightEdge) {
                R.roundRect(ctx, tx, ty, ailW, 14, R.radius.xs, R.colors.warning);
                R.textCenter(ctx, this.skill.ailment, tx + ailW / 2, ty + 10, R.colors.white, R.fonts.xs);
                tx += ailW + R.spacing.xs;
              } else {
                overflow = true;
              }
            }
            // Cost
            if (this.skill.cost && this.skill.cost > 0 && !overflow) {
              const costText = this.skill.cost + ' MP';
              const costW = ctx.measureText(costText).width + R.spacing.s;
              if (tx + costW <= rightEdge) {
                R.roundRect(ctx, tx, ty, costW, 14, R.radius.xs, R.colors.info);
                R.textCenter(ctx, costText, tx + costW / 2, ty + 10, R.colors.white, R.fonts.xs);
              }
            }
          };
          skillCard.updateHover = function(px, py) {
            this._hovered = this.contains(px, py);
            return this._hovered;
          };
          this.data.buttons.push(skillCard);
        }
      }

      y += 178; // 88 (button) + 90 (skill cards)
    }
    y += 8;
    const nextBtn = UI.BtnGold((G.W - 280) / 2, y, 280, 44, tk.ensureLabel('Next: Choose Hero', 'Next: Choose Hero'));
    nextBtn.textColor = '#0b0e18';
    nextBtn.onClick = function() {
      if (characterCreateScene.data.selectedClass) {
        characterCreateScene.data.step = 1;
        characterCreateScene.buildHeroButtons();
      }
    };
    this.data.buttons.push(nextBtn);
    y += 54;
    const back = UI.Button(60, y, 280, 36, '\u2190  Back to Title');
    back.onClick = function() { gScene('title'); };
    this.data.buttons.push(back);
    y += 48;
    this.data.contentHeight = y;
  },

  buildHeroButtons: function() {
    this.data.buttons = [];
    this.data.scrollY = 0;
    this.data._signalPreviewTooltips = [];
    this.data._hoveredSignalPreview = null;
    let y = 115;
    const tagColorMap = {
      Tank: R.colors.info, DPS: R.colors.danger, Support: R.colors.success,
      Control: R.colors.warning, Burst: R.colors.gold, Sustain: R.colors.info,
      Agile: R.colors.blue
    };
    const heroPlaystyles = {
      arjuna: ['DPS', 'Burst'],
      bhima: ['Tank', 'Sustain'],
      karna: ['DPS', 'Burst', 'Control'],
      draupadi: ['Support', 'Control'],
      hanuman: ['DPS', 'Burst', 'Agile']
    };
    for (const [hid, hero] of Object.entries(HEROES)) {
      const btn = UI.Button(12, y, 376, 74, '', R.colors.btn);
      btn._hid = hid;
      btn.render = function(ctx) {
        const bx = this.x, by = this.y, bw = this.w, bh = this.h;
        const isSelected = characterCreateScene.data.selectedHero === this._hid;
        const bg = isSelected ? R.colors.semantic.accentMuted : R.colors.btn;
        R.roundRect(ctx, bx, by, bw, bh, 8, bg);
        ctx.strokeStyle = isSelected ? R.colors.blue : R.colors.blue;
        ctx.globalAlpha = isSelected ? 1 : 0.4;
        ctx.lineWidth = isSelected ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(bx + 8, by); ctx.lineTo(bx + bw - 8, by);
        ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + 8);
        ctx.lineTo(bx + bw, by + bh - 8);
        ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - 8, by + bh);
        ctx.lineTo(bx + 8, by + bh);
        ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - 8);
        ctx.lineTo(bx, by + 8);
        ctx.quadraticCurveTo(bx, by, bx + 8, by);
        ctx.closePath();
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = R.colors.blue;
        ctx.fillRect(bx + 3, by + 6, 4, bh - 12);
        const heroTitle = hero.name + ' \u2014 ' + hero.title;
        const maxTitleW = bw - 36;
        const heroTitleDraw = ctx.measureText(heroTitle).width > maxTitleW ? hero.name + ' \u2026' : heroTitle;
        R.text(ctx, heroTitleDraw, bx + 18, by + 20, R.colors.orange, R.fonts.md);
        const roleW = ctx.measureText(hero.role).width;
        const maxRoleW = bw - 36;
        const roleDraw = roleW > maxRoleW ? hero.role.substring(0, Math.max(0, hero.role.length - 3)) + '…' : hero.role;
        R.text(ctx, roleDraw, bx + 18, by + 38, R.colors.textDim, R.fonts.sm);
        // Playstyle tags — width check so tags never overflow card
        const tags = heroPlaystyles[hid] || [];
        if (tags.length) {
          let tx = bx + 18;
          for (const tag of tags) {
            const tagColor = tagColorMap[tag] || R.colors.textDim;
            const tagW = ctx.measureText(tag).width + R.spacing.s * 2;
            if (tx + tagW > bx + bw - 14) break;
            R.roundRect(ctx, tx, by + 52, tagW, 16, R.radius.s, tagColor);
            R.textCenter(ctx, tag, tx + tagW / 2, by + 59, R.colors.white, R.fonts.xs);
            tx += tagW + R.spacing.xs;
          }
        }
        const statFull = 'HP:' + hero.hp + ' MP:' + hero.mp + ' STR:' + hero.str + ' AGI:' + hero.agi + ' MAG:' + hero.mag + ' DEF:' + hero.def;
        const statT1 = 'HP:' + hero.hp + ' MP:' + hero.mp + ' STR:' + hero.str + ' AGI:' + hero.agi + ' MAG:' + hero.mag + '\u2026';
        const statT2 = 'HP:' + hero.hp + ' MP:' + hero.mp + ' STR:' + hero.str + ' AGI:' + hero.agi + '\u2026';
        const statT3 = 'HP:' + hero.hp + ' MP:' + hero.mp + '\u2026';
        let statDraw = statFull;
        const maxStatW = bw - 36;
        if (ctx.measureText(statDraw).width > maxStatW) statDraw = statT1;
        if (ctx.measureText(statDraw).width > maxStatW) statDraw = statT2;
        if (ctx.measureText(statDraw).width > maxStatW) statDraw = statT3;
        // Stat row on its own row below tags (tags at by+52, height 16): stat at by + 72 (6px gap)
        R.text(ctx, statDraw, bx + 18, by + 72, R.colors.blueLight, R.fonts.sm);
      };
      btn.onClick = function() {
        characterCreateScene.data.selectedHero = this._hid;
        characterCreateScene.data.heroName = HEROES[this._hid].name;
        characterCreateScene.data.step = 2;
        characterCreateScene.buildConfirmButtons();
      };
      const previewBtn = UI.Button(btn.x + btn.w - 50, btn.y + 10, 40, 40, '👁', R.colors.btn, R.colors.btnHover, R.colors.white, 8);
      previewBtn._hid = hid;
      previewBtn.x = Math.max(btn.x + 10, Math.min(previewBtn.x, btn.x + btn.w - 48));
      previewBtn.onClick = function() {
        UI.Modal.open(HeroPreviewModal(hero));
      };
      this.data.buttons.push(btn);
      this.data.buttons.push(previewBtn);

      // Signal skill preview panel
      const signalSkill = hero.signalSkill;
      const panelX = btn.x + btn.w - 140;
      const panelY = btn.y;
      const panelW = 120;
      const panelH = 74;
      const signalPanel = {
        x: panelX, y: panelY, w: panelW, h: panelH,
        _hid: hid,
        _hovered: false,
        signalSkill: signalSkill,
        contains: function(px, py) {
          return px >= this.x && px <= this.x + this.w && py >= this.y && py <= this.y + this.h;
        },
        render: function(ctx) {
          const isHovered = this._hovered;
          const ss = this.signalSkill;
          // Panel background
          R.roundRect(ctx, this.x, this.y, this.w, this.h, R.radius.s, R.colors.surfaceElevated);
          // Gold accent border
          ctx.strokeStyle = isHovered ? R.colors.gold : R.colors.gold;
          ctx.globalAlpha = isHovered ? 1 : 0.4;
          ctx.lineWidth = isHovered ? 2 : 1;
          ctx.strokeRect(this.x + 0.5, this.y + 0.5, this.w - 1, this.h - 1);
          ctx.globalAlpha = 1;
          // Gold accent line on left
          ctx.fillStyle = R.colors.gold;
          ctx.fillRect(this.x, this.y, 3, this.h);
           // Signal skill icon (large)
           ctx.font = R.fonts.displayLg;
           ctx.textAlign = 'center';
           ctx.textBaseline = 'middle';
           ctx.fillText(ss.icon || '✦', this.x + this.w / 2, this.y + 24);
          // Signal skill name
          R.textCenter(ctx, ss.name, this.x + this.w / 2, this.y + 44, R.colors.gold, R.fonts.sm);
          // Cinematic teaser
          const teaser = 'Ultimate: ' + (ss.desc || '');
          R.textCenter(ctx, teaser, this.x + this.w / 2, this.y + 62, R.colors.textDim, R.fonts.xs);
        },
        updateHover: function(px, py) {
          this._hovered = this.contains(px, py);
          return this._hovered;
        },
        onClick: function() {
          const hero = HEROES[this._hid];
          UI.Modal.open(characterCreateScene.HeroSignalSkillModal(hero));
        }
      };
      this.data.buttons.push(signalPanel);
      y += 82;
    }
    y += 8;
    const back = UI.Button((G.W - 280) / 2, y, 280, 36, '\u2190  Back');
    back.onClick = function() {
      characterCreateScene.data.step = 1;
      characterCreateScene.buildHeroButtons();
    };
    this.data.buttons.push(back);
    y += 48;
    this.data.contentHeight = y;
  },

  buildConfirmButtons: function() {
    this.data.buttons = [];
    this.data.scrollY = 0;
    const hero = HEROES[this.data.selectedHero];
    const cls = CLASS_DATA[this.data.selectedClass];

    // Compact Path + Hero summary card above buttons (y=108)
    const panelY = 108;
    const panelH = 74;
    const summaryPanel = {
      x: 14, y: panelY, w: G.W - 28, h: panelH,
      render: function(ctx) {
        R.roundRect(ctx, this.x, this.y, this.w, this.h, R.radius.m, R.colors.surfaceElevated);
        ctx.strokeStyle = R.colors.semantic.borderHairline;
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x + 0.5, this.y + 0.5, this.w - 1, this.h - 1);
        const icon = { kshatriya: '\u2694', rishi: '\u2727', yogi: '\u262F' }[cls ? cls.id : ''] || '';
        R.text(ctx, icon + '  Path: ' + (cls ? cls.name : '—'), this.x + 16, this.y + 20, R.colors.blueLight, R.fonts.sm);
        R.text(ctx, 'Hero: ' + hero.name + ' \u2014 ' + hero.title, this.x + 16, this.y + 40, R.colors.orange, R.fonts.sm);
        const statText = 'HP:' + hero.hp + '  MP:' + hero.mp + '  STR:' + hero.str + '  AGI:' + hero.agi + '  MAG:' + hero.mag + '  DEF:' + hero.def;
        R.textCenter(ctx, statText, this.x + this.w / 2, this.y + 60, R.colors.textPrimary, R.fonts.xs);
      }
    };
    this.data.buttons.push(summaryPanel);

    let y = panelY + panelH + 14;

    const confirm = UI.BtnGold((G.W - 280) / 2, y, 280, 44, tk.ensureLabel('Begin Journey', 'Begin Journey'));
    confirm.textColor = '#0b0e18';
    confirm.onClick = function() {
      characterCreateScene.confirmCreate();
    };
    this.data.buttons.push(confirm);
    y += 54;

    const back = UI.Button((G.W - 280) / 2, y, 280, 36, '\u2190  Back', R.colors.btn);
    back.onClick = function() {
      characterCreateScene.data.step = 1;
      characterCreateScene.buildHeroButtons();
    };
    this.data.buttons.push(back);
    y += 48;
    this.data.contentHeight = y;
  },

  ClassPreviewModal: function(cls) {
    const icons = { kshatriya: '\u2694', rishi: '\u2727', yogi: '\u262F' };
    const accent = { kshatriya: R.colors.orange, rishi: R.colors.blue, yogi: R.colors.green }[cls.id] || R.colors.blue;
    const icon = icons[cls.id] || '\u25CF';
    
    return UI.Modal.show({
      x: 20, y: 60, w: G.W - 40, h: G.H - 120,
      title: icon + '  ' + cls.name,
      lines: [
        cls.desc + ' \u2014 ' + cls.focus,
        'Start Bonus: ' + Object.entries(cls.startBonus).map(([k,v]) => k.toUpperCase() + '+' + v).join(', '),
        '',
        'Elite Classes:'
      ].concat(cls.eliteClasses.map(ec => ec.name + ': ' + ec.desc)),
      buttons: [{ label: 'Close', value: true, primary: true }]
    });
  },

  HeroPreviewModal: function(hero) {
    return UI.Modal.show({
      x: 20, y: 60, w: G.W - 40, h: G.H - 120,
      title: hero.name + ' \u2014 ' + hero.title,
      lines: [
        'Weapon: ' + hero.weapon + ' (' + hero.role + ')',
        'HP: ' + hero.hp + '  MP: ' + hero.mp + '  STR: ' + hero.str + '  AGI: ' + hero.agi + '  MAG: ' + hero.mag + '  DEF: ' + hero.def,
        '',
        hero.desc,
        '',
        'Skills:'
      ].concat(hero.skills.map(s => s.name + ': ' + s.desc + ' (DMG: ' + s.dmg + ', Cost: ' + s.cost + ')')).concat([
        '',
        'Signal Skill: ' + hero.signalSkill.name + ' \u2014 ' + hero.signalSkill.desc + ' (DMG: ' + hero.signalSkill.dmg + ')'
      ]),
      buttons: [{ label: 'Close', value: true, primary: true }]
    });
  },

  HeroSignalSkillModal: function(hero) {
    const ss = hero.signalSkill;
    const isHighDmg = ss.dmg >= 3.5;
    const isMultiHit = ss.hits > 1;
    const dmgColor = isHighDmg ? R.colors.gold : (ss.dmg >= 2.5 ? R.colors.danger : R.colors.warning);
    
    // Build special effects
    const effects = [];
    if (isHighDmg) effects.push('True damage (ignores DEF)');
    if (isMultiHit) effects.push('Hits all enemies');
    if (ss.heal) effects.push('Party heal: ' + (ss.heal * 100).toFixed(0) + '% HP');
    if (ss.defBuff) effects.push('Party buff: DEF+' + (ss.defBuff * 100).toFixed(0) + '%');
    if (ss.buff) effects.push('Party buff: ' + ss.buff);
    
    const cooldownText = ss.cooldown ? (ss.cooldown + ' turn' + (ss.cooldown > 1 ? 's' : '')) : 'Once per battle';
    
    return UI.Modal.show({
      x: 20, y: 60, w: G.W - 40, h: G.H - 120,
      title: hero.name + '\'s Signal Skill: ' + ss.name,
      lines: [
        // Large icon + name (handled by custom render via title)
        '',
        ss.desc,
        '',
        'STATS',
        'Damage: ' + ss.dmg + 'x multiplier',
        'Ailment: ' + (hero.ailmentName || 'None'),
        'Cost: ' + (ss.cost || 0) + ' MP',
        'Cooldown: ' + cooldownText,
        ''
      ].concat(effects.length ? ['SPECIAL EFFECTS'].concat(effects.map(e => '• ' + e)).concat(['']) : []).concat([
        hero.desc
      ]),
      buttons: [{ label: 'Close', value: true, primary: true }],
      // Custom render for gold accent styling
      customRender: function(ctx, modal) {
        const mx = modal.x, my = modal.y, mw = modal.w, mh = modal.h;
        // Double bezel background
        R.roundRect(ctx, mx, my, mw, mh, R.radius.m, R.colors.surfaceElevated);
        ctx.strokeStyle = R.colors.gold;
        ctx.lineWidth = 2;
        ctx.strokeRect(mx + 1, my + 1, mw - 2, mh - 2);
        ctx.strokeStyle = R.colors.gold;
        ctx.globalAlpha = 0.3;
        ctx.lineWidth = 1;
        ctx.strokeRect(mx + 3, my + 3, mw - 6, mh - 6);
        ctx.globalAlpha = 1;
        // Gold accent line at top
        ctx.fillStyle = R.colors.gold;
        ctx.fillRect(mx + 8, my + 8, mw - 16, 2);
         // Title area with icon
         ctx.font = R.fonts.displayLg;
         ctx.textAlign = 'center';
         ctx.textBaseline = 'middle';
         ctx.fillText(ss.icon || '✦', mx + mw / 2, my + 48);
        R.textCenter(ctx, ss.name, mx + mw / 2, my + 80, R.colors.gold, R.fonts.lg);
        R.textCenter(ctx, 'Signal Skill', mx + mw / 2, my + 100, R.colors.textDim, R.fonts.xs);
      }
    });
  },

  confirmCreate: function() {
    const heroId = this.data.selectedHero;
    const hero = createHeroState(heroId);
    const cls = CLASS_DATA[this.data.selectedClass];
    hero.classId = cls.id;
    hero.className = cls.name;
    const sb = cls.startBonus;
    if (sb) {
      if (sb.hp) hero.maxHp += sb.hp;
      if (sb.mp) { hero.maxMp += sb.mp; hero.mp = hero.maxMp; }
      if (sb.str) hero.str += sb.str;
      if (sb.mag) hero.mag += sb.mag;
      if (sb.agi) hero.agi += sb.agi;
      if (sb.def) hero.def += sb.def;
    }
    hero.hp = hero.maxHp;
    hero.mp = hero.maxMp;
    G.state.party = [hero];
    G.state.player = hero;
    G.state.gold = 50;
    G.state.inventory = [];
    G.state.inventory.push({
      id: 'starter_leather',
      templateId: 'leather',
      name: 'Leather Armor',
      type: 'armor',
      rarity: 'common',
      rarityName: 'Common',
      rarityColor: RARITY.common.color,
      def: 3,
      cost: 30,
      starter: true
    });
    Economy.addItem({ name: 'HP Potion', type: 'consumable', heal: 30, cost: 15, desc: 'Restores 30 HP' });
    Economy.addItem({ name: 'HP Potion', type: 'consumable', heal: 30, cost: 15, desc: 'Restores 30 HP' });
    G.state.ashramLevel = 1;
    G.state.alchemyRecipes = ['xpPill'];
    const starterBeast = createBeastState('wolf');
    if (starterBeast) G.state.spiritBeasts = [starterBeast];
    try {
      const heroMap = { arjuna: 'arjunaResolve', karna: 'karnaburden', bhima: 'covenantKshatriya', hanuman: 'beastWolfPact', draupadi: 'covenantRishi' };
      const jid = heroMap[heroId] || 'karmicCrossroads';
      setTimeout(() => { try { JourneySystem.start(jid); Notify.show('New Journey: ' + (JOURNEYS[jid] ? JOURNEYS[jid].name : jid) + ' — find it in Journeys', 3, R.colors.gold); } catch(e) {} }, 700);
    } catch(e) {}
    Audio.menuSwoosh();
    gScene('welcome');
  }
});
