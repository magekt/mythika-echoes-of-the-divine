---
phase: 195-maphelpers-travel-map-fixes-th-2
plan: 01
type: execute
wave: 1
depends_on: []
files_modified: [src/scenes/travelMap.js]
autonomous: true
requirements: [REQ-maphelpers-worldevents, REQ-connector-culling]

must_haves:
  truths:
    - "MapHelpers.getWorldEvents delegates to WorldEvents.getForZone(zoneId) with defensive guard intact"
    - "Connector-line culling skips only when both endpoints fall outside expanded viewport margin (viewport + R.radius.l)"
    - "Realm progress panel and its roundRect border remain untouched"
    - "tools/smoke_visual_matrix.mjs default NIM_VISION_MODEL unchanged"
    - "Protected tests byte-identical: beast_hearts, travel_map_perf, welcome_transition"
    - "v26.0 locked, ROADMAP.md W006/Phase 194 untouched"
  artifacts:
    - path: "src/scenes/travelMap.js"
      provides: "Connector-line culling uses expanded viewport margin (R.radius.l)"

verification:
  - node --check on travelMap.js: PASS
  - git diff --check: PASS
  - tools/check_ui_invariants.sh: PASS
  - SMOKE_PORT=3001 ./tools/run_smoke.sh: PASS (0 console/page errors, 0 scene misses)
  - Protected tests zero diffs vs origin/master: PASS
  - Commit pushed non-force to origin/master: PASS

notes: "No changes to map_helpers.js (getWorldEvents already delegates to WorldEvents.getForZone; defensive guards at travelMap.js:320 and :1105 already exist). Connector-line culling in renderConnections now skips only when both endpoints are outside the expanded viewport margin (viewport +/- R.radius.l on all sides)."
