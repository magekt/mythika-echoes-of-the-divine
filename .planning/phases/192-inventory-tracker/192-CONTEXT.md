# Phase 192: Refresh Inventory + Load-Tracker Artifacts - Context

**Gathered:** 2026-12-17
**Status:** Ready for planning
**Mode:** Infrastructure (documentation/artifact accuracy) — minimal discuss per autonomous smart-discuss

<domain>
## Phase Boundary

Correct stale codebase-inventory artifacts so documented counts match disk after phases 190–191. No behavior change; documentation + cosmetic load-tracker constants only.

</domain>

<decisions>
## Implementation Decisions

### Stale codemap counts (confirmed vs disk)
- `src/systems/codemap.md`: "12 game logic systems" → **32** (disk: 32 .js). Parenthetical list → representative ("e.g., …").
- `src/ui/codemap.md`: "7 reusable UI component modules" → **16** (disk: 16 .js). List → representative.
- `src/scenes/codemap.md`: "30 scene implementations" → **27** modules (disk: 27 .js = 24 eager + 3 lazy; includes map_helpers.js utility).
- engine/data codemaps: no count claims — leave unchanged.

### Load-tracker constants (index.html:30-38)
Post-phase-191 actuals: engine 18, data 21, systems 32, ui 16, scenes 24 eager + 3 lazy, boot 1 = **115**.
- TOTAL 114 → **115**; comment "15 ui" → "16 ui".
- cumDone: engine 18, data 38→**39**, systems 70→**71**, ui 85→**87**, scenes 109→**111**, lazy-scenes 112→**114**, boot 113→**115** (boot now reaches 100%, fixing the "~98% stall").

### OpenCode's Discretion
Wording of representative lists; exact phrasing of the scenes count. Counts must match disk exactly.

</decisions>

<code_context>
## Existing Code Insights
- Disk counts verified: engine 18, data 21, systems 32, ui 16, scenes 27, main.js 1 = 115.
- Load tracker is cosmetic (main.js removes the overlay after first frame); fixing constants makes the progress bar accurate to 100%.
</code_context>

<specifics>
## Specific Ideas
Verification: codemap counts == `find src/<dir> -name '*.js' | wc -l`; load-tracker TOTAL == 115 and boot cumDone == TOTAL; boot still clean.

</specifics>

<deferred>
## Deferred Ideas
- Phase 185 SUMMARY historical counts (111/26/29) — left as-is (historical record); audit notes the discrepancy.
</deferred>