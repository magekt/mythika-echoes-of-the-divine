# Cultivation Scene Design Specification

## Surface and users

The target surface is the Cultivation scene, used by players returning to the Ashram to convert time and prana into realm progress. The primary user need is immediate clarity: current realm status, the next meaningful action, and a safe route back to the Ashram.

## Visual direction

Editorial luxury within the existing Vedic/Ashram dark system: obsidian background, indigo elevated shells, one gold action accent, and restrained activity tones. The scene uses a quiet hero moment rather than a dense dashboard. The fixed header establishes place; the scroll flow owns information and actions.

## Layout hierarchy

1. Fixed header: `INNER PATH`, `Cultivation`, and one-line supporting copy.
2. Scrollable double-bezel information shell: hero identity, realm/stage, progress bar, prana rate, breakthrough readiness, and next-stat preview.
3. Primary action: `Meditate`, full-width magnetic control with trailing arrow.
4. Secondary action: `Attempt Breakthrough`, dark surface with gold hairline and disabled explanation through state styling.
5. Tertiary action: `Back to Ashram`, visually quieter but still 48px tall.

All vertical values follow the 8px rhythm. No fixed header element may overlap the scrollable content origin.

## Token and accessibility rules

- Surfaces use `R.colors.semantic.surface`, `surfaceElevated`, `surfaceObsidian`, and `surfaceGlass`.
- Gold is reserved for primary action, focus, progress, and meaningful status.
- Secondary copy uses `textSecondary`; disabled copy uses `textDim` only on dark surfaces.
- Interactive controls retain a minimum 48px touch target and a visible pressed/focus state.
- No component introduces raw color literals.

## States

- **Ready:** breakthrough control uses dark surface + gold border; readiness copy uses success.
- **Not ready:** same geometry, reduced emphasis, explicit reason copy, and no misleading gold fill.
- **Pressed:** controls use the shared spring press scale.
- **Reduced motion:** spring and background entrance effects snap to stable values through `R.reducedMotion()`.
- **Long copy:** prana and stat summaries wrap to two lines max; labels never collide with the action band.

## Motion notes

The background fades in once on entry to establish the scene. Magnetic controls use the shared spring physics and trailing icon movement. No continuous layout properties animate; reduced-motion users receive the same hierarchy without interpolation.
