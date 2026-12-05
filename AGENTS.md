# AGENTS.md — TaskFlow

Instructions for AI coding agents and human contributors working in this repository. Read this file before making changes.

## 1. Project

TaskFlow is a small fullstack project and task board used to practise feature branches, pull-request reviews, CI checks, and manual merges.

- Repository: `richardtwc/pr-workflow-lab`
- Maintainer / owner: `richardtwc`
- Contributor: `sjtwc`
- Default branch: `main`
- Current phase: **Phase 0 — team conventions and documentation**. Application code starts after PR S1 is merged.

## 2. Target stack

- Next.js App Router with TypeScript strict mode
- Tailwind CSS
- Zod for request, form, and environment validation
- Zustand for client-side board state and optimistic updates
- PostgreSQL with Prisma
- Clerk for authentication
- Vitest + React Testing Library for unit and component tests
- Playwright for end-to-end tests
- ESLint + Prettier
- GitHub Actions for CI and CD
- GHCR for the production Docker image

## 3. Commands

These scripts are introduced by the scaffold and tooling PRs. If a script is not present yet, do not invent a replacement workflow; wait for the relevant PR.

```bash
pnpm install
pnpm dev
pnpm build
pnpm start
pnpm lint
pnpm lint:fix
pnpm format
pnpm format:check
pnpm typecheck
pnpm test
pnpm test:watch
pnpm test:e2e
pnpm verify
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm db:studio
```

`pnpm verify` is the required pre-PR gate. It should run formatting, linting, type checking, unit tests, and a production build.

## 4. Repository layout

Target layout after the foundation PRs:

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/
│   ├── workflows/
│   ├── CODEOWNERS
│   └── PULL_REQUEST_TEMPLATE.md
├── docs/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── public/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (marketing)/
│   │   ├── (app)/
│   │   └── api/
│   ├── components/
│   ├── features/
│   │   ├── projects/
│   │   └── tasks/
│   ├── lib/
│   ├── stores/
│   └── types/
├── tests/
│   ├── unit/
│   └── e2e/
├── AGENTS.md
├── CONTRIBUTING.md
└── README.md
```

## 5. Two-account workflow

This repository deliberately uses two GitHub accounts to simulate a small team.

| Account      | Role                                         | Commit identity                                             |
| ------------ | -------------------------------------------- | ----------------------------------------------------------- |
| `richardtwc` | Maintainer, repository owner, infrastructure | `richardtwc <87139718+richardtwc@users.noreply.github.com>` |
| `sjtwc`      | Contributor, feature development             | `Richard Tsang <126203164+sjtwc@users.noreply.github.com>`  |

Rules:

1. The author of a PR is the account that opened it.
2. The reviewer is the **other** account. Never approve your own PR.
3. A human performs every merge. Agents must never run `gh pr merge`, enable auto-merge, or push directly to `main`.
4. A PR needs one approval from the non-author account before it can be merged.
5. Either account may click the merge button once the PR is approved and all required checks pass.

### Account switching

Prefer a per-command token for API calls:

```bash
GH_TOKEN="$(gh auth token --user richardtwc)" gh api user
GH_TOKEN="$(gh auth token --user sjtwc)" gh api user
```

For git push, switch the active account and switch back when finished:

```bash
gh auth switch --user sjtwc
git push -u origin HEAD
```

Never embed a token in a remote URL, commit it, or paste it into an issue, PR, or chat.

### Co-authorship

GitHub pull requests do not have a co-author field. Co-authorship is recorded in commit trailers.

```text
Co-authored-by: Richard Tsang <126203164+sjtwc@users.noreply.github.com>
Co-authored-by: richardtwc <87139718+richardtwc@users.noreply.github.com>
```

When a PR is intentionally paired, name both accounts in the PR description and include the trailer on the relevant commit.

## 6. Branch, commit, and PR rules

### Branches

Branch from an up-to-date `main` and use:

```text
docs/<short-slug>
chore/<short-slug>
feat/<short-slug>
fix/<short-slug>
test/<short-slug>
refactor/<short-slug>
```

Examples: `docs/team-conventions`, `feat/projects-data`, `test/e2e-crud`.

### Commits

Use Conventional Commits:

```text
<type>(<scope>): <imperative summary>

<why the change is needed>

<footer>
```

- Types: `feat`, `fix`, `docs`, `test`, `chore`, `refactor`, `perf`, `ci`, `build`.
- Keep the summary at 72 characters or fewer.
- Explain the reason in the body, not just the change.
- Reference the issue with `Closes #123` or `Refs #123`.

### Pull requests

