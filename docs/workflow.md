# Two-account PR workflow

This document is the operational guide for the `richardtwc` + `sjtwc` workflow. It is intentionally explicit so an AI agent can follow it without guessing.

## Accounts

| Account      | Role                                         | Commit name     | Commit email                                   |
| ------------ | -------------------------------------------- | --------------- | ---------------------------------------------- |
| `richardtwc` | Maintainer, repository owner, infrastructure | `richardtwc`    | `87139718+richardtwc@users.noreply.github.com` |
| `sjtwc`      | Contributor, feature development             | `Richard Tsang` | `126203164+sjtwc@users.noreply.github.com`     |

The reviewer is always the account that did **not** open the PR.

## One-time setup

### Clones

Use two separate clones so each account has its own git identity and working tree:

```bash
git clone https://github.com/richardtwc/pr-workflow-lab.git richardtwc-clone
git clone https://github.com/richardtwc/pr-workflow-lab.git sjtwc-clone

git -C richardtwc-clone config user.name "richardtwc"
git -C richardtwc-clone config user.email "87139718+richardtwc@users.noreply.github.com"

git -C sjtwc-clone config user.name "Richard Tsang"
git -C sjtwc-clone config user.email "126203164+sjtwc@users.noreply.github.com"
```

### Account switching

For GitHub API commands, prefer a per-command token:

```bash
GH_TOKEN="$(gh auth token --user richardtwc)" gh api user
GH_TOKEN="$(gh auth token --user sjtwc)" gh api user
```

For `git push`, switch the active account, then switch back:

```bash
gh auth switch --user sjtwc
git push -u origin HEAD
gh auth switch --user richardtwc
```

Never put a token in a git remote URL or commit it.

### Secrets

Clerk and Playwright values belong in `.env.local` locally and in GitHub Actions secrets in CI:

```bash
gh secret set NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY --repo richardtwc/pr-workflow-lab
gh secret set CLERK_SECRET_KEY --repo richardtwc/pr-workflow-lab
gh secret set E2E_CLERK_USER_EMAIL --repo richardtwc/pr-workflow-lab
gh secret set E2E_CLERK_USER_PASSWORD --repo richardtwc/pr-workflow-lab
```

The commands prompt for the value. Do not pass secrets on the command line, and do not paste them into chat, issues, or PRs.

## The 16-PR roadmap

Every `S*` PR is authored by `sjtwc` and reviewed by `richardtwc`.  
Every `R*` PR is authored by `richardtwc` and reviewed by `sjtwc`.

| Wave | ID  | Author     | Branch                  | Delivers                                                                 | Depends on |
| ---- | --- | ---------- | ----------------------- | ------------------------------------------------------------------------ | ---------- |
| 0    | S1  | sjtwc      | `docs/team-conventions` | Docs, templates, `.gitignore`, `.env.example`, CODEOWNERS, this workflow | —          |
| 1    | R1  | richardtwc | `chore/scaffold-web`    | Next.js + TS + Tailwind, app shell, UI primitives                        | S1         |
| 1    | R2  | richardtwc | `chore/tooling-tests`   | ESLint, Prettier, Vitest/RTL, Playwright config, scripts, smoke tests    | R1         |
| 1    | R3  | richardtwc | `chore/ci-quality`      | CI quality workflow, pnpm caching, env placeholders                      | R2         |
| 1    | S2  | sjtwc      | `feat/data-prisma`      | Prisma schema/migration, Docker Postgres, seed, DB scripts               | R1         |
| 1    | S3  | sjtwc      | `feat/auth-clerk`       | Clerk provider/proxy, env validation, auth helpers, user sync            | S2         |
| 2    | R4  | richardtwc | `feat/projects-data`    | Project Zod schemas, Prisma service, API routes, unit tests              | S3         |
| 2    | S4  | sjtwc      | `feat/tasks-data`       | Task Zod schemas, Prisma service, API routes, unit tests                 | S3         |
| 2    | R5  | richardtwc | `feat/projects-ui`      | Dashboard project CRUD, detail shell, RTL tests — **paired with sjtwc**  | R4         |
| 2    | S5  | sjtwc      | `feat/tasks-store`      | Zustand store, optimistic update/rollback, unit tests                    | S4         |
| 2    | S6  | sjtwc      | `feat/tasks-ui`         | Task board, forms, filters, RTL tests                                    | R5, S5     |
| 2    | S7  | sjtwc      | `feat/landing-page`     | Marketing landing page, nav CTA, accessibility pass                      | R2         |
| 2    | S8  | sjtwc      | `feat/auth-pages`       | Sign-in/up pages, Clerk appearance, redirect tests                       | S3         |
| 3    | R6  | richardtwc | `test/e2e-infra`        | Playwright fixtures, Clerk test auth, public + redirect E2E              | S8, R5     |
| 3    | R7  | richardtwc | `test/e2e-crud`         | Authenticated project/task E2E, CI E2E job                               | R6, S6     |
| 3    | R8  | richardtwc | `chore/cd-ghcr`         | Dockerfile, standalone build, GHCR workflow, release docs                | R3, R7     |

