# Ashram Home Screen UI/UX Review

## Current State Analysis

The Ashram is the home screen / hub of Mythika. Based on the code (`src/scenes/ashram.js`) and runtime screenshots, here is the current layout:

```
[Gold] [LVL]                                    [X button]
┌─────────────────────────────────────────────┐
│  Auto-saved just now                        │
│                                             │
│         MYTHIKA                             │
│     Echoes of the Divine                    │
│                                             │
│  ┌ Travel Map: explore zones... ────────┐  │
│  │ Realm: Manushya (Stage 1/3)           │  │
│  │ ┌─────────┐ ┌─────────┐               │  │
│  │ │ 120/120 │ │ 40/40   │               │  │
│  │ │  HP     │ │  MP     │               │  │
│  └────────────────────────────────────────┘  │
│  ◎ 100g    ◎ 0    ◎ 0 DF                     │
│                                             │
│  PROGRESSION                                │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐       │
│  │ Travel  │ │ (smiley)│ │(sparkle)│       │
│  └─────────┘ └─────────┘ └─────────┘       │
│                                             │
│  ACTIVITIES                                 │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐       │
│  │Alchemy  │ │ (X)     │ │ (ghost) │       │
│  │ (blue)  │ └─────────┘ └─────────┘       │
│  └─────────┘                               │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐       │
│  │(club)   │ │(waves)  │ │(star)   │       │
│  └─────────┘ └─────────┘ └─────────┘       │
│                                             │
└─────────────────────────────────────────────┘
[Map] [Party] [Shop] [Rest] [More]
```

## Problems Identified

### 1. No Visual Hierarchy (Critical)
All 9 activity cards look identical — gray rounded rectangles with a small icon and text. There's no way to tell at a glance which is primary, which is recommended, or which has new content. The Travel card happens to be gold (from a previous fix) but this is inconsistent.

**Reference: DragonSword / EXP Minima** use color-coded cards with distinct accent colors per category, progress bars showing completion, and visual badges for notifications/updates.

### 2. No Incremental Game Feel (Critical)
As an idle/incremental game, the home screen should show numbers ticking up, progress filling, and clear growth signals. Currently everything is static text:
- Cultivation rate shows as plain text "+0.05/hr" — no progress bar, no visual meter
- No indication of when resources will be ready
- No "next milestone" markers
- No visual feedback that the game is running in the background

**Reference: Incremental games** use progress bars, fill meters, pulsing numbers, and visual timers to show passive progression.

### 3. Progression Tree Underutilized (High)
The progression tree (nodes at top of scrollable area) renders as small circles with text labels. Issues:
- Nodes are only ~20px radius — too small to read on mobile
- No visual distinction between states beyond border color (completed=gold, available=gold+pulse, locked=dimmed)
- No fill/progress indicator within nodes
- No connecting line animation or emphasis on the active path

### 4. Section Headers Are Invisible (Medium)
"PROGRESSION" and "ACTIVITIES" headers are just colored text with no background, divider, or visual weight. They don't scan well.

### 5. HP/MP Bars Too Small (Medium)
The HP/MP progress bars are 8px and 6px tall respectively, crammed into a shell. Hard to read at a glance.

### 6. Resources Row Is Just Text (Medium)
`◎ 100g    ◎ 0    ◎ 0 DF` — plain text with emoji prefixes. No visual treatment, no badges, no indication of which resource is most important.

### 7. No Empty/Loading States for Cards (Low)
Cards have no hover state, no press feedback beyond the basic press tint I added, no disabled styling, no "coming soon" treatment for locked features.

### 8. Navigation Bar Is Bare (Low)
The bottom nav shows 5 items with just icon + text. No badges beyond Map (zone count) and Party (skill points). No visual indication of which section has pending actions.

---

## Design Reference: DragonSword & EXP Minima

Key patterns from these incremental/idle games:

1. **Color-coded categories**: Each activity type has a distinct accent color used consistently (card borders, icons, progress bars, badges)
2. **Progress everywhere**: Every card shows some form of progress — fill meter, counter, or badge
3. **Incremental feedback**: Numbers pulse when they change, progress bars animate, tooltips explain rates
4. **Clear primary action**: The most important next step is visually emphasized (larger, brighter, pulsing)
5. **Information density**: Cards show icon + name + status + progress in a compact touch target
6. **Toast notifications**: Floating toasts for resource gains, level-ups, unlocks

---

## Recommended Improvements

### Phase 1: Visual Hierarchy & Color Coding (Immediate)

**Assign accent colors per activity category:**

| Category | Color | Usage |
|----------|-------|-------|
| Progression (Travel, Party, Cultivate) | Gold (#e8a030) | Primary actions |
| Activities (Alchemy, Forge, Beasts, Farm, Fishing, Journeys) | Blue (#3080c8) | Secondary actions |
| Services (Bazaar, Equipment, Tourney, Quests, Achieve) | Green (#30c830) | Utility |
| Utility (Rest, Trials, Rebirth, Settings) | Dim (#98a0b8) | System |

**Card design:**
- Border color = category accent (2px)
- Icon color = category accent
- Name text = textPrimary
- Sub-status text = textDim
- Left accent strip = full-height category color bar (4px)

### Phase 2: Progress Meters on Every Card (High)

Each card should show incremental progress:

- **Travel**: Zone progress % with fill bar
- **Party**: Skill points badge + next level indicator
- **Cultivate**: Cultivation rate bar showing +X/hr
- **Alchemy**: Recipes discovered / total recipes
- **Forge**: Equipment crafted count
- **Beasts**: Active beast bond level
- **Farm**: Plots ready / total plots
- **Fishing**: Fish caught / total species
- **Journeys**: Active journey progress %

### Phase 3: Progression Tree Polish (High)

- Increase node radius from 20px to 26px for readability
- Add inner fill circle showing completion % (0-100%)
- Pulse glow on available nodes (already partially implemented)
- Dim locked nodes more aggressively (opacity 0.4)
- Add subtle connecting line animation on state change

### Phase 4: Incremental Game Feel (High)

- Resource row: Add pulsing animation when values change
- Cultivation rate panel: Show animated fill meter instead of plain text
- Add "next unlock" indicator showing what's coming at next ashram level
- Number tweening: When gold/karma changes, numbers count up rather than snap

### Phase 5: Section Headers & Layout (Medium)

- Section headers: Colored background pill with white text, or colored underline + icon
- Add visual dividers between sections
- Increase card size slightly for better touch targets (86px → 96px)
- Add card hover state (slight lift + border brighten)

---

## Implementation Plan

### 1. Category Color Map (ashram.js buildMenu)
Add `categoryColors` mapping to `buildMenu()` and pass per-item accent color.

### 2. Progress Data per Card
Add `progress` field to each menu item (current, target, label) computed from G.state.

### 3. Card Render Updates
- Draw left accent strip
- Draw progress fill bar inside card
- Draw badge if notification pending
- Press state (already partially implemented)

### 4. Progression Tree Updates
- Larger nodes, inner fill, better state colors

### 5. Resource Row Polish
- Pulsing gold icon when gold changes
- Better spacing and typography

---

## Files to Modify

- `src/scenes/ashram.js` — All UI changes (buildMenu, card render, progression tree, resource row)
