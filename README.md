# TaskFlow

[![CI](https://github.com/richardtwc/pr-workflow-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/richardtwc/pr-workflow-lab/actions/workflows/ci.yml)

A small but modern fullstack project and task board for practising **feature branches, pull-request reviews, CI checks, and manual merges**.

> **Status: Phase 6 — complete.** The Next.js app, Clerk auth, Prisma data layer, project dashboard, task board, landing/auth pages, Clerk-backed Playwright suite, quality/E2E CI, and GHCR container release pipeline are all in place.

## Why this project exists

TaskFlow is intentionally small enough to understand in one sitting, but it exercises the parts of a real fullstack workflow:

- authenticated users
- owned resources
- validation at every boundary
- database migrations
- optimistic client updates
- unit, component, and end-to-end tests
- a CI pipeline that gates merges
- a container build and registry push
- a two-account PR review loop with manual merges

## Planned features

- Public marketing landing page
- Clerk sign-in and sign-up
- Protected dashboard
- Create, rename, and delete projects
- Project task board with `TODO`, `IN_PROGRESS`, and `DONE` columns
- Create, edit, move, and delete tasks
- Priority and due-date fields
- Search and status filters
- Optimistic task movement with rollback on failure
- Seed data for local development
- Health endpoint
- Responsive, accessible Tailwind UI

## Stack

| Area                 | Choice                         |
| -------------------- | ------------------------------ |
| Framework            | Next.js App Router             |
| Language             | TypeScript, strict mode        |
| Styling              | Tailwind CSS                   |
| Validation           | Zod                            |
| Client state         | Zustand                        |
| Database             | PostgreSQL                     |
| ORM                  | Prisma                         |
| Auth                 | Clerk                          |
| Unit/component tests | Vitest + React Testing Library |
| E2E tests            | Playwright                     |
| Linting              | ESLint                         |
| Formatting           | Prettier                       |
| CI/CD                | GitHub Actions                 |
| Container registry   | GHCR                           |

Versions are pinned in `pnpm-lock.yaml` when the scaffold lands.

## Architecture

```text
Browser
  ├── Clerk session cookie
  ├── Server Components ──► Prisma ──► PostgreSQL
  └── Client components ──► Route Handlers ──► Zod ──► Prisma ──► PostgreSQL
                                  │
                                  └── Clerk auth + ownership checks
```

- Server Components fetch initial data directly through Prisma.
- Client components call Route Handlers for mutations.
- Zustand owns the interactive task-board state and optimistic updates.
- Zod schemas are shared by forms and Route Handlers so the client and server agree on the contract.
- Every protected Route Handler checks the Clerk session and resource ownership on the server.

## Getting started

The web scaffold, PostgreSQL/Prisma data layer, and Clerk auth foundation are in place. Add your Clerk development keys to `.env.local`, then use the full local setup below. Seeding demo data requires your Clerk user id.

### Prerequisites

- Node.js 24+
- pnpm 10+
- Docker
- A Clerk development instance

### Local setup

```bash
git clone https://github.com/richardtwc/pr-workflow-lab.git
cd pr-workflow-lab
pnpm install
cp .env.example .env.local
docker compose up -d db
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open <http://localhost:3000>.

### Database

`docker compose up -d db` starts PostgreSQL 17 with:

- database `taskflow`
- user `postgres`
- password `postgres`
- host port `5433` (mapped to container port `5432`)

The host port is `5433` so the project can run alongside an existing PostgreSQL on `5432`. Update `DATABASE_URL` if you change it.

Prisma 7 uses a driver adapter (`@prisma/adapter-pg`) and generates the client into `src/generated/prisma`. The generated directory is ignored. `postinstall` runs on a fresh install; after pulling schema changes or if the client is missing, run `pnpm db:generate`.

To seed a demo project, set `SEED_CLERK_USER_ID` to your Clerk user id and optionally `SEED_USER_EMAIL`, then run:

```bash
pnpm db:seed
```

### Environment variables

Copy `.env.example` to `.env.local` and fill in the Clerk values. Never commit `.env.local`.

| Variable                              | Purpose                                    |
| ------------------------------------- | ------------------------------------------ |
| `DATABASE_URL`                        | PostgreSQL connection string               |
| `NEXT_PUBLIC_APP_URL`                 | Public application URL                     |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`   | Clerk publishable key                      |
| `CLERK_SECRET_KEY`                    | Clerk secret key, server-only              |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL`       | Clerk sign-in route                        |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL`       | Clerk sign-up route                        |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` | Post-sign-in redirect                      |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` | Post-sign-up redirect                      |
| `E2E_CLERK_USER_EMAIL`                | Playwright test-user email                 |
| `E2E_CLERK_USER_PASSWORD`             | Playwright test-user password              |
| `PLAYWRIGHT_BASE_URL`                 | Playwright base URL                        |
| `SEED_CLERK_USER_ID`                  | Optional Clerk user id for local seed data |
| `SEED_USER_EMAIL`                     | Optional email for the seeded demo user    |

### Clerk setup

1. Create a development instance in the Clerk dashboard.
2. Copy the publishable and secret keys into `.env.local`.
3. Create a dedicated test user for Playwright.
4. Add the four Clerk/E2E values as GitHub Actions secrets before the E2E PR:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
   - `E2E_CLERK_USER_EMAIL`
   - `E2E_CLERK_USER_PASSWORD`

Do not put secrets in the repository, an issue, a PR description, or chat.

### Authentication

- `ClerkProvider` wraps the root layout.
- `src/proxy.ts` runs Clerk middleware using the Next.js 16 proxy convention.
- `/dashboard` and `/projects` are protected by server-side `requireUser()` checks.
- `getCurrentUser()` upserts the Clerk user into the Prisma `User` table on each authenticated request.
- `/sign-in` and `/sign-up` use Clerk's prebuilt components with a shared appearance theme.
- The auth layout adds a branded split screen, cross-links between sign-in and sign-up, and a `/dashboard` fallback redirect.
- Auth-page and redirect behaviour is covered by RTL/unit tests.

The browser suite skips when placeholder Clerk keys are detected. Add real keys to `.env.local` to run it.

### Landing page

- `/` is a server-rendered marketing page with a hero, static board preview, stack grid, four-step workflow, and closing CTA.
- The page uses semantic sections with `aria-labelledby`, a single `h1`, and a decorative preview marked `aria-hidden`.
- A skip-to-content link is available from the root layout.
- The landing page is covered by a React Testing Library test.

### Project UI

- `/dashboard` lists the signed-in user's projects with search/filter, create, rename, and delete flows.
- `/projects/[id]` renders the project header and the interactive task board.
- Client mutations use the projects API and optimistic updates with rollback on failure.
- `ProjectFilter` and `ProjectEmptyState` are shared dashboard components.
- Project forms validate with the same Zod schema as the API.

### Task board

- The board has `To do`, `In progress`, and `Done` columns.
- Create/edit forms cover title, description, status, priority, and due date.
- Cards show priority, due date, edit/delete controls, and an accessible status selector.
- Status moves, edits, and deletes are optimistic with rollback and visible errors.
- Filters support text, status, and priority.
- Task forms reuse the shared Zod task schema.

### Task board state

- `src/stores/task-board-store.ts` owns tasks, filters, pending task ids, and the last error.
- The server page loads tasks, and `TaskBoard` hydrates them into the store.
- Status moves are optimistic with rollback on API failure.
- `selectFilteredTasks()` applies status, priority, and text filters.
- The store guards against a second move while a task is pending.

### API

All endpoints require a Clerk session and scope queries to the current user.

| Method   | Path                      | Result                    |
| -------- | ------------------------- | ------------------------- |
| `GET`    | `/api/projects`           | `200 { data: Project[] }` |
| `POST`   | `/api/projects`           | `201 { data: Project }`   |
| `PATCH`  | `/api/projects/:id`       | `200 { data: Project }`   |
| `DELETE` | `/api/projects/:id`       | `204`                     |
| `GET`    | `/api/projects/:id/tasks` | `200 { data: Task[] }`    |
| `POST`   | `/api/projects/:id/tasks` | `201 { data: Task }`      |
| `PATCH`  | `/api/tasks/:id`          | `200 { data: Task }`      |
| `DELETE` | `/api/tasks/:id`          | `204`                     |

Project create/update bodies use `{ name, description? }`. `name` is required on create and limited to 80 characters; `description` is optional and limited to 500 characters.

Task create bodies use `{ title, description?, status?, priority?, dueDate? }`. `title` is required and limited to 120 characters; `status` defaults to `TODO`; `priority` defaults to `MEDIUM`. Task updates accept any subset of those fields.

Task lists support `?status=TODO|IN_PROGRESS|DONE`, `?priority=LOW|MEDIUM|HIGH`, and `?q=<search>` across title and description. Status updates are validated against the enum; the MVP allows moving a task in either direction.

Errors use a consistent envelope:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid project data.",
    "details": [{ "path": "name", "message": "Name is required." }]
  }
}
```

Error codes: `UNAUTHORIZED`, `INVALID_JSON`, `VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, `INTERNAL_ERROR`.

