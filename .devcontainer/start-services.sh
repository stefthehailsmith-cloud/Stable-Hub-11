#!/usr/bin/env bash
set -euo pipefail

start_service() {
  local name="$1"
  local process_pattern="$2"
  shift 2

  if pgrep -f "$process_pattern" >/dev/null; then
    printf '%s is already running\n' "$name"
    return
  fi

  nohup "$@" >"/tmp/stable-hub-${name}.log" 2>&1 </dev/null &
  printf 'Started %s; log: /tmp/stable-hub-%s.log\n' "$name" "$name"
}

start_service backend 'uvicorn server:app' \
  bash -c 'cd backend && exec ../.venv/bin/uvicorn server:app --host 0.0.0.0 --port 8000'
start_service frontend '[n]pm start' \
  bash -c 'cd frontend && BROWSER=none HOST=0.0.0.0 PORT=3000 exec npm start'
