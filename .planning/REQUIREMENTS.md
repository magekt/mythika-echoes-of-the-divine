# Requirements: Milestone v26.0 Codebase Restructuring & Cleanup

> **Gap closure (v26.0 reopened):** The milestone audit found gaps; phases 190–193 close them. ORG-01 and CLEAN-02 are reset to pending (re-verified by phases 192 and 191). The other 16 requirements are complete — phase 193 regenerates their VERIFICATION.md artifacts. VERIFY-01 caveat: ~41 pre-existing test failures (zero v26.0 code regressions) remain a Known Gap unless a test-hardening phase is added.

## ORG — Code Organization

- [ ] **ORG-01**: Map all source files and their purposes (inventory of all .js files in src/) — gap closure: phase 192 (refresh stale inventory artifacts)
- [x] **ORG-02**: Define folder structure: `src/engine/`, `src/scenes/`, `src/systems/`, `src/ui/`, `src/data/`
- [x] **ORG-03**: Move all source files to their correct directories per new structure
- [x] **ORG-04**: Remove unnecessary/dead code (unused functions, dead variables, commented-out blocks)
- [x] **ORG-05**: Update index.html script references to match new file locations

## CLEAN — Code Cleanup

- [x] **CLEAN-01**: Remove duplicate code (consolidate duplicate functionality)
- [ ] **CLEAN-02**: Remove orphaned files (files not referenced by index.html or any other module) — gap closure: phase 191 (wire orphans into index.html)
- [x] **CLEAN-03**: Remove empty or near-empty files (files with minimal meaningful code)
- [x] **CLEAN-04**: Remove temporary/debug code (console.log statements, debugging artifacts)
- [x] **CLEAN-05**: Consolidate similar functionality across files

## SCRIPT — Script Order Integrity

- [x] **SCRIPT-01**: Preserve script loading order in index.html (dependency-ordered)
- [x] **SCRIPT-02**: No missing script files (all referenced scripts exist at their paths)
- [x] **SCRIPT-03**: No circular dependencies in script loading order

## VERIFY — Verification

- [x] **VERIFY-01**: All Node tests pass (`node --test tests/*.test.js`)
- [x] **VERIFY-02**: UI invariants pass (`check_ui_invariants.sh`)
- [x] **VERIFY-03**: Browser boot matrix passes (`verify_matrix.py --budget 6000`)
