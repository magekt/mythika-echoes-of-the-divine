# Phase 73: Firebase / Stale-Version Regression Guard - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-23
**Phase:** 73-Firebase-Stale-Version-Guard
**Areas discussed:** Firebase comment references, auth.js offline stub, stale version scope, Firebase guard scope

---

## Firebase comment references

| Option | Description | Selected |
|--------|-------------|----------|
| Remove all Firebase mentions from comments | Strip all comments mentioning Firebase for true grep-clean zero references. Replace with generic explanations if needed. | ✓ |
| Keep comments, they're documentation | Explanatory comments are helpful context for why features are offline-only. Grep-clean means no active Firebase code, not zero mentions. | |
| Keep comments but reword to not say 'Firebase' | Keep the explanation but replace 'Firebase' with 'cloud service' or similar generic term so grep for 'firebase' returns zero. | |

**User's choice:** Remove all Firebase mentions from comments in `src/scenes/settings.js:113`, `src/systems/save.js:259`, `src/engine/auth.js:7`.

---

## auth.js offline stub

| Option | Description | Selected |
|--------|-------------|----------|
| Remove auth.js entirely | Delete the file — it's dead code, nothing imports it or loads it in index.html. Cleanest removal. | ✓ |
| Keep stub, strip Firebase comments | Keep the offline stub file for potential future use, but remove Firebase-related comments and reword error messages. | |
| Keep stub as-is | Leave auth.js untouched — it's harmless dead code that documents the offline auth contract. | |

**User's choice:** Remove `src/engine/auth.js` entirely — confirmed dead code (nothing imports it, not loaded in `index.html`).

---

## Stale version scope

| Option | Description | Selected |
|--------|-------------|----------|
| src/ only | Guard scans src/ only — game source code is the primary concern. Non-src files are documentation. | |
| All project files | Guard scans index.html, docs/, README.md, .github/, etc. — comprehensive grep-clean for any stale version displays anywhere. | ✓ |
| src/ + index.html | Middle ground: scan game source plus index.html (which loads the game and displays version info). | |

**User's choice:** All project files — no stale `v1.0` was found anywhere (index.html, README.md, docs/ all clean), but the guard must be comprehensive for future-proofing.

---

## Firebase guard scope

| Option | Description | Selected |
|--------|-------------|----------|
| src/ only | Guard scans src/ only for Firebase references. Docs/README references are documentation, not active code. | |
| All project files | Guard scans docs/, README.md, .github/, etc. for Firebase references too — comprehensive grep-clean everywhere. | ✓ |
| src/ + docs cleanup flagged | Scan src/ for Firebase (remove comments/stubs), and flag docs/README Firebase references as separate documentation cleanup task (not part of this guard). | |

**User's choice:** All project files — Firebase references exist in `docs/` and `README.md` (FIREBASE_* secrets, write_firebase_config.py references) that v14.0's FBX-06 missed; these must be surfaced by the guard.

---

## OpenCode's Discretion

None — the user made explicit decisions on all four gray areas.

## Deferred Ideas

None — discussion stayed within phase scope.

---

*Phase: 073-Firebase-Stale-Version-Guard*
*Discussion logged: 2026-10-23*
