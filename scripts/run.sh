#!/usr/bin/env bash
# Run Django and React together for local development. Ctrl+C stops both.
# Usage: ./scripts/run.sh                    (Django on 8000)
#        BACKEND_PORT=8001 ./scripts/run.sh  (if 8000 is taken)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${BACKEND_PORT:-8000}"

[ -d "$ROOT/backend/.venv" ] || { echo "Run ./scripts/setup.sh first."; exit 1; }

if ! command -v npm >/dev/null 2>&1; then
  echo "Node.js and npm are required to run the frontend. Install them, then run ./scripts/setup.sh."
  echo "On a hosted Django server, use its configured web app instead of this local development script."
  exit 1
fi

if [ ! -x "$ROOT/frontend/node_modules/.bin/vite" ]; then
  echo "Frontend dependencies are missing. Run (cd frontend && npm install), then try again."
  exit 1
fi

if ! "$ROOT/backend/.venv/bin/python" - "$PORT" <<'PY'
import socket
import sys

try:
    port = int(sys.argv[1])
except ValueError:
    print(f"Invalid BACKEND_PORT: {sys.argv[1]!r} (expected a port number).")
    sys.exit(2)

with socket.socket() as sock:
    sock.settimeout(0.3)
    if sock.connect_ex(("127.0.0.1", port)) == 0:
        print(f"Backend port {port} is already in use. Try BACKEND_PORT={port + 1} ./scripts/run.sh.")
        sys.exit(1)
PY
then
  exit 1
fi

(cd "$ROOT/backend" && .venv/bin/python manage.py runserver "$PORT") &
DJANGO=$!
trap 'kill $DJANGO 2>/dev/null' EXIT
echo "Site: http://localhost:5173   Admin: http://localhost:5173/admin/"
cd "$ROOT/frontend" && BACKEND_URL="http://127.0.0.1:$PORT" npm run dev
