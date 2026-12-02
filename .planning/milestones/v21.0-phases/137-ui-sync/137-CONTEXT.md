# Phase 137: UI Sync - Context

**Gathered:** 2026-12-02
**Status:** Ready for planning
**Mode:** Autonomous (smart discuss)

## Phase Boundary

Sync UI across all screens: fix title screen HUD visibility, standardize top HUD, center game frame on desktop, apply to all 26 scenes.

## Implementation Decisions

- Scope: Fix UI issues identified from browser screenshots:
  1. Title screen shows gameplay HUD stats (gold, level, XP) that should be hidden
  2. Ashram screen shows duplicate HUD (top bar + below header)
  3. Game frame off-center on desktop viewports
- Apply consistent touch targets (≥48px), reduced-motion support, press feedback
- Ensure all 26 scenes have consistent UI

## Existing Code Insights

- renderer.js: UI.Component base factory with mixins
- button.js: UI.Button with spring press feedback (0.97x scale)
- modal.js, panel.js, etc.: UI components using UI.Component
- combatScene.js: Combat scene with hero/enemy rendering
- zoneExploration.js: Zone exploration scene

## Specific Ideas

- Hide HUD stats on title screen (only show on gameplay screens)
- Standardize top HUD height, layout, alignment across all scenes
- Center game frame container on desktop
- Apply consistent touch targets (≥48px) to all buttons
- Apply reduced-motion support to all animations
- Apply consistent press feedback (0.97x scale, instant snap under reduced motion)

## Deferred Ideas

- None
