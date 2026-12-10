# Phase 144: Design System Tokens - Context

**Phase:** 144 — Design System Tokens
**Milestone:** v22.0 — UI Polish & Frontend Refinement
**Depends on:** Phase 143 (Layout & Responsiveness)
**Gathered:** 2026-12-08
**Status:** Ready for planning

<domain>
## Phase Boundary

Add shadow level tokens (`shadowSm`, `shadowLg`) alongside existing `shadow` token. All additions are additive — no existing keys removed or modified.

## Implementation Decisions

### Shadow Levels
- `shadowSm: rgba(0,0,0,0.20)` — subtle elevation for cards, panels
- `shadow: rgba(0,0,0,0.40)` — existing, unchanged (standard elevation)
- `shadowLg: rgba(0,0,0,0.60)` — heavy elevation for modals, overlays

### Additive Principle
All token additions follow the project convention of "additive, do not remove existing keys" to preserve backward compatibility with existing scenes and components.
