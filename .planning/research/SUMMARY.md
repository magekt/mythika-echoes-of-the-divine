# Project Research Summary

**Project:** Mythika: Echoes of the Divine
**Domain:** Live-browser verification / evidence collection for a vanilla Canvas game.
**Researched:** 2026-10-23
**Confidence:** HIGH

## Executive Summary

v14.0 is a browser-evidence & verification milestone, not a feature milestone. The stack is unchanged: vanilla JavaScript, immediate-mode Canvas 2D, localStorage/PWA persistence, Firebase fully removed in v13.0. The recommended approach is a gated contract sequence — `node --test` (647/0) → `tools/check_ui_invariants.sh` (clean) → `tools/verify_matrix.py --budget 6000` (3 Chrome-family profiles clean) — followed by the deferred feature walkthroughs and mobile FPS/dense-map/reduced-motion measurements. Key risk is real-browser availability (`MYTHIKA_CHROME`) and service-worker staleness; both are mitigated by clearing the service worker and confirming a Chrome-family binary before the first matrix run.

## Key Findings

### Recommended Stack

Summary from STACK.md — no new dependencies; evidence gathered with existing toolchain.

**Core technologies:**
- Node.js 20+ (`node --test`): contract-level test runner, already green at 647/0.
- Chrome/Chromium/Edge (stable, via `MYTHIKA_CHROME`): real-browser boot matrix for `verify_matrix.py`.
- No new libraries; this milestone is a net-zero dependency change.

### Expected Features

Summary from FEATURES.md.

**Must have (table stakes):**
- Game boots and loads saves via localStorage without Firebase — v13.0 contract, regression guard.
- Full Node suite passes (647/0) + UI invariants clean — prerequisite gate.
- Browser boot matrix clean (desktop, phone, phone-land) — core v14.0 deliverable.
- Grep-clean: no Firebase references, no stale `v1.0` version — regression guard.

**Should have (competitive):**
- Deferred feature walkthroughs (affinity meter, bond scenes, combat log/Toast, duo button, feed/train taps, aura lines, variant tease, gift picker) — confirms v4.0 companion features survive v13.0.
- Mobile FPS / dense-map / reduced-motion walkthroughs — performance contract.

**Defer (v2+):**
- CI-browser automation — out of v14.0 scope; project runs local verification.

### Architecture Approach

Summary from ARCHITECTURE.md — one paragraph.

The verification contract is layered: Node suite and UI invariants gate the game runtime (vanilla Canvas via `src/engine/game.js` owning `G`/rAF/`gScene`), and `verify_matrix.py` drives real Chrome through CDP. `src/systems/save.js` remains the sole persistence owner; evidence must not mutate existing saves. Opt-in diagnostics (`?probe`, `&selftest`) are URL-appended only when needed, keeping normal play clean.

**Major components:**
1. `node --test` — contract-level tests (`tests/*.test.js`).
2. `check_ui_invariants.sh` — source syntax + UI script-loading invariants.
3. `verify_matrix.py` — real-browser boot matrix (3 profiles).
4. `src/engine/game.js` — boot owner (`G`, rAF, `gScene`, `Fade`).

### Critical Pitfalls

Top items from PITFALLS.md.

1. **Stale service worker caches boot state** — clear/unregister the service worker before every `verify_matrix.py` run; confirm the loaded build is current.
2. **Running browser evidence on a red Node suite** — gate matrix on `node --test` 647/0 + invariants clean; never skip the gate.
3. **No real Chrome for `MYTHIKA_CHROME`** — confirm a Chrome-family binary and set `MYTHIKA_CHROME` before scheduling matrix work.
4. **Walkthroughs mutate save state** — use a clean save fixture; reset localStorage between walkthroughs.
5. **Anecdotal FPS/reduced-motion claims** — capture `?probe` timing and `&selftest` numbers, not impressions.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 72: Browser Matrix Setup & Contract Gate
**Rationale:** Must come first — confirms Chrome availability, clears the service worker, and establishes the green Node suite + invariants baseline before any evidence is collected.
**Delivers:** Chrome binary verified via `MYTHIKA_CHROME`; service worker cleared; `node --test` 647/0 + `check_ui_invariants.sh` clean; first `verify_matrix.py --budget 6000` run across 3 profiles.
**Addresses:** Node suite gate, UI invariants, browser matrix, Firebase/stale-version grep.
**Avoids:** Stale-SW pitfall; red-suite pitfall; no-Chrome pitfall.

