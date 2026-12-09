# Phase 157: First-Time User Onboarding - Context

**Phase:** 157 — First-Time User Onboarding
**Milestone:** v23.0 — Browser Audit, Onboarding & Polish
**Depends on:** Phase 156 (Accessibility Audit)
**Gathered:** 2026-12-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Implement guided tutorial flow for new players — character creation hints, class/hero ability previews, first combat walkthrough, tour system integration.

## Scope

This phase covers the complete first-time user experience (FTUE) from title screen through first combat encounter:
- Title screen: contextual hint to start
- Character creation: class/hero ability previews, step-by-step hints
- Welcome scene: skip option, clearer continuation
- Ashram: intro hints for key systems (Travel, Party, Cultivation)
- Travel Map: zone selection guidance, landmark/event discovery
- First combat: extended TourSystem integration

New capabilities (new scenes, systems beyond onboarding hints) belong in future phases.
</domain>

<decisions>
## Implementation Decisions

### 1. Onboarding Flow Structure — Option C: Inline Hints Throughout Existing Scenes

**Decision:** Use inline contextual hints across existing scenes rather than a dedicated onboarding scene or progressive disclosure only during character creation.

**Rationale:**
- Contextual help exactly where player needs it
- No new scenes to maintain or route
- Covers full journey: title → characterCreate → welcome → ashram → travelMap → first combat
- Leverages existing scene lifecycle and render hooks

**Implementation:**
- Lightweight `OnboardingSystem` module tracks current hint step per scene
- Each scene registers its hint content via `OnboardingSystem.registerHints(sceneName, hints[])`
- Hints render as non-intrusive tooltips/overlays using existing UI primitives
- Progress tracked in `G.state.onboarding.currentStep`

### 2. Class/Hero Ability Previews — Option C: Separate Preview Modal

**Decision:** Add "Preview" button to each class/hero card that opens a detailed modal with skills, stats, playstyle tags, and elite class previews.

**Rationale:**
- Clean separation from selection UI
- Rich preview without cluttering selection UI
- Works consistently on mobile (tap) and desktop (click)
- Can show: starting stats, skills, signal skill, playstyle tags, elite class previews

**Implementation:**
- Add "Preview" button to each class/hero button in `buildClassButtons()` and `buildHeroButtons()`
- Modal uses existing `UI.Modal` or new `UI.PreviewModal` component
- Content sourced from `CLASS_DATA` and `HEROES` data structures
- Modal includes: class/hero name, icon, desc, focus, startBonus, skills[], signalSkill, eliteClasses (for class), role/stats (for hero)

### 3. Welcome Scene Onboarding — Option C: Skip Button + Clearer Prompt

**Decision:** Keep existing typewriter effect, add visible "Skip" button from start, and make "Tap to continue" prompt more prominent.

**Rationale:**
- Preserves narrative typewriter effect (key aesthetic)
- Minimal code changes
- Skip button visible from frame 1 for returning players
- Clearer continuation prompt reduces confusion

**Implementation:**
- Add "Skip" button in top-right during typewriter (visible immediately)
- Skip jumps `introChars` to `introText.length`, shows "Tap to continue"
- "Tap to continue" prompt: larger font, pulsing gold color, appears earlier
- Skip sets `G.state.onboarding.welcomeSeen = true`

### 4. Tour System Integration — Option A: Extend TourSystem with Onboarding Tours

**Decision:** Extend `TourSystem` with new tour IDs for each onboarding phase: `characterCreation`, `ashramIntro`, `travelMapIntro`, `firstCombat` (existing).

**Rationale:**
- Reuses existing tour infrastructure: step tracking, flag checking, rendering, advance logic
- Minimal code duplication
- Consistent UX: same callout style, step advancement, flag gating
- TourSystem already has: `active`, `step`, `CALLS[]`, `start()`, `stop()`, `advance()`, `getRequiredFlag()`, `setFlag()`, `render()`

**Implementation:**
- Add new tour IDs: `characterCreation`, `ashramIntro`, `travelMapIntro`
- Each tour has its own `CALLS[]` array with contextual hints
- `start(tourId)` accepts new tour IDs
- `getRequiredFlag(step)` extended with onboarding flag map
- Scenes call `TourSystem.start('characterCreation')` on enter, `TourSystem.advance()` on relevant actions
- Tour progress tracked in `G.state.tourSeen` alongside existing `firstBattle`

### 5. Onboarding Progress Tracking — Option B: New G.state.onboarding Object

**Decision:** Add dedicated `G.state.onboarding` object for structured progress tracking.

**Structure:**
```javascript
G.state.onboarding = {
  currentStep: 'title',           // 'title' | 'characterCreation' | 'welcome' | 'ashram' | 'travelMap' | 'firstCombat' | 'complete'
  completedSteps: [],             // ['characterCreation', 'welcome', ...]
  characterCreationSeen: false,
  welcomeSeen: false,
  ashramIntroSeen: false,
  travelMapIntroSeen: false,
  firstCombatTriggered: false,
  onboardingComplete: false,
  dismissedHints: {}              // per-hint dismissal for "don't show again"
}
```

**Migration:** `SaveSystem.migrate()` adds this object for saves missing it (default values above).

**Rationale:**
- Clean separation from `tourSeen` (combat-focused)
- Structured for extensibility
- Easy to query/check in scenes
- Supports "don't show again" per hint
</decisions>

