# Vercel Services + Neon PostgreSQL Deployment Guide

This project is configured using **Vercel Services** (in Beta on all Vercel plans) so both `client/` and `server/` deploy together in a single Vercel project:
- **Frontend (`client` service)**: Vite React SPA served at `/`
- **Backend (`server` service)**: Express API (`server/src/index.js`) served at `/api/*`
- **Database**: Neon PostgreSQL via Prisma (`server/prisma/schema.prisma`)

---

## 1. Push & Import on Vercel

1. Commit and push the latest `vercel.json` to GitHub (`origin/main`).
2. In the Vercel Import screen (`vercel.com/new`), click the **Refresh** button on the **Import multi-service project** card (or re-import `Employee_Management_System`).
   - Vercel will read `vercel.json` and group `client` (Vite) and `server` (Express) into one project.
3. Click **Deploy**.

---

## 2. Connect Neon Database in Vercel

1. Go to your Vercel Project -> **Storage** (or **Marketplace -> Neon**) and connect a **Neon Postgres** database.
2. Vercel will automatically add `DATABASE_URL` to your project's Environment Variables.

---

## 3. Configure Environment Variables in Vercel

In **Project Settings -> Environment Variables**, add:

| Variable | Value |
| :--- | :--- |
| `DATABASE_URL` | Auto-set by Vercel Neon integration (pooled URL with `?sslmode=require`) |
| `JWT_SECRET` | A strong random secret string |
| `CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Your Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Your Cloudinary API secret |

> Note: `VITE_API_URL` does **not** need to be set because both services share one domain and the client defaults to `/api`.

---

## 4. Push Prisma Schema & Seed Neon Database

Once Neon is connected, copy your Neon `DATABASE_URL` and run once from `server/`:

```bash
cd server
$env:DATABASE_URL="PASTE_YOUR_NEON_DATABASE_URL_HERE"
npx prisma db push
npm run prisma:seed
```

Default seeded portfolio demo credentials (from `server/prisma/seed.js`):
- **Admin**: `admin@ems.com` / `admin`
- **Manager**: `manager@ems.com` / `manager123`
- **Employee**: `employee@ems.com` / `employee123`

---

## 5. Redeploy & Verify

1. Trigger a **Redeploy** in Vercel after setting environment variables.
2. Open `https://<your-app>.vercel.app/api/health` and confirm `{"status":"ok","database":"connected"}`.