## Scripts

| Command                  | Purpose                                              |
| ------------------------ | ---------------------------------------------------- |
| `pnpm dev`               | Start the development server                         |
| `pnpm build`             | Production build                                     |
| `pnpm start`             | Start the production server                          |
| `pnpm lint`              | Run ESLint                                           |
| `pnpm lint:fix`          | Fix ESLint issues                                    |
| `pnpm format`            | Format with Prettier                                 |
| `pnpm format:check`      | Check formatting                                     |
| `pnpm typecheck`         | Run TypeScript without emitting                      |
| `pnpm test`              | Run unit/component tests                             |
| `pnpm test:watch`        | Run unit/component tests in watch mode               |
| `pnpm test:e2e`          | Run Playwright                                       |
| `pnpm test:e2e:ui`       | Open the Playwright UI                               |
| `pnpm verify`            | Format check + lint + typecheck + unit tests + build |
| `pnpm db:generate`       | Generate Prisma Client                               |
| `pnpm db:migrate`        | Create/apply a development migration                 |
| `pnpm db:migrate:deploy` | Apply committed migrations in a deployed environment |
| `pnpm db:seed`           | Seed local data                                      |
| `pnpm db:studio`         | Open Prisma Studio                                   |
| `pnpm db:reset`          | Reset the local database and reapply migrations      |

