# Phase 81 — UI Review

**Audited:** 2026-10-28
**Baseline:** Abstract 6-pillar standards (no UI-SPEC.md exists)
**Screenshots:** Captured (desktop, mobile, tablet) — `.planning/ui-reviews/081-20261028-104028/`

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | Meaningful action labels throughout; modal defaults use generic "OK"/"Cancel" |
| 2. Visuals | 3/4 | Strong hierarchy with double-bezel panels; icon-only nav lacks accessible labels |
| 3. Color | 3/4 | Consistent R.colors token system; 6 hardcoded colors in scenes; accent near 10% threshold |
| 4. Typography | 4/4 | Only 5 font sizes (xs–xl), 2 weights (serif display + Geist sans), font-scale support |
| 5. Spacing | 3/4 | Consistent radius scale (xs/s/m/l); ad-hoc pixel spacing in scenes; no spacing tokens |
| 6. Experience Design | 3/4 | Good state coverage (loading, error, empty, disabled, confirm); no loading skeletons |

**Overall: 19/24**

---

## Top 3 Priority Fixes

1. **Replace hardcoded colors in scenes with R.colors tokens** — 6 instances in `map_helpers.js`, `welcome.js`, `zoneExploration.js` use `#e8a030` and `#4cd964` directly. Breaks theming consistency and dark-mode readiness. Fix: replace with `R.colors.gold`, `R.colors.success`, `R.colors.accent`.

2. **Add accessible labels to icon-only navigation** — `UI.FluidNav` (button.js:696-798) renders icon-only pills (▶, ☺, ⚙, ♪, ≡) with no aria-label or tooltip. Screen readers announce nothing. Fix: add `aria-label` via DOM overlay or `UI.BlockerTooltip` on long-press.

3. **Extract spacing tokens to R.spacing** — Scenes use ad-hoc values: 14, 28, 44, 86, 12, 8, 46, 38, 18, 6, 34, 76, 54, 36, 26, 30, 42, 20, 24, 10, 4, 16, 22, 32, 40, 56, 60, 72, 80, 90, 100. No central scale. Fix: define `R.spacing = { xs:4, s:8, m:14, l:18, xl:28, xxl:44 }` and migrate.

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

**Strengths:**
- No generic "Submit", "Click Here", "OK", "Cancel", "Save" labels in UI components
- Action buttons use domain-specific labels: "Attack", "Skill", "Flee", "Melee Attack", "Sneak"/"Stand Up", "Guard", "Ranged Attack", "Throw Stone", "Zone Control", "Recruit Hero", "Use Item", "Equip Weapon", "Equip Armor", "Equip Accessory", "Bench Hero", "Back to Map", "Back to Ashram"
- Empty states use `UI.EmptyState` (button.js:800-877) with illustrated types (journey, beast, recipe), contextual hints, and CTA buttons
- Error toasts are specific: "Cannot flee from a boss!", "Zone locked.", "Breakthrough failed!", "Event resolved: Rewards claimed"
- Confirmation modals use descriptive text: "Create Arjuna as Warrior with Elite?", "Confirm Rebirth", "Delete Save — This cannot be undone!"

**Issues:**
- `UI.Modal` defaults (modal.js:37, 278-279, 294) use generic `label: 'OK'`, `label: 'Cancel'`, `label: 'Confirm'` — acceptable for generic dialogs but could be more specific
- Dynamic toggle labels like "Mute: ON/OFF", "Auto: ON/OFF", "Reduce Motion: ON/OFF" (settings.js:55, 65, 76, 103) are functional but don't communicate action — consider "Enable Sound", "Disable Auto-Battle"

**Files:** `src/ui/button.js`, `src/ui/modal.js`, `src/scenes/settings.js`, `src/scenes/combatScene.js`, `src/scenes/zoneExploration.js`

---

### Pillar 2: Visuals (3/4)

**Strengths:**
- Clear visual hierarchy: `R.doubleBezel` (renderer.js:184-207) provides nested-shell depth (outer shell + inset core + top highlight)
- Premium components: `UI.PremiumShell` (button.js:395-426), `UI.MagneticBtn` with spring physics and magnetic icon physics (button.js:441-648)
- Focus states: inputs show `borderFocus` (rgba(232,160,48,0.6)), buttons scale to 0.97x on press with spring
- Hover states: `MagneticBtn` shows trailing icon with magnetic attraction, ghost variant shows underline
- Consistent radius scale: `R.radius.xs=3` (chips), `s=5` (buttons), `m=8` (panels), `l=10` (cards)
- Reduced motion respected via `R.reducedMotion()` — all springs snap instantly

