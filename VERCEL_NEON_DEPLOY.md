# Vercel + Neon PostgreSQL Deployment Guide

This project is configured for a **unified Vercel deployment**:
- **Frontend (`client/`)**: Built with Vite into `client/dist`
- **Backend (`server/`)**: Exposed as a Vercel Serverless Function at `/api/*` via [`api/index.js`](./api/index.js)
- **Database**: Neon PostgreSQL via Prisma (`server/prisma/schema.prisma`)

---

## 1. Connect Neon Database in Vercel

1. Push your updated code to GitHub (`origin/main`).
2. Go to [Vercel Dashboard](https://vercel.com/new) and import your repository `Employee_Management_System`.
3. Keep the **Root Directory** as `.` (the repository root — `vercel.json` handles both `client` and `server`).
4. Before or after creating the project, go to **Project Settings -> Storage** (or **Marketplace -> Neon**) and connect a **Neon Postgres** database to your Vercel project.
   - Vercel's Neon integration will automatically inject `DATABASE_URL` into your project's Environment Variables.

---

## 2. Configure Environment Variables in Vercel

In **Project Settings -> Environment Variables**, verify/add:

| Variable | Value |
| :--- | :--- |
| `DATABASE_URL` | Auto-set by Vercel Neon integration (or paste your Neon pooled connection string with `?sslmode=require`) |
| `JWT_SECRET` | A strong random secret string |
| `CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Your Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Your Cloudinary API secret |

> Note: `VITE_API_URL` does **not** need to be set because the frontend defaults to `/api` on the same domain.

---

## 3. Push Prisma Schema & Seed Neon Database

Once you have your Neon `DATABASE_URL`, run these commands once from your local machine (or via Vercel CLI `vercel env pull`) to create the tables and seed the default admin account:

```bash
cd server
# Temporarily point DATABASE_URL to your Neon connection string, or update server/.env
npx prisma db push
npm run prisma:seed
```

Default seeded admin credentials (from `server/prisma/seed.js`):
- **Email**: `admin@ems.com`
- **Password**: `admin`

---

## 4. Deploy

Trigger a deployment in Vercel (or push to `main`). Once deployed:
- Visit `https://<your-app>.vercel.app/api/health` to confirm `{"status":"ok","database":"connected"}`.
- Open `https://<your-app>.vercel.app` to log in.
