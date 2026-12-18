---
slug: loader-dismiss-party-crash
status: complete
created: 2026-12-18
---

# Quick Task: Loader Dismiss Retry + Party-Scene `global` Crash + Tooltip Guards

## Objective
Fix the live 393x852 (dpr=3) bugs surfaced by the user's screenshot + console, and the latent tooltip-iteration risk:

1. Commit/push the uncommitted `characterCreate` `_skillCardTooltips` guard; check `_signalPreviewTooltips` (update + render) for the same non-iterable risk.
2. Fix the stranded `Loading... 0%` overlay — replace the one-shot `G.frameCount === 1 && Input._ready` hide gate with a retry-until-ready guard so it cannot strand over `characterCreate` or `party`.
3. Answer the parse-window question: keep a minimal pre-mount placeholder until `LoadingOverlay` is active, wire `LoadingOverlay.setProgress()`, and retire the legacy `~98%` bar in `index.html` only if safe without breaking boot.
4. Run `node --test tests/*.test.js` (keep the 5 deferred failures), push to `master`, ensure `python3 -m http.server 3000` is up for the manual check.

## Constraints
- STRICT STOP: do NOT run `/gsd-audit-milestone` or `/gsd-complete-milestone v26.0`.
- Do NOT mutate unrelated test assertions; keep the 5 deferred failures untouched.