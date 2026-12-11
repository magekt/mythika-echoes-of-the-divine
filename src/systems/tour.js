// First-battle guided tour system
// Fires on zoneExploration enter() when this is the player's first combat.

const TourSystem = {
  active: null,
  step: 0,

  CALLS: {
    firstBattle: [
      "Tap the enemy to begin your first battle",
      "Tap 'Melee Attack' to strike the enemy on your turn",
      "Use 'Gandiva Shot' to apply Bleed to the enemy",
      "Tap 'Guard' to reduce incoming damage",
      "Use 'HP Potion' when your health is low",
      "Skills unlock as you fight more battles",
      "Items unlock after your second battle",
      "Spirit beasts join you after your third battle",
      "Explore the zone to find more encounters"
    ],
    characterCreation: [
      "Choose your spiritual path — each offers unique playstyle",
      "Tap Preview on any class to see skills, stats, and elite classes",
      "Select your hero — each has unique weapon, skills, and role",
      "Tap Preview on any hero to see stats, skills, and signal skill",
      "Begin Journey starts your adventure with chosen class and hero"
    ],
    ashramIntro: [
      "Travel Map: explore zones and encounter enemies",
      "Party: manage heroes, skills, and equipment",
      "Cultivate: grow resources passively over time"
    ],
    travelMapIntro: [
      "Tap a zone to inspect — only Aryavarta is available now",
      "Landmarks and events appear as you explore"
    ]
  },

  start: function(tourId) {
    if (!this.CALLS[tourId]) return false;
    if (tourId === 'firstBattle') {
      if (G.state.tourSeen && G.state.tourSeen.firstBattle) return false;
      if ((G.state.combatCount || 0) > 0) return false;
    }
    this.active = tourId;
    this.step = 0;
    // Initialize tutorial state tracking
    G.state.tourSeen = G.state.tourSeen || {};
    G.state.tourSeen.tutorialStep = 0;
    G.state.tourSeen.tutorialFlags = G.state.tourSeen.tutorialFlags || {};
    return true;
  },

  stop: function() {
    this.active = null;
    this.step = 0;
  },

  advance: function() {
    if (!this.active) return;
    const calls = this.CALLS[this.active] || [];
    // Check if the required action for the current step has been completed
    const requiredFlag = this.getRequiredFlag(this.active, this.step);
    if (requiredFlag && !G.state.tourSeen.tutorialFlags[requiredFlag]) {
      return; // Don't advance until the required action is taken
    }
    this.step++;
    if (this.step >= calls.length) {
      G.state.tourSeen = G.state.tourSeen || {};
      G.state.tourSeen[this.active] = true;
      this.stop();
    }
  },

  getRequiredFlag: function(tourId, step) {
    const flagMap = {
      firstBattle: {
        1: 'usedMeleeAttack',
        2: 'usedGandivaShot',
        3: 'usedGuard',
        4: 'usedHpPotion'
      },
      characterCreation: {},
      ashramIntro: {},
      travelMapIntro: {}
    };
    return (flagMap[tourId] || {})[step];
  },

  setFlag: function(flagName) {
    if (!G.state.tourSeen) G.state.tourSeen = {};
    if (!G.state.tourSeen.tutorialFlags) G.state.tourSeen.tutorialFlags = {};
    G.state.tourSeen.tutorialFlags[flagName] = true;
  },

  isActive: function() {
    return !!this.active;
  },

  render: function(ctx) {
    if (!this.isActive()) return;
    const calls = this.CALLS[this.active] || [];
    const text = calls[this.step];
    if (!text) return;
    ctx.font = R.fonts.sm;
    const tw = ctx.measureText(text).width;
    const pad = 16, h = 44;
    const w = tw + pad * 2;
    const x = G.W / 2 - w / 2;
    const y = 84;

    R.roundRect(ctx, x, y, w, h, 8, 'rgba(18,18,40,0.92)');
    ctx.strokeStyle = R.colors.orange;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const r = Math.min(8, w / 2, h / 2);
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

    ctx.fillStyle = R.colors.gold;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, G.W / 2, y + h / 2);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }
};
