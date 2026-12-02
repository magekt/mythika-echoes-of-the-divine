# Architecture

## High-Level Design

Mythika is an **immediate-mode Canvas 2D game** with a single-rAF-loop architecture. There is no framework, no bundler, no ES modules, and no dependency injection. All scripts load synchronously in dependency order via classic `<script>` tags in `index.html`, and share a global namespace.

## Core Loop

```
gLoop (requestAnimationFrame)
  └─ gLoopFrame(dt)
       ├─ Notify.update / UI.Feedback / R.update* (FX updates)
       ├─ Fade.update (transition overlay)
       ├─ FarmSystem.tick / WorldEvents.tick (idle systems)
       ├─ G.currentScene.update(dt) (active scene logic)
       ├─ Clear canvas + apply shake transform
       ├─ drawBackground()
       ├─ Rasterizer.render() (3D, before 2D UI)
       ├─ G.currentScene.render(ctx) (scene rendering)
       ├─ R.renderProjectiles / R.renderEffects / R.renderClickFx
       ├─ Fade.render / Notify.render / UI.Feedback.renderToasts
       └─ UI.HUD().render(ctx)  ← always last, never displaced by shake
```

## Scene Architecture

Each scene implements `enter`, `update`, `render`, and `leave`. Scenes are registered in `src/main.js` and transitioned through `gScene()` / `Fade.toScene()`. The `Fade` system handles async cross-scene transitions with a veil overlay.

## Layering (Bottom to Top)

1. **Background** — Canvas fill or gradient (zone-specific colors)
2. **3D Layer** — Raycaster-rendered walls/floor/ceiling (before 2D UI, skippable under reduced motion)
3. **Scene Content** — Active scene's entities, UI, enemies, particles
4. **Projectiles / Effects / ClickFX** — Transient visual elements
5. **Fade** — Scene transition overlay
6. **Notifications / Feedback Toasts** — Ephemeral messages
7. **HUD** — Health, mana, status, currency (rendered last, on top of everything, never displaced by shake)

## Key Design Constraints

- **Zero per-frame allocation** — Spring state, clickFX, and other per-frame objects are pre-allocated; no `new` in the rAF loop
- **R.reducedMotion() gating** — All animation code paths check `R.reducedMotion()` before animating; instant snap path under reduced motion
- **Save compatibility** — All systems must preserve save-compatible state; `SaveSystem.migrate()` heals legacy/malformed/hostile-key state
- **No new zones / element types** — v16.0 adds new tech stack (3D raycasting) but no new gameplay zones
- **No Firebase** — Fully removed in v13.0; `localStorage`/`PWA` is the sole persistence

## Global Namespace Conventions

| Global | Owner File | Responsibility |
|--------|-----------|----------------|
| `G` | `src/engine/game.js` | Game state, rAF loop, `gScene`, `Fade`, error recovery, timing |
| `R` | `src/engine/renderer.js` | Renderer — colors, fonts, radius, primitives, animations |
| `UI` | `src/ui/` | Immediate-mode UI component factories |
| `Scene` | `src/engine/scene.js` | Scene management helpers |
| `Input` | `src/engine/input.js` | Input handling |
| `Audio` | `src/engine/audio.js` | Audio playback |
| `Notify` | `src/engine/game.js` | Toast/notification system |
| `Fade` | `src/engine/game.js` | Scene transition fade overlay |
| `Combat` | `src/systems/combat.js` | Combat logic |
| `Progression` | `src/systems/progression.js` | Progression/XP systems |
| `SaveSystem` | `src/systems/save.js` | Save/load persistence |

## Script Loading Contract

`index.html` loads scripts in dependency order. Script order is a **runtime contract** — do not casually add `defer`, `async`, modules, or reorder files. Groups:

1. **Engine (16 files):** viewport, tinyraycaster, raycaster, game, lifecycle, scene, navigation, navigation_routes, diagnostics, scene-helpers, deprecation, input, audio, renderer, backgrounds
2. **Data (21 files):** heroes, enemies, zones, map_layout, landmarks, perks, auras, items, classes, cultivation, alchemy_recipes, spirit_beasts, quests, achievements, journeys, encounters, zone_variants, bonds, narrative_echoes, world_events
3. **Systems (31 files):** economy, zone_rewards, hints, progression, combat, duel, cultivation_sys, alchemy, world_state, narrative_echoes, world_events, influence_rules, influence, landmarks, bond, save, farm, quest, achievements, journey, tour, gloss, zoneArt, enemyPortraits, combatFx, encounter, living_zones, fogOfWar, stealth, positioning, enemyAI, mapGenerator
4. **UI (14 files):** component, button, panel, progressBar, text, list, tabbar, modal, card, heroSurface, feedback
5. **Scenes (27 files):** title, characterCreate, ashram, map_helpers, travelMap, zoneExploration, combatScene, party, cultivationScene, alchemyScene, punarjanma, spiritBeast, forge, tournament, trials, bazaar, farm, fishing, settings, questLog, equipment, achievementsScene, debug, welcome, journeyScene, encounterScene
6. **Boot (1 file):** main.js — registers scenes and starts boot
