# PrintOS — MVP monorepo

AI-native **operational layer** starter: **Next.js** customer + ops UI, **NestJS** API, **PostgreSQL** (Prisma), **Redis** (compose only, wiring later).

## Layout

- `apps/web` — Next.js 15 (App Router, Tailwind, Framer Motion)
- `apps/api` — NestJS 11 (JWT auth, orders, products, dashboard, activity feed)
- `packages/database` — Prisma schema (`users`, `organizations`, `orders`, `products`, `inventory`, …)

## Prerequisites

- Node.js **20+** and npm **10+**
- Docker (for Postgres / Redis)

## Download libraries and Docker images

From the repo root (requires **npm** and **Docker** on your PATH):

```bash
cd /Users/ton.nguyen/printos
./scripts/install-all.sh
```

Or use npm scripts:

```bash
npm run deps:all
```

That runs **`npm install`** for every workspace (web, api, database, root) and **`docker compose pull`** for the Postgres and Redis images. Prisma Client is generated automatically after install via **`postinstall`**.

## Setup

```bash
cd /Users/ton.nguyen/printos
cp .env.example .env
# Copy the same DATABASE_URL into packages/database/.env for Prisma CLI
cp .env packages/database/.env
cp .env apps/api/.env
docker compose up -d
npm install
npm run db:push
npm run dev
```

- Web: [http://localhost:3000](http://localhost:3000)  
- API: [http://localhost:4000/health](http://localhost:4000/health)

Register a workspace, then use the API or Prisma Studio to add catalog SKUs before placing orders.

## Environment

See `.env.example` for `DATABASE_URL`, `AUTH_SECRET`, `WEB_ORIGIN`, and `NEXT_PUBLIC_API_URL`.

## Next slices (from your spec)

- AI preflight service (Python FastAPI) + file pipeline (Ghostscript / ImageMagick)
- Assignment engine + vendor RFQ + carrier labels
- Variable-data proofs + governance rules
- Kafka / multi-region when telemetry justifies it
