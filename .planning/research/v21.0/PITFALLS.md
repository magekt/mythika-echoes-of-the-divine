# Research: QA & Code Review Pitfalls (v21.0)

## Common Pitfalls

### 1. Committing Unrelated Changes
**Risk:** Unpublished commits may include work from multiple milestones.
**Mitigation:** Review `git diff --stat` before committing; stage only intended files.

### 2. Browser Verification Skipped
**Risk:** Node tests pass but browser boot fails (Chrome-specific issues, Canvas rendering).
**Mitigation:** Always run `tools/verify_matrix.py --budget 6000` before shipping.

### 3. FPS Regression
**Risk:** QA/fix changes could introduce per-frame allocation or render cost.
**Mitigation:** Run `?probe` FPS probe; verify ≥30fps on phone profile.

### 4. Stale Version Displays
**Risk:** Title or scenes showing old version numbers.
**Mitigation:** Grep for stale version displays across all scenes.

### 5. Firebase References Creep Back
**Risk:** Firebase was removed; any new code must not reintroduce it.
**Mitigation:** Grep for `firebase` in `src/`; confirm zero references.

### 6. Pushing to Wrong Branch
**Risk:** Working on `feat/v11-combat-damage-fx` but intending to push to `master`.
**Mitigation:** Confirm target branch before `git push`; user explicitly said "push to master".

### 7. Uncommitted Changes Left Behind
**Risk:** Working tree not clean after ship; lost work.
**Mitigation:** `git status` must show clean tree after commit and push.

### 8. Fixes Introduce New Bugs
**Risk:** Bug fixes can regress other systems.
**Mitigation:** Re-run full Node test suite after fixes; verify no new failures.

### 9. UI Changes Not Covering All Previous Updates
**Risk:** UI changes for loading overlay may not cover all previous updates (touch targets, reduced motion).
**Mitigation:** Review all UI-related changes across v18.0/v19.0/v20.0 phases; ensure consistency.

### 10. Pace Recommendation Not Actionable
**Risk:** Recommendation is too vague to implement.
**Mitigation:** Provide specific, prioritized action items with time estimates.
