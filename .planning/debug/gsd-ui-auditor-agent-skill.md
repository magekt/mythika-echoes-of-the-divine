---
status: root_cause_found
trigger: "gsd-ui-auditor agent skill isn't available through OpenCode's skill tool, and gsd-sdk auto doesn't run on OpenCode runtime"
created: 2026-12-09
updated: 2026-12-09
diagnose_only: false
---

# Debug Session: gsd-ui-auditor-agent-skill

## Symptoms

- Expected: gsd-sdk auto should run autonomous lifecycle on OpenCode runtime; gsd-ui-auditor agent skill should be available through OpenCode's skill tool
- Actual: gsd-sdk auto rejects non-Claude runtimes ("gsd-sdk auto currently supports the Claude runtime only"); gsd-ui-auditor skill not available through OpenCode skill tool
- Errors: Runtime rejection + skill unavailable
- Timeline: Unknown / not sure when started
- Reproduction: Run gsd-sdk auto on OpenCode; attempt to spawn gsd-ui-auditor via skill()

## Current Focus

- hypothesis: gsd-sdk auto has a hardcoded runtime check requiring Claude; gsd-ui-auditor may not be registered in OpenCode-compatible skill registry
- test: Inspect gsd-sdk source for runtime checks; check skill registration mechanism; look for OpenCode-compatible alternatives
- expecting: Identify root cause of both issues; determine if workaround exists (manual audit execution, config changes, or alternative command paths)
- next_action: gather initial evidence (inspect gsd-sdk auto runtime check; inspect skill registration)

## Evidence

- timestamp: 2026-12-09
  observation: gsd-sdk auto emits fatal error: "gsd-sdk auto currently supports the Claude runtime only (detected runtime=opencode via GSD_RUNTIME=opencode). Autonomous terminal runs through the Claude Agent SDK; non-Claude runtimes must drive GSD via the in-session slash commands"
  source: user session report
- timestamp: 2026-12-09
  observation: gsd-ui-auditor skill not found in OpenCode's available skills list; manual UI-REVIEW.md was created instead
  source: ui-review workflow execution

## Investigation Results

### Issue 1 — gsd-sdk auto rejects OpenCode runtime
- Checked: `sdk/src/runtime-gate.ts` (assertRuntimeSupportsAutoMode), `sdk/src/query/helpers.ts` (detectRuntime), `sdk/src/model-catalog.ts` (SUPPORTED_RUNTIMES).
- Root cause: `assertRuntimeSupportsAutoMode()` (runtime-gate.ts:27-51) throws whenever `detectRuntime()` returns anything other than `'claude'`. `detectRuntime()` precedence is `GSD_RUNTIME` env > `config.runtime` > `'claude'`. With `GSD_RUNTIME=opencode` set and `'opencode'` present in SUPPORTED_RUNTIMES (model-catalog.json), detectRuntime returns `'opencode'`, so the gate throws: "gsd-sdk auto currently supports the Claude runtime only (detected runtime=opencode via GSD_RUNTIME=opencode)..."
- By design (issue #2832): the autonomous orchestrator drives plan execution through `@anthropic-ai/claude-agent-sdk` and has no OpenCode/Codex/Gemini dispatcher yet; non-Claude runtimes must use in-session slash commands.
- Regression test exists: `sdk/src/runtime-gate.test.ts:59-60` asserts `assertRuntimeSupportsAutoMode({ runtime: 'opencode' })` throws.

### Issue 2 — gsd-ui-auditor agent skill not available through OpenCode's skill tool
- Checked: `~/.config/opencode/skills/` directory listing; `sdk/src/query/skills.ts` (agentSkills query handler); project `.agents/gsd-ui-auditor.md`.
- Root cause: OpenCode discovers skills by scanning `~/.config/opencode/skills/`. No `gsd-ui-auditor` skill directory exists there (glob confirmed). The gsd-ui-auditor exists only as a project-local agent definition at `.agents/gsd-ui-auditor.md` (not an OpenCode-installable SKILL.md skill in the global skills dir). The `skill()` tool only lists skills from that global dir, so gsd-ui-auditor never appears.
- The SDK `agentSkills` query reads `config.agent_skills[agentType]` from `.planning/config.json`, but no `.planning/config.json` exists in the project, so even the SDK path resolves to empty.

### Issue 3 — Workarounds
1. Manual audit execution: Already done. Project-local agent `.agents/gsd-ui-auditor.md` contains the full 6-pillar audit methodology; `UI-REVIEW.md` was produced manually at `.planning/phases/146-final-ui-qa/146-UI-REVIEW.md` (reviewer: "gsd-ui-auditor (manual audit — agent skill unavailable on OpenCode runtime)", overall 23/24).
2. Config change: Unset `GSD_RUNTIME` and add `runtime: "claude"` to `.planning/config.json` (per the error message) to run `gsd-sdk auto` on Claude. No `.planning/config.json` currently exists in the project.
3. Alternative command paths: Use in-session GSD slash commands (`/gsd-discuss-phase`, `/gsd-plan-phase`, `/gsd-execute-phase`) instead of `gsd-sdk auto`; use the `/gsd-ui-review` command (`~/.config/opencode/commands/gsd/gsd-ui-review.md`) instead of the `gsd-ui-auditor` skill.

## Resolution

- root_cause: Two distinct root causes: (1) gsd-sdk auto's runtime gate in sdk/src/runtime-gate.ts rejects any non-Claude runtime because detectRuntime() returns 'opencode' from GSD_RUNTIME=opencode and the autonomous orchestrator has no OpenCode dispatcher (issue #2832); (2) gsd-ui-auditor is not installed as an OpenCode skill — no gsd-ui-auditor directory exists under ~/.config/opencode/skills/, only a project-local agent at .agents/gsd-ui-auditor.md, so OpenCode's skill() tool cannot list it.
- fix: not applied (diagnose_only / find_root_cause_only). Workarounds identified: manual audit via .agents/gsd-ui-auditor.md (already produced UI-REVIEW.md 23/24); unset GSD_RUNTIME + runtime:claude in .planning/config.json to run gsd-sdk auto on Claude; use /gsd-ui-review slash command and in-session slash commands instead of gsd-sdk auto / skill tool.
