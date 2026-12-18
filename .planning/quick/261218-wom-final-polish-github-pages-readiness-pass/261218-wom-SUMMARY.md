# Quick 261218-wom Summary

## Per-area resolution

- **UI tokens / surfaces — fixed** (`4e78288`)
  - Normalized `feedback.js` against nested design tokens so semantic fills such as `surfaceElevated` cannot become undefined canvas colors.
  - Hardened `heroSurface.js` surface, border, accent, and elevated fallbacks; preserved `Sworn -> R.colors.success` affinity green.
  - HUD now explicitly prefers `R.colors.semantic.surface` and semantic border tokens.
  - The washed-out/blank party block was traced to flat-token reads in shared feedback rendering, not the overridden `UI.Button` constructor fill.

- **Ashram — verified fine with evidence** (`906966f`)
  - Upgrade title and effect copy are separated in the 44px action button.
  - `PROGRESSION` contains only Travel, Party, and Cultivate; Shrine/Garden/Workshop are not progression tiles.
  - Initial and return-to-Ashram captures show the menu layout without a source-level overlap change required for the listed tooltip/resource defects.

- **Region Map — fixed** (`1131a4a`)
  - Connector elbows now calculate a corridor around every intervening card and route outside the full obstacle range.
  - Header pill now uses the dark semantic obsidian surface and focus border for stronger contrast.
  - Existing requirement fitting was verified at the card width and remains ellipsis-bounded.

- **Party — fixed** (`94ce8eb`, `5df2fc9`)
  - Hero-card rendering uses separate wide text and stat-bar widths, preserving the name/class ellipsis measure while reserving a measured right gutter for HP/MP values.
  - HP/MP values are measured from the active xs font with a 44px minimum gutter, preventing residual right-edge collisions at the 393px profile.
  - Hero-card rendering uses `HeroSurface` and an explicit dark semantic overlay; the old constructor fill was confirmed dead because `btn.render` is overridden.

- **Alchemy — fixed** (`04881e7`)
  - Recipe cards increased to 96px and title/description baselines were rebalanced.

- **Cultivation — verified fine with evidence**
  - Fresh `/tmp/261218-cultivation-after.png` capture at 393x852 shows labeled dark `Attempt Breakthrough` states.
  - Source confirms enabled and disabled branches use `surfaceElevated`, with explicit labels and a 48px MagneticBtn.

- **Forge — verified fine with evidence**
  - Fresh `/tmp/261218-forge-after.png` capture at 393x852 shows labeled high-contrast upgrade actions, including `NPC Smith Upgrade` and `Back to Heroes`.
  - The former “blank bottom CTA” is the back action; it is now a labeled secondary MagneticBtn. NPC Smith and gear summary remain intact.

- **Preview tooltip — fixed and verified**
  - `PreviewTooltip` now caches and paints the computed tooltip Y coordinate. This is the causal fix for `character_create_preview.test.js` positioning; the test passes deterministically.

## Browser evidence

- Fresh headed browser context, service worker unregistered, viewport set to 393x852.
- Captures: `/tmp/261218-ashram-after.png`, `/tmp/261218-ashram-return-after.png`, `/tmp/261218-map-after.png`, `/tmp/261218-party-after.png`, `/tmp/261218-cultivation-after.png`, `/tmp/261218-alchemy.png`, `/tmp/261218-forge-after.png`, `/tmp/261218-beasts.png`.
- Browser errors: none after the final scene walk.
- `python3 tools/verify_matrix.py --budget 6000`: desktop, phone portrait, and phone landscape all passed.

## Verification

- Full suite: **1172 passed / 3 failed / 1 skipped**.
- Exact deferred failures: `beast_hearts`, `travel_map_perf`, `welcome_transition`.
- `character_create_preview` is no longer deferred; the `_computedY` fix makes it pass.
- `bash tools/check_ui_invariants.sh`: passed.
- `node --check` on every changed JavaScript file: passed.
- `git diff --check`: passed before each commit and after the worktree changes.

## Deployment and process

- Per-area commits created on `master`:
  - `4e78288 fix(ui-tokens): normalize semantic surface fallbacks`
  - `906966f fix(ashram): separate upgrade action copy`
  - `1131a4a fix(region-map): route connectors outside cards`
  - `94ce8eb fix(party): reserve right gutter for stat values`
  - `04881e7 fix(alchemy): balance recipe card spacing`
  - `5df2fc9 fix(party): reserve measured stat value gutter`
- No push performed.
- `sw.js` was not changed.
- PLAN/SUMMARY task artifacts remain uncommitted for the orchestrator.
