# AI API Tester (AI-Powered Regression Testing Platform for APIs)

> Build an AI-first testing tool that:
> 1) Generates test cases + edge cases for your API using AI
> 2) Runs them repeatedly (regressions)
> 3) Evaluates responses and detects breaking changes
> 4) Tracks latency, reliability, cost, and quality over time
>
> Tech stack: React + Node/Express + JavaScript + Postgres (Supabase) + Auth (Clerk or Supabase) + Queue/Workers (BullMQ + Redis)

---

## 0) What This Product Is (Clear Definition)

This is **NOT** Postman.

This is a **Regression Testing System for APIs** where AI helps you:
- create test cases and edge cases quickly
- keep tests updated as the API changes
- evaluate API correctness + stability
- detect regressions automatically after deployments

You provide:
- your API endpoint(s)
- request schema (OpenAPI preferred)
- expected behavior (or sample golden outputs)

The system provides:
- AI-generated test suites
- continuous regression runs
- diff + alerts + dashboards

---

## 1) Core User Workflow (Begin → End)

### Step 1 — Login
User signs in.

### Step 2 — Create Workspace + Project
A project represents an API or service:
- "Payments API"
- "User Profile API"
- "Order Service"

### Step 3 — Add API Target(s)
User adds one or more endpoints:
- URL
- method (GET/POST/PUT/DELETE)
- auth method (API key / bearer token / custom header)
- headers
- request schema (OpenAPI upload or JSON schema)
- response expectations (optional at start)

### Step 4 — Generate Test Suite with AI
User clicks:
**Generate Tests**

AI creates:
- normal cases (happy path)
- boundary values
- invalid types
- missing fields
- large payloads
- rate-limit probing (light & safe)
- auth failures
- concurrency suggestions (optional)

### Step 5 — Review / Edit Test Cases
User can edit tests:
- add assertions (status code, fields, JSON schema validation)
- add custom checks
- mark tests as "blocking" vs "informational"

### Step 6 — Run Tests (Manual)
User runs suite on demand.

### Step 7 — Regression Runs (Automatic)
User configures schedule:
- run nightly
- run on deploy webhook (GitHub action hits an endpoint)

### Step 8 — Evaluate + Detect Regressions
The platform:
- stores results per run
- compares against baselines
- flags breaking changes
- shows diffs (JSON diff)
- sends alerts (email/slack later)

### Step 9 — Iterate
User updates:
- baselines
- test suite
- assertions
- monitoring thresholds

---

## 2) What Makes It Unique (Market Differentiation)

Most API testers help you send requests.
This tool helps you **prevent production breakage** with:
- AI generated regression suites
- AI evaluation of behavioral changes
- history + trending + alerts
- "baseline locking" and controlled acceptance of changes

Positioning:
> “CI/CD Regression Testing for APIs — with AI-generated edge cases”

---

## 3) Scalability & Profitability Strategy

### Why people pay
- catching regressions saves $$$
- automated edge case generation saves time
- reliability dashboards help teams meet SLAs

### Pricing
- Free: 1 project, limited tests, limited history
- Pro ($): more projects, scheduled runs, alerts, baselines, diff UI
- Team ($$): multiple users, RBAC, audit logs, webhooks, SSO
- Enterprise: private hosting, custom evaluators, VPC

### Scaling plan
- Runs are asynchronous via queue workers
- You can scale workers horizontally
- Postgres stores results
- Redis queues handle spikes

---

## 4) High-Level Architecture

### Services
1) **Web App (React)** - UI for projects, endpoints, tests, results
2) **API Server (Node/Express)** - REST API, auth, business logic
3) **Queue (Redis + BullMQ)** - schedules and dispatches test runs
4) **Worker(s)** - execute HTTP calls, validate, evaluate, store results
5) **DB (Supabase/Postgres)** - persistent storage

Diagram:

Client (React)
  -> API Server (Express)
       -> Postgres (Supabase)
       -> Redis Queue (BullMQ)
            -> Worker(s)
                 -> Target API (your user’s endpoints)
                 -> Evaluation Engine (AI + rules)
                 -> Store results back in DB

---

## 5) Key Concept: “AI Regression Testing for APIs”

