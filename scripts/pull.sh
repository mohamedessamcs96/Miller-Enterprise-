#!/usr/bin/env bash
# Get the latest code and bring everything up to date.
# Works on your laptop and on PythonAnywhere (run it in the Bash console).
# Usage: ./scripts/pull.sh
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "==> git pull"
git pull --ff-only

echo "==> Backend: packages, database, static files"
cd backend
# Use the project's .venv if it exists, otherwise the active virtualenv (PythonAnywhere).
PY=python
[ -x .venv/bin/python ] && PY=.venv/bin/python
$PY -m pip install --quiet -r requirements.txt
$PY manage.py migrate --noinput
$PY manage.py collectstatic --noinput >/dev/null

# Frontend packages are only needed where the site is built (not on PythonAnywhere).
if [ -d "$ROOT/frontend/node_modules" ]; then
  echo "==> Frontend: packages"
  (cd "$ROOT/frontend" && npm install --no-audit --no-fund)
fi

echo
echo "Done. On PythonAnywhere, now click Reload on the Web tab."
