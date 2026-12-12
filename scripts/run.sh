#!/usr/bin/env bash
# Run Django and React together for local development. Ctrl+C stops both.
# Usage: ./scripts/run.sh                    (Django on 8000)
#        BACKEND_PORT=8001 ./scripts/run.sh  (if 8000 is taken)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${BACKEND_PORT:-8000}"

[ -d "$ROOT/backend/.venv" ] || { echo "Run ./scripts/setup.sh first."; exit 1; }

(cd "$ROOT/backend" && .venv/bin/python manage.py runserver "$PORT") &
DJANGO=$!
trap 'kill $DJANGO 2>/dev/null' EXIT
echo "Site: http://localhost:5173   Admin: http://localhost:5173/admin/"
cd "$ROOT/frontend" && BACKEND_URL="http://127.0.0.1:$PORT" npm run dev
