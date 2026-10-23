# Phase 73: Firebase / Stale-Version Regression Guard - Context

**Gathered:** 2026-10-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Execute regression guards confirming v13.0's Firebase removal and version audit hold: (1) grep-clean — zero `firebase`/`Firebase`/`FIREBASE_*` references across all project files; (2) grep-clean — no stale `v1.0` version displays across all project files. No new gameplay code; this is a verification/cleanup phase. Depends on Phase 72 (contract gate: Node suite 647/0 + UI invariants clean).

</domain>

<decisions>
## Implementation Decisions

### Firebase comment references (settings.js, save.js, auth.js)
- **D-01:** Remove all Firebase mentions from comments for true grep-clean zero references. Files affected: `src/scenes/settings.js:113`, `src/systems/save.js:259`, `src/engine/auth.js:7`. Replace with generic explanations if needed (e.g., "offline mode only", "local auto-save only").

### auth.js offline stub
- **D-02:** Remove `src/engine/auth.js` entirely. It is dead code — nothing imports `Auth`, nothing loads it in `index.html`, and every method returns `{ error: 'Offline mode — Firebase removed' }`. Deletion is safe.

### Stale-version guard scope
- **D-03:** The stale-version (`v1.0`) guard scans **all project files**, not just `src/`. Includes `index.html`, `README.md`, `docs/`, `.github/`, etc. No stale `v1.0` was found anywhere in the current codebase (v14.0 updated the title scene to v13.0), but the guard must be comprehensive for future-proofing.

### Firebase guard scope
- **D-04:** The Firebase-reference guard scans **all project files**, not just `src/`. Current Firebase mentions exist in `src/` (3 comment/stub references to be removed per D-01/D-02) and in `docs/` + `README.md` (documentation about FIREBASE_* secrets, write_firebase_config.py, etc.). v14.0's FBX-06 was supposed to remove doc references but they remain; this guard surfaces them.

### OpenCode's Discretion
- Exact `grep` patterns and case-sensitivity for Firebase vs version scans.
- Whether to run the guard as a script or a manual `grep -ri` command.
- Order of operations: comments first, then stub deletion, then verification grep.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase Definition
- `.planning/ROADMAP.md` — Phase 73: Firebase / Stale-Version Regression Guard (Depends on: 72), completed 2026-10-23
- `.planning/REQUIREMENTS.md` — GUARD-01 (Grep-clean: no Firebase references remain), GUARD-02 (Grep-clean: no stale v1.0 version displays)

### Files to Clean
- `src/scenes/settings.js:113` — `// Account section — offline mode only (Firebase removed in v13.0)` → remove Firebase mention
- `src/systems/save.js:259` — `// Local auto-save only — Firebase cloud save removed in v13.0` → remove Firebase mention
- `src/engine/auth.js:7-25` — Entire offline stub file → delete (D-02)

### Firebase References in Docs (to be surfaced by guard)
- `README.md:19,40,63` — Optional Firebase Authentication and Firestore cloud saves
- `docs/TESTING.md:10,82,237,238,248` — Firebase config, Firebase-init warning, write_firebase_config.py
- `docs/GETTING-STARTED.md:145` — Firebase config, PWA manifest, URL flags
- `docs/DEPLOYMENT.md:20,28,41-49,56` — Firebase config generation, FIREBASE_* secrets, write_firebase_config.py

### Contract Gates (from v14.0)
- `tools/check_ui_invariants.sh` — static gate, must remain clean
- `node --test tests/*.test.js` — 647/0 baseline, must remain green
- `tools/verify_matrix.py` — browser boot matrix (not directly related, but part of v14.0 contract)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- None specific — this is a cleanup/guard phase, no new code to write.

### Established Patterns
- v14.0 (Phase 66) already removed Firebase from `.github/workflows/pages.yml` and `docs/` setup instructions — but `docs/` Firebase references remain (see canonical refs), indicating the cleanup was incomplete.
- v14.0 (Phases 67–70) updated title scene version `v1.0` → `v13.0` — no stale `v1.0` remains in `src/`.

### Integration Points
- Grep across all project files for `firebase|Firebase|FIREBASE_*` (Firebase guard).
- Grep across all project files for stale `v1.0` version displays (version guard).
- `SaveSystem` local auto-save (`src/systems/save.js:259`) — comment references Firebase cloud save removal.
- `Auth` stub (`src/engine/auth.js`) — all methods return offline-mode errors; dead code to delete.

</code_context>

<specifics>
## Specific Ideas

No specific requirements — decisions above are sufficient; implement via grep + targeted file edits/deletions.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 073-Firebase-Stale-Version-Guard*
*Context gathered: 2026-10-23*
