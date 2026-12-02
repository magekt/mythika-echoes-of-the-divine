# Structure

## Directory Layout

```
dragonSword_EXPMinima/          # Repository root (deployable static site)
├── index.html                  # Synchronous, dependency-ordered script entrypoint
├── styles/game.css             # Shared stylesheet
├── manifest.json               # PWA manifest
├── icon-192.png                # PWA icon
├── tools/                      # Build and verification scripts
│   ├── check_ui_invariants.sh  # Syntax + script-loading + UI invariants gate
│   ├── verify_matrix.py        # Browser boot matrix (3 Chrome profiles)
│   ├── combat_sim.js           # Combat simulation
│   ├── combat_sim_early.js     # Early combat simulation
│   ├── diag_click.py           # Diagnostic click tool
│   ├── layout_harness/         # Layout regression harness
│   │   ├── driver.js
│   │   ├── inject.js
│   │   ├── assert.js
│   │   ├── allowlist.json
│   │   ├── expected_pairs.json
│   │   └── seeded_save.json
│   ├── shots/                  # Layout verification screenshots
│   └── walkthrough_inject.js   # Canvas-coordinate injection for UAT walkthroughs
├── tests/                      # Node.js test suite (run with `node --test tests/*.test.js`)
│   ├── *.test.js               # 70+ test files covering all systems
│   └── ...
└── src/                        # Game source (all vanilla JavaScript)
    ├── main.js                 # Scene registration + boot start
    ├── engine/                 # Core engine (game loop, input, renderer, etc.)
    │   ├── game.js             # G object, rAF loop, gScene, Fade, timing
    │   ├── viewport.js         # DPR-aware viewport sizing
    │   ├── tinyraycaster.js    # 3D raycaster library (single-file)
    │   ├── raycaster.js        # TinyRayCaster adapter
    │   ├── lifecycle.js        # Scene lifecycle management
    │   ├── scene.js            # Scene base class / helpers
    │   ├── navigation.js       # Canonical navigation routes
    │   ├── navigation_routes.js
    │   ├── input.js            # Input handling
    │   ├── audio.js            # Audio playback
    │   ├── renderer.js         # R namespace — colors, fonts, radius, primitives
    │   ├── backgrounds.js      # Canvas-first semantic backgrounds
    │   ├── diagnostics.js      # Opt-in diagnostics
    │   ├── scene-helpers.js
    │   └── deprecation.js
    ├── data/                   # Declarative gameplay data (26 files)
    │   ├── heroes.js, enemies.js, zones.js, items.js, ...
    │   ├── bonds.js, cultivation.js, quests.js, achievements.js, ...
    │   └── zone_variants.js
    ├── systems/                # Authoritative gameplay rules (40 files)
    │   ├── save.js             # Save persistence, migrations, hydration (canonical)
    │   ├── combat.js           # Combat logic
    │   ├── bond.js             # Affinity, arcs, combat bonuses, combos, gifts
    │   ├── progression.js      # Progression/XP systems
    │   ├── economy.js          # Economy/rewards
    │   ├── save.js             # Save/load persistence
    │   ├── enemyAI.js          # Enemy AI behavior trees
    │   ├── fogOfWar.js         # Fog of war system
    │   ├── stealth.js          # Stealth system
    │   ├── positioning.js      # Tactical positioning & cover
    │   ├── mapGenerator.js     # Procedural dungeon generation
    │   ├── living_zones.js     # Living zones system
    │   ├── world_events.js     # World events
    │   ├── journey.js          # Journey system
    │   ├── tour.js             # Tutorial system
    │   ├── ... (40 total)
    ├── scenes/                 # All game screens (27 files)
    │   ├── title.js, ashram.js, combatScene.js, zoneExploration.js, ...
    │   └── (each implements enter/update/render/leave)
    └── ui/                     # Immediate-mode UI components (14 files)
        ├── component.js        # UI.Component base factory + mixins
        ├── button.js, panel.js, modal.js, ...
        ├── heroSurface.js      # Read-only hero identity view-model
        └── feedback.js         # Toast/hint/badge/blocker library
```

## File Counts by Directory

| Directory | Files | Description |
|-----------|-------|-------------|
| `src/engine/` | 16 | Core engine: game loop, input, renderer, navigation, audio, etc. |
| `src/data/` | 21 | Declarative gameplay data: heroes, zones, items, bonds, etc. |
| `src/systems/` | 40 | Authoritative rules: combat, save, economy, AI, etc. |
| `src/scenes/` | 27 | All screens: title, ashram, combat, zoneExploration, etc. |
| `src/ui/` | 14 | Reusable UI: component factory, button, panel, modal, etc. |
| `tools/` | ~10 | Build scripts, verification tools, layout harness |
| `tests/` | 70+ | Node.js test files |

## Key Entry Points

- **`index.html`** — Synchronous, dependency-ordered entrypoint; all script tags load in groups
- **`src/main.js`** — Registers scenes and starts boot; the only scene registration point
- **`src/engine/game.js`** — Owns `G`, rAF loop, `gScene`, `Fade`, error recovery, global timing

## What Lives Where

- **`src/data/`** — Declarative gameplay data (heroes, enemies, zones, items, bonds, etc.)
- **`src/systems/`** — Authoritative rules; mutates `G.state`; save persistence/migrations in `save.js`
- **`src/scenes/`** — Screens; implement `enter`, `update`, `render`, `leave`
- **`src/ui/`** — Reusable immediate-mode components; factories return render/update/click/contains
