# Stack

## Runtime & Language

- **Language:** Vanilla JavaScript (ES6+), no TypeScript, no build step, no bundler
- **Renderer:** HTML5 Canvas 2D (immediate mode), logical coordinates ~400×720 with DPR-aware scaling
- **Audio:** Web Audio API
- **Persistence:** `localStorage` (canonical), service worker for PWA caching
- **Styling:** CSS (`styles/game.css`)
- **Package manager:** None — no `package.json`, no npm dependencies, no `node_modules`

## Script Loading

- **Pattern:** Classic synchronous `<script src>` tags in `index.html`
- **Contract:** Script order and global namespace conventions are runtime contracts
- **No modules:** No `defer`, `async`, `type="module"`, or ES module reordering
- **Boot sequence:** Engine → Data → Systems → UI → Scenes → Boot (main.js), each group tracked by `__mythikaLoadTracker`
- **Probe instrumentation:** `__mythikaProbeGroup()` and `__mythikaProbeScriptResources()` for `?probe` query-param performance readings

## Global Namespace

A single implicit global namespace is shared across all scripts:

| Global | Purpose |
|--------|---------|
| `G` | Game state, rAF loop, `gScene`, `Fade`, error recovery, timing (owned by `src/engine/game.js`) |
| `R` | Renderer — colors, fonts, radius, primitives, animations (owned by `src/engine/renderer.js`) |
| `UI` | Immediate-mode UI components (button, panel, modal, etc.) |
| `Scene` | Scene management helpers |
| `Input` | Input handling |
| `Audio` | Audio playback |
| `Notify` | Toast/notification system |
| `Fade` | Scene transition fade overlay |
| `Combat` | Combat logic |
| `Progression` | Progression/XP systems |
| `SaveSystem` | Save/load persistence |

## Third-Party Dependencies

None. Zero npm packages, zero CDN scripts, zero external libraries. The entire game is self-contained in `src/`.
