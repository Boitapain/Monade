#!/usr/bin/env bash
# Run every check. The CI runs this same script.
set -uo pipefail
cd "$(dirname "$0")/.."

check_server() (
  set -e
  cd server
  uv sync --locked --quiet
  uv run ruff format --check .
  uv run ruff check .
  uv run pytest -q
)

check_web() (
  set -e
  cd apps/web
  [ -d node_modules ] || npm ci
  npm run lint
  npm run typecheck
  npm run test
  npm run build
)

logs=$(mktemp -d)
trap 'rm -rf "$logs"' EXIT

check_server >"$logs/server" 2>&1 &
server=$!
check_web >"$logs/web" 2>&1 &
web=$!

status=0
wait "$server" || { echo "FAILED: server"; status=1; }
wait "$web" || { echo "FAILED: web"; status=1; }

echo "--- server"
cat "$logs/server"
echo "--- web"
cat "$logs/web"

[ "$status" -eq 0 ] && echo "All checks passed."
exit "$status"
