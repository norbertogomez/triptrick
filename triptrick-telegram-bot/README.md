# Triptrick Telegram Bot

PHASE 3 Telegram service for Triptrick, built with Telegraf and Prisma.

## Included

- `/start CODE` account linking
- `/latest` latest deals feed
- `/pause` and `/resume` alert control
- polling runtime for local development
- webhook registration scripts for deployed setups
- Telegram alert delivery script using the shared database

## Setup

1. Copy `.env.example` to `.env`.
2. Point `DATABASE_URL` at the same database used by the backend.
3. Set `TELEGRAM_BOT_TOKEN` and optionally `TELEGRAM_BOT_USERNAME`.
4. Run `npm install`.
5. Run `npm run prisma:generate`.
6. Start locally with `npm run dev`.

## Webhook mode

1. Set `TELEGRAM_BOT_MODE=webhook`.
2. Set `TELEGRAM_WEBHOOK_URL` to the deployed webhook endpoint.
3. Run `npm run set-webhook`.

The backend webhook endpoint already exists at `/api/telegram/webhook` in the PHASE 1 project.

## Alert sending

Run `npm run notify:telegram` to scan recent deals and send Telegram notifications to eligible linked users.
