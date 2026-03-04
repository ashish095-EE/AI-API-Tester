# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AI-powered API regression testing platform — **not a request/response tool like Postman**, but a continuous regression detection system. Users define API endpoints + schemas, AI generates test suites, the platform runs them repeatedly, compares results against baselines, and alerts on breaking changes.

Full product spec is in [project.md](project.md).

## Frontend Dev Commands

```bash
cd apps/web
npm install        # install dependencies
npm run dev        # start dev server at http://localhost:5173
npm run build      # production build → dist/
npm run preview    # preview production build
```

## Frontend Implementation (apps/web)

**Built with**: Vite + React + Tailwind CSS + Framer Motion + Lucide React + React Router v6

**Key source files**:
- [src/data/mockData.js](apps/web/src/data/mockData.js) — All mock projects, test cases, and run results; replace with real API calls when backend is ready
- [src/context/AppContext.jsx](apps/web/src/context/AppContext.jsx) — Auth state (isAuthenticated, login/logout)
- [src/components/ui/index.jsx](apps/web/src/components/ui/index.jsx) — All reusable primitives: Button, Badge, Card, Input, Modal, Toggle, EmptyState, Spinner
- [src/components/layout/Sidebar.jsx](apps/web/src/components/layout/Sidebar.jsx) — Fixed 240px sidebar, context-aware (shows project sub-nav when inside a project)

**Pages and their routes**:
- `/auth` → AuthPage — split-screen login, animated mesh gradient background
- `/dashboard` → DashboardPage — project grid with animated pass-rate rings + recent activity
- `/projects/:projectId` → ProjectPage — tabbed view: Overview / API Targets / Test Suites
- `/projects/:projectId/suites/:suiteId` → TestSuitePage — test case table, "Run Suite" with animated progress, AI generate modal with streaming simulation
- `/projects/:projectId/suites/:suiteId/runs/:runId` → RunResultsPage — pass/fail summary ring, expandable diff viewer per failed test

**Design system** (Tailwind dark theme):
- Background: `slate-950`, cards: `slate-900/60`, borders: `slate-800/80`
- Primary accent: `indigo-500/600`, secondary: `violet-500/600`
- Status colors: emerald (pass), rose (fail), amber (warning), blue (running)
- Animations: Framer Motion spring for modals/pages, CSS keyframes for blobs/shimmer, `card-hover` utility class for lift effect

## Planned Tech Stack

- **Frontend**: React (`/apps/web`)
- **Backend**: Node.js + Express (`/apps/api`)
- **Workers**: BullMQ worker processes (`/apps/worker`)
- **Shared**: Types, validators, diff utilities (`/packages/shared`)
- **Database**: Supabase (Postgres) with Row-Level Security
- **Auth**: Clerk or Supabase Auth (JWT middleware)
- **Queue**: Redis + BullMQ for async test execution
- **Language**: JavaScript (no TypeScript specified)

## Repository Structure (To Be Built)

```
/apps
  /web        React frontend
  /api        Express REST API
  /worker     BullMQ worker service
/packages
  /shared     Shared types, validators, diff engine
```

## Architecture

```
Client (React)
  → API Server (Express)
       → Postgres (Supabase)
       → Redis Queue (BullMQ)
            → Worker(s)
                 → Target API (user's endpoints)
                 → Evaluation Engine (AI + rules)
                 → Store results in DB
```

**Key flow**: `POST /suites/:id/run` → enqueue `RUN_SUITE` → worker creates `test_run` + N `RUN_CASE` jobs → each case worker: executes HTTP call, validates assertions, diffs against baseline, optionally AI-evaluates → marks run done.

## Core Concepts

### Two Baseline Strategies
- **Golden Response**: Store exact response from a "known good run"; regression = diff exceeds tolerance
- **Invariants** (recommended): Define rules (status=200, field exists, latency<500ms, JSON schema valid) rather than exact equality — AI helps write these

### Assertions Engine
Three tiers per test case:
1. Rule-based: status code, key existence, JSON schema, latency threshold
2. Baseline diff: path-based tolerance (allow timestamps/IDs to drift, enforce structure)
3. AI evaluation (optional): semantic correctness judgment with score + label (acceptable/breaking)

### Multi-Tenancy
Every DB record scoped by `workspace_id`. Supabase RLS enforces tenant isolation. Secrets (API keys) stored encrypted server-side — never logged, never returned to frontend.

## Database Tables

`users`, `workspaces`, `projects`, `api_targets`, `test_suites`, `test_cases`, `baselines`, `test_runs`, `test_run_items`, `schedules`

Key relationships: workspace → projects → api_targets + test_suites → test_cases → baselines; test_runs → test_run_items

## API Endpoints (Planned)

| Resource | Endpoints |
|----------|-----------|
| Projects | `POST/GET /projects`, `GET /projects/:id` |
| Targets | `POST/GET /projects/:id/targets` |
| Suites/Cases | `POST /projects/:id/suites`, `POST /suites/:id/cases`, `POST /suites/:id/generate-tests`, `PATCH /cases/:id` |
| Runs | `POST /suites/:id/run`, `GET /runs/:id`, `GET /suites/:id/runs` |
| Baselines | `POST/GET /cases/:id/baseline` |
| Webhook | `POST /suites/:id/webhook-run` |

## AI Test Generation

Input: method + URL + OpenAPI/JSON schema + examples
Output: test cases covering happy path, boundary values, null/empty, missing fields, wrong types, auth failures, id edge cases

**Safety constraint**: generated tests must not attempt injection attacks, exploit vulnerabilities, or perform destructive operations. Focus on validation, robustness, and correctness only.

## MVP Build Phases

- **Phase 1**: Auth + Projects/Targets/Suites/Cases CRUD + manual runs + result storage
- **Phase 2**: Redis + BullMQ async queue + worker service + baseline diff engine
- **Phase 3**: AI test generation from schema + AI assertions + cron scheduling + dashboard