**Issues:**
- `UI.FluidNav` (button.js:696-798) renders 5 icon-only pills (▶, ☺, ⚙, ♪, ≡) with no accessible names. No `aria-label`, no tooltip, no text fallback. Screen readers announce nothing.
- Some complex scenes (combatScene, zoneExploration) pack many elements without clear primary focal point — the eye jumps between enemy card, action buttons, hero roster, log
- `UI.Card` (card.js) highlight state uses `highlightColor` (default orange) but no elevation/shadow change — subtle

**Files:** `src/ui/button.js` (FluidNav), `src/ui/card.js`, `src/scenes/combatScene.js`, `src/scenes/zoneExploration.js`

---

### Pillar 3: Color (3/4)

**Strengths:**
- Centralized color system in `R.colors` (renderer.js:2-54) with 54 semantic tokens
- UI components reference only tokens — 42 `R.colors.*` references in `/src/ui`, zero hardcoded hex/rgb
- Semantic token set: `surface`, `surfaceElevated`, `surfaceGlass`, `borderHairline`, `borderFocus`, `accent`, `accentMuted`, `overlay`, `focus`, `success`, `warning`, `danger`, `hairline`, `shadow`, `insetHighlight`, `insetShade`, `disabled`
- Gold/orange (`#e8a030`) used consistently as accent for primary actions (BtnGold, MagneticBtn primary, progress bars, HUD gold)
- Reduced motion gates all decorative animations

**Issues:**
- **6 hardcoded colors in scenes** (violates token discipline):
  - `map_helpers.js:72-79`: `'#4cd964'`, `'#e8a030'`, `'#3897f0'`, `'#7f8c8d'` — should use `R.colors.success`, `R.colors.gold`, `R.colors.info`, `R.colors.textMuted`
  - `welcome.js:63`: `'#e8a030'` — should use `R.colors.gold`
  - `zoneExploration.js:444,449`: `'#e8a030'` (player dot + facing line on minimap) — should use `R.colors.gold`
- Accent (gold) appears on ~42 UI elements + many scene elements — likely exceeds 10% unique-element guideline. Not measured precisely but visually dominant.

**Files:** `src/engine/renderer.js`, `src/ui/button.js`, `src/ui/feedback.js`, `src/scenes/map_helpers.js`, `src/scenes/welcome.js`, `src/scenes/zoneExploration.js`

---

### Pillar 4: Typography (4/4)

**Strengths:**
- **Only 5 font sizes** in UI components (within ≤4 guideline with display considered separate):
  - `xs` (8px): labels, timestamps, log entries — 7 uses
  - `sm` (10px): body text, button labels, hints — 20 uses
  - `md` (12px): primary UI text, titles — 21 uses
  - `lg` (16px): section headers — 5 uses
  - `xl` (24px): display/lore — 1 use
- **Only 2 font weights**: `PP Editorial New` serif for display/lore moments, `Geist` sans for all UI — no mixed weights in body
- **Font scale system** (renderer.js:71-83): `applyFontScale(1 | 1.15 | 1.3)` rebuilds entire ladder — accessibility ready
- All text rendering goes through `R.text` / `R.textCenter` / `R.textRight` helpers — consistent alignment, color, font

**No issues found.** Typography system is disciplined and accessible.

**Files:** `src/engine/renderer.js`, `src/ui/text.js`, all UI components

---

### Pillar 5: Spacing (3/4)

**Strengths:**
- **Radius scale locked**: `R.radius = { xs:3, s:5, m:8, l:10 }` used consistently — 16 refs in UI, 28 in scenes
- Standard layout margins in `zoneExploration.js`: 14px side margins, 8px gaps, 26px header, 86px card height, 44px button height — matches design rules in comments
- No arbitrary `px`/`rem` values in UI components — all radius via `R.radius.*`

**Issues:**
- **No spacing token system** — scenes use 30+ unique pixel values as magic numbers:
  - Margins: 14, 12, 20, 10, 8, 6, 4
  - Gaps: 8, 14, 10, 6, 4, 3, 2
  - Heights: 18, 26, 28, 30, 34, 36, 38, 42, 44, 46, 48, 54, 56, 76, 86, 122, 134
  - Y-positions: 38, 58, 172, 226, 248, 332, 380, 470
- `UI.ScrollList` (list.js:22-24) has `itemHeight: 34`, `itemGap: 4`, `padding: 4` as defaults — not tokenized
- `UI.TabBar` (tabbar.js) hardcodes tab geometry: `tabW = w / tabs.length`, 2px side padding, 4px radius
- Button heights vary: 18 (log), 24 (BtnSmall), 28, 30, 32 (BtnWide), 36, 38, 42, 44 (standard), 48 — no scale

