# Research: QA & Ship Pitfalls (v18.0)

## Common Pitfalls

### 1. Committing Unrelated Changes
**Risk:** The 162 unpublished commits may include work from multiple milestones. Committing everything at once could mix unrelated changes.
**Mitigation:** Review `git diff --stat` before committing; ensure only intended files are staged.

### 2. Browser Verification Skipped
**Risk:** Node tests pass but browser boot fails (Chrome-specific issues, service worker, Canvas rendering).
**Mitigation:** Always run `tools/verify_matrix.py --budget 6000` before shipping; check all 3 profiles.

### 3. FPS Regression
**Risk:** QA changes could introduce per-frame allocation or render cost.
**Mitigation:** Run `?probe` FPS probe; verify ≥30fps on phone profile; confirm 60fps baseline holds.

### 4. Stale Version Displays
**Risk:** Title or scenes showing `v1.0` instead of current version.
**Mitigation:** Grep for `v1.0` across all scenes; confirm no stale version displays (was fixed in v13.0 but re-verify).

### 5. Firebase References Creep Back
**Risk:** Firebase was removed in v13.0; any new code must not reintroduce it.
**Mitigation:** Grep for `firebase` in `src/`; confirm zero references.

### 6. Pushing to Wrong Branch
**Risk:** Working on `feat/v11-combat-damage-fx` but intending to push to `master`.
**Mitigation:** Confirm target branch before `git push`; user explicitly said "push to master".

### 7. Uncommitted Changes Left Behind
**Risk:** Working tree not clean after ship; lost work.
**Mitigation:** `git status` must show clean tree after commit and push.