## Testing

Install the Chromium browser once:

```bash
pnpm exec playwright install chromium
```

- **Unit/component:** Vitest + React Testing Library. Cover schemas, stores, and important UI states. Run with `pnpm test`.
- **E2E:** Playwright. Cover the public page, auth redirects, authenticated project CRUD, and authenticated task CRUD using the Clerk test user. Run with `pnpm test:e2e`.
- **Clerk E2E setup:** `tests/e2e/global.setup.ts` calls `clerkSetup()` when real keys are present. `tests/e2e/fixtures.ts` exposes a `signedInPage` fixture that uses email-based `clerk.signIn()`.
- **Skip behaviour:** the browser suite skips while placeholder keys or a missing `E2E_CLERK_USER_EMAIL` are present, and prints a clear reason.
- **CI:** `quality` runs on every PR; the `e2e` job runs against a Postgres service container with migrations and Clerk secrets.

## CI/CD

### CI

The `.github/workflows/ci.yml` pipeline runs on every pull request and every push to `main`.

The `quality` job:

1. Installs dependencies with a frozen lockfile.
2. Generates Prisma Client when `prisma/schema.prisma` exists.
3. Checks formatting.
4. Lints.
5. Type-checks.
6. Runs unit/component tests.
7. Builds the application.

The `quality` job uses placeholder Clerk values and a local-only database URL, so it does not need real secrets or a database.

The `e2e` job runs after `quality` and:

1. Starts a PostgreSQL 17 service container.
2. Applies committed migrations.
3. Installs Chromium with system dependencies.
4. Runs the Clerk-backed Playwright suite.
5. Uploads Playwright artifacts on failure.

The `e2e` job uses the repository's Clerk secrets and test-user email. Both `quality` and `e2e` are required branch-protection checks after R7.

### CD

When CI succeeds on `main`, the CD workflow builds the standalone Next.js image, pushes it to GHCR, and runs a container health smoke test.

Tags:

- `ghcr.io/richardtwc/pr-workflow-lab:sha-<commit>`
- `ghcr.io/richardtwc/pr-workflow-lab:latest`

The image runs as a non-root user and exposes `/api/health`. `NEXT_PUBLIC_*` values are baked in at build time; `CLERK_SECRET_KEY` and `DATABASE_URL` are injected at runtime and never baked into the image.

See [`docs/deployment.md`](docs/deployment.md) for local builds, GHCR pulls, migrations, health checks, and rollback.

## Collaboration workflow

This repository uses two accounts to simulate a small team:

- `richardtwc` — maintainer, repository owner, infrastructure
- `sjtwc` — contributor, feature development

The short version:

1. Branch from `main`.
2. Open a PR linked to an issue.
3. The **other** account reviews.
4. Resolve every conversation.
5. Wait for required checks.
6. A **human** squash-merges the PR.
7. Sync `main` and start the next branch.

Agents never merge. See [`AGENTS.md`](AGENTS.md) and [`docs/workflow.md`](docs/workflow.md) for the full rules.

## Roadmap

| Wave | PRs          | Outcome                               |
| ---- | ------------ | ------------------------------------- |
| 0    | S1           | Team conventions and documentation    |
| 1    | R1–R3, S2–S3 | Scaffold, tooling, CI, database, auth |
| 2    | R4–R5, S4–S8 | Projects, tasks, landing, auth pages  |
| 3    | R6–R8        | Playwright E2E, CI hardening, GHCR CD |

The detailed 16-PR split is in [`docs/workflow.md`](docs/workflow.md). The roadmap is complete once R8 merges.

## Troubleshooting

- **Clerk redirects to the wrong page:** check the `NEXT_PUBLIC_CLERK_*` URLs in `.env.local`.
- **Clerk returns 400 on every route:** replace the placeholder Clerk keys in `.env.local` with real development keys.
- **Prisma cannot connect:** make sure `docker compose up -d db` is running and `DATABASE_URL` uses host port `5433` (or the port you mapped). Run `pnpm db:migrate` after changing the schema.
- **Playwright cannot sign in:** confirm the test user exists and `E2E_CLERK_USER_EMAIL` / `E2E_CLERK_USER_PASSWORD` are set.
- **CI fails on a missing secret:** add the repository secret in GitHub Settings → Secrets and variables → Actions.
- **Branch protection blocks a merge:** confirm the PR has an approval from the non-author account and all required checks are green.
