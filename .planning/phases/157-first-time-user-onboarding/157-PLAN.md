---
wave: 1
depends_on: []
files_modified:
  - src/systems/onboarding.js
  - src/scenes/title.js
  - src/scenes/characterCreate.js
  - src/scenes/welcome.js
  - src/scenes/ashram.js
  - src/scenes/travelMap.js
  - src/systems/tour.js
  - src/systems/save.js
  - src/ui/modal.js
  - src/ui/button.js
autonomous: true
---

<task>
<id>157-01
<wave>1
<depends_on>[]
<read_first>
  - .planning/phases/157-first-time-user-onboarding/157-CONTEXT.md
  - src/systems/save.js
  - src/systems/tour.js
  - src/scenes/title.js
  - src/scenes/characterCreate.js
  - src/scenes/welcome.js
</read_first>
<acceptance_criteria>
  - src/systems/onboarding.js created with OnboardingSystem module
  - OnboardingSystem exports: registerHints(sceneName, hints[]), getHint(sceneName, step), advance(sceneName), dismissHint(hintId), getProgress()
  - G.state.onboarding object initialized in SaveSystem.createDefaultState()
  - SaveSystem.migrate() adds G.state.onboarding for legacy saves
  - OnboardingSystem has hint registry with per-scene hint definitions
  - OnboardingSystem tracks: currentStep, completedSteps[], dismissedHints{}
  - OnboardingSystem integrates with TourSystem for combat tutorial
  - Unit tests pass: tests/onboarding.test.js (new file)
</acceptance_criteria>
<action>
Create src/systems/onboarding.js with OnboardingSystem module:

```javascript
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
```

Update src/systems/save.js:
- Add G.state.onboarding to createDefaultState()
- Add migration for G.state.onboarding in migrate()
- Add onboarding to SaveSystem.compactSave() preservation list
</action>
</task>

<task>
<id>157-02
<wave>1
<depends_on>[157-01]
<read_first>
  - src/scenes/title.js
  - src/systems/onboarding.js
</read_first>
<acceptance_criteria>
  - title.js shows "Tap anywhere to begin your journey" hint on enter
  - Hint dismisses on tap and sets G.state.onboarding.completedSteps.push('title')
  - OnboardingSystem.init() called on game boot
  - Hint uses UI.tooltip or similar non-intrusive overlay
  - No console errors
</acceptance_criteria>
<action>
Update src/scenes/title.js:
- Import OnboardingSystem in enter(): OnboardingSystem.currentScene = 'title'; OnboardingSystem.currentHintIndex = 0;
- In render(): if (OnboardingSystem.getHint('title', 0)) render hint overlay at center
- In update(): check for tap via Input.getTap(); if tapped and hint visible, OnboardingSystem.advance('title');
- Hint overlay: semi-transparent panel with gold text, dismiss on any tap
- Set G.state.onboarding.titleSeen = true on advance
</action>
</task>

<task>
<id>157-03
<wave>1
<depends_on>[157-01]
<read_first>
  - src/scenes/characterCreate.js
  - src/systems/onboarding.js
  - src/ui/button.js
  - src/ui/modal.js
</read_first>
<acceptance_criteria>
  - Each class button has "Preview" button (top-right of button)
  - Each hero button has "Preview" button (top-right of button)
  - Preview button opens modal with class/hero details
  - Class preview shows: name, icon, desc, focus, startBonus, eliteClasses
  - Hero preview shows: name, title, weapon, stats, skills[], signalSkill, role, desc
  - Modal has close button, click outside to close
  - Preview button uses UI.Button with hitAreaPadding for ≥48px touch target
  - On mobile: tap Preview → modal opens; tap outside → closes
  - On desktop: click Preview → modal opens; click outside → closes
  - No console errors
</acceptance_criteria>
<action>
Update src/scenes/characterCreate.js:
- In buildClassButtons(): add previewBtn = UI.Button(bx + bw - 50, by + 10, 40, 40, '👁', R.colors.btn, R.colors.btnHover, R.colors.white, 8);
- previewBtn.onClick = () => UI.Modal.open(ClassPreviewModal(cls));
- In buildHeroButtons(): add previewBtn = UI.Button(bx + bw - 50, by + 10, 40, 40, '👁', R.colors.btn, R.colors.btnHover, R.colors.white, 8);
- previewBtn.onClick = () => UI.Modal.open(HeroPreviewModal(hero));