### Merge order

- **Wave 0:** S1. Stop for human review and merge.
- **Wave 1:** R1 → R2 → R3 → S2 → S3. S2/S3 can be developed alongside R3.
- **Wave 2:** R4 and S4 in parallel → R5 and S5 in parallel → S6; S7 and S8 can merge alongside once their dependencies are in.
- **Wave 3:** R6 → R7 → R8.

Branches that are behind `main` should be rebased before the final review. Do not force-push a branch while a review is in progress without saying why.

## Daily loop

### 1. Sync

```bash
cd sjtwc-clone   # or richardtwc-clone
git checkout main
git pull --ff-only origin main
```

### 2. Branch

```bash
git checkout -b feat/projects-data
```

### 3. Implement

- Read `AGENTS.md` and the linked issue.
- Keep the change inside the PR’s scope.
- Add tests and documentation.

### 4. Verify

```bash
pnpm verify
```

If the E2E suite is relevant:

```bash
pnpm exec playwright install chromium
pnpm test:e2e
```

### 5. Commit and push

```bash
git add .
git commit -m "feat(projects): add project creation endpoint"
git push -u origin HEAD
```

Use the correct active account for the push.

### 6. Open the PR

```bash
gh pr create --base main --fill
```

Use a conventional title, link the issue, and complete the template. Mark the PR ready for review only when checks are expected to pass.

### 7. Review

The other account reviews:

```bash
GH_TOKEN="$(gh auth token --user richardtwc)" gh pr review <number> --repo richardtwc/pr-workflow-lab --comment
```

Approve only when the latest push is ready:

```bash
GH_TOKEN="$(gh auth token --user richardtwc)" gh pr review <number> --repo richardtwc/pr-workflow-lab --approve --body "Reviewed the latest push. Acceptance criteria, tests, and security checks look good."
```

Request changes when needed:

```bash
GH_TOKEN="$(gh auth token --user richardtwc)" gh pr review <number> --repo richardtwc/pr-workflow-lab --request-changes --body "Please add the rollback test and resolve the ownership check comment."
```

### 8. Address feedback

Push to the same branch. The previous approval is dismissed. The reviewer re-approves the new latest push.

### 9. Human merge gate

The agent stops here. A human merges manually:

- Open the PR URL.
- Confirm the non-author approval and green checks.
- Use **Squash and merge**.
- Use the suggested squash title.
- Confirm branch deletion.

Either account may perform the merge. Branch protection does not require a specific merger, only a non-author approval.

### 10. Sync after merge

```bash
git checkout main
git pull --ff-only origin main
git fetch --prune
```

## Co-authored PR: R5

R5 is the intentional pair PR.

1. `richardtwc` opens the PR and writes the main project UI.
2. `sjtwc` contributes the project empty state and filter slice.
3. The contribution is recorded with:

```text
feat(projects): add project empty state and filter

Co-authored-by: Richard Tsang <126203164+sjtwc@users.noreply.github.com>
```

4. `richardtwc` makes the final push so the “approve the latest push” rule is satisfied by `sjtwc`’s review.
5. `sjtwc` reviews and approves.
6. The PR body lists both accounts under **Co-authors**.
7. A human merges with either account.

If `sjtwc` pushes the contribution commit directly, `richardtwc` must still make the final push before `sjtwc` approves; otherwise the latest-push rule can block the approval.

## Branch protection

`main` is protected with:

- Require a pull request before merging
- Require one approving review
- Dismiss stale approvals on new commits
- Require approval of the most recent reviewable push
- Require review from Code Owners
- Require conversation resolution
- Block force pushes
- Block branch deletion
- Enforce the rules for administrators
- Squash merge only
- Delete the branch after merge

The quality workflow lives in `.github/workflows/ci.yml`. It uses placeholder Clerk and database values so the build needs no real secrets.

Required checks are enabled progressively:

- Before R3: review only.
- After R3: `quality` is required.
- After R7: `e2e` is also required.
- Current state: both `quality` and `e2e` are required.

## Agent hard stops

An agent must stop and hand off when:

- the PR is approved and checks are green,
- a required secret is missing,
- a dependency PR is not merged,
- the branch has conflicts that require a product decision,
- the change would exceed the PR’s stated scope.

An agent must never:

- push to `main`,
- run `gh pr merge`,
- enable auto-merge,
- approve its own PR,
- bypass or disable branch protection,
- commit secrets,
- rewrite published history without agreement.

## Troubleshooting

### “Approval is stale”

A new commit was pushed. The reviewer must approve the latest push.

### “Latest push must be approved”

The most recent push was made by the reviewer. Have the author make the final push, or have a different account approve. For paired PRs, the author should make the final push.

### “Review required from Code Owners”

The non-author account must approve. Confirm `CODEOWNERS` includes both accounts and that the reviewer has write access.

### “Required check is missing”

The check has not been created yet. Required checks are added after the workflow PR that introduces them. Do not add a check name before the workflow exists.

### “Cannot push”

Confirm the active account and collaborator access:

```bash
gh auth status
git remote -v
```

Do not add a token to the remote URL.
