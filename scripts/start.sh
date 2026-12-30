#!/usr/bin/env bash
# Build the web app, then serve it with the API on http://localhost:8000.
set -euo pipefail
cd "$(dirname "$0")/.."

[ -d apps/web/node_modules ] || npm --prefix apps/web ci
npm --prefix apps/web run build
# The model settings come from .env. Without that file, the app runs in demo mode.
env_file=()
[ -f .env ] && env_file=(--env-file .env)
# Local address only: nothing is reachable from the network by default.
exec uv run ${env_file[@]+"${env_file[@]}"} --project server uvicorn monade_server.main:app --host 127.0.0.1 --port 8000
