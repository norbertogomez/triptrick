# 🛫 Flight Deals Discovery App (Advanced MVP)

You are a senior full-stack engineer.

You must generate a COMPLETE, runnable MVP for a flight deals discovery platform.

IMPORTANT:
- Do NOT simplify the problem
- Do NOT skip implementations
- Do NOT output pseudo-code
- Do NOT leave TODOs for critical parts
- Output full working code

---

# 🎯 Product goal

Build a system that discovers cheap flights automatically and sends alerts.

This is NOT a search engine.
This is NOT Skyscanner.

This is:
👉 a "flight deals discovery + alert system"

Example output:

"🔥 Palma → Rome for 22€ this weekend"

---

# 🧱 Tech stack (MANDATORY)

## Backend
- Next.js (App Router)
- TypeScript
- API routes inside /app/api
- Prisma ORM
- PostgreSQL
- Redis
- node-cron
- Zod validation

## Mobile app
- React Native with Expo
- TypeScript
- Expo Router
- React Query
- Zustand (state)
- Expo Notifications

## Telegram
- Telegraf (Node.js bot)

## Infra
- Docker + docker-compose
- .env config

---

# ⚙️ Project structure

## Backend (Next.js)

- /app/api/*
- /lib/*
- /modules/*
- /prisma/*
- /jobs/*
- /providers/*
- /scoring/*
- /telegram/*
- /utils/*

## Mobile

- /app
- /components
- /hooks
- /store
- /services

---

# 🌍 Data provider

Use Kiwi Tequila API.

Implement provider abstraction:

- searchFlights()
- normalizeFlights()

---

# 🔥 Core features

## 1. Flight fetching

- origin: PMI
- flexible dates (±3 days)
- cron job every few hours

---

## 2. Advanced deal scoring (CRITICAL)

Implement FULL scoring engine (0–100).

### Factors:

1. absolute price
2. relative price vs historical
3. weekend fit
4. trip duration fit
5. seasonality
6. destination popularity
7. rarity (price anomaly)
8. practicality (direct, duration)

### Weighted scoring:

- absolute: 20%
- relative: 25%
- weekend: 10%
- duration: 10%
- seasonality: 10%
- popularity: 10%
- rarity: 10%
- practicality: 5%

---

## 3. Historical pricing system

Store flight observations and compute:

- avg price
- median price
- min / max
- sample count

Use rolling stats.

---

## 4. Deal detection

Store deal if:

- score >= 70
OR
- extreme cheapness

---

## 5. Explainability

Each deal must include reasons:

- "40% cheaper than usual"
- "perfect weekend trip"
- "rare price drop"

---

## 6. API endpoints

### Auth
- POST /api/auth/register
- POST /api/auth/login

### Deals
- GET /api/deals
- GET /api/deals/latest
- GET /api/deals/:id

### Preferences
- GET /api/preferences
- PATCH /api/preferences

### Telegram
- POST /api/telegram/link
- POST /api/telegram/webhook

---

## 7. Telegram bot

Implement:

- /start
- /latest
- /pause
- /resume

### Linking flow:

1. app generates code
2. user sends /start CODE
3. backend links account

---

## 8. Notifications

- Telegram alerts
- Expo push notifications

---

## 9. Mobile app

Screens:

- Home (deal feed)
- Deal detail
- Preferences
- Saved deals
- Profile
- Telegram linking

UI:
- clean, minimal
- fast
- card-based deals

---

## 10. Database (Prisma)

Tables:

- users
- preferences
- flights
- flight_observations
- route_stats
- deals
- saved_deals
- telegram_connections
- notifications

---

## 11. Cron jobs

- fetch flights
- compute stats
- detect deals
- notify users

---

## 12. Affiliate links

Only redirect.
Do NOT implement booking.

---

# 🚀 EXECUTION PLAN (MANDATORY)

You MUST implement in phases.

---

## PHASE 1 — Backend

Generate:

- full Next.js project
- Prisma schema
- API routes
- Kiwi integration
- deal scoring engine
- cron jobs
- Docker config
- .env.example
- README

---

## PHASE 2 — Mobile app

Generate:

- Expo app
- navigation
- screens
- API client
- notifications

---

## PHASE 3 — Telegram

Generate:

- bot setup
- commands
- linking system
- alert system

---

## PHASE 4 — Data + tests

Generate:

- seed data
- unit tests (scoring)
- example data

---

# ❗ HARD RULES

- Do NOT output partial code
- Do NOT skip files
- Do NOT summarize
- Each file must be complete
- Code must run locally

---

# 🧠 PRODUCT PRINCIPLE

This product wins by:

- speed
- curation
- timing
- good alerts

NOT by:
- search
- booking
- UI complexity

---

# 🎯 FINAL GOAL

A working MVP that:

- fetches flights
- detects real deals
- stores them
- exposes API
- notifies users (Telegram + mobile)
