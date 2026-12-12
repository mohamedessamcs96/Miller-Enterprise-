#!/usr/bin/env bash
# One-time setup on a new machine: Python env, Node packages, .env, database.
# Usage: ./scripts/setup.sh
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "==> Backend: virtual environment and packages"
cd "$ROOT/backend"
[ -d .venv ] || python3 -m venv .venv
.venv/bin/pip install --quiet --upgrade pip
.venv/bin/pip install --quiet -r requirements.txt

if [ ! -f .env ]; then
  echo "==> Creating backend/.env from .env.example"
  cp .env.example .env
  chmod 600 .env
  SECRET="$(.venv/bin/python -c 'import secrets; print(secrets.token_urlsafe(50))')"
  sed -i.bak "s|^DJANGO_SECRET_KEY=.*|DJANGO_SECRET_KEY=$SECRET|" .env && rm -f .env.bak
  echo "    Add your GEMINI_API_KEY to backend/.env to turn on the AI answers."
fi

echo "==> Backend: database"
.venv/bin/python manage.py migrate --noinput

echo "==> Frontend: packages"
cd "$ROOT/frontend"
npm install --no-audit --no-fund

echo
echo "Done. Next:"
echo "  1. Create your admin login:  cd backend && .venv/bin/python manage.py createsuperuser"
echo "  2. Start the site:           ./scripts/run.sh"
