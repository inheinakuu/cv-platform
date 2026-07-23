# CV Platform

A recruiting platform: Candidates build a Profile (personal info, Attribute values, Projects), Recruiters define Positions made of Attributes and Access Rules, and a CV is generated on the fly from a candidate's current data against a position — it is never stored as content.

## Stack

- **Client**: React + Vite + TypeScript, React Router, React Query, React-Bootstrap, i18next (EN/RU).
- **Server**: Express + TypeScript, Prisma ORM, PostgreSQL, Passport (local + Google + GitHub OAuth), JWT (httpOnly cookie).
- **Deploy**: Render (`render.yaml`) — one Postgres instance + one Node web service serving both the API and the built client.

## Project structure

```
client/   React app (Vite)
server/   Express API + Prisma schema
render.yaml
```

## Local setup

Requires Node 20+ and a local PostgreSQL instance.

```bash
# 1. Create a database
createdb cv_platform

# 2. Server
cd server
cp .env.example .env   # fill in DATABASE_URL / JWT_SECRET at minimum
npm install
npm run prisma:migrate
npm run dev             # http://localhost:4000

# 3. Client (separate terminal)
cd client
npm install
npm run dev             # http://localhost:5173, proxies /api to :4000
```

Email/password auth works with no further config. Google/GitHub login require OAuth app credentials in `server/.env` (`GOOGLE_CLIENT_ID`/`SECRET`, `GITHUB_CLIENT_ID`/`SECRET`); each provider's callback URL should point to `{API_URL}/api/auth/google/callback` (or `/github/callback`).

## Deploy (Render)

Push this repo to GitHub, then in Render: **New > Blueprint**, point it at the repo — `render.yaml` provisions the Postgres database and the web service together. Set the OAuth/Cloudinary secret env vars (marked `sync: false` in `render.yaml`) in the Render dashboard after the first deploy. Every deploy runs `prisma migrate deploy` before the server starts, so schema changes ship automatically.

## Status

Phase 1 of 4 (see project plan): schema, auth (local + Google + GitHub), and the live deploy skeleton. Profile/Attributes/CV, Positions/Access Rules/Discussions, and Admin/Home-page polish follow in later phases.
