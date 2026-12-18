# Cultivation Scene Design Specification

## Surface and users

This is the Cultivation screen for players returning to the Ashram to convert
time and resources into realm progress. The primary user is a touch-first
player scanning status, choosing one safe next action, and understanding why a
breakthrough is unavailable.

## Visual direction

Editorial luxury over a dark indigo game surface: a quiet PP Editorial New
title, compact Geist utility copy, gold as the single action accent, and a
double-bezel panel that makes the realm read as a crafted object rather than a
generic dashboard.

## Hierarchy, states, and motion

- Fixed header: `INNER PATH`, `Cultivation`, and one short supporting line.
- Scroll flow: one PremiumShell info panel, then Meditate, Attempt Breakthrough,
  and Back to Ashram in a single vertical rhythm.
- 8px rhythm with 48px touch targets; no duplicated CTA in the fixed header.
- Ready uses gold action emphasis and green readiness status. Blocked uses a
  dark elevated surface, muted label, and explicit requirement text.
- Use existing MagneticBtn spring behavior and `R.reducedMotion()`; clamp
  anchored callouts inside the logical 400x720 canvas and maintain WCAG AA text
  contrast.
