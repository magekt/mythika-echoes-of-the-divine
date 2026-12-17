# Roadmap: Mythika: Echoes of the Divine

## Milestones

- ✅ **v22.0 UI Polish & Frontend Refinement** — Phases 141–170 (shipped 2026-12-15)
- ✅ **v23.0 Final QA & Ship** — Phase 170 (shipped 2026-12-15) — [archive](milestones/v23.0-ROADMAP.md)
- ✅ **v24.0 Platform & Deployment** — Phases 171–174 (shipped 2026-12-17) — [archive](milestones/v24.0-ROADMAP.md)
- ✅ **v25.0 Bug Fixes** — Phases 181–183 (shipped 2026-12-17) — [archive](milestones/v25.0-ROADMAP.md)
- ✅ **v26.0 Codebase Restructuring & Cleanup** — Phases 184–189 (shipped 2026-12-17)

### Phase 171: PWA Foundation (Depends on: none)
PWA-01–05: SW stale-while-revalidate, manifest version, sync queue, analytics queue, SW registration (completed 2026-12-17)

### Phase 172: Mobile Optimization (Depends on: none)
MOB-01–06: touch targets ≥48px, lazy load scenes, inline critical CSS, reduce particle count, simplify animation loops, reduced motion audit (completed 2026-12-17)

### Phase 173: Deployment Pipeline (Depends on: none)
DEP-01–04: CI workflow, auto-deploy to Pages, bundle audit budget, post-deploy smoke test (completed 2026-12-17)

### Phase 174: Analytics (Depends on: none)
ANL-01–06: session tracking, retention metrics, funnel tracking, Web Vitals, error beacon, opt-in toggle (completed 2026-12-17)

### Phase 184: Codebase Inventory (Depends on: 170)
ORG-01: Map all source files and their purposes (completed 2026-12-17)

### Phase 185: Folder Structure Design (Depends on: 184)
ORG-02: Define folder structure for src/engine/, src/scenes/, src/systems/, src/ui/, src/data/ (completed 2026-12-17)

### Phase 186: File Migration (Depends on: 185)
ORG-03: Move all source files to their correct directories (completed 2026-12-17)

### Phase 187: Code Cleanup (Depends on: 187)
CLEAN-01–05: Remove duplicate code, orphaned files, empty files, temporary code (completed 2026-12-17)

### Phase 188: Script Order Verification (Depends on: 187)
SCRIPT-01–03: Preserve script order, no missing files, no circular deps (completed 2026-12-17)

### Phase 189: Verification (Depends on: 188)
VERIFY-01–03: Node tests pass, UI invariants clean, browser matrix clean (completed 2026-12-17)

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|

## Requirement Traceability

| REQ-ID | Phase | Requirement |
|--------|-------|-------------|
| ORG-01 | 184 | Map all source files and their purposes (inventory of all .js files in src/) |
| ORG-02 | 185 | Define folder structure: src/engine/, src/scenes/, src/systems/, src/ui/, src/data/ |
| ORG-03 | 186 | Move all source files to their correct directories per new structure |
| ORG-04 | 187 | Remove unnecessary/dead code (unused functions, dead variables, commented-out blocks) |
| ORG-05 | 188 | Update index.html script references to match new file locations |
| CLEAN-01 | 187 | Remove duplicate code (consolidate duplicate functionality) |
| CLEAN-02 | 187 | Remove orphaned files (files not referenced by index.html or any other module) |
| CLEAN-03 | 187 | Remove empty or near-empty files (files with minimal meaningful code) |
| CLEAN-04 | 187 | Remove temporary/debug code (console.log statements, debugging artifacts) |
| CLEAN-05 | 187 | Consolidate similar functionality across files |
| SCRIPT-01 | 188 | Preserve script loading order in index.html (dependency-ordered) |
| SCRIPT-02 | 188 | No missing script files (all referenced scripts exist at their paths) |
| SCRIPT-03 | 188 | No circular dependencies in script loading order |
| VERIFY-01 | 189 | All Node tests pass (`node --test tests/*.test.js`) |
| VERIFY-02 | 189 | UI invariants pass (`check_ui_invariants.sh`) |
| VERIFY-03 | 189 | Browser boot matrix passes (`verify_matrix.py --budget 6000`) |

**Coverage:** 6 phases | 18 requirements mapped | All covered ✓
