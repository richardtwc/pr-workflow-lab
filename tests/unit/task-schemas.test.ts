import { describe, expect, it } from "vitest";

import {
  createTaskSchema,
  taskFilterSchema,
  updateTaskSchema,
} from "@/features/tasks/schemas";

describe("createTaskSchema", () => {
  it("applies defaults and trims text", () => {
    const parsed = createTaskSchema.parse({
      title: "  Review the PR  ",
      description: "  Check the diff  ",
    });

    expect(parsed).toEqual({
      title: "Review the PR",
      description: "Check the diff",
      status: "TODO",
      priority: "MEDIUM",
    });
  });

  it("accepts a due date string", () => {
    const parsed = createTaskSchema.parse({
      title: "Ship it",
      dueDate: "2026-12-31T00:00:00.000Z",
    });

    expect(parsed.dueDate).toBeInstanceOf(Date);
  });

  it("rejects an invalid status", () => {
    expect(
      createTaskSchema.safeParse({ title: "Ship it", status: "BLOCKED" })
        .success,
    ).toBe(false);
  });

  it("rejects unknown fields", () => {
    expect(
      createTaskSchema.safeParse({ title: "Ship it", projectId: "other" })
        .success,
    ).toBe(false);
  });
});

describe("updateTaskSchema", () => {
  it("accepts a status-only update", () => {
    expect(updateTaskSchema.safeParse({ status: "DONE" }).success).toBe(true);
  });

  it("accepts clearing the due date", () => {
    expect(updateTaskSchema.safeParse({ dueDate: null }).success).toBe(true);
  });

  it("rejects an empty update", () => {
    expect(updateTaskSchema.safeParse({}).success).toBe(false);
  });
});

describe("taskFilterSchema", () => {
  it("accepts status, priority, and search", () => {
    expect(
      taskFilterSchema.safeParse({
        status: "IN_PROGRESS",
        priority: "HIGH",
        q: "review",
      }).success,
    ).toBe(true);
  });

  it("rejects an invalid priority", () => {
    expect(taskFilterSchema.safeParse({ priority: "URGENT" }).success).toBe(
      false,
    );
  });
});
