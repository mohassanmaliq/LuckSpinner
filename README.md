# LuckSpinner (Draw Desk)

A full-stack lucky draw and giveaway web application with authenticated draw management, shareable join codes, live winner reveals, and automated winner notifications.

![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Drizzle%20ORM-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Clerk](https://img.shields.io/badge/Auth-Clerk-6C47FF?style=for-the-badge&logo=clerk&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

> **Status:** Archived Replit project snapshot preserved for portfolio reference.

## Features

- **Host Dashboard (`/dashboard`)**: View aggregate stats, manage active/closed/completed draws, and jump directly to draw controls or winner reveals.
- **Draw Creation & Customization (`/draws/new`)**: Create giveaways with custom titles, prize names, descriptions, deadlines, accent colors, logo uploads, and selectable reveal animation styles.
- **Shareable Join Codes (`/join`, `/join/:code`)**: Participants enter unique join codes to view public draw info and submit a single verified entry per account.
- **Draw Lifecycle Management (`/draws/:id`)**: Open, close, run, or reset draws; inspect and remove participant entries.
- **Winner Reveal Screen (`/draws/:id/reveal`)**: Dedicated reveal experience with optional winner notification emails powered by Resend.
- **End-to-End Type Safety**: OpenAPI 3 specification (`lib/api-spec`) generating both Zod validation schemas (`lib/api-zod`) and React Query hooks (`lib/api-client-react`) via Orval.

## Architecture & Folder Structure

```text
LuckSpinner/
├── artifacts/
│   ├── api-server/          # Express 5 API server (esbuild bundle, Pino logging, Clerk auth)
│   │   └── src/
│   │       ├── routes/      # health, dashboard, draws, uploads
│   │       ├── middlewares/ # auth, clerkProxyMiddleware
│   │       └── lib/         # clerkUser, email (Resend), joinCode, logger
│   ├── draw-desk/           # React + Vite + Tailwind + Wouter + TanStack Query frontend
│   │   └── src/
│   │       ├── pages/       # Home, Dashboard, DrawNew, DrawDetail, DrawReveal, Join, JoinCode
│   │       └── components/  # Layout, Nav, shadcn/ui primitives
│   └── mockup-sandbox/      # UI component preview sandbox
├── lib/
│   ├── api-spec/            # OpenAPI spec & Orval codegen config
│   ├── api-zod/             # Generated Zod schemas & TypeScript types
│   ├── api-client-react/    # Generated React Query API client hooks
│   └── db/                  # PostgreSQL Drizzle ORM schema (draws, entries, winners)
├── scripts/                 # Utility scripts
├── pnpm-workspace.yaml
└── tsconfig.base.json
```

### API Routes (`/api`)

| Group | Endpoints | Notes |
| :--- | :--- | :--- |
| Health | `GET /healthz` | Service health check |
| Dashboard | `GET /dashboard` | Host draw statistics (authenticated) |
| Draws (Public) | `GET /draws/code/:code` | Public draw lookup by join code |
| Draws (Auth) | `GET /draws`, `POST /draws`, `GET/PATCH/DELETE /draws/:id` | Full draw CRUD for hosts |
| Draw Actions | `POST /draws/:id/{open,close,run,reset}` | Lifecycle & winner selection |
| Entries | `GET/POST /draws/:id/entries`, `DELETE /draws/:id/entries/:entryId`, `GET /draws/:id/my-entry` | Entry management |
| Uploads | `POST /uploads/logo` | Draw logo upload |

### Database Schema (`lib/db/src/schema/`)

- **`draws`**: Host info, title, prize, description, unique `join_code`, animation style, status (`open` | `closed` | `completed`), branding (`logo_url`, `accent_color`), deadline, `winner_id`, email status.
- **`entries`**: Draw entries with unique `(user_id, draw_id)` constraint and sequential `entry_number`.
- **`winners`**: Placement records (`1` = 1st place, etc.) linking draws to winning entries.

## Local Setup & Run

### Prerequisites

- **Node.js 24+** and **pnpm** (enforced by `preinstall`)
- **PostgreSQL** database
- **Clerk** application keys (and optional **Resend** API key for winner emails)

### Environment Variables

| Variable | Required | Description |
| :--- | :---: | :--- |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `VITE_CLERK_PUBLISHABLE_KEY` | Yes | Clerk publishable key for the frontend |
| `CLERK_SECRET_KEY` | Yes | Clerk secret key for the API server |
| `VITE_CLERK_PROXY_URL` | No | Optional Clerk proxy URL |
| `RESEND_API_KEY` | No | Enables winner notification emails via Resend |
| `LOG_LEVEL` | No | Pino log level (default: `info`) |

### Commands

```bash
# 1. Clone the repository
git clone https://github.com/mohassanmaliq/LuckSpinner.git
cd LuckSpinner

# 2. Install workspace dependencies
pnpm install

# 3. Push the Drizzle schema to PostgreSQL
pnpm --filter @workspace/db run push

# 4. (Optional) Regenerate API client hooks & Zod schemas from OpenAPI spec
pnpm --filter @workspace/api-spec run codegen

# 5. Start the API server in development
pnpm --filter @workspace/api-server run dev

# 6. Typecheck & build all packages
pnpm run build
```

## Screenshots / Demo GIFs

> _Screenshots and demo GIFs coming soon._

| Host Dashboard | Create Draw | Winner Reveal |
| :---: | :---: | :---: |
| _Coming soon_ | _Coming soon_ | _Coming soon_ |

## Origin

- **Replit Project:** [LuckSpinner on Replit](https://replit.com/@mohassanmaliq/LuckSpinner)
- **Author:** [Hassan Malik (`@mohassanmaliq`)](https://github.com/mohassanmaliq)
