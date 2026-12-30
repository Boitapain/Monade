#!/usr/bin/env bash
# Build the web app, then serve it with the API on http://localhost:8000.
set -euo pipefail
cd "$(dirname "$0")/.."

[ -d apps/web/node_modules ] || npm --prefix apps/web ci
npm --prefix apps/web run build
# Local address only: nothing is reachable from the network by default.
exec uv run --project server uvicorn monade_server.main:app --host 127.0.0.1 --port 8000
