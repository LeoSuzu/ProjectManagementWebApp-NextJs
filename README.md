# ⚡ JobWizard

**Project management, conjured — not configured.**

JobWizard is a full-stack project management app that does out of the box what Jira makes you configure: drag-and-drop kanban boards, a live animated dashboard, in-app notifications, and a no-code automation engine.

Built with **Next.js 16** (App Router), **React 19**, **Prisma 7**, **PostgreSQL**, **NextAuth v5**, **@dnd-kit** and **framer-motion**.

## Features

**Kanban boards** — five-column drag-and-drop board (`Backlog → To do → In progress → In review → Done`), per project and globally across all projects. Moving a card updates status instantly with optimistic UI and rollback on failure.

**Live dashboard** — animated SVG throughput chart (14-day created vs. done), tasks-by-status donut, workload bars per person, urgent-task counters and a real-time activity feed.

**Automations** — build rules in seconds: *when* a task is created / changes status / is assigned, *then* set status, set priority, assign to a user, or send a notification. Rules run server-side the moment their trigger fires and log to the activity feed.

**Notifications** — in-app notification center with unread badge, polling, and mark-as-read. Automations and assignments land here, not in email.

**Tasks with depth** — priorities (low → urgent), due dates with overdue warnings, free-form labels, and float-based ordering for stable board positions.

**Teams & roles** — role-based access (`ADMIN`, `PROJECT_MANAGER`, `TRAINEE`, `CUSTOMER`), teams with managers and members, per-project membership, and direct messaging.

**Polish** — dark/light theme with pre-paint persistence, glassmorphism design system, skeleton loading states, toast feedback, framer-motion micro-animations.

## Getting started

```bash
# 1. Install
pnpm install

# 2. Environment — copy and fill in DATABASE_URL + AUTH_SECRET
cp .env.example .env

# 3. Database (PostgreSQL via docker-compose, or your own)
docker compose up -d
pnpm db:migrate
pnpm db:seed   # optional demo data

# 4. Run
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000), register a user, and promote it to `ADMIN` in the DB to unlock the admin area.

## Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Development server |
| `pnpm build` / `pnpm start` | Production build / serve |
| `pnpm lint` / `pnpm typecheck` | ESLint / TypeScript checks |
| `pnpm db:migrate` | Apply Prisma migrations |
| `pnpm db:seed` | Seed demo data |

## Architecture notes

- **Automation engine** (`lib/automations.ts`) — rules stored per project (`AutomationRule`: trigger + JSON conditions → action + JSON params), executed inside task API routes. Engine actions never re-trigger automations, so rules cannot loop.
- **Board ordering** — tasks carry a `Float` order; a drop between two cards takes their midpoint, appends take `last + 1000`. No mass reindexing on drag.
- **Activity log** (`ActivityLog`) — single append-only stream powering the dashboard feed; written by both user actions and automations.
- **Generated Prisma client** lives in `app/generated/prisma` (git-ignored; run `pnpm db:generate` after install).

## License

MIT — see [LICENSE](LICENSE).