<code_context>
## Existing Code Insights

### Character Creation Scene (`src/scenes/characterCreate.js`)
- `step`: 0=class selection, 1=hero selection, 2=confirmation
- `buildClassButtons()`: creates 3 class buttons (80px tall) with custom render
- `buildHeroButtons()`: creates 5 hero buttons (74px tall) with custom render
- `buildConfirmButtons()`: "Begin Journey" + Back
- Buttons use `UI.Button` with custom `render` functions

### Welcome Scene (`src/scenes/welcome.js`)
- `introText`: 7-line narrative with typewriter effect (0.035s/char)
- `introChars`, `introTimer`, `introSpeed`, `introDone` track progress
- Progress bar at bottom (y=G.H-18)
- "Tap to continue" only appears after full text (`introDone`)
- Particles background animation

### TourSystem (`src/systems/tour.js`)
- `active`, `step`, `CALLS[]` (9 steps for firstBattle)
- `start(tourId)`, `stop()`, `advance()`, `getRequiredFlag()`, `setFlag()`, `isActive()`, `render(ctx)`
- Tracks: `G.state.tourSeen.firstBattle`, `tutorialStep`, `tutorialFlags`
- Renders floating callout at top center (y=84)

### CLASS_DATA (`src/data/classes.js`)
- 3 classes: kshatriya, rishi, yogi
- Each: id, name, desc, focus, startBonus{}, eliteClasses[]

### HEROES (`src/data/heroes.js`)
- 5 heroes: arjuna, bhima, karna, draupadi, hanuman
- Each: stats, weapon, skills[], signalSkill, role, desc, classId

### UI.Button (`src/ui/button.js`)
- `UI.Button(x, y, w, h, text, color, hoverColor, textColor, hitAreaPadding)`
- Spring-scaled press feedback (0.97x), reduced-motion snap
- `_hitAreaPadding` for ≥48px touch targets
- Custom `render` hook support

### SaveSystem (`src/systems/save.js`)
- `migrate()` handles version upgrades
- `createDefaultState()` initializes new save structure
</code_context>

<canonical_refs>
## Canonical References

- `.planning/ROADMAP.md` — Phase 157 definition and dependencies
- `.planning/PROJECT.md` — Project constraints, architecture, key decisions
- `.planning/STATE.md` — Current project state and metrics
- `src/scenes/characterCreate.js` — Character creation flow
- `src/scenes/welcome.js` — Welcome scene with typewriter
- `src/systems/tour.js` — TourSystem for guided tutorials
- `src/data/classes.js` — CLASS_DATA for class previews
- `src/data/heroes.js` — HEROES for hero previews
- `src/ui/button.js` — UI.Button component for preview buttons
- `src/systems/save.js` — SaveSystem for onboarding state migration
</canonical_refs>

<specifics>
## Specific Ideas from Discussion

### Onboarding Hint Content (per scene)

**Title Scene:**
- "Tap anywhere to begin your journey"

**Character Creation - Class Selection:**
- "Choose your spiritual path — each offers unique playstyle"
- Preview button shows: starting stats, skills, elite classes

**Character Creation - Hero Selection:**
- "Select your hero — each has unique weapon, skills, and role"
- Preview button shows: stats, skills, signal skill, desc

**Character Creation - Confirmation:**
- "Begin Journey starts your adventure with chosen class and hero"

**Welcome Scene:**
- Skip button visible from start
- "Tap to continue" more prominent after typewriter

**Ashram (first visit):**
- "Travel Map: explore zones and encounter enemies"
- "Party: manage heroes, skills, and equipment"
- "Cultivate: grow resources passively over time"

**Travel Map (first visit):**
- "Tap a zone to inspect — only Aryavarta is available now"
- "Landmarks and events appear as you explore"

**First Combat (via TourSystem):**
- Existing 9-step firstBattle tour (melee, Gandiva Shot, Guard, HP Potion, etc.)

### Preview Modal Content

**Class Preview:**
- Icon + Name + Desc
- Focus (playstyle tag)
- Start Bonus (HP/STR/MAG/MP)
- Elite Classes (4 per class, with desc + bonus)

**Hero Preview:**
- Name + Title + Weapon
- Base Stats (HP/MP/STR/AGI/MAG/DEF)
- Role + Desc
- Skills (name, desc, dmg, ailment, cost)
- Signal Skill (ultimate)

### Welcome Scene Changes
- Add "Skip" button (top-right, visible during typewriter)
- Skip → `introChars = introText.length`, `introDone = true`
- "Tap to continue" → larger font, pulsing gold, appears at 80% progress
- Set `G.state.onboarding.welcomeSeen = true` on continue

### TourSystem Extensions
- New tour IDs: `characterCreation`, `ashramIntro`, `travelMapIntro`
- Each has own `CALLS[]` array
- `getRequiredFlag()` extended with onboarding flags
- Scenes call `TourSystem.start('tourId')` on enter

### Save Migration
- `SaveSystem.migrate()` adds `G.state.onboarding` with defaults
- Preserves existing `tourSeen` data
</specifics>

<deferred>
## Deferred Ideas

- **Multi-language onboarding text** — future localization phase
- **Video/GIF previews in modal** — asset-heavy, future enhancement
- **Adaptive onboarding based on player behavior** — analytics-dependent
- **Onboarding replay from Settings** — quality-of-life, future phase
- **Contextual hints for returning players after long absence** — retention feature
</deferred>