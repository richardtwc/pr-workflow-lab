# Deployment

TaskFlow ships as a standalone Next.js container image. The CD workflow publishes the image to GHCR after a successful CI run on `main`.

## Image tags

```text
ghcr.io/richardtwc/pr-workflow-lab:latest
ghcr.io/richardtwc/pr-workflow-lab:sha-<commit>
```

Use the `sha-<commit>` tag for deployments and rollbacks. `latest` is a convenience tag for local exploration.

## CI/CD flow

1. A pull request runs `quality` and `e2e`.
2. A merge to `main` runs `quality` and `e2e` again.
3. When CI succeeds, the CD workflow runs.
4. CD builds the Docker image, pushes both tags to GHCR, and runs a container health smoke test.

The CD workflow uses:

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` as a build argument (public, baked into the client bundle)
- `CLERK_SECRET_KEY` only at runtime
- `GITHUB_TOKEN` to push to GHCR

`DATABASE_URL` and `CLERK_SECRET_KEY` are intentionally not baked into the image.

## Build locally

```bash
docker build \
  --build-arg NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="$NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY" \
  -t taskflow:local .
```

Optional build arguments:

```text
NEXT_PUBLIC_APP_URL
NEXT_PUBLIC_CLERK_SIGN_IN_URL
NEXT_PUBLIC_CLERK_SIGN_UP_URL
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL
```

## Run the image

```bash
docker run --rm -p 3000:3000 \
  -e DATABASE_URL="postgresql://user:password@host:5432/taskflow?schema=public" \
  -e CLERK_SECRET_KEY="sk_test_..." \
  ghcr.io/richardtwc/pr-workflow-lab:latest
```

The container listens on `0.0.0.0:3000` as the non-root `nextjs` user. It exposes:

- `/api/health` — public liveness endpoint used by the container healthcheck and CD smoke test
- `/` — landing page
- `/dashboard` — authenticated project dashboard
- `/projects/:id` — authenticated task board

## Database

The image does not run migrations automatically. Run them once per environment before starting the new image:

```bash
DATABASE_URL="postgresql://..." pnpm db:migrate:deploy
```

Then start the container with the same `DATABASE_URL`.

## Pull from GHCR

If the package is private:

```bash
echo "$GITHUB_TOKEN" | docker login ghcr.io -u <github-user> --password-stdin
docker pull ghcr.io/richardtwc/pr-workflow-lab:sha-<commit>
```

For public packages, `docker pull` works without a login.

## Rollback

Deploy the previous image tag by SHA:

```bash
docker pull ghcr.io/richardtwc/pr-workflow-lab:sha-<previous-commit>
docker run --rm -p 3000:3000 \
  -e DATABASE_URL="postgresql://..." \
  -e CLERK_SECRET_KEY="sk_test_..." \
  ghcr.io/richardtwc/pr-workflow-lab:sha-<previous-commit>
```

Because migrations are forward-only in this sample, check compatibility before rolling back across a schema change. If a migration is not backward-compatible, restore the database or ship a forward fix.

## Health check

```bash
curl -fsS http://localhost:3000/api/health
```

Expected response:

```json
{
  "status": "ok",
  "service": "taskflow",
  "timestamp": "2026-12-05T00:00:00.000Z"
}
```

## Notes

- `NEXT_PUBLIC_*` values are baked into the build. Changing them requires rebuilding and republishing the image.
- Runtime secrets belong in the deployment environment or secret manager, never in the image.
- The CD workflow only runs after CI succeeds on `main`.
- The smoke test starts the image with a dummy database URL because `/api/health` does not query the database.