To do true regression testing:
- you need **repeatable test cases**
- a **baseline** (golden response or invariants)
- comparison logic across runs

This platform supports 2 baseline styles:

### Baseline A: Golden Response
Store the whole response JSON from a “known good run”.
Regression = response diff exceeds allowed tolerance.

### Baseline B: Invariants (Recommended)
Instead of exact equality, define rules:
- status code must be 200
- `data.id` exists and is string
- `total >= 0`
- latency < 500ms
- response matches JSON schema
- if error => error format must match

AI helps write these invariants.

---

## 6) Database Schema (Supabase/Postgres)

### Core tables

#### users
- id (uuid)
- email
- created_at

#### workspaces
- id
- owner_user_id
- name

#### projects
- id
- workspace_id
- name
- description

#### api_targets
- id
- project_id
- name
- method
- url
- auth_type (none/api_key/bearer/custom)
- auth_config (jsonb)
- headers (jsonb)
- request_schema (jsonb, optional)
- response_schema (jsonb, optional)

#### test_suites
- id
- project_id
- name
- created_at

#### test_cases
- id
- suite_id
- name
- request (jsonb)  // includes path params, query, headers, body
- assertions (jsonb) // rules + schema checks + invariants
- enabled (boolean)

#### baselines
- id
- test_case_id
- baseline_type (golden/invariants)
- baseline_payload (jsonb)
- updated_at

#### test_runs
- id
- suite_id
- status (queued/running/done/failed)
- trigger_type (manual/scheduled/webhook)
- started_at
- finished_at

#### test_run_items
- id
- test_run_id
- test_case_id
- status (pass/fail/error)
- http_status
- latency_ms
- response_body (jsonb)
- error (text)
- diff (jsonb)
- evaluation_score (float)
- created_at

#### schedules
- id
- suite_id
- cron (text)
- enabled (boolean)

---

## 7) Backend API (Node/Express) — Endpoints

### Auth
Use Clerk middleware OR Supabase JWT verification.

### Projects
- POST /projects
- GET /projects
- GET /projects/:id

### Targets
- POST /projects/:id/targets
- GET /projects/:id/targets

### Suites + cases
- POST /projects/:id/suites
- POST /suites/:id/cases
- POST /suites/:id/generate-tests (AI)
- PATCH /cases/:id

### Runs
- POST /suites/:id/run
- GET /runs/:id
- GET /suites/:id/runs

### Baselines
- POST /cases/:id/baseline (create/update)
- GET /cases/:id/baseline

### Webhook trigger
- POST /suites/:id/webhook-run (from GitHub action)

---

## 8) Queue & Worker (Scalability Backbone)

### Why queue?
AI test runs can be long.
We must not block server requests.

### BullMQ jobs
- `RUN_SUITE` job creates `test_run`
- `RUN_CASE` jobs execute each case

Workflow:
1) API server enqueues `RUN_SUITE`
2) Worker picks it up:
   - creates test_run row
   - enqueues N `RUN_CASE` jobs
3) Case workers:
   - execute HTTP request
   - validate assertions
   - compare to baseline
   - optional AI evaluation
   - store pass/fail + diff
4) When all cases done → mark run done

Scale:
- run multiple worker instances
- each worker can process multiple jobs

---

## 9) “Generate Test Cases + Edge Cases using AI” (How It Works)

### Inputs needed (best → ok)
Best:
- OpenAPI spec (Swagger)
- example requests/responses

Ok:
- request JSON schema
- endpoint details + sample

### Prompt strategy (conceptual)
AI receives:
- method + URL
- schema
- examples
- constraints (safe limits, max payload size)
and returns:
- a list of test cases (request objects)
- assertions/invariants per test

### Generated tests categories
- happy path
- boundary values (min/max)
- null/empty values
- missing required fields
- wrong type (string instead of number)
- unexpected extra fields
- large arrays/strings (bounded)
- auth errors (no token, invalid token)
- query param permutations
- id edge cases (0, -1, very large, UUID invalid)

### Important: keep it safe
Don’t generate tests that:
- attempt injection attacks
- exploit vulnerabilities
- perform destructive actions unless user explicitly marks safe sandbox

We will focus on:
- validation
- robustness
- correctness

---

## 10) Assertions Engine (Rules + Schema + AI)

