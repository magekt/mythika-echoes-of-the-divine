# Stack Research

**Domain:** Live-browser verification / evidence collection for a vanilla JavaScript, immediate-mode Canvas 2D game (Mythika: Echoes of the Divine).
**Researched:** 2026-10-23
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Node.js | 20+ | Test runner (`node --test`) and local dev server (`python3 -m http.server`) | Already the project's verified runtime; no new runtime needed for evidence collection. |
| Chrome/Chromium/Edge | Stable | Live-browser boot matrix (`tools/verify_matrix.py`) | AGENTS.md contracts require real browser verification; Chrome-family exposes CDP for diagnostics. |
| Puppeteer/Playwright (optional) | Latest | Programmatic browser control for evidence capture | Only if automating the boot matrix beyond `verify_matrix.py`; not currently a dependency. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| None new | — | — | This milestone adds no runtime dependencies; evidence is gathered with existing `node --test`, `check_ui_invariants.sh`, and `verify_matrix.py`. |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| `tools/verify_matrix.py` | Browser boot matrix (desktop, phone, phone-land) | REQUIRED for v14.0 evidence; runs Chrome/Family via `MYTHIKA_CHROME`. |
| `tools/check_ui_invariants.sh` | Source syntax + UI script-loading invariants | Pre-commit gate before browser verification. |
| `node --test tests/*.test.js` | Full Node suite | Contract-level green gate (647/0 baseline). |
| `?probe` / `&selftest` | Boot diagnostics and input-chain self-test | Opt-in browser diagnostics appended to game URL. |

## Installation

```bash
# No new dependencies to install. Verify the existing toolchain:
python3 --version
node --version
which chromium google-chrome msedge  # one required for verify_matrix.py
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| `tools/verify_matrix.py` (real Chrome) | Headless-only Lighthouse CI | When you need lab metrics without real-browser render fidelity; not a substitute for the contract's real-browser matrix. |
| `node --test` (built-in) | Vitest/Jest | Only if the project migrates off Node's built-in test runner; current contract uses `node --test`. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Firebase / cloud-save | Removed in v13.0; offline/localStorage is canonical | localStorage + PWA (already sole persistence). |
| Frontend framework / bundler / ES modules | Breaks `index.html` script-order contract and `src/main.js` boot | Vanilla JS, immediate-mode Canvas, global namespace conventions. |
| New runtime test framework | Adds dependency surface for an evidence-only milestone | `node --test` (already green at 647/0). |

## Stack Patterns by Variant

**If Chrome is unavailable at `MYTHIKA_CHROME`:**
- Use any Chrome/Chromium/Edge binary and point `MYTHIKA_CHROME` at it.
- Do not substitute Firefox/Safari — the matrix contract is Chrome-family specific.

**If real browser cannot launch:**
- Run `node --test tests/*.test.js` and `tools/check_ui_invariants.sh` as the contract gate; mark browser evidence as deferred residual (accepted per v13.0 precedent).

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| `node --test` | Node 20+ | Built-in; matches AGENTS.md verification command. |
| `verify_matrix.py` | Python 3 + Chrome-family | `MYTHIKA_CHROME` selects binary; `--budget 6000` time budget. |

## Sources

- `AGENTS.md` (repo root) — Runtime Contracts and Verification sections.
- `tools/verify_matrix.py` — Browser boot matrix implementation.

---
*Stack research for: browser-evidence & verification*
*Researched: 2026-10-23*