- One concern per PR.
- Target 300–400 changed lines or fewer, excluding lockfiles, generated files, and snapshots.
- Use a Conventional Commit-style title.
- Fill in the PR template: summary, linked issue, changes, screenshots for UI work, test plan, and checklist.
- Keep the PR in draft until it is ready for review.
- Rebase on `main` before re-requesting review when the branch is behind.
- Do not force-push shared branches after a review unless you explain why in the PR.

## 7. Review rules

The reviewer must:

- Confirm the linked issue’s acceptance criteria are met.
- Read the diff for correctness, security, accessibility, and scope.
- Verify that tests cover the new behaviour, including failure paths where relevant.
- Run `pnpm verify` locally when the change is not trivial.
- Check that no secrets, credentials, or generated artefacts are committed.
- Leave actionable comments and approve only when the PR is ready.

Review states:

- **Comment** — feedback, no decision.
- **Request changes** — blockers that must be fixed before approval.
- **Approve** — ready for the human merge gate.

A new push dismisses an existing approval. The reviewer must re-approve the latest push.

## 8. Merge rules

- Merge method: **squash only**.
- The human merges manually through the GitHub UI or CLI.
- Deleting the branch after merge is enabled.
- Required before merge:
  - one non-author approval,
  - conversation resolution,
  - required CI checks (`quality` and `e2e`),
  - no force pushes or branch deletion on `main`.
- Agents stop at “approved + checks green” and report the PR URL.

Suggested squash message format:

```text
<type>(<scope>): <summary> (#<pr-number>)
```

## 9. Code conventions

- TypeScript strict mode; do not use `any` unless there is a documented reason.
- Validate every external boundary with Zod: forms, API bodies, query parameters, and environment variables.
- Server Components by default. Add `"use client"` only for interactivity, browser APIs, or client state.
- Keep Prisma access on the server.
- Check authentication and resource ownership on the server for every protected read and mutation.
- Use Route Handlers for the public API surface and Prisma-backed server reads for initial page data.
- Keep Zustand stores feature-scoped; do not create one global store.
- Use Tailwind utilities and the shared `cn` helper. Avoid inline styles.
- Use semantic HTML, labelled controls, visible focus states, and keyboard-accessible interactions.
- Prefer small, composable components over large page files.
- Keep error responses consistent and do not leak internal details to clients.

### Data layer

- Prisma 7 uses the `prisma-client` generator and the `@prisma/adapter-pg` driver adapter.
- Change `prisma/schema.prisma`, then create a migration with `pnpm db:migrate --name <change>`.
- Run `pnpm db:generate` after schema changes or when `src/generated/prisma` is missing.
- `src/generated/` is ignored and must not be committed.
- Applied migrations are immutable; never edit an existing migration.
- Use `pnpm db:migrate` locally and `pnpm db:migrate:deploy` in CI or a deployed environment.
- Do not use `prisma db push` for shared or production databases.

### Authentication

- `ClerkProvider` wraps the root layout; `src/proxy.ts` runs Clerk middleware using the Next.js 16 proxy convention.
- Use `requireUser()` for protected pages and `getCurrentUser()` for server logic that can handle an anonymous request.
- Check auth and ownership again inside Route Handlers and Server Functions; do not rely only on path matching in the proxy.
- Clerk user records are upserted into Prisma by `clerkId`.
- Never expose `CLERK_SECRET_KEY` or import `src/lib/env/server.ts` from client code.
- Use Clerk's `<Show>` component for server-rendered signed-in/signed-out UI. `SignedIn` and `SignedOut` were removed in Clerk Core 3.
- Auth pages use the shared `src/features/auth/clerk-appearance.ts` theme; do not duplicate Clerk styling per page.
- Keep a single `sr-only` `h1` on auth pages and let Clerk render its own branded header.
- Cross-link `/sign-in` and `/sign-up`, and keep the fallback redirect on `/dashboard`.
- Cover auth-page rendering, cross-links, and `requireUser()` redirect behaviour with tests.

### API surface

- Success responses use `{ data: ... }`.
- Errors use `{ error: { code, message, details? } }` through `apiError()`.
- Validate JSON bodies with `readJsonBody()` and Zod before touching Prisma.
- Check the Clerk user and resource ownership inside every Route Handler; do not rely only on the proxy.
- Next.js 16 route `params` are Promises: `const { id } = await params`.
- Use the shared project or task service rather than writing Prisma queries directly in a route.
- Tasks are authorised through the owning project (`project.ownerId`); do not trust a client-supplied `projectId` for ownership.
- Return `404` for resources the current user cannot see, not `403`, to avoid leaking existence.

### Project UI

- Server pages fetch initial projects through the project service and pass serialised `ProjectSummary` values to client components.
- Client mutations use `src/features/projects/client.ts` and surface `ApiClientError` messages.
- Project create/rename/delete interactions are optimistic and must roll back on failure.
- Use the shared `ProjectFilter` and `ProjectEmptyState` components for dashboard filtering and empty states.
- Keep dates as ISO strings in client state; format them at the edge.
- Use the shared Zod project schema for client-side form validation as well as server validation.