Create ClassPreviewModal(cls) function:
- Uses UI.Modal with content: icon + name, desc, focus, startBonus (HP/STR/MAG/MP), eliteClasses list
- Each elite class: name + desc + bonus

Create HeroPreviewModal(hero) function:
- Uses UI.Modal with content: name + title, weapon, stats table (HP/MP/STR/AGI/MAG/DEF), role, desc, skills list, signalSkill

Update src/ui/modal.js: ensure Modal.open() accepts custom render function for custom content
</action>
</task>

<task>
<id>157-04
<wave>1
<depends_on>[157-01]
<read_first>
  - src/scenes/welcome.js
  - src/systems/onboarding.js
</read_first>
<acceptance_criteria>
  - "Skip" button visible in top-right during typewriter (from frame 1)
  - Skip button: tapping jumps introChars to introText.length, sets introDone=true
  - "Tap to continue" prompt: larger font (R.fonts.md), pulsing gold color, appears at 80% progress
  - On continue (after typewriter): sets G.state.onboarding.welcomeSeen = true, advances to ashram
  - Skip button uses UI.Button with hitAreaPadding ≥48px
  - No console errors
</acceptance_criteria>
<action>
Update src/scenes/welcome.js:
- In enter(): OnboardingSystem.currentScene = 'welcome'; OnboardingSystem.currentHintIndex = 0;
- In render(): render "Skip" button at top-right (x: G.W - 60, y: 20, w: 50, h: 30, text: 'Skip')
- Skip button onClick: this.data.introChars = this.data.introText.length; this.data.introDone = true; G.state.onboarding.welcomeSeen = true; OnboardingSystem.advance('welcome');
- In render(): "Tap to continue" prompt appears at 80% progress (introChars / introText.length >= 0.8)
- Prompt styling: R.fonts.md, pulsing gold (0.4 + Math.sin(G.frameCount * 0.06) * 0.3 alpha)
- In update(): existing tap handling continues to work (advances to ashram when introDone)
</action>
</task>

<task>
<id>157-05
<wave>2
<depends_on>[157-01]
<read_first>
  - src/scenes/ashram.js
  - src/systems/onboarding.js
  - src/systems/tour.js
</read_first>
<acceptance_criteria>
  - Ashram shows 3 hints on first visit: Travel Map, Party, Cultivate
  - Hints appear sequentially (one at a time) with Next button
  - Hints use OnboardingSystem hints for 'ashram'
  - Completing all 3 sets G.state.onboarding.ashramIntroSeen = true
  - OnboardingSystem.advance('ashram') called on completion
  - TourSystem.start('ashramIntro') called on enter (new tour ID)
  - No console errors
</acceptance_criteria>
<action>
Update src/systems/tour.js:
- Add new tour IDs: 'ashramIntro', 'travelMapIntro', 'characterCreation'
- Each has own CALLS array with contextual hints
- Extend getRequiredFlag() with onboarding flag map

Update src/scenes/ashram.js:
- In enter(): OnboardingSystem.currentScene = 'ashram'; OnboardingSystem.currentHintIndex = 0; TourSystem.start('ashramIntro');
- In render(): if (TourSystem.isActive() && TourSystem.active !== 'firstBattle') render tour callout
- In update(): if (TourSystem.isActive() && TourSystem.active !== 'firstBattle') handle TourSystem.advance() on relevant taps
- Tour callout renders at top center (y=84) with orange stroke, gold text
- On tour completion: G.state.onboarding.ashramIntroSeen = true; OnboardingSystem.advance('ashram')
</action>
</task>

<task>
<id>157-06
<wave>2
<depends_on>[157-01]
<read_first>
  - src/scenes/travelMap.js
  - src/systems/onboarding.js
  - src/systems/tour.js
</read_first>
<acceptance_criteria>
  - Travel Map shows hints on first visit: zone selection, landmark/event discovery
  - TourSystem.start('travelMapIntro') called on enter
  - Tour has CALLS: zone selection guidance, landmark/event discovery
  - Completing tour sets G.state.onboarding.travelMapIntroSeen = true
  - OnboardingSystem.advance('travelMap') called on completion
  - No console errors
</acceptance_criteria>
<action>
Update src/systems/tour.js:
- Add 'travelMapIntro' tour with CALLS: ['Tap a zone to inspect — only Aryavarta is available now', 'Landmarks and events appear as you explore']

