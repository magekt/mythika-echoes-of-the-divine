---
status: incomplete
---

# UI palette and layout pass

## Surface and users
The target is the mobile-first Ashram management surface, with supporting compact hero and cultivation detail components. It serves players checking resources, progressing the Ashram, and choosing the next activity on a narrow touch viewport; desktop and landscape layouts remain supported.

## Design specification
- **Hierarchy:** fixed identity/stats/resource header; then progression control, section headers, and a readable 3-column activity grid.
- **Palette:** obsidian/deep indigo surfaces, saffron/gold progression accent, muted jade/slate-indigo activity and secondary information.
- **Spacing:** preserve the 8px rhythm and reserve distinct bands for resources, zone, journey, rate summary, and scroll content.
- **Cards:** retain PremiumShell/double-bezel treatment for major panels; use hairlines and inset highlights instead of bright blue fills.
- **States:** active, pressed, available, locked, disabled, and reduced-motion states stay legible through contrast, not motion alone.
- **Accessibility:** retain 48px touch targets and keep content clear of fixed chrome.

## Implementation checkpoints
1. Normalize design-token priority for compact hero surfaces.
2. Replace clashing cobalt accents with semantic slate/jade aliases.
3. Separate Ashram fixed bands and move the progression tree after menu sections.
4. Tighten cultivation hero-to-realm spacing and preserve CTA contrast.
5. Run focused syntax, tests, UI invariants, and diff checks.
