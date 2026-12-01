# Research — Pitfalls for Deferred Evidence Walkthroughs (v17.5)

## Common Mistakes When Adding These Features

### 1. Canvas game has no DOM buttons
`verify_matrix.py` boots Chrome but Canvas 2D renders everything to a `<canvas>` element. There are no `<button>` elements to click. Walkthrough scripts must simulate input via:
- Canvas coordinate injection (synthetic MouseEvent at canvas x/y)
- Or direct G.state manipulation (bypasses UI but verifies state transitions)

**Prevention:** Do not attempt `document.querySelector('button')` — will always fail. Use canvas coordinate math or direct state manipulation.

### 2. ?probe gate is regex-sensitive
`index.html` uses `/[?&]probe(?:&|$)/` — probe must appear bare or at end of query string. `?probe=1` does NOT match.

**Prevention:** Always use `?probe` bare or `?x=1&probe` trailing, never `?probe=1`.

### 3. Headless Chrome timing
Boot beacon `[Mythika] booted dpr=` is emitted asynchronously by `gInit()`. Verification must wait for beacon before asserting state.

**Prevention:** verify_matrix.py already handles this with retry/grep loop. Walkthrough extensions must follow same pattern.

### 4. Canvas coordinate space vs CSS coordinate space
Canvas rendering uses logical coordinates (~400×720) with DPR-aware scaling. Walkthrough clicks must account for devicePixelRatio and viewport scaling.

**Prevention:** Use `G.W`/`G.H` logical coordinates; verify_matrix.py profiles define DPR. Scale click coordinates by DPR when dispatching events.

### 5. Console capture is profile-specific
Each Chrome profile (desktop, phone, phone-land) may produce different console output due to viewport-specific rendering paths.

**Prevention:** Capture console per-profile; do not assume identical output across desktop/phone/phone-land.

## Integration Pitfalls
- Canvas coordinate math errors: coordinates must account for DPR and viewport scaling
- Missing boot beacon wait: walkthrough script may execute before gInit() completes
- Profile-specific console differences: do not assume identical console output across desktop/phone/phone-land