Update src/scenes/travelMap.js:
- In enter(): OnboardingSystem.currentScene = 'travelMap'; TourSystem.start('travelMapIntro');
- In render(): if (TourSystem.isActive() && TourSystem.active === 'travelMapIntro') render tour callout
- In update(): if (TourSystem.isActive() && TourSystem.active === 'travelMapIntro') handle TourSystem.advance()
- On tour completion: G.state.onboarding.travelMapIntroSeen = true; OnboardingSystem.advance('travelMap')
</action>
</task>

<task>
<id>157-07
<wave>2
<depends_on>[157-01]
<read_first>
  - src/scenes/zoneExploration.js
  - src/systems/tour.js
  - src/systems/onboarding.js
</read_first>
<acceptance_criteria>
  - First combat triggers extended TourSystem with onboarding tour
  - TourSystem.start('firstCombat') integrates with existing firstBattle tour
  - OnboardingSystem tracks firstCombat progress
  - On completion: G.state.onboarding.firstCombatTriggered = true; G.state.onboarding.onboardingComplete = true
  - OnboardingSystem.advance('firstCombat') called
  - No console errors
</acceptance_criteria>
<action>
Update src/systems/tour.js:
- Ensure 'firstBattle' tour works with OnboardingSystem tracking
- On firstBattle tour completion: G.state.onboarding.firstCombatTriggered = true; G.state.onboarding.onboardingComplete = true; OnboardingSystem.advance('firstCombat')

Update src/scenes/zoneExploration.js:
- In enter(): if first combat, OnboardingSystem.currentScene = 'firstCombat'; TourSystem.start('firstBattle');
- TourSystem already handles firstBattle tour (9 steps)
- Ensure TourSystem.advance() integrates with OnboardingSystem progress
</action>
</task>

<task>
<id>157-08
<wave>2
<depends_on>[157-01]
<read_first>
  - src/systems/save.js
  - src/systems/onboarding.js
</read_first>
<acceptance_criteria>
  - SaveSystem.createDefaultState() includes G.state.onboarding with defaults
  - SaveSystem.migrate() adds G.state.onboarding for legacy saves
  - SaveSystem.compactSave() preserves G.state.onboarding
  - Save/load round-trip preserves onboarding state
  - Unit tests pass: tests/save_onboarding.test.js (new file)
</acceptance_criteria>
<action>
Update src/systems/save.js:
- In createDefaultState(): add onboarding object with defaults:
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
  }

- In migrate(): if (!state.onboarding) add onboarding object with defaults

- In compactSave(): ensure onboarding is in preservation list

Create tests/save_onboarding.test.js:
- Test createDefaultState includes onboarding
- Test migrate adds onboarding to old save
- Test compactSave preserves onboarding
- Test save/load round-trip preserves onboarding state
</action>
</task>

<task>
<id>157-09
<wave>3
<depends_on>[157-01, 157-02, 157-03, 157-04, 157-05, 157-06, 157-07, 157-08]
<read_first>
  - tests/onboarding.test.js (new)
  - src/systems/onboarding.js
  - src/systems/tour.js
  - src/systems/save.js
</read_first>
<acceptance_criteria>
  - All onboarding hints render correctly in each scene
  - Preview modals open/close correctly for class/hero
  - Welcome skip works and advances onboarding
  - TourSystem tours complete and advance onboarding
  - Save/load preserves onboarding state
  - No console errors across all scenes
  - tests/onboarding.test.js passes (all tests)
  - node --test tests/onboarding.test.js exits 0
</acceptance_criteria>
<action>
Create tests/onboarding.test.js:
- Test OnboardingSystem.registerHints/getHint/advance/dismissHint/getProgress
- Test OnboardingSystem hint registry for all scenes
- Test OnboardingSystem integration with TourSystem
- Test SaveSystem onboarding migration
- Test SaveSystem onboarding round-trip
- Test characterCreate preview modals
- Test welcome skip/continue
- Test TourSystem onboarding tours
- Test onboarding progress tracking

Run: node --test tests/onboarding.test.js
Run: node --test tests/save_onboarding.test.js (from task 157-08)
Run: node --test tests/*.test.js (full suite)
Run: tools/check_ui_invariants.sh
</action>
</task>