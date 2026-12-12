#!/usr/bin/env bash
# Start Django and React together. Ctrl+C stops both.
# Usage: ./dev.sh            (Django on 8000)
#        BACKEND_PORT=8001 ./dev.sh
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
PORT="${BACKEND_PORT:-8000}"

(cd "$ROOT/backend" && .venv/bin/python manage.py runserver "$PORT") &
DJANGO=$!
trap 'kill $DJANGO 2>/dev/null' EXIT
cd "$ROOT/frontend" && BACKEND_URL="http://127.0.0.1:$PORT" npm run dev
