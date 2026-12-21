#!/usr/bin/env bash
# Local visual smoke runner for Mythika.
# Starts the zero-build static server, runs the Playwright multi-DPR smoke
# matrix against it, tears the server down, and propagates the runner's
# exit code (0 = clean, 1 = smoke failures, 2 = environment error).
#
# Usage:
#   tools/run_smoke.sh                # serves repo root on 127.0.0.1:3000
#   SMOKE_PORT=3001 tools/run_smoke.sh
#   tools/run_smoke.sh --grade        # extra args pass through to the runner
#
# Requires: python3, node, playwright (+ chromium browser) resolvable from
# the repo. Install playwright once with:
#   npm i -D playwright && npx playwright install chromium
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORT="${SMOKE_PORT:-3000}"
URL="http://127.0.0.1:${PORT}"
SERVER_LOG="$(mktemp)"
SERVER_PID=""

cleanup() {
  if [ -n "$SERVER_PID" ] && kill -0 "$SERVER_PID" 2>/dev/null; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
  rm -f "$SERVER_LOG"
}
trap cleanup EXIT INT TERM

# --- preflight: check the environment before starting anything ---
command -v python3 >/dev/null 2>&1 || { echo "ERROR: python3 not found (needed for http.server)"; exit 2; }
command -v node >/dev/null 2>&1 || { echo "ERROR: node not found"; exit 2; }
if ! (cd "$REPO_ROOT" && node -e "require.resolve('playwright')" >/dev/null 2>&1); then
  echo "ERROR: playwright is not installed in this repo."
  echo "Install once with:"
  echo "  npm i -D playwright && npx playwright install chromium"
  exit 2
fi

# --- start static server (repo root is the deployable artifact) ---
( cd "$REPO_ROOT" && exec python3 -m http.server "$PORT" --bind 127.0.0.1 ) >"$SERVER_LOG" 2>&1 &
SERVER_PID=$!

# --- wait for readiness (up to ~10s) ---
ready=0
for _ in $(seq 1 20); do
  if curl -fsS -o /dev/null "$URL/index.html" 2>/dev/null; then ready=1; break; fi
  kill -0 "$SERVER_PID" 2>/dev/null || break   # server died early (port busy?)
  sleep 0.5
done
if [ "$ready" -ne 1 ]; then
  echo "ERROR: server did not become ready at $URL (is port $PORT busy?)"
  cat "$SERVER_LOG" || true
  exit 2
fi

echo "Server ready at $URL — running smoke matrix"
rc=0
node "$REPO_ROOT/tools/smoke_visual_matrix.mjs" --url "$URL" "$@" || rc=$?
exit "$rc"