#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if ! command -v npm >/dev/null 2>&1; then
  echo "error: npm not found. Install Node.js 20+ from https://nodejs.org"
  echo "       (or: brew install node  /  nvm install 20 && nvm use 20)"
  exit 1
fi

echo "==> npm install (all workspaces + postinstall Prisma generate)"
npm install

if command -v docker >/dev/null 2>&1; then
  echo "==> docker compose pull (Postgres + Redis images)"
  docker compose pull
else
  echo "warning: docker not on PATH; skipped image pull. Install Docker Desktop if you need databases."
fi

echo "==> done. Next: cp .env.example .env (and copies per README), then docker compose up -d && npm run db:push && npm run dev"
