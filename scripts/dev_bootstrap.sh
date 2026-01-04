#!/usr/bin/env bash
set -euo pipefail
# Minimal dev bootstrap: creates a local .venv (if missing), installs deps and prepares DB
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if [ ! -d ".venv" ]; then
  python3 -m venv .venv
  echo "Created .venv"
fi

echo "Activating .venv and installing requirements (this may take a moment)..."
. .venv/bin/activate
pip install --upgrade pip setuptools wheel
pip install -r requirements.txt

# Copy .env.example to .env if no .env exists
if [ ! -f .env ]; then
  if [ -f .env.example ]; then
    cp .env.example .env
    echo "Created .env from .env.example (update SECRET_KEY before deploying)"
  fi
fi

# Run migrations if flask-migrate available
if .venv/bin/python -c "import importlib,sys
try:
    importlib.import_module('flask_migrate')
    sys.exit(0)
except Exception:
    sys.exit(1)"; then
  echo "Running flask db upgrade (if migrations present)..."
  export FLASK_APP=run.py
  export FLASK_ENV=development
  .venv/bin/flask db upgrade || true
else
  echo "flask-migrate not installed; skipping automatic migrations."
fi

echo "Dev bootstrap complete. Start the app with: SECRET_KEY=dev_secret .venv/bin/python run.py"
