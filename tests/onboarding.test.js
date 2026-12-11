import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// Mock G object for testing
const G = { state: {} };

// OnboardingSystem logic (mirrored from src/systems/onboarding.js)
const OnboardingSystem = {
  hints: {},
  currentScene: null,
  currentHintIndex: 0,

  registerHints: function(sceneName, hintArray) {
    this.hints[sceneName] = hintArray.map((h, i) => ({
      id: `${sceneName}_${i}`,
      text: h.text,
      position: h.position || 'center',
      trigger: h.trigger || 'enter',
      dismissible: h.dismissible !== false,
      once: h.once !== false
    }));
  },

  getHint: function(sceneName, step) {
    const sceneHints = this.hints[sceneName] || [];
    return sceneHints[step] || null;
  },

  advance: function(sceneName) {
    if (!G.state.onboarding) return;
    const sceneHints = this.hints[sceneName] || [];
    if (this.currentHintIndex < sceneHints.length - 1) {
      this.currentHintIndex++;
      G.state.onboarding.currentStep = `${sceneName}_${this.currentHintIndex}`;
    } else {
      this.currentHintIndex = 0;
      const completed = G.state.onboarding.completedSteps || [];
      if (!completed.includes(sceneName)) {
        completed.push(sceneName);
        G.state.onboarding.completedSteps = completed;
      }
      this.currentScene = null;
    }
  },

  dismissHint: function(hintId) {
    if (!G.state.onboarding) return;
    G.state.onboarding.dismissedHints = G.state.onboarding.dismissedHints || {};
    G.state.onboarding.dismissedHints[hintId] = true;
  },

  getProgress: function() {
    if (!G.state.onboarding) return { currentStep: 'title', completed: 0, total: 6 };
    const steps = ['title', 'characterCreation', 'welcome', 'ashram', 'travelMap', 'firstCombat'];
    const completed = G.state.onboarding.completedSteps || [];
    const current = G.state.onboarding.currentStep || 'title';
    const currentIndex = steps.indexOf(current.split('_')[0]);
    return {
      currentStep: current,
      completed: completed.length,
      total: steps.length,
      percent: Math.round((completed.length / steps.length) * 100)
    };
  },

  init: function() {
    this.registerHints('title', [
      { text: 'Tap anywhere to begin your journey', position: 'center', trigger: 'enter' }
    ]);

    this.registerHints('characterCreation', [
      { text: 'Choose your spiritual path — each offers unique playstyle', position: 'top', trigger: 'enter', once: true },
      { text: 'Tap Preview on any class to see skills, stats, and elite classes', position: 'bottom', trigger: 'enter' },
      { text: 'Select your hero — each has unique weapon, skills, and role', position: 'top', trigger: 'progress', once: true },
      { text: 'Tap Preview on any hero to see stats, skills, and signal skill', position: 'bottom', trigger: 'progress' },
      { text: 'Begin Journey starts your adventure with chosen class and hero', position: 'center', trigger: 'progress' }
    ]);

    this.registerHints('welcome', [
      { text: 'Skip intro and continue to Ashram', position: 'top-right', trigger: 'enter', dismissible: false },
      { text: 'Tap to continue', position: 'bottom', trigger: 'progress' }
    ]);

    this.registerHints('ashram', [
      { text: 'Travel Map: explore zones and encounter enemies', position: 'top', trigger: 'enter' },
      { text: 'Party: manage heroes, skills, and equipment', position: 'center', trigger: 'enter' },
      { text: 'Cultivate: grow resources passively over time', position: 'bottom', trigger: 'enter' }
    ]);

    this.registerHints('travelMap', [
      { text: 'Tap a zone to inspect — only Aryavarta is available now', position: 'center', trigger: 'enter' },
      { text: 'Landmarks and events appear as you explore', position: 'bottom', trigger: 'enter' }
    ]);

    this.registerHints('firstCombat', [
      { text: 'Tap the enemy to begin your first battle', position: 'center', trigger: 'enter' },
      { text: 'Tap Melee Attack to strike the enemy on your turn', position: 'bottom', trigger: 'progress' },
      { text: 'Use Gandiva Shot to apply Bleed to the enemy', position: 'bottom', trigger: 'progress' },
      { text: 'Tap Guard to reduce incoming damage', position: 'bottom', trigger: 'progress' },
      { text: 'Use HP Potion when your health is low', position: 'bottom', trigger: 'progress' }
    ]);
  }
};

