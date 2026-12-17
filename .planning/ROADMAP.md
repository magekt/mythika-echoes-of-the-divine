# Roadmap: Mythika: Echoes of the Divine

## Milestones

- ✅ **v22.0 UI Polish & Frontend Refinement** — Phases 141–170 (shipped 2026-12-15)
- ✅ **v23.0 Final QA & Ship** — Phase 170 (shipped 2026-12-15) — [archive](milestones/v23.0-ROADMAP.md)
- ✅ **v24.0 Platform & Deployment** — Phases 171–174 (shipped 2026-12-17) — [archive](milestones/v24.0-ROADMAP.md)
- ✅ **v25.0 Bug Fixes** — Phases 181–183 (shipped 2026-12-17) — [archive](milestones/v25.0-ROADMAP.md)
- ✅ **v26.0 Codebase Restructuring & Cleanup** — Phases 184–189 (shipped 2026-12-17)

## Phases

- [x] **Phase 184: Codebase Inventory** — ORG-01: Map all source files and their purposes
- [x] **Phase 185: Folder Structure Design** — ORG-02: Define folder structure for src/engine/, src/scenes/, src/systems/, src/ui/, src/data/
- [x] **Phase 186: File Migration** — ORG-03: Move all source files to their correct directories
- [x] **Phase 187: Code Cleanup** — ORG-04, CLEAN-01–05: Remove duplicate code, orphaned files, empty files, temporary code
- [x] **Phase 188: Script Order Verification** — ORG-05, SCRIPT-01–03: Preserve script order, no missing files, no circular deps
- [x] **Phase 189: Verification** — VERIFY-01–03: Node tests pass, UI invariants clean, browser matrix clean

## Phase Details

### Phase 184: Codebase Inventory
**Goal**: Map all source files and their purposes
**Depends on**: Phase 170
**Requirements**: ORG-01
**Success Criteria** (what must be TRUE):
  1. Every .js file in src/ is inventoried with its purpose
**Plans**: 1 plan
- [x] 184-01: Codebase inventory

### Phase 185: Folder Structure Design
**Goal**: Define folder structure for src/engine/, src/scenes/, src/systems/, src/ui/, src/data/
**Depends on**: Phase 184
**Requirements**: ORG-02
**Success Criteria** (what must be TRUE):
  1. Target folder structure defined for all src/ subsystems
**Plans**: 1 plan
- [x] 185-01: Folder structure design

### Phase 186: File Migration
**Goal**: Move all source files to their correct directories per the new structure
**Depends on**: Phase 185
**Requirements**: ORG-03
**Success Criteria** (what must be TRUE):
  1. All source files live in their target directories
  2. No file left behind in the old layout
**Plans**: 1 plan
- [x] 186-01: File migration

### Phase 187: Code Cleanup
**Goal**: Remove unnecessary/dead code across the codebase
**Depends on**: Phase 186
**Requirements**: ORG-04, CLEAN-01, CLEAN-02, CLEAN-03, CLEAN-04, CLEAN-05
**Success Criteria** (what must be TRUE):
  1. No duplicate code, orphaned files, empty files, or temporary/debug code remains
**Plans**: 1 plan
- [x] 187-01: Code cleanup

### Phase 188: Script Order Verification
**Goal**: Verify script loading order integrity after migration
**Depends on**: Phase 187
**Requirements**: ORG-05, SCRIPT-01, SCRIPT-02, SCRIPT-03
**Success Criteria** (what must be TRUE):
  1. index.html preserves dependency-ordered script loading
  2. No missing script files; no circular dependencies
**Plans**: 1 plan
- [x] 188-01: Script order verification

### Phase 189: Verification
**Goal**: Final milestone verification
**Depends on**: Phase 188
**Requirements**: VERIFY-01, VERIFY-02, VERIFY-03
**Success Criteria** (what must be TRUE):
  1. All Node tests pass (`node --test tests/*.test.js`)
  2. UI invariants pass (`check_ui_invariants.sh`)
  3. Browser boot matrix passes (`verify_matrix.py --budget 6000`)
**Plans**: 1 plan
- [x] 189-01: Verification

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 184 | v26.0 | 1/1 | ✅ Complete | 2026-12-17 |
| 185 | v26.0 | 1/1 | ✅ Complete | 2026-12-17 |
| 186 | v26.0 | 1/1 | ✅ Complete | 2026-12-17 |
| 187 | v26.0 | 1/1 | ✅ Complete | 2026-12-17 |
| 188 | v26.0 | 1/1 | ✅ Complete | 2026-12-17 |
| 189 | v26.0 | 1/1 | ✅ Complete | 2026-12-17 |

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