#!/usr/bin/env bash
# Start Django and React together. Ctrl+C stops both.
# Usage: ./dev.sh            (Django on 8000)
#        BACKEND_PORT=8001 ./dev.sh
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
exec "$ROOT/scripts/run.sh"
