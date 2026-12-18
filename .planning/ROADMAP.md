# Roadmap: Mythika: Echoes of the Divine

## Milestones

- ✅ **v22.0 UI Polish & Frontend Refinement** — Phases 141–170 (shipped 2026-12-15)
- ✅ **v23.0 Final QA & Ship** — Phase 170 (shipped 2026-12-15) — [archive](milestones/v23.0-ROADMAP.md)
- ✅ **v24.0 Platform & Deployment** — Phases 171–174 (shipped 2026-12-17) — [archive](milestones/v24.0-ROADMAP.md)
- ✅ **v25.0 Bug Fixes** — Phases 181–183 (shipped 2026-12-17) — [archive](milestones/v25.0-ROADMAP.md)
- 🚧 **v26.0 Codebase Restructuring & Cleanup** — Phases 184–197 (184–189 shipped 2026-12-17; 190–193 gap closure complete; 194–197 test hardening in progress)

## Phases

- [x] **Phase 184: Codebase Inventory** — ORG-01: Map all source files and their purposes
- [x] **Phase 185: Folder Structure Design** — ORG-02: Define folder structure for src/engine/, src/scenes/, src/systems/, src/ui/, src/data/
- [x] **Phase 186: File Migration** — ORG-03: Move all source files to their correct directories
- [x] **Phase 187: Code Cleanup** — ORG-04, CLEAN-01–05: Remove duplicate code, orphaned files, empty files, temporary code
- [x] **Phase 188: Script Order Verification** — ORG-05, SCRIPT-01–03: Preserve script order, no missing files, no circular deps
- [x] **Phase 189: Verification** — VERIFY-01–03: Node tests pass, UI invariants clean, browser matrix clean
- [x] **Phase 190: Fix Lazy-Scene Subsystem** — Gap closure: combat/bazaar unreachable (BLOCKER) — done 2026-12-17
- [x] **Phase 191: Resolve Orphan Files + Sync Asset Cache** — Gap closure: CLEAN-02 + sw.js drift — done 2026-12-17
- [x] **Phase 192: Refresh Inventory + Load-Tracker Artifacts** — Gap closure: ORG-01 (stale artifacts) — done 2026-12-17
- [x] **Phase 193: Regenerate Verification Artifacts + Re-Audit** — Gap closure: formal artifact gap — artifacts regenerated 2026-12-17; re-audit gated on test hardening
- [x] **Phase 194: Save Migration + Version Pin Alignment (TH-1)** — Align release version to v24.0.0; fix stale version + migration pins — done 2026-12-17 (suite 1146→1154)
- [ ] **Phase 195: MapHelpers / Travel-Map Fixes (TH-2)** — Resolve getWorldEvents + caching/culling failures
- [ ] **Phase 196: Balance Sim + Transitions + Event Panel (TH-3)** — Behavioral test failures
- [ ] **Phase 197: Misc + Suite Green (TH-4)** — PreviewTooltip, expected_pairs, reward paths; full suite 0 failures; re-audit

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

### Phase 190: Fix Lazy-Scene Subsystem
**Goal**: Make combat and bazaar reachable by fixing the dead lazy-scene loading path
**Depends on**: Phase 189
**Requirements**: Gap closure (audit flow gap; corroborates VERIFY-01)
**Gap Closure**: Closes audit BLOCKER — combat/bazaar unreachable + 3 corroborating test failures
**Success Criteria** (what must be TRUE):
  1. `gScene('combatScene')` loads the lazy scene instead of redirecting to ashram
  2. `Navigation.go()` handles lazy scenes (or delegates to the working gScene lazy path)
  3. The 3 corroborating tests pass (updated to assert lazy reachability); combat + bazaar reachable; no regressions
**Plans**: 1 plan
- [x] 190-01: Fix lazy-scene subsystem

### Phase 191: Resolve Orphan Files + Sync Asset Cache
**Goal**: Wire the 3 runtime-orphan files into index.html and sync sw.js ASSETS with index.html
**Depends on**: Phase 190
**Requirements**: CLEAN-02
**Gap Closure**: Closes CLEAN-02 (3 runtime orphans) + sw.js drift (analytics.js missing)
**Success Criteria** (what must be TRUE):
  1. recovery.js, errorBoundary.js, loadingOverlay.js are loaded via index.html in dependency order
  2. sw.js ASSETS matches index.html (includes src/engine/analytics.js; aligns orphan/lazy entries)
  3. No orphaned files remain; save_coherence tests pass; clean boot
**Plans**: 1 plan
- [x] 191-01: Wire orphan files + sync sw.js

