# LuckSpinner (Draw Desk)

A full-stack lucky draw and giveaway web application featuring authenticated draw management, shareable join codes, and winner reveal screens.

![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Drizzle%20ORM-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Clerk](https://img.shields.io/badge/Auth-Clerk-6C47FF?style=for-the-badge&logo=clerk&logoColor=white)

> **Status:** Archived Replit project snapshot kept for reference.

## Overview & Key Features

- **Frontend (`artifacts/draw-desk/`):** React + Vite + Tailwind CSS + Wouter routing + TanStack Query, with Clerk authentication (`/sign-in`, `/sign-up`) and protected routes for:
  - Dashboard (`/dashboard`)
  - Creating a new draw (`/draws/new`)
  - Draw details & management (`/draws/:id`)
  - Winner reveal view (`/draws/:id/reveal`)
  - Joining draws via code (`/join`, `/join/:code`)
- **API Server (`artifacts/api-server/`):** Express 5 backend bundled with esbuild, PostgreSQL via Drizzle ORM, Zod validation, Clerk Express/backend auth, Pino logging, and Resend email integration.
- **Shared Libraries (`lib/`):** `api-spec` (OpenAPI + Orval codegen), `api-zod`, `api-client-react`, and `db`.

## Tech Stack

- **Monorepo:** pnpm workspaces, Node.js 24, TypeScript 5.9
- **Frontend:** React, Vite, Tailwind CSS, Radix/shadcn UI, Framer Motion, Recharts, Wouter
- **Backend:** Express 5, PostgreSQL, Drizzle ORM, Zod (`zod/v4`), Clerk, esbuild

## Quick Setup & Run

Configure the required environment variables first:
- `DATABASE_URL` — PostgreSQL connection string
- `VITE_CLERK_PUBLISHABLE_KEY` — Clerk publishable key (frontend)

```bash
# Install dependencies
pnpm install

# Push database schema (dev)
pnpm --filter @workspace/db run push

# Regenerate API client hooks & Zod schemas from OpenAPI spec
pnpm --filter @workspace/api-spec run codegen

# Run the API server (port 5000)
pnpm --filter @workspace/api-server run dev

# Typecheck & build all packages
pnpm run build
```