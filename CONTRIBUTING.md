# Contributing to TaskFlow

Thanks for helping with TaskFlow. This project is a small, deliberately realistic fullstack codebase used to practise a two-account pull-request workflow.

## Before you start

1. Read [`AGENTS.md`](AGENTS.md) and [`docs/workflow.md`](docs/workflow.md).
2. Check the issue and its acceptance criteria.
3. Make sure your clone uses the correct git identity:

```bash
git config user.name
git config user.email
```

Expected identities:

| Account      | Name            | Email                                          |
| ------------ | --------------- | ---------------------------------------------- |
| `richardtwc` | `richardtwc`    | `87139718+richardtwc@users.noreply.github.com` |
| `sjtwc`      | `Richard Tsang` | `126203164+sjtwc@users.noreply.github.com`     |

## Development setup

```bash
pnpm install
pnpm exec playwright install chromium
cp .env.example .env.local
# Fill in real Clerk development keys in .env.local.
docker compose up -d db
pnpm db:migrate
pnpm db:seed
pnpm dev
```

After changing `prisma/schema.prisma`, create and apply a migration, then regenerate the client:

```bash
pnpm db:migrate --name <change-name>
pnpm db:generate
```

Run the full pre-PR gate:

```bash
pnpm verify
```

Run the browser suite when the change touches a user-facing flow:

```bash
pnpm test:e2e
```

Authenticated E2E needs real Clerk keys plus `E2E_CLERK_USER_EMAIL`; the password is optional when using email-based sign-in. The suite skips with a clear reason when they are missing.

## Workflow

### 1. Sync `main`

```bash
git checkout main
git pull --ff-only origin main
```

### 2. Create a branch

Use a typed, descriptive branch name:

```text
docs/team-conventions
chore/scaffold-web
feat/projects-data
feat/tasks-ui
test/e2e-crud
fix/task-rollback
```

### 3. Make a focused change

- Keep the diff small and related to the issue.
- Do not mix refactors with features.
- Add or update tests.
- Update documentation and `.env.example` when configuration changes.

### 4. Commit

Use Conventional Commits:

```text
feat(projects): add project creation endpoint

Validate the request body with Zod and scope the project to the
authenticated Clerk user.

Closes #12
```

Rules:

- Imperative summary, 72 characters or fewer.
- Explain _why_ in the body.
- Reference the issue.
- Do not commit secrets, generated build output, or editor files.

### 5. Push and open a PR

```bash
git push -u origin HEAD
gh pr create --base main --fill
```

Use a Conventional Commit-style PR title and complete the template.

### 6. Review

The **other** account reviews the PR. The author must not approve their own PR.

Reviewers check:

- acceptance criteria,
- correctness and edge cases,
- authentication and ownership checks,
- validation at boundaries,
- test coverage,
- accessibility,
- secret handling,
- scope and diff size.

### 7. Address feedback

Push fixes to the same branch. A new push dismisses the previous approval, so the reviewer must re-approve the latest push.

### 8. Merge

A human squash-merges the PR once:

- the non-author account has approved the latest push,
- all required checks pass,
- every conversation is resolved.

Agents must not merge. The merge button may be used by either account.

### 9. Clean up

```bash
git checkout main
git pull --ff-only origin main
git branch -d <branch>
```

## PR checklist

- [ ] Linked issue and acceptance criteria
- [ ] Conventional Commit title
- [ ] Focused diff, no unrelated changes
- [ ] Unit/component tests added or updated
- [ ] E2E coverage for user-facing flows where relevant
- [ ] `pnpm verify` passes
- [ ] Screenshots or recordings for UI changes
- [ ] Responsive and keyboard-accessible
- [ ] Docs and `.env.example` updated
- [ ] No secrets or debug code
- [ ] Review conversations resolved

## Review checklist

- [ ] The change matches the issue and PR description
- [ ] Auth and ownership checks are server-side
- [ ] Inputs are validated with Zod
- [ ] Errors are handled consistently
- [ ] Tests cover success and failure paths
- [ ] No secret leakage or unsafe logging
- [ ] UI is accessible and responsive
- [ ] The diff is reviewable in one sitting
- [ ] The branch is up to date with `main`

## Labels

| Label              | Meaning                               |
| ------------------ | ------------------------------------- |
| `type: feature`    | New user-facing capability            |
| `type: bug`        | Defect or regression                  |
| `type: chore`      | Tooling, CI, docs, maintenance        |
| `area: web`        | Next.js pages and components          |
| `area: api`        | Route Handlers and services           |
| `area: data`       | Prisma schema and migrations          |
| `area: auth`       | Clerk integration                     |
| `area: testing`    | Unit, component, or E2E tests         |
| `area: ci`         | GitHub Actions and release automation |
| `priority: high`   | Blocks the current milestone          |
| `priority: medium` | Normal milestone work                 |
| `priority: low`    | Nice to have                          |

## Co-authorship

Co-authorship is recorded on commits:

```text
Co-authored-by: Richard Tsang <126203164+sjtwc@users.noreply.github.com>
Co-authored-by: richardtwc <87139718+richardtwc@users.noreply.github.com>
```

Name both accounts in the PR description when a PR is intentionally paired.

## Questions

Open an issue with the `type: chore` template or ask in the PR. Do not put credentials or private data in an issue.
