const OnboardingSystem = {
  hints: {},
  currentScene: null,
  currentHintIndex: 0,

  registerHints: function(sceneName, hintArray) {
    this.hints[sceneName] = hintArray.map((h, i) => ({
      id: `${sceneName}_${i}`,
      text: h.text,
      position: h.position || 'center',
      trigger: h.trigger || 'enter', // 'enter', 'tap', 'progress'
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

  // Initialize hints for all scenes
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