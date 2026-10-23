# Pitfalls Research

**Domain:** Live-browser verification / evidence collection for a vanilla Canvas game.
**Researched:** 2026-10-23
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Stale service worker caches boot state

**What goes wrong:**
An old service worker serves a cached build that still references Firebase or a stale version number, so the browser matrix reports false positives/negatives.

**Why it happens:**
`sw.js` precache is long-lived; AGENTS.md requires clearing/unregistering the service worker before validating changed scripts.

**How to avoid:**
Clear or unregister the service worker before running `verify_matrix.py`; confirm the loaded build is current.

**Warning signs:**
Console shows cached resources from a previous build; version number still `v1.0` after audit.

**Phase to address:**
Phase 72 (Browser matrix setup) — before first matrix run.

---

### Pitfall 2: Running browser evidence on a red Node suite

**What goes wrong:**
`verify_matrix.py` passes but `node --test` is red, so the contract is invalid and evidence is meaningless.

**Why it happens:**
Teams treat browser matrix as a standalone check rather than the final step in a gated sequence.

**How to avoid:**
Gate browser matrix on `node --test tests/*.test.js` (647/0) + `check_ui_invariants.sh` clean. Never skip the gate.

**Warning signs:**
Any test failure or invariant violation before `verify_matrix.py` runs.

**Phase to address:**
Phase 71 (Contract gate) — prerequisite for all browser work.

---

### Pitfall 3: No real Chrome available for `MYTHIKA_CHROME`

**What goes wrong:**
`verify_matrix.py` cannot launch a browser; evidence is deferred and the milestone can't close on contract.

**Why it happens:**
No Chrome/Chromium/Edge binary installed, or `MYTHIKA_CHROME` not pointing at it.

**How to avoid:**
Confirm a Chrome-family binary exists and set `MYTHIKA_CHROME` before scheduling matrix work; budget 6000ms per `verify_matrix.py`.

**Warning signs:**
`verify_matrix.py` errors on browser launch; `--budget` exceeded without profiles completing.

**Phase to address:**
Phase 72 (Browser matrix setup).

---

### Pitfall 4: Walkthroughs mutate save state

**What goes wrong:**
Manual feature walkthroughs (affinity, gifts, beasts) write to localStorage, corrupting the save-compatibility baseline.

**Why it happens:**
Walkthroughs exercise canonical save-mutation APIs; without a fresh/cleared save, state drifts.

**How to avoid:**
Run walkthroughs against a known-clean save fixture; reset localStorage between walkthroughs; never commit mutated saves.

**Warning signs:**
Save file grows unexpectedly; legacy migration re-runs on a fresh profile.

**Phase to address:**
Phase 74 (Feature walkthroughs).

---

### Pitfall 5: Reduced-motion / FPS claims without `?probe` data

**What goes wrong:**
Mobile FPS / dense-map / reduced-motion walkthroughs are reported anecdotally without `?probe` or `&selftest` measurements.

**Why it happens:**
"No visible stutter" is subjective and not contract-grade evidence.

**How to avoid:**
Capture `?probe` FPS/script timing and `&selftest` input-chain self-test output for each walkthrough; log numbers.

**Warning signs:**
Walkthrough evidence contains no timing/FPS values.

**Phase to address:**
Phase 75 (Mobile FPS / dense-map / reduced-motion).

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Defer browser evidence to next milestone | Ships milestone faster | Evidence debt compounds (already spans v2/v3/v13) | Never for a verification milestone; only with accepted-residual record. |
| Skip `check_ui_invariants.sh` | Saves a few minutes | Syntax/script-loading bugs reach browser matrix | Never — invariants gate is required before browser work. |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Chrome launch (`MYTHIKA_CHROME`) | Relying on default system Chrome that may not exist | Explicitly set `MYTHIKA_CHROME` to a verified Chrome/Chromium/Edge binary. |
| Service worker validation | Validating while old SW controls the page | Clear/unregister SW before each validation run. |
| Save mutation during walkthroughs | Writing to the player's real localStorage | Use a clean save fixture; reset between walkthroughs. |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Unbounded per-frame allocation in walkthroughs | FPS drops on dense-map states | Use `R.reducedMotion()`, pre-allocated buffers (damage floaters, element bursts) | Mid-range phones; dense-map states. |
| Service worker caching old assets | Version staleness persists across refreshes | Clear/unregister SW before validation | Every build change. |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Re-introducing Firebase config/secrets | Cloud dependency reintroduced; offline contract broken | Grep-clean for Firebase after every change; `firebase-config.js` remains gitignored. |
| Committing mutated localStorage saves | Save-compatibility regression | Never commit save files; reset fixture between walkthroughs. |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Reporting "feels smooth" without `?probe` | No contract-grade performance evidence | Capture FPS/timing via `?probe`; `&selftest` for input chain. |
| Skipping reduced-motion check | Motion-sensitive users untested | Run each walkthrough with `R.reducedMotion()` on and off. |

## "Looks Done But Isn't" Checklist

- [ ] **Node suite:** 647/0, 0 fail — verify before browser matrix.
- [ ] **UI invariants:** `check_ui_invariants.sh` clean — syntax + script loading.
- [ ] **Browser matrix:** all 3 profiles (desktop, phone, phone-land) clean via `verify_matrix.py --budget 6000`.
- [ ] **Firebase/stale-version grep:** clean — no Firebase references, no `v1.0` version displays.
- [ ] **Service worker:** cleared/unregistered before validation — no stale cache.
- [ ] **Walkthrough evidence:** logged with `?probe`/`&selftest` numbers, not anecdote.
- [ ] **Save state:** clean fixture; no mutated localStorage committed.

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Stale SW serves old build | LOW | Unregister SW, hard-refresh, re-run matrix. |
| Red Node suite blocks matrix | MEDIUM | Fix failing tests/invariants, re-run gate, then matrix. |
| No Chrome binary available | HIGH | Install Chrome/Chromium/Edge, set `MYTHIKA_CHROME`, or defer evidence as accepted residual. |
| Mutated save state | MEDIUM | Restore clean save fixture, re-run affected walkthroughs. |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Stale service worker | Phase 72 | SW cleared/unregistered; matrix reports current build. |
| Red Node suite before matrix | Phase 71 | `node --test` 647/0 + invariants clean before matrix. |
| No Chrome for `MYTHIKA_CHROME` | Phase 72 | Binary verified; `--budget 6000` profiles complete. |
| Save mutation during walkthroughs | Phase 74 | Clean fixture; localStorage reset between walkthroughs. |
| Anecdotal FPS/reduced-motion claims | Phase 75 | `?probe` and `&selftest` numbers logged per walkthrough. |

## Sources

- `AGENTS.md` — Verification, Service-worker, Data and Integration Constraints sections.
- `tools/verify_matrix.py`, `tools/check_ui_invariants.sh`.
- `.planning/MILESTONES.md` v13.0 — accepted residual evidence debt precedent.

---
*Pitfalls research for: browser-evidence & verification*
*Researched: 2026-10-23*
