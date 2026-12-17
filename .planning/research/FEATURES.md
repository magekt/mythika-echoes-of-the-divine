# Research: Features — Codebase Restructuring (v26.0)

## Table Stakes (Must Have)

### Code Organization
- **Clear folder structure**: Separate engine, scenes, systems, UI, and data into dedicated directories
- **Consistent naming**: All files follow a consistent naming convention
- **Logical grouping**: Related functionality grouped together in appropriate directories

### Script Loading
- **Script order preserved**: `index.html` loads scripts in correct dependency order
- **No circular dependencies**: Scripts loaded in correct dependency sequence
- **No missing scripts**: All scripts referenced in `index.html` exist at their paths

### Code Cleanup
- **No dead code**: Unused or deprecated code removed
- **No duplicate code**: Duplicate functionality consolidated
- **No orphaned files**: Every file in `src/` is referenced by `index.html` or another module

### Architecture Preservation
- **Vanilla JS preserved**: No frameworks, bundlers, or ES modules introduced
- **Canvas 2D preserved**: No WebGL or other rendering technology introduced
- **localStorage preserved**: localStorage remains the canonical persistence
- **Script order contract**: Script-order dependency loading maintained

## Differentiators (Nice to Have)

### Code Organization Enhancements
- **codemap.md files**: Each directory has a codemap.md documenting its contents
- **README files**: Each directory has a README explaining its purpose
- **Consistent imports**: All cross-file references use consistent relative paths

### Documentation
- **ARCHITECTURE.md**: Updated to reflect new folder structure
- **codemap.md**: Updated to reflect new file locations
- **Developer onboarding**: Clear documentation of project structure for new contributors

## Anti-Features (Explicitly Out of Scope)

- New gameplay features, zones, or elements
- New gameplay systems
- Architecture changes (vanilla JS, Canvas 2D, localStorage preserved)
- New dependencies or tooling
- Firebase / cloud sync
- Frontend framework (React, Vue, etc.) or bundler
- ES modules (script-order contract preserved)
- WebGL (Canvas 2D contract)

## Dependencies on Existing Features

- `index.html` — Script loading order (dependency-ordered entrypoint)
- `src/engine/game.js` — Game engine, G object, rAF loop
- `src/engine/renderer.js` — R object, renderer primitives
- `src/engine/scene.js` — Scene.create factory
- `src/engine/navigation.js` — Navigation system
- `src/engine/save.js` — SaveSystem
- `src/engine/combat.js` — CombatSystem
- `src/scenes/*.js` — All scene implementations
- `src/systems/*.js` — All system implementations
- `src/ui/*.js` — All UI components
- `src/data/*.js` — All data declarations