### Phase 192: Refresh Inventory + Load-Tracker Artifacts
**Goal**: Correct stale codebase inventory artifacts and load-tracker constants
**Depends on**: Phase 191
**Requirements**: ORG-01
**Gap Closure**: Closes ORG-01 (stale codemap/inventory) + load-tracker drift
**Success Criteria** (what must be TRUE):
  1. src/*/codemap.md counts match disk (systems 32, ui 16, scenes 27; total 115)
  2. index.html load-tracker constants reflect actual file counts
**Plans**: 1 plan
- [x] 192-01: Refresh inventory + load-tracker

### Phase 193: Regenerate Verification Artifacts + Re-Audit
**Goal**: Close the formal verification-artifact gap and re-audit the milestone
**Depends on**: Phases 190–192
**Requirements**: Gap closure (formal artifact gap — VERIFICATION.md missing for 184–189)
**Gap Closure**: Closes formal audit gap (18 requirements orphaned for missing VERIFICATION.md)
**Success Criteria** (what must be TRUE):
  1. VERIFICATION.md exists for phases 184–189
  2. `/gsd-audit-milestone` re-run → passed
**Plans**: 1 plan
- [x] 193-01: Regenerate verification artifacts (re-audit gated on test hardening)

### Phase 194: Save Migration + Version Pin Alignment (TH-1)
**Goal**: Align app release version to v24.0.0 (user decision); fix stale version pins + migration saveVersion pins (23→24)
**Depends on**: Phase 193
**Requirements**: VERIFY-01 (suite green)
**Gap Closure**: TH-1 — save-migration + version-pin cluster (~17 failures). See .planning/TEST-HARDENING-PLAN.md
**Success Criteria**: version_bump + migration tests pass; title.js/manifest/save consistent at v24
**Plans**: TBD

### Phase 195: MapHelpers / Travel-Map Fixes (TH-2)
**Goal**: Resolve MapHelpers.getWorldEvents + travel-map caching/culling failures (classify real bug vs stale first)
**Depends on**: Phase 194
**Requirements**: VERIFY-01
**Gap Closure**: TH-2 (~6 failures)
**Success Criteria**: MapHelpers/travel-map tests pass
**Plans**: TBD

### Phase 196: Balance Sim + Transitions + Event Panel (TH-3)
**Goal**: Resolve balance-sim, welcome-transition, event-panel render failures (classify first)
**Depends on**: Phase 195
**Requirements**: VERIFY-01
**Gap Closure**: TH-3 (~13 failures)
**Success Criteria**: These clusters pass
**Plans**: TBD

### Phase 197: Misc + Suite Green (TH-4)
**Goal**: Fix PreviewTooltip, expected_pairs oracle, reward paths; drive full suite to 0 failures + 393×852 UI checks
**Depends on**: Phase 196
**Requirements**: VERIFY-01
**Gap Closure**: TH-4 (~2 failures) + final suite green + re-audit
**Success Criteria**: `node --test tests/*.test.js` → 0 failures; 393×852 UI checks pass; re-audit → passed
**Plans**: TBD

> **Note (VERIFY-01 caveat):** Phase 190 fixes the 3 lazy-scene test failures (genuine bug signals). The remaining ~41 test failures are pre-existing product/test drift with **zero v26.0 code regressions** (`git diff 07a2ede..HEAD -- src/ tests/` is empty). They are out of scope for phases 190–193 and remain a Known Gap unless a dedicated test-hardening phase is added.

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 184 | v26.0 | 1/1 | ✅ Complete | 2026-12-17 |
| 185 | v26.0 | 1/1 | ✅ Complete | 2026-12-17 |
| 186 | v26.0 | 1/1 | ✅ Complete | 2026-12-17 |
| 187 | v26.0 | 1/1 | ✅ Complete | 2026-12-17 |
| 188 | v26.0 | 1/1 | ✅ Complete | 2026-12-17 |
| 189 | v26.0 | 1/1 | ✅ Complete | 2026-12-17 |
| 190 | v26.0 | 1/1 | ✅ Complete | 2026-12-17 |
| 191 | v26.0 | 1/1 | ✅ Complete | 2026-12-17 |
| 192 | v26.0 | 1/1 | ✅ Complete | 2026-12-17 |
| 193 | v26.0 | 1/1 | ✅ Complete (re-audit gated) | 2026-12-17 |
| 194 | v26.0 | 1/1 | ✅ Complete | 2026-12-17 |
| 195 | v26.0 | 0/0 | ○ Not started | - |
| 196 | v26.0 | 0/0 | ○ Not started | - |
| 197 | v26.0 | 0/0 | ○ Not started | - |

## Requirement Traceability

| REQ-ID | Phase | Requirement |
|--------|-------|-------------|
| ORG-01 | 192 | Map all source files and their purposes (inventory of all .js files in src/) |
| ORG-02 | 185 | Define folder structure: src/engine/, src/scenes/, src/systems/, src/ui/, src/data/ |
| ORG-03 | 186 | Move all source files to their correct directories per new structure |
| ORG-04 | 187 | Remove unnecessary/dead code (unused functions, dead variables, commented-out blocks) |
| ORG-05 | 188 | Update index.html script references to match new file locations |
| CLEAN-01 | 187 | Remove duplicate code (consolidate duplicate functionality) |
| CLEAN-02 | 191 | Remove orphaned files (files not referenced by index.html or any other module) |
| CLEAN-03 | 187 | Remove empty or near-empty files (files with minimal meaningful code) |
| CLEAN-04 | 187 | Remove temporary/debug code (console.log statements, debugging artifacts) |
| CLEAN-05 | 187 | Consolidate similar functionality across files |
| SCRIPT-01 | 188 | Preserve script loading order in index.html (dependency-ordered) |
| SCRIPT-02 | 188 | No missing script files (all referenced scripts exist at their paths) |
| SCRIPT-03 | 188 | No circular dependencies in script loading order |
| VERIFY-01 | 189 | All Node tests pass (`node --test tests/*.test.js`) |
| VERIFY-02 | 189 | UI invariants pass (`check_ui_invariants.sh`) |
| VERIFY-03 | 189 | Browser boot matrix passes (`verify_matrix.py --budget 6000`) |

**Coverage:** 10 phases | 18 requirements mapped | 16 covered, 2 pending gap closure (ORG-01→192, CLEAN-02→191)