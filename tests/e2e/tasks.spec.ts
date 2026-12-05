import { expect, test } from "./fixtures";
import { hasAuthenticatedE2E } from "./clerk-config";

test.skip(
  !hasAuthenticatedE2E,
  "Set real Clerk keys and E2E_CLERK_USER_EMAIL to run authenticated E2E tests.",
);

test("creates, moves, edits, and deletes a task", async ({
  signedInPage: page,
}) => {
  const suffix = Date.now().toString(36);
  const projectName = `E2E task project ${suffix}`;
  const taskTitle = `E2E task ${suffix}`;
  const editedTitle = `E2E edited ${suffix}`;

  await page.getByRole("button", { name: "New project" }).click();
  await page.getByLabel("Name").fill(projectName);
  await page.getByRole("button", { name: "Create project" }).click();
  await expect(page.getByRole("heading", { name: projectName })).toBeVisible();

  const projectCard = page
    .getByTestId("project-card")
    .filter({ hasText: projectName });
  await projectCard.getByRole("link", { name: "Open" }).click();

  await expect(page).toHaveURL(/\/projects\//);
  await expect(page.getByRole("heading", { name: "Task board" })).toBeVisible();

  await page.getByRole("button", { name: "New task" }).click();
  await page.getByLabel("Title").fill(taskTitle);
  await page.getByLabel("Description").fill("Created by Playwright");
  await page.getByRole("button", { name: "Create task" }).click();
  await expect(page.getByText(taskTitle)).toBeVisible();

  const taskCard = page.getByTestId("task-card").filter({ hasText: taskTitle });
  await taskCard
    .getByRole("combobox", { name: `Move ${taskTitle}` })
    .selectOption("DONE");

  await expect(
    page.getByRole("region", { name: "Done" }).getByText(taskTitle),
  ).toBeVisible();

  await taskCard.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("Title").fill(editedTitle);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText(editedTitle)).toBeVisible();

  const editedCard = page
    .getByTestId("task-card")
    .filter({ hasText: editedTitle });
  await editedCard.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Delete task" }).click();
  await expect(page.getByText(editedTitle)).toHaveCount(0);

  await page.getByRole("link", { name: "Back to dashboard" }).click();
  await expect(page).toHaveURL(/\/dashboard/);

  const cleanupCard = page
    .getByTestId("project-card")
    .filter({ hasText: projectName });
  await cleanupCard.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Delete project" }).click();
  await expect(page.getByRole("heading", { name: projectName })).toHaveCount(0);
});
