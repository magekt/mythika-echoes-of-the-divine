# Pitfalls Research

**Domain:** 3D rendering integration for a vanilla Canvas RPG.
**Researched:** 2026-10-23
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Canvas 2D performance bottleneck

**What goes wrong:**
Raycasting in Canvas 2D is CPU-bound. At high resolutions (640×480+), frame rate drops below 30 FPS on mid-range phones, making the game unplayable.

**Why it happens:**
Canvas 2D has no hardware acceleration. Every pixel is computed in JavaScript. Raycasting casts multiple rays per column per frame.

**How to avoid:**
- Limit internal render resolution to 320×240, upscale via CSS
- Limit field of view to 60° (narrower = fewer rays)
- Cache wall textures as ImageData
- Use `R.reducedMotion()` to skip 3D rendering when reduced motion is enabled

**Warning signs:**
- FPS drops below 30 during combat
- Frame time exceeds 33ms (30 FPS budget)
- Phone gets warm during extended play

**Phase to address:**
Phase 76 (3D rendering core) — performance must be validated early

---

### Pitfall 2: Save incompatibility with new camera state

**What goes wrong:**
Adding `G.state.camera` (x, y, angle, fov) breaks existing saves that don't have this field. `SaveSystem.hydrate()` throws or produces `undefined` values.

**Why it happens:**
Save hydration assumes all expected fields exist. New fields without defaults cause undefined access.

**How to avoid:**
- Initialize `camera` field with defaults in `SaveSystem.hydrate()`
- Handle missing `camera` field gracefully (default to spawn position)
- Test legacy saves (v15.0 saves without camera field)

**Warning signs:**
- Save load throws `TypeError: Cannot read property 'x' of undefined`
- New game starts at wrong position after loading old save

**Phase to address:**
Phase 76 (3D rendering core) — save compatibility must be tested

---

### Pitfall 3: Breaking the `index.html` script-order contract

**What goes wrong:**
Adding TinyRayCaster as an ES module or bundler dependency breaks the script-order dependency contract. `index.html` loads scripts synchronously in dependency order; ES modules change execution timing.

**Why it happens:**
Developers accustomed to modern tooling naturally reach for `npm install` and `import/export`.

**How to avoid:**
- TinyRayCaster as single-file `<script>` tag in `index.html`
- No `type="module"`, no `import/export`
- Script loads before `src/main.js` (before game boot)

**Warning signs:**
- `ReferenceError: TinyRayCaster is not defined` at boot
- Script execution order errors in console

**Phase to address:**
Phase 76 (3D rendering core) — integration point

---

### Pitfall 4: 2D UI layer broken by 3D rendering

**What goes wrong:**
3D rendering clears the Canvas or changes `ctx` state, causing UI components to render incorrectly or not at all.

**Why it happens:**
Canvas 2D context state (transform, fillStyle, globalAlpha) persists between draws. 3D rendering changes state without restoring it.

**How to avoid:**
- `ctx.save()`/`ctx.restore()` around 3D rendering
- 3D renders first, 2D UI renders after with fresh state
- UI components already expect clean state (existing pattern)

**Warning signs:**
- Buttons not visible after 3D render
- Tooltips drawn with wrong colors/opacity
- Canvas appears blank after entering 3D zone

**Phase to address:**
Phase 76 (3D rendering core) — render order must be correct

---

### Pitfall 5: Service worker serves stale 3D code

**What goes wrong:**
Service worker precaches old build; new 3D code not loaded on refresh.

**Why it happens:**
`sw.js` precaches all scripts. New `src/engine/raycaster.js` not in precache list; old version served.

**How to avoid:**
- Add new `src/engine/raycaster.js` to `sw.js` precache list
- Clear/unregister service worker before validating changed scripts (per AGENTS.md)

**Warning signs:**
- Old version served after code change
- Console shows cached resource warnings

**Phase to address:**
Phase 76 (3D rendering core) — service worker must be updated

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Hardcode 3D values in render code | Faster initial implementation | Hard to tune, hard to add new zones | Never — use data files |
| Skip service worker update | Faster deployment | Stale build served to users | Never — breaks updates |
| Use WebGL for 3D | Better performance | Breaks offline/PWA, adds bundler | Never — violates constraints |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| TinyRayCaster ↔ Canvas 2D | Drawing 3D over UI (UI hidden) | 3D renders first, 2D UI on top |
| Save state ↔ Camera position | Not saving camera position | Player loses position on reload |
| `index.html` script order | ES module `import` breaks order | Classic script tag, no modules |
| Service worker ↔ New file | New file not precached | Add to `sw.js` precache list |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| High-resolution raycasting | FPS drops below 30 on phone | Cap resolution at 320×240 | Mid-range phones |
| Uncached texture generation | Frame time increases over time | Pre-generate texture ImageData | Dense scenes |
| Full-screen redraw every frame | CPU usage constant | Only redraw when state changes | All scenes |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| None specific | — | 3D rendering is offline/local; no network surface |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| 3D motion sickness | Players feel nauseous | Fixed camera angles, reduced motion option |
| Tiny text in 3D | Unreadable on phones | Keep UI in 2D Canvas layer |
| Disorientation | Players lose track of position | Consistent starting position per zone |

## "Looks Done But Isn't" Checklist

- [ ] **Node suite:** 647/0 + 0 fail after 3D changes
- [ ] **UI invariants:** `check_ui_invariants.sh` clean
- [ ] **Browser matrix:** 3 profiles clean via `verify_matrix.py`
- [ ] **Save compatibility:** Legacy v15.0 saves load without error
- [ ] **Service worker:** `sw.js` includes new `src/engine/raycaster.js`
- [ ] **3D performance:** FPS ≥ 30 on mid-range phone
- [ ] **2D UI:** All buttons/toasts visible over 3D render

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| FPS too low on phone | LOW | Reduce render resolution, reduce FOV, skip frames |
| Save compatibility broken | MEDIUM | Restore from git, add migration, test legacy saves |
| Canvas state corruption | LOW | Add `ctx.save()`/`ctx.restore()` around 3D render |
| Service worker serves stale | MEDIUM | Clear/unregister SW, add new file to precache |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|-----------------|--------------|
| Canvas 2D performance bottleneck | Phase 76 | FPS ≥ 30 on phone test |
| Save incompatibility with camera state | Phase 76 | Legacy save loads without error |
| Breaking script-order contract | Phase 76 | `index.html` script order verified |
| 2D UI obscured by 3D render | Phase 76 | UI buttons visible over 3D |
| Service worker staleness | Phase 76 | `sw.js` includes new file |

## Sources

- `AGENTS.md` — Verification, Data and Integration Constraints
- `src/engine/game.js` — Game loop contract
- `src/engine/renderer.js` — Renderer primitive patterns
- `src/systems/save.js` — Save persistence patterns
- TinyRayCaster — https://github.com/zu1k/tiny-raycaster

---
*Pitfalls research for: 3D rendering integration*
*Researched: 2026-10-23*