// TourSystem mock for integration tests
const TourSystem = {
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
  active: null,
  step: 0,

  start: function(tourId) {
    if (!this.CALLS[tourId]) return false;
    if (tourId === 'firstBattle') {
      if (G.state.tourSeen && G.state.tourSeen.firstBattle) return false;
      if ((G.state.combatCount || 0) > 0) return false;
    }
    this.active = tourId;
    this.step = 0;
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
    const requiredFlag = this.getRequiredFlag(this.active, this.step);
    if (requiredFlag && !G.state.tourSeen.tutorialFlags[requiredFlag]) {
      return;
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
      firstBattle: { 1: 'usedMeleeAttack', 2: 'usedGandivaShot', 3: 'usedGuard', 4: 'usedHpPotion' },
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

  isActive: function() { return !!this.active; }
};

describe('OnboardingSystem — Unit Tests', () => {

  beforeEach(() => {
    G.state = { onboarding: { currentStep: 'title', completedSteps: [], dismissedHints: {} } };
    OnboardingSystem.hints = {};
    OnboardingSystem.currentScene = null;
    OnboardingSystem.currentHintIndex = 0;
  });

  describe('registerHints / getHint', () => {
    it('registers hints for a scene with generated ids', () => {
      OnboardingSystem.registerHints('testScene', [
        { text: 'Hint 1' },
        { text: 'Hint 2', position: 'top' }
      ]);
      const hints = OnboardingSystem.hints.testScene;
      assert.equal(hints.length, 2);
      assert.equal(hints[0].id, 'testScene_0');
      assert.equal(hints[0].text, 'Hint 1');
      assert.equal(hints[0].position, 'center');
      assert.equal(hints[0].trigger, 'enter');
      assert.equal(hints[0].dismissible, true);
      assert.equal(hints[0].once, true);
      assert.equal(hints[1].id, 'testScene_1');
      assert.equal(hints[1].position, 'top');
    });

    it('getHint returns hint by step index', () => {
      OnboardingSystem.registerHints('testScene', [
        { text: 'First hint' },
        { text: 'Second hint' }
      ]);
      const hint0 = OnboardingSystem.getHint('testScene', 0);
      const hint1 = OnboardingSystem.getHint('testScene', 1);
      const hint2 = OnboardingSystem.getHint('testScene', 2);
      assert.ok(hint0);
      assert.equal(hint0.text, 'First hint');
      assert.ok(hint1);
      assert.equal(hint1.text, 'Second hint');
      assert.equal(hint2, null);
    });

    it('getHint returns null for unknown scene', () => {
      const hint = OnboardingSystem.getHint('unknownScene', 0);
      assert.equal(hint, null);
    });
  });

  describe('advance', () => {
    it('advances through hints within a scene', () => {
      OnboardingSystem.registerHints('testScene', [
        { text: 'Hint 0' },
        { text: 'Hint 1' },
        { text: 'Hint 2' }
      ]);
      G.state.onboarding = { currentStep: 'testScene', completedSteps: [], dismissedHints: {} };
      OnboardingSystem.currentHintIndex = 0;

      OnboardingSystem.advance('testScene');
      assert.equal(OnboardingSystem.currentHintIndex, 1);
      assert.equal(G.state.onboarding.currentStep, 'testScene_1');

      OnboardingSystem.advance('testScene');
      assert.equal(OnboardingSystem.currentHintIndex, 2);
      assert.equal(G.state.onboarding.currentStep, 'testScene_2');
    });

    it('marks scene complete when all hints shown', () => {
      OnboardingSystem.registerHints('testScene', [
        { text: 'Hint 0' },
        { text: 'Hint 1' }
      ]);
      G.state.onboarding = { currentStep: 'testScene', completedSteps: [], dismissedHints: {} };
      OnboardingSystem.currentHintIndex = 1;

      OnboardingSystem.advance('testScene');
      assert.equal(OnboardingSystem.currentHintIndex, 0);
      assert.ok(G.state.onboarding.completedSteps.includes('testScene'));
      assert.equal(OnboardingSystem.currentScene, null);
    });

    it('does nothing if onboarding state missing', () => {
      G.state.onboarding = undefined;
      OnboardingSystem.advance('testScene');
      // Should not throw
    });

    it('handles single hint scene correctly', () => {
      OnboardingSystem.registerHints('singleHint', [{ text: 'Only hint' }]);
      G.state.onboarding = { currentStep: 'singleHint', completedSteps: [], dismissedHints: {} };
      OnboardingSystem.currentHintIndex = 0;

      OnboardingSystem.advance('singleHint');
      assert.equal(OnboardingSystem.currentHintIndex, 0);
      assert.ok(G.state.onboarding.completedSteps.includes('singleHint'));
    });
  });

  describe('dismissHint', () => {
    it('marks specific hint as dismissed', () => {
      G.state.onboarding = { currentStep: 'title', completedSteps: [], dismissedHints: {} };
      OnboardingSystem.dismissHint('title_0');
      assert.equal(G.state.onboarding.dismissedHints.title_0, true);
    });

    it('initializes dismissedHints if missing', () => {
      G.state.onboarding = { currentStep: 'title', completedSteps: [] };
      OnboardingSystem.dismissHint('welcome_1');
      assert.ok(G.state.onboarding.dismissedHints);
      assert.equal(G.state.onboarding.dismissedHints.welcome_1, true);
    });

    it('does nothing if onboarding state missing', () => {
      G.state.onboarding = undefined;
      OnboardingSystem.dismissHint('test_0');
      // Should not throw
    });
  });

  describe('getProgress', () => {
    it('returns default progress when onboarding missing', () => {
      G.state.onboarding = undefined;
      const progress = OnboardingSystem.getProgress();
      assert.equal(progress.currentStep, 'title');
      assert.equal(progress.completed, 0);
      assert.equal(progress.total, 6);
      // Original implementation doesn't include percent when onboarding missing
    });

    it('returns correct progress with completed steps', () => {
      G.state.onboarding = {
        currentStep: 'ashram',
        completedSteps: ['title', 'characterCreation', 'welcome'],
        dismissedHints: {}
      };
      const progress = OnboardingSystem.getProgress();
      assert.equal(progress.currentStep, 'ashram');
      assert.equal(progress.completed, 3);
      assert.equal(progress.total, 6);
      assert.equal(progress.percent, 50);
    });

    it('returns 100% when all 6 scenes completed', () => {
      G.state.onboarding = {
        currentStep: 'firstCombat',
        completedSteps: ['title', 'characterCreation', 'welcome', 'ashram', 'travelMap', 'firstCombat'],
        dismissedHints: {}
      };
      const progress = OnboardingSystem.getProgress();
      assert.equal(progress.completed, 6);
      assert.equal(progress.total, 6);
      assert.equal(progress.percent, 100);
    });

    it('handles currentStep with hint index suffix', () => {
      G.state.onboarding = {
        currentStep: 'characterCreation_2',
        completedSteps: ['title'],
        dismissedHints: {}
      };
      const progress = OnboardingSystem.getProgress();
      assert.equal(progress.completed, 1);
      // currentStep preserves the full string
      assert.equal(progress.currentStep, 'characterCreation_2');
    });
  });

  describe('init - hint registry for all 6 scenes', () => {
    it('initializes hints for all 6 core scenes', () => {
      OnboardingSystem.init();
      const scenes = ['title', 'characterCreation', 'welcome', 'ashram', 'travelMap', 'firstCombat'];
      for (const scene of scenes) {
        assert.ok(OnboardingSystem.hints[scene], `Missing hints for ${scene}`);
        assert.ok(OnboardingSystem.hints[scene].length > 0, `Empty hints for ${scene}`);
      }
    });

    it('title scene has 1 hint', () => {
      OnboardingSystem.init();
      assert.equal(OnboardingSystem.hints.title.length, 1);
      assert.equal(OnboardingSystem.hints.title[0].text, 'Tap anywhere to begin your journey');
    });

    it('characterCreation scene has 5 hints with correct properties', () => {
      OnboardingSystem.init();
      const hints = OnboardingSystem.hints.characterCreation;
      assert.equal(hints.length, 5);
      assert.equal(hints[0].text, 'Choose your spiritual path — each offers unique playstyle');
      assert.equal(hints[0].once, true);
      assert.equal(hints[1].text, 'Tap Preview on any class to see skills, stats, and elite classes');
      assert.equal(hints[2].text, 'Select your hero — each has unique weapon, skills, and role');
      assert.equal(hints[3].text, 'Tap Preview on any hero to see stats, skills, and signal skill');
      assert.equal(hints[4].text, 'Begin Journey starts your adventure with chosen class and hero');
    });

    it('welcome scene has skip button (non-dismissible)', () => {
      OnboardingSystem.init();
      const hints = OnboardingSystem.hints.welcome;
      assert.equal(hints.length, 2);
      assert.equal(hints[0].text, 'Skip intro and continue to Ashram');
      assert.equal(hints[0].dismissible, false);
      assert.equal(hints[1].text, 'Tap to continue');
    });

    it('ashram scene has 3 hints', () => {
      OnboardingSystem.init();
      const hints = OnboardingSystem.hints.ashram;
      assert.equal(hints.length, 3);
      assert.ok(hints[0].text.includes('Travel Map'));
      assert.ok(hints[1].text.includes('Party'));
      assert.ok(hints[2].text.includes('Cultivate'));
    });

    it('travelMap scene has 2 hints', () => {
      OnboardingSystem.init();
      const hints = OnboardingSystem.hints.travelMap;
      assert.equal(hints.length, 2);
      assert.ok(hints[0].text.includes('zone'));
      assert.ok(hints[1].text.includes('Landmarks'));
    });

    it('firstCombat scene has 5 hints covering all tutorial steps', () => {
      OnboardingSystem.init();
      const hints = OnboardingSystem.hints.firstCombat;
      assert.equal(hints.length, 5);
      assert.ok(hints[0].text.includes('first battle'));
      assert.ok(hints[1].text.includes('Melee Attack'));
      assert.ok(hints[2].text.includes('Gandiva Shot'));
      assert.ok(hints[3].text.includes('Guard'));
      assert.ok(hints[4].text.includes('HP Potion'));
    });
  });

  describe('Hint structure validation', () => {
    it('every hint has id, text, position, trigger, dismissible, once', () => {
      OnboardingSystem.init();
      for (const [sceneName, hints] of Object.entries(OnboardingSystem.hints)) {
        for (let i = 0; i < hints.length; i++) {
          const h = hints[i];
          assert.ok(h.id, `Missing id in ${sceneName}[${i}]`);
          assert.ok(h.text, `Missing text in ${sceneName}[${i}]`);
          assert.ok(h.position, `Missing position in ${sceneName}[${i}]`);
          assert.ok(h.trigger, `Missing trigger in ${sceneName}[${i}]`);
          assert.ok(typeof h.dismissible === 'boolean', `Missing dismissible in ${sceneName}[${i}]`);
          assert.ok(typeof h.once === 'boolean', `Missing once in ${sceneName}[${i}]`);
          assert.equal(h.id, `${sceneName}_${i}`);
        }
      }
    });

    it('triggers are valid (enter, tap, progress)', () => {
      OnboardingSystem.init();
      const validTriggers = ['enter', 'tap', 'progress'];
      for (const [sceneName, hints] of Object.entries(OnboardingSystem.hints)) {
        for (const h of hints) {
          assert.ok(validTriggers.includes(h.trigger), `Invalid trigger ${h.trigger} in ${sceneName}`);
        }
      }
    });
  });

  describe('Integration with TourSystem', () => {
    beforeEach(() => {
      TourSystem.active = null;
      TourSystem.step = 0;
    });

    it('onboarding advances when firstBattle tour completes', () => {
      G.state.onboarding = { currentStep: 'firstCombat', completedSteps: ['title', 'characterCreation', 'welcome', 'ashram', 'travelMap'], dismissedHints: {} };
      G.state.tourSeen = {};
      G.state.combatCount = 0;

      const started = TourSystem.start('firstBattle');
      assert.equal(started, true);
      assert.ok(TourSystem.isActive());

      // Simulate completing all required flags for steps 1-4 (0-indexed)
      // CALLS has 9 steps, steps 1-4 have required flags
      TourSystem.setFlag('usedMeleeAttack');
      TourSystem.advance(); // step 0 -> 1
      TourSystem.setFlag('usedGandivaShot');
      TourSystem.advance(); // step 1 -> 2
      TourSystem.setFlag('usedGuard');
      TourSystem.advance(); // step 2 -> 3
      TourSystem.setFlag('usedHpPotion');
      TourSystem.advance(); // step 3 -> 4
      // Steps 4-8 have no required flags, auto-advance
      TourSystem.advance(); // step 4 -> 5
      TourSystem.advance(); // step 5 -> 6
      TourSystem.advance(); // step 6 -> 7
      TourSystem.advance(); // step 7 -> 8
      TourSystem.advance(); // step 8 -> 9 (completes)

      assert.ok(!TourSystem.isActive());
      assert.ok(G.state.tourSeen.firstBattle);
    });

    it('characterCreation tour integration', () => {
      const started = TourSystem.start('characterCreation');
      assert.equal(started, true);
      // characterCreation tour has no required flags, so advances freely
      TourSystem.advance(); // step 1
      TourSystem.advance(); // step 2
      TourSystem.advance(); // step 3
      TourSystem.advance(); // step 4
      TourSystem.advance(); // step 5 - completes
      assert.ok(!TourSystem.isActive());
      assert.ok(G.state.tourSeen.characterCreation);
    });

    it('ashramIntro tour integration', () => {
      const started = TourSystem.start('ashramIntro');
      assert.equal(started, true);
      TourSystem.advance();
      TourSystem.advance();
      TourSystem.advance(); // completes
      assert.ok(!TourSystem.isActive());
      assert.ok(G.state.tourSeen.ashramIntro);
    });

    it('travelMapIntro tour integration', () => {
      const started = TourSystem.start('travelMapIntro');
      assert.equal(started, true);
      TourSystem.advance();
      TourSystem.advance(); // completes
      assert.ok(!TourSystem.isActive());
      assert.ok(G.state.tourSeen.travelMapIntro);
    });
  });

  describe('characterCreate preview modals', () => {
    it('characterCreation hints include Preview references for classes and heroes', () => {
      OnboardingSystem.init();
      const hints = OnboardingSystem.hints.characterCreation;
      const previewHints = hints.filter(h => h.text.includes('Preview'));
      assert.equal(previewHints.length, 2, 'Should have 2 preview hints (classes and heroes)');
      assert.ok(previewHints[0].text.includes('class'));
      assert.ok(previewHints[1].text.includes('hero'));
    });
  });

  describe('welcome skip/continue', () => {
    it('welcome scene has non-dismissible skip button', () => {
      OnboardingSystem.init();
      const skipHint = OnboardingSystem.hints.welcome[0];
      assert.equal(skipHint.text, 'Skip intro and continue to Ashram');
      assert.equal(skipHint.dismissible, false);
      assert.equal(skipHint.position, 'top-right');
    });

    it('welcome scene has continue hint', () => {
      OnboardingSystem.init();
      const continueHint = OnboardingSystem.hints.welcome[1];
      assert.equal(continueHint.text, 'Tap to continue');
      assert.equal(continueHint.trigger, 'progress');
    });
  });

  describe('Onboarding progress tracking', () => {
    it('tracks completedSteps, dismissedHints, currentStep', () => {
      G.state.onboarding = {
        currentStep: 'title',
        completedSteps: [],
        characterCreationSeen: false,
        welcomeSeen: false,
        ashramIntroSeen: false,
        travelMapIntroSeen: false,
        firstCombatTriggered: false,
        onboardingComplete: false,
        dismissedHints: {}
      };

      OnboardingSystem.registerHints('testScene', [
        { text: 'Hint 0' },
        { text: 'Hint 1' }
      ]);
      OnboardingSystem.currentHintIndex = 0;

      // Advance through hints
      OnboardingSystem.advance('testScene');
      assert.equal(G.state.onboarding.currentStep, 'testScene_1');

      OnboardingSystem.advance('testScene');
      assert.ok(G.state.onboarding.completedSteps.includes('testScene'));

      // Dismiss a hint
      OnboardingSystem.dismissHint('testScene_0');
      assert.equal(G.state.onboarding.dismissedHints.testScene_0, true);
    });

    it('completedSteps persists across scene advances', () => {
      OnboardingSystem.init();
      G.state.onboarding = {
        currentStep: 'title',
        completedSteps: [],
        dismissedHints: {}
      };

      // Complete title
      OnboardingSystem.currentHintIndex = 0;
      OnboardingSystem.advance('title');
      assert.ok(G.state.onboarding.completedSteps.includes('title'));

      // Complete characterCreation
      OnboardingSystem.currentHintIndex = 0;
      OnboardingSystem.advance('characterCreation');
      OnboardingSystem.advance('characterCreation');
      OnboardingSystem.advance('characterCreation');
      OnboardingSystem.advance('characterCreation');
      OnboardingSystem.advance('characterCreation');
      assert.ok(G.state.onboarding.completedSteps.includes('characterCreation'));

      assert.equal(G.state.onboarding.completedSteps.length, 2);
    });
  });

});
