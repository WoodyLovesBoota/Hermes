# Hermes — Charlos 🤵

> The web client for "Charlos," a personal AI assistant you hand your whole day to

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-3FCF8E?logo=supabase&logoColor=white)

<!-- Screenshots / demo GIF coming soon -->

## Overview

**Charlos** is a personal AI assistant built for a single owner. This repo is its
responsive web client, combining conversational chat with per-domain "skills" for
everyday life (restaurant recommendations, diet logging, groceries, fridge inventory,
email triage, morning briefings) in one app.

The backend logic lives in a separate **Hermes service**; this client is designed as
a **thin client** that focuses only on API calls and rendering.

## Features

| Route | Skill |
| --- | --- |
| `/home` | Morning-greeting hero, skill shortcuts, today's schedule, a Charlos speech bubble |
| `/chat` | Conversation with Charlos — typing indicator, inline result cards that link into skills |
| `/briefing` | Morning briefing — weather/hourly forecast, schedule, protein goal, FX rates, news |
| `/skills` | Skills grid + an add-skill sheet |
| `/places` · `/restaurants` | Saved places to visit · restaurant recommendations |
| `/diet` | Food logging (carbs/protein/fat/kcal daily totals) |
| `/groceries` · `/fridge` | Shopping list · fridge inventory (expiry tracking) |
| `/mail` | Email triage and action items |

- Mobile: bottom navigation (Home / Chat / Skills / Briefing); desktop: expanded layout
- Per-domain REST Route Handlers (`/api/*`) proxy Supabase CRUD

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | **Next.js 16** (App Router, Turbopack, React Compiler), React 19.2 |
| Caching | Next 16 `'use cache'` + `cacheTag`/`revalidateTag` — read-your-writes consistency |
| Backend/DB | Supabase Postgres — server-only client, an owner-scoped generic CRUD layer |
| Styling | SCSS Modules — 1:1 with each component, using only `_tokens.scss` design tokens |
| Language | TypeScript 5.7 (strict) |
| Fonts | Hanken Grotesk (next/font) + Pretendard |
| Tooling | pnpm 10, ESLint, `tsc --noEmit` typecheck |

## Architecture

```
src/
├── app/               # routes only (no screen logic)
│   └── api/           # per-domain Route Handlers (hermes, briefing, cart, fridge …)
├── features/          # screen-level components (1:1 with routes)
├── components/        # ~28 reusable UI parts (each folder = .tsx + .module.scss)
├── lib/hermes/        # data layer: Supabase server client + domain modules
└── styles/            # _tokens.scss, _mixins.scss
```

**Design principles**
- Supabase keys are used **server-side only** — never exposed via `NEXT_PUBLIC_`
- No hardcoded colors/spacing outside design tokens; component-to-style 1:1 mapping enforced
- The chat backend is currently a mock — kept behind a seam that can swap in the real Hermes service

## Getting Started

```bash
pnpm install

# Copy .env.example → .env.local and fill in:
#   SUPABASE_URL
#   SUPABASE_SERVICE_ROLE_KEY   (server-only)
#   OWNER_ID

pnpm dev
# → http://localhost:3000
```

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm build` | Production build |
| `pnpm start` | Start the production server |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | `tsc --noEmit` |

## Roadmap

- [ ] Replace the mock chat responses with the real Hermes backend (`HERMES_API_KEY`)
- [ ] Enhance the briefing data-aggregation job