### Phase 73: Firebase / Stale-Version Regression Guard
**Rationale:** Independent verification that v13.0's Firebase removal and version audit hold; low cost, high confidence.
**Delivers:** Grep-clean confirmation (no Firebase references, no `v1.0` version displays across all 26 scenes).
**Addresses:** Firebase removal regression, stale-version guard.
**Avoids:** Re-introducing Firebase/config/secrets pitfall.

### Phase 74: Deferred Feature Walkthroughs
**Rationale:** Requires a green matrix first; walks the v4.0 companion features that were never browser-verified.
**Delivers:** Walkthrough logs for affinity meter, bond scenes, combat log/Toast, duo button, feed/train taps, aura lines, variant tease, gift picker — each against a clean save fixture.
**Addresses:** Feature walkthrough evidence debt.
**Avoids:** Save-mutation pitfall.

### Phase 75: Mobile FPS / Dense-Map / Reduced-Motion
**Rationale:** Performance contract for mid-range phones; needs `?probe` and `&selftest` measurements.
**Delivers:** FPS/script-timing numbers via `?probe`, input-chain self-test via `&selftest`, reduced-motion on/off comparisons, worker/cache activation evidence.
**Addresses:** Mobile FPS / dense-map / reduced-motion walkthroughs; worker/cache activation.
**Avoids:** Anecdotal-performance pitfall; per-frame-allocation trap.

### Phase Ordering Rationale

- Phase 72 first because all later phases depend on a green contract gate and available Chrome.
- Phase 73 is independent and low-cost; run it alongside/after 72.
- Phases 74–75 require the matrix baseline (72) and clean save fixtures; they are the evidence-heavy tail.
- Ordering avoids the stale-SW, red-suite, no-Chrome, save-mutation, and anecdotal-performance pitfalls identified in research.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 75:** Mobile FPS/dense-map profiling is device-dependent; `?probe` numbers may vary by hardware — validate on the target mid-range phone.
- **Phase 74:** Some v4.0 feature walkthroughs may require specific save states; confirm fixture setup before starting.

Phases with standard patterns (skip research-phase):
- **Phase 72:** Well-documented `verify_matrix.py` contract in AGENTS.md.
- **Phase 73:** Straightforward grep; established pattern from v13.0.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | No new dependencies; toolchain already verified. |
| Features | HIGH | Feature list derived directly from v13.0 deferred debt in MILESTONES.md/PROJECT.md. |
| Architecture | HIGH | Verification contract is explicit in AGENTS.md; runtime unchanged. |
| Pitfalls | HIGH | Pitfalls map to known v13.0 residual debt and AGENTS.md validation rules. |

**Overall confidence:** HIGH

### Gaps to Address

- **Real-browser availability:** If no Chrome-family binary exists, matrix evidence defers as accepted residual (per v13.0 precedent).
- **Device variance:** `?probe` FPS numbers vary by hardware; baseline on the target mid-range phone.

## Sources

### Primary (HIGH confidence)
- `AGENTS.md` (repo root) — Runtime Contracts, Verification, Service-worker, Data and Integration Constraints.
- `tools/verify_matrix.py` — browser boot matrix implementation.
- `tools/check_ui_invariants.sh` — UI invariants gate.

### Secondary (MEDIUM confidence)
- `.planning/MILESTONES.md` v13.0 — deferred evidence debt (EVD-01 journey rows, feature walkthroughs).
- `.planning/PROJECT.md` v13.0 — constraints and key context.

### Tertiary (LOW confidence)
- None.

---
*Research completed: 2026-10-23*
*Ready for roadmap: yes*
