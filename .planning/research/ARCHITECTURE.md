# Architecture Research

**Domain:** Live-browser verification / evidence collection for a vanilla Canvas game.
**Researched:** 2026-10-23
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    Verification Contract Layer                  │
├─────────────────────────────────────────────────────────────────┤
│  node --test   check_ui_invariants.sh   verify_matrix.py        │
│  (647/0)       (syntax + UI invariants) (3-profile browser)     │
│  └──────┬──────┘ └────────┬──────────┘ └──────────┬──────────┘
│         │                 │                       │
├─────────┴─────────────────┴───────────────────────┴─────────────┤
│                    Game Runtime (vanilla Canvas)                │
├─────────────────────────────────────────────────────────────────┤
│  index.html  src/main.js  src/engine/game.js  src/systems/*     │
│  (script order) (boot)    (G, rAF, gScene)  (save, combat, …)   │
│  └──────────┬─────────────┬─────────────────┬──────────────────┘
│             │             │                 │
└─────────────┴─────────────┴─────────────────┴───────────────────┘
│  localStorage / PWA (sole persistence; Firebase fully removed)  │
└─────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| `node --test` | Contract-level unit/integration tests | Built-in Node test runner; `tests/*.test.js`. |
| `check_ui_invariants.sh` | Source syntax + UI script-loading invariants | Pre-browser gate; all-source syntax check. |
| `verify_matrix.py` | Real-browser boot matrix (desktop/phone/phone-land) | Chrome-family via `MYTHIKA_CHROME`; `--budget 6000`. |
| `src/engine/game.js` | `G`, rAF loop, `gScene`, `Fade`, error recovery, global timing | Owns boot; must load before interaction. |
| `src/systems/save.js` | Save persistence, migrations, legacy normalization | Sole persistence owner (localStorage). |
| `src/ui/*` | Reusable immediate-mode Canvas components | `R.colors`, `R.fonts`, `R.radius`; `R.reducedMotion()`. |

## Recommended Project Structure

```
.planning/
├── research/           # STACK.md, FEATURES.md, ARCHITECTURE.md, PITFALLS.md, SUMMARY.md
├── REQUIREMENTS.md     # v14.0 scoped requirements (REQ-IDs)
├── ROADMAP.md          # v14.0 phased execution plan (continues at Phase 72)
├── STATE.md            # milestone v14.0, status: planning
└── PROJECT.md          # current milestone + target features
tools/
├── verify_matrix.py    # browser boot matrix
└── check_ui_invariants.sh  # UI invariants gate
tests/
└── *.test.js           # Node suite (647/0 baseline)
```

### Structure Rationale

- `.planning/research/:** Evidence baseline consumed by requirements + roadmap.
- `tools/verify_matrix.py:` Single source of truth for the 3-profile browser contract; no per-milestone duplication.
- `tests/*.test.js:` Node suite is the contract gate; browser evidence only runs after suite is green.

## Architectural Patterns

### Pattern 1: Contract-First Verification

**What:** Every evidence milestone runs `node --test` → `check_ui_invariants.sh` → `verify_matrix.py` in order; a failure at any step blocks the next.

**When to use:** Before claiming any browser evidence is complete.

**Trade-offs:** Adds sequencing discipline; prevents shipping evidence on a broken boot.

### Pattern 2: Opt-In Browser Diagnostics

**What:** `?probe` (FPS/script timing) and `&selftest` (input-chain self-test) are appended to the game URL only when diagnostics are needed.

**When to use:** Mobile FPS / dense-map / reduced-motion walkthroughs.

**Trade-offs:** Keeps normal play clean (no telemetry upload, no production debug noise); diagnostics are local-only.

## Data Flow

### Evidence Flow

```
[Code change]
    ↓
[node --test tests/*.test.js]  → 647/0 required
    ↓
[tools/check_ui_invariants.sh] → clean required
    ↓
[tools/verify_matrix.py --budget 6000] → 3 profiles clean required
    ↓
[Manual feature walkthroughs] → logged as evidence
    ↓
[v14.0 milestone close: contract green]
```

### State Management

- Save state remains in `src/systems/save.js` (localStorage); verification must not mutate existing inventory/party/world branches.
- `R.reducedMotion()` respected across all walkthroughs; no per-frame allocations.

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| Single developer, local verification | `verify_matrix.py` run locally before milestone close. |
| CI-browser automation (future) | Deferred; not in v14.0 scope. |

### Scaling Priorities

1. **First bottleneck:** Real-browser availability (`MYTHIKA_CHROME`); without it, evidence is deferred residual.
2. **Second bottleneck:** Manual walkthrough coverage; prioritize deferred v4.0 feature walkthroughs.

## Anti-Patterns

### Anti-Pattern 1: Shipping browser evidence without a green Node suite

**What people do:** Run `verify_matrix.py` while `node --test` is red.

**Why it's wrong:** Browser evidence on a broken boot is meaningless; contract is invalid.

**Do this instead:** Gate browser matrix on `node --test` 647/0 + invariants clean.

### Anti-Pattern 2: Adding browser dependencies for evidence

**What people do:** Install Puppeteer/Playwright for a one-off evidence milestone.

**Why it's wrong:** Adds dependency surface and maintenance for no runtime benefit.

**Do this instead:** Use existing `verify_matrix.py` + real Chrome.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| None | — | Firebase removed; offline/localStorage only. No network calls in verification. |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `verify_matrix.py` ↔ Chrome (CDP) | Launch binary, load `http://localhost:3000`, read console/FPS | `MYTHIKA_CHROME` selects binary; service workers cleared before validation. |
| `node --test` ↔ `src/systems/*` | Import test modules, assert state | No browser required; contract gate. |

## Sources

- `AGENTS.md` — Runtime Contracts, Verification, Data and Integration Constraints.
- `tools/verify_matrix.py`, `tools/check_ui_invariants.sh`.
- `.planning/MILESTONES.md` v13.0 — deferred evidence debt.

---
*Architecture research for: browser-evidence & verification*
*Researched: 2026-10-23*
