---
status: complete
---

# 261218-v8w Summary

## Implemented

- Ashram: moved scroll content below the fixed rate panel, spread the progression tree vertically, sized content from the actual tree bottom, and replaced the resource panel's raw overlay with a renderer token.
- Region Map: repositioned the minimap into the header-safe area, shortened connection endpoints, skipped connector segments that cross intermediate region cards, improved header contrast, and ellipsized locked-zone requirements.
- Party: restored dark elevated hero-card contrast, kept the roster on an 8px rhythm, and ellipsized long hero/class labels inside their cards.
- Alchemy: replaced pale recipe surfaces with dark semantic surfaces, constrained recipe descriptions, added an ingredient shelf, and gave the brew action a clearer 48px primary target.
- Forge: removed duplicate static-draw rendering and aligned lower action states to the dark activity/elevated hierarchy.
- Beasts: rebuilt list cards on the dark elevated/activity hierarchy, increased their information spacing, and clarified active/stat/bond labels.
- Cultivation: increased separation between hero identity and XP/status, moved activity cards down with the expanded hero surface, and switched enabled/disabled cards to dark semantic surfaces.
- HeroSurface: added bounded text fitting for compact/detail hero labels while preserving the test renderer fallback.

## Verification

- `node --check` passed for all changed scene and UI files.
- `tools/check_ui_invariants.sh` passed: 115 JavaScript files checked, all invariants passed.
- `git diff --check` passed.
- Full Node suite: 1176 tests, 1171 passed, 4 failed, 1 skipped. The four failures are the documented deferred failures: `beast_hearts`, `character_create_preview`, `travel_map_perf`, and `welcome_transition`.
- `sw.js` and test assertion logic were not changed.

## Notes

The eight source/UI files were committed in seven atomic conventional commits (`b0ef321`..`e3954fc`). Browser/manual 393x852 verification remains deferred as specified by the plan.

## Pending

- User visual verification at 393x852 (unregister the service worker / use incognito first — JS assets are cache-first under `mythika-v26`).
- `sw.js` CACHE bump `mythika-v26` → `mythika-v27` deferred to the Fixer post-verification.
- The 4 deferred Node test failures (`beast_hearts`, `character_create_preview`, `travel_map_perf`, `welcome_transition`) remain untouched.
