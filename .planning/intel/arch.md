# Architecture Decisions

Vanilla JS + Canvas 2D + localStorage + PWA; no framework/bundler/backend. Incremental improvement beats rewrite; offline mobile-first.

index.html sync script order + classic globals as runtime contract. Deterministic boot; reorder/defer/async banned.

Systems own mutations; data declarative; scenes present; UI factories presentation-only. Single authority, no backdoor rewards.

Migrate via compatibility facades, not rewrites. Cannot break mid-milestone globals. Examples: Navigation.go+gScene wrapper, Scene.create auto-wrap, read-only selectors.

Navigation facade: canonical routes + legacy wrapper. REQ-030 modular seams with legacy callers intact.

Lifecycle guards + Scene.create auto-wrap. REQ-031 throw-safe enter, leak-free scenes.

Diagnostics opt-in behind Settings debug toggle (?probe/&selftest). REQ-033/034 evidence without production noise; local only.

Remove deprecated code only with runtime evidence. Script order + indirect globals evade static search.

Feedback presentation-owned, mutation-free, global drain in loop. Toasts must never duplicate authoritative rewards.

Canvas-first: R.Backgrounds semantic slots + UI.HeroSurface read-only VM. Art can evolve without touching gameplay authority.

Single-authority companions: BondSystem+BeastBond, shared exactly-once ledger, combat clones only, no new zone IDs. v4 depth without forking heroes/beasts/saves.

SaveSystem.migrate healing chain preserves unrelated state, fails safe. affinity/linger/combo/gifts/beastBond save-compatible.

Local deterministic world events; Firebase optional offline-safe. PWA/offline constraints, no server authority.

Classic-script globals with selective module.exports (BondSystem, WorldState, ZONES). Gradual boundary exposure without converting the whole app to modules.
