# Phase 155: Performance Audit - Context

**Phase:** 155 — Performance Audit
**Milestone:** v23.0 — Browser Audit & Roadmap
**Depends on:** Phase 154 (Console Error Monitoring)
**Gathered:** 2026-12-09 via browser audit
**Status:** Ready for planning

<domain>
## Phase Boundary

Measure boot time, FPS probe ≥30fps on phone, reduced-motion skip behavior.

## Implementation Decisions

### Metrics to Measure
- Boot time (start-to-finish)
- FPS probe (≥30fps on phone profile)
- Reduced-motion skip behavior
- Script resource loading times

## Implementation Decisions

### Tools
- ?probe query param for real-time FPS
- verify_matrix.py --budget 6000 for browser matrix
- performance.now() for boot timing
