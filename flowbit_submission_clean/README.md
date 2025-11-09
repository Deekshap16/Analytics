
# Flowbit - Full Stack Developer Internship Submission (Scaffold)

**IMPORTANT:** This repository is a complete scaffold to implement the assignment described by Flowbit.
It contains working **scaffolding** for:
- PostgreSQL (Docker Compose)
- Backend (Node + TypeScript + Express + Prisma)
- Frontend (Next.js App Router + TypeScript + Tailwind + shadcn/ui placeholders)
- Vanna AI service (FastAPI Python skeleton that demonstrates NL -> SQL flow; Groq integration stubbed)
- Seed script that expects `data/Analytics_Test_Data.json` (place your file there before running the seed)

Because I do not have access to your actual `Analytics_Test_Data.json` file, the seed script expects you to place it at:
`/data/Analytics_Test_Data.json` in the project root before running the seed.

---

## What's included
/apps
  /web        - Next.js scaffold (TypeScript)
/apps
  /api        - Express TypeScript backend with required endpoints
/services
  /vanna      - FastAPI skeleton (NL -> SQL) that can be hooked to Groq or other LLMs
/data
  Analytics_Test_Data.json   <-- **PLACE YOUR JSON HERE** before seeding
prisma
  schema.prisma
docker-compose.yml
README.md
.env.example

---

## Quickstart (Local - Docker)

1. Copy your `Analytics_Test_Data.json` file into the repository `data/` folder:
   ```
   cp /path/to/Analytics_Test_Data.json flowbit_submission/data/Analytics_Test_Data.json
   ```

2. Create a `.env` file in project root (copy .env.example and edit):
   ```
   cp .env.example .env
   ```

3. Start Postgres via Docker Compose (this will start postgres and pgadmin):
   ```
   docker compose up -d
   ```

4. Install backend dependencies and run Prisma migration + seed:
   ```
   cd apps/api
   npm install
   npx prisma migrate dev --name init
   npm run seed
   npm run dev
   ```

5. Start Vanna service (in a separate terminal):
   ```
   cd services/vanna
   python -m venv .venv
   source .venv/bin/activate   # on Windows use .venv\Scripts\activate
   pip install -r requirements.txt
   uvicorn main:app --reload --port 8000
   ```

6. Start frontend:
   ```
   cd apps/web
   npm install
   npm run dev
   ```

Open frontend at `http://localhost:3000` (or Vercel after deploy). API is at `http://localhost:4000` by default.

---

## What you must supply / replace
- `data/Analytics_Test_Data.json` : The real dataset provided to you.
- GROQ API key or another LLM endpoint if you want Vanna to generate SQL automatically.
- Vercel/GitHub secrets for deployment (DATABASE_URL, VANNA_API_BASE_URL, VANNA_API_KEY, etc.)

---

## Files of interest
- `apps/api/src/index.ts` : Express server + API endpoints (`/stats`, `/invoice-trends`, `/vendors/top10`, `/category-spend`, `/cash-outflow`, `/invoices`, `/chat-with-data`)
- `prisma/schema.prisma` : Database schema (invoices, vendors, line_items, payments, customers)
- `prisma/seed.ts` : Seed script — reads `/data/Analytics_Test_Data.json` and populates DB
- `services/vanna/main.py` : FastAPI server that accepts natural-language requests and returns generated SQL + result (stubbed to run locally)
- `apps/web` : Next.js app scaffold with a Dashboard page and Chat with Data page (UI placeholders)

---

## Deployment notes
- Frontend + Backend: Deploy to Vercel (Monorepo support enabled). Set env vars in Vercel (NEXT_PUBLIC_API_BASE, DATABASE_URL, VANNA_API_BASE_URL, VANNA_API_KEY).
- Vanna service: Host on Render / Railway / Fly.io / DigitalOcean as a separate service. Ensure CORS and authentication for the Vanna endpoint.
- Database: Use managed Postgres (Supabase / Railway / Render Postgres / ElephantSQL) or host via Docker for local demo.