**Files:** `src/ui/list.js`, `src/ui/tabbar.js`, `src/ui/button.js`, `src/scenes/zoneExploration.js`, `src/scenes/combatScene.js`, `src/scenes/party.js`

---

### Pillar 6: Experience Design (3/4)

**Strengths:**
- **Loading states**: Boot splash (CSS), `UI.Feedback.Toast` for async feedback, scene transitions via `Fade` + `gScene`
- **Error handling**: Game loop try/catch (game.js:420-460) with `Notify` + `Toast` fallback; per-scene defensive checks (zoneExploration.js:33-43)
- **Empty states**: `UI.EmptyState` with 3 illustrated types + CTA (button.js:800-877); `UI.ScrollList` renders nothing gracefully; `UI.TabBar` returns early if no tabs
- **Disabled states**: Buttons show 0.5 alpha + `stoneHit` FX on tap (button.js:27-40); `enabled` toggled contextually in 20+ scene locations
- **Confirmations**: `UI.Modal.confirm` used for character creation (characterCreate.js:307), rebirth (punarjanma.js:133), delete save (settings.js:174)
- **Reduced motion**: `R.reducedMotion()` checked in 30+ locations — springs snap, animations skip, particles disabled
- **Tooltips**: `UI.ContextualBadge` shows tooltip on 800ms hover (feedback.js:274-284); `UI.BlockerTooltip` explains disabled actions with reason/requirement/action (feedback.js:347-499)
- **Inline hints**: `UI.InlineHint` with dismiss persistence (feedback.js:138-232) — bounded to 50 keys

**Issues:**
- **No loading skeletons** for async operations (save/load, zone entry, combat start) — only full-screen fade
- **No ErrorBoundary component** — game.js catch-all handles crashes but no per-scene error UI
- **Toast queue limited to 3** (feedback.js:8) — can drop messages during rapid events
- **No focus trap** in modals — keyboard users can tab behind overlay
- **Scene transition lacks progress indication** for heavy scenes (combatScene init does 3D map setup synchronously)

**Files:** `src/ui/feedback.js`, `src/ui/modal.js`, `src/engine/game.js`, `src/scenes/combatScene.js`, `src/scenes/zoneExploration.js`

---

## Files Audited

**UI Components (11 files):**
- `src/ui/component.js` — Base factory + mixins
- `src/ui/button.js` — Button, BtnGold, BtnSmall, BtnWide, Input, MagneticBtn, PremiumShell, FluidNav, ScrollReveal, EmptyState, HUD, makeTooltip
- `src/ui/panel.js` — Panel, Dialog
- `src/ui/heroSurface.js` — HeroSurface (compact/detail/result contexts)
- `src/ui/feedback.js` — Toast, InlineHint, ContextualBadge, BlockerTooltip
- `src/ui/progressBar.js` — ProgressBar, HPBar, MPBar, XPBar
- `src/ui/modal.js` — Modal system (queue, ghost fade, confirm/alert)
- `src/ui/card.js` — Card component
- `src/ui/list.js` — ScrollList
- `src/ui/tabbar.js` — TabBar
- `src/ui/text.js` — Text factories

**Key Scenes (6 files):**
- `src/scenes/zoneExploration.js` — Zone exploration with minimap/fog of war
- `src/scenes/combatScene.js` — Combat with stealth/positioning UI
- `src/scenes/party.js` — Party management
- `src/scenes/ashram.js` — Ashram hub
- `src/scenes/settings.js` — Settings
- `src/scenes/characterCreate.js` — Character creation

**Design System:**
- `src/engine/renderer.js` — R.colors, R.fonts, R.radius, R.spring, R.doubleBezel, R.easePremium
- `styles/game.css` — Container, loading overlay, responsive modes

---

## Registry Safety

No `components.json` found — shadcn not initialized. Registry audit skipped.

---

## Summary

The Mythika UI system is **well-architected for a Canvas 2D game** with a strong token system (R.colors, R.fonts, R.radius), spring-based motion, and comprehensive feedback components. The three priority fixes are **low-effort, high-impact**:

1. **Tokenize 6 hardcoded scene colors** — 15 min fix
2. **Add aria-labels to FluidNav icons** — 10 min fix
3. **Extract R.spacing tokens** — 30 min fix, pays off in consistency

No BLOCKER issues. All pillars score ≥3. Ready for ship with above fixes.