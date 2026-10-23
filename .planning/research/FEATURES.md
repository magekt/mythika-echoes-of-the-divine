# Feature Research

**Domain:** Live-browser verification / evidence collection for a vanilla Canvas game.
**Researched:** 2026-10-23
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Game boots and loads saves via localStorage without Firebase | v13.0 contract; sole persistence is localStorage | LOW | Already verified; regression guard for v14.0. |
| Full Node suite passes (647/0) + UI invariants clean | Contract-level green gate before browser work | LOW | Run `node --test tests/*.test.js` and `check_ui_invariants.sh` first. |
| Browser boot matrix clean (desktop, phone, phone-land) | v14.0 evidence goal | MEDIUM | `tools/verify_matrix.py --budget 6000`. |
| No stale version numbers / Firebase references across all 26 scenes | v13.0 cleanup contract | LOW | Grep-clean confirmed; regression guard. |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Live-browser journey matrix F1–F5 (phone) / W1–W5 (desktop) | Concrete evidence that every screen works end-to-end | HIGH | Requires real Chrome via `verify_matrix.py`; main v14.0 deliverable. |
| Deferred feature walkthroughs (affinity meter, bond scenes, combat log/Toast, duo button, feed/train taps, aura lines, variant tease, gift picker) | Confirms v4.0 companion features still work after v13.0 changes | MEDIUM | Manual walkthrough per feature; log as evidence. |
| Mobile FPS / dense-map / reduced-motion walkthroughs | Performance contract for mid-range phones | MEDIUM | `?probe` FPS and `&selftest` input-chain self-test. |
| Existing-worker cache activation and legacy-save boot evidence | Confirms offline/PWA resilience | MEDIUM | Service-worker diagnostics; clear/unregister before validation. |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Automate browser matrix with Puppeteer/Playwright | Removes manual browser step | Adds dependency + maintenance; `verify_matrix.py` already covers the contract | Keep `verify_matrix.py` + `MYTHIKA_CHROME`. |
| Add CI browser automation | Continuous evidence | Not in project scope; no CI config for browsers | Defer; run locally before milestone close. |
| Introduce WebGL / particle effects for dense-map | Visual fidelity | Breaks Canvas 2D contract + performance budget | Stay Canvas 2D; bounded effects only. |

## Feature Dependencies

```
Node suite green (647/0)
    └──requires──> UI invariants clean
                       └──requires──> verify_matrix.py (Chrome available)
```

### Dependency Notes

- **Node suite green requires UI invariants clean:** `check_ui_invariants.sh` must pass before browser matrix; syntax/script-loading errors invalidate browser evidence.
- **Browser matrix requires Chrome:** `verify_matrix.py` needs a Chrome-family binary (`MYTHIKA_CHROME`); without it, evidence is deferred residual.
- **Feature walkthroughs require green matrix first:** Don't walk through features on a boot that fails matrix.

## MVP Definition

### Launch With (v1)

- [ ] Node suite 647/0 + UI invariants clean — prerequisite for all browser evidence.
- [ ] Browser boot matrix clean across 3 profiles — core v14.0 contract.
- [ ] Grep-clean: no Firebase references, no stale version `v1.0` — regression guard.

### Add After Validation (v1.x)

- [ ] Deferred feature walkthroughs — triggered once matrix is green.
- [ ] Mobile FPS / dense-map / reduced-motion walkthroughs — `?probe` / `&selftest`.

### Future Consideration (v2+)

- [ ] CI-browser automation — deferred; project runs local verification.

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Node suite + UI invariants gate | HIGH | LOW | P1 |
| Browser boot matrix (3 profiles) | HIGH | MEDIUM | P1 |
| Firebase/stale-version grep guard | MEDIUM | LOW | P2 |
| Deferred feature walkthroughs | MEDIUM | MEDIUM | P2 |
| Mobile FPS / dense-map / reduced-motion | MEDIUM | MEDIUM | P3 |
| Worker/cache activation evidence | LOW | MEDIUM | P3 |

## Competitor Feature Analysis

| Feature | Competitor A | Competitor B | Our Approach |
|---------|--------------|--------------|--------------|
| Live-browser evidence matrix | Manual QA | Automated cloud browser farm | Local `verify_matrix.py` with real Chrome; no cloud dependency. |
| Offline-first persistence | Cloud sync required | Hybrid cloud+local | localStorage + PWA (canonical, Firebase removed). |

## Sources

- `AGENTS.md` — Verification section (Node suite, UI invariants, browser boot matrix).
- `tools/verify_matrix.py` — matrix implementation.
- `.planning/MILESTONES.md` v13.0 — deferred evidence debt (EVD-01 journey rows, feature walkthroughs).

---
*Feature research for: browser-evidence & verification*
*Researched: 2026-10-23*
