# Triptrick Backend

PHASE 1 backend for the Triptrick flight deals discovery MVP.

## Stack

- Next.js App Router
- TypeScript
- Prisma + PostgreSQL
- Redis
- node-cron
- Zod
- Kiwi Tequila API
- Telegraf

## What is implemented

- User registration and login with JWT auth
- Preferences API with Telegram and push settings
- Deal feed endpoints
- Kiwi provider abstraction with live flight normalization
- Historical price observations and rolling route statistics
- Weighted deal scoring engine with explainable reasons
- Deal detection with extreme-cheapness fallback
- Telegram linking webhook backend and bot command handling
- Cron pipeline for fetch, stats, detection, and notifications
- Docker and docker-compose for local infrastructure

## Setup

1. Copy `.env.example` to `.env`.
2. Fill `KIWI_API_KEY`, `JWT_SECRET`, and Telegram variables if you want bot support.
3. Install dependencies with `npm install`.
4. Start PostgreSQL and Redis with `docker-compose up -d postgres redis`.
5. Run `npx prisma migrate dev --name init`.
6. Run `npm run prisma:generate`.
7. Run `npm run seed`.
8. Start the API with `npm run dev`.
9. Start the cron worker with `npm run cron:worker`.

## Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/deals`
- `GET /api/deals/latest`
- `GET /api/deals/:id`
- `GET /api/preferences`
- `PATCH /api/preferences`
- `POST /api/telegram/link`
- `POST /api/telegram/webhook`
- `POST /api/cron/run`
- `GET /api/health`

## Telegram bot integration

The standalone PHASE 3 Telegram service can point its webhook at `POST /api/telegram/webhook`.
Keep `TELEGRAM_WEBHOOK_SECRET` aligned between the backend and the Telegram bot project.