### Task board state

- Use `useTaskBoardStore` for client board state; do not duplicate task arrays in component state.
- Load project tasks with `setTasks()` and reset the store when leaving or switching projects.
- `moveTask()` is the only status-mutation path: it updates optimistically, rolls back on failure, and records a user-facing error.
- Disable a task's controls while `pendingTaskIds[taskId]` is true.
- Use `selectFilteredTasks()` for the visible task list and keep filter values in the store.
- Keep task dates as ISO strings in client state.

### Task board UI

- `TaskBoard` hydrates server-loaded tasks into the store and renders columns from store selectors.
- Use `TaskForm` for create/edit; it validates with the shared task schema and sends a full task payload.
- Task status moves go through `moveTask()`; edit and delete are optimistic with rollback.
- Disable card controls while a task is pending.
- Keep delete confirmations inline and keyboard-accessible.
- Use the shared `taskStatusLabels` and `taskPriorityLabels` maps for user-facing text.

### Container and CD

- The production image uses the Next.js standalone output and runs as the non-root `nextjs` user.
- `NEXT_PUBLIC_*` values are build arguments and are baked into the image.
- Never bake `CLERK_SECRET_KEY` or `DATABASE_URL` into the image; inject them at runtime.
- `.dockerignore` must keep `.env*`, `src/generated`, test artefacts, and local agent files out of the build context.
- The CD workflow runs only after CI succeeds on `main`, pushes SHA and `latest` tags to GHCR, and smoke-tests `/api/health`.
- Run `pnpm db:migrate:deploy` before starting a new image in an environment.
- Roll back by deploying the previous `sha-<commit>` tag; check migration compatibility first.

### Marketing pages

- Keep the public landing page a server component; do not depend on authenticated data.
- Use semantic sections with `aria-labelledby` and exactly one `h1`.
- Mark decorative illustrations and mockups `aria-hidden="true"`.
- Keep the skip-to-content link in the root layout working.
- Cover public-page content and CTA hrefs with RTL tests.

## 10. Testing

- Unit and component tests: Vitest + React Testing Library.
- Test Zod schemas, Zustand transitions, and important UI states.
- E2E tests: Playwright, covering public pages, auth redirects, and authenticated project and task CRUD.
- Mock Clerk and Prisma in unit tests; use a real Postgres service and a Clerk test user for E2E.
- E2E uses `@clerk/testing`: `tests/e2e/global.setup.ts` calls `clerkSetup()`, and authenticated tests use the `signedInPage` fixture from `tests/e2e/fixtures.ts`.
- Sign in with email-based `clerk.signIn()`; never hardcode test credentials.
- The `e2e` CI job runs against a Postgres 17 service container, applies migrations, installs Chromium, and uploads artifacts on failure.
- Skip browser tests with a clear message when Clerk keys or the E2E user email is missing.
- Every bug fix should include a regression test.
- Do not commit `.only` tests or disabled tests without an issue reference.

## 11. Security

- Secrets live in `.env.local` locally and GitHub Actions secrets in CI.
- `.env.example` contains names and placeholders only.
- Never commit `.env`, `.env.local`, tokens, keys, or session cookies.
- Do not expose server secrets through `NEXT_PUBLIC_*`.
- Treat all client input as untrusted; validate and authorise on the server.
- Use parameterised Prisma queries and ownership checks.
- Do not log secrets or full request bodies containing credentials.

## 12. Definition of Done

A PR is done when:

- The linked issue’s acceptance criteria are met.
- `pnpm verify` passes.
- New behaviour has unit and/or E2E coverage.
- UI changes are responsive and keyboard-accessible.
- Documentation and `.env.example` are updated when needed.
- The diff has no secrets, debug code, or unrelated changes.
- The other account has approved the latest push.
- All review conversations are resolved.

## 13. Agent operating rules

1. Read `AGENTS.md`, `README.md`, `CONTRIBUTING.md`, and the linked issue before editing.
2. Work only on the assigned branch and scope.
3. Make small, reviewable commits with clear messages.
4. Run the relevant checks before requesting review.
5. Do not modify another contributor’s branch without agreement.
6. Do not rewrite published history.
7. Do not push to `main`.
8. Do not merge, approve your own PR, or bypass branch protection.
9. Stop and ask when requirements are ambiguous, a secret is missing, or a dependency is unavailable.
10. Report the PR URL, checks, review state, and any follow-up work when handing off.

## 14. Roadmap

The 16-PR plan is tracked in `docs/workflow.md` and the GitHub milestone. The first checkpoint is S1, this documentation PR. Application implementation begins only after a human merges S1.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
