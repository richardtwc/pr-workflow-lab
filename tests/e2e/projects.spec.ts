import { expect, test } from "./fixtures";
import { hasAuthenticatedE2E } from "./clerk-config";

test.skip(
  !hasAuthenticatedE2E,
  "Set real Clerk keys and E2E_CLERK_USER_EMAIL to run authenticated E2E tests.",
);

test("creates, renames, and deletes a project", async ({
  signedInPage: page,
}) => {
  const suffix = Date.now().toString(36);
  const projectName = `E2E project ${suffix}`;
  const renamedProject = `E2E renamed ${suffix}`;

  await page.getByRole("button", { name: "New project" }).click();
  await page.getByLabel("Name").fill(projectName);
  await page.getByLabel("Description").fill("Created by Playwright");
  await page.getByRole("button", { name: "Create project" }).click();

  await expect(page.getByRole("heading", { name: projectName })).toBeVisible();

  const projectCard = page
    .getByTestId("project-card")
    .filter({ hasText: projectName });

  await projectCard.getByRole("button", { name: "Rename" }).click();
  await page.getByLabel("Name").fill(renamedProject);
  await page.getByRole("button", { name: "Save changes" }).click();

  await expect(
    page.getByRole("heading", { name: renamedProject }),
  ).toBeVisible();

  const renamedCard = page
    .getByTestId("project-card")
    .filter({ hasText: renamedProject });

  await renamedCard.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Delete project" }).click();

  await expect(page.getByRole("heading", { name: renamedProject })).toHaveCount(
    0,
  );
});