Each test case has assertions.

### Rule-based assertions (fast)
- status code equals 200
- JSON has key `data`
- JSON schema validation
- `latency_ms < threshold`

### Baseline diff assertions
- compare to stored baseline
- diff path-based tolerance:
  - allow timestamps to change
  - allow ids to change
  - enforce structure stability

### AI-based evaluation (optional)
Use AI to judge whether the change is acceptable:
- “Is the response still semantically correct?”
- “Is error message format consistent?”
- “Does the response violate the contract?”

Store:
- score
- explanation
- label: acceptable / breaking

---

## 11) Frontend UI (React) — Screens & Components

### A) Auth pages
- login/signup

### B) Dashboard
- list projects
- quick stats: last run pass rate, failing tests

### C) Project page
- targets list
- suites list
- “generate tests” button

### D) Target editor
- method, url, headers, auth
- upload OpenAPI spec
- preview schema

### E) Test Suite page
- table of test cases
- enable/disable
- “Run Suite”
- “Schedule runs”
- “Generate tests with AI”

### F) Test Case editor
- request builder (params, headers, body JSON editor)
- assertions builder
- baseline view + update baseline button

### G) Run results page
- pass/fail summary
- list failed tests
- per-test detail:
  - request
  - response
  - diff view
  - evaluation score
  - latency + status code

### H) Diff viewer
- JSON diff:
  - added/removed/changed fields
  - highlight baseline vs current

---

## 12) MVP Build Plan (Doable + Impressive)

### Phase 1 (1–2 weeks)
- Auth (Clerk)
- Projects + Targets CRUD
- Test suites + cases CRUD
- Manual run (no queue yet)
- Store results

### Phase 2 (2–3 weeks)
- Redis + BullMQ queue
- Worker service
- run suite async
- baseline + diff engine (simple)

### Phase 3 (2–3 weeks)
- AI generate test cases from schema
- AI help build assertions/invariants
- run scheduling (cron)
- dashboards

---

## 13) “How Do We Achieve AI Regression Testing for Any API?”

Here is the exact strategy:

1) User defines an endpoint + schema (OpenAPI)
2) AI generates a suite of test cases + invariants
3) The platform runs them once (baseline run)
4) Baseline is saved as:
   - golden response OR invariants
5) Future runs compare:
   - response shape + invariants
   - and optionally AI semantic evaluation
6) Any drift is logged, diffed, and alerted

This is how you get regression testing that improves with time.

---

## 14) Security & Multi-Tenancy

- Every DB record scoped by `workspace_id`
- RLS (Row Level Security) in Supabase
- Secrets (API keys) stored encrypted:
  - prefer environment vault later
  - for MVP: store encrypted using server key

Never log secrets.
Never return secret fields to frontend.

---

## 15) Resume Impact (How You Present It)

✅ Strong bullet points:
- Built AI-powered regression testing platform for APIs with automated edge-case generation
- Designed async distributed job execution using Redis queues + workers
- Implemented baseline comparison and JSON diff engine to detect breaking changes
- Added AI evaluation layer for semantic regression detection
- Designed multi-tenant Postgres schema with scalable run history + analytics

---

## 16) Optional Premium Features (Profit Boosters)

- Slack / email alerts
- GitHub PR comment bot with test results
- Team collaboration + RBAC
- Custom evaluators (user-defined scripts)
- Contract testing + schema drift detection
- Multi-environment comparisons (staging vs prod)
- Performance budgets (latency + error rate)

---

## 17) Definition of Done (Quality Checklist)

- ✅ test cases stored & reusable
- ✅ runs are asynchronous
- ✅ baseline comparison works
- ✅ diff viewer works
- ✅ scheduling works
- ✅ AI generates edge cases safely
- ✅ results dashboard shows trend

---

## 18) Repo Structure (Suggested)

/apps
  /web        (React)
  /api        (Express)
  /worker     (BullMQ worker)
/packages
  /shared     (types, validators, diff tools)

---

## 19) Final Notes

If you build only a "prompt playground", it won’t stand out.
If you build:
- AI-generated test suites
- baseline regression detection
- scheduling + alerting
you will be in a category people pay for.

This becomes:
> "Datadog + Postman + AI" for API correctness and reliability.

---