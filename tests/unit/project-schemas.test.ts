import { describe, expect, it } from "vitest";

import {
  createProjectSchema,
  updateProjectSchema,
} from "@/features/projects/schemas";

describe("createProjectSchema", () => {
  it("trims valid project input", () => {
    const parsed = createProjectSchema.parse({
      name: "  Demo project  ",
      description: "  A short description  ",
    });

    expect(parsed).toEqual({
      name: "Demo project",
      description: "A short description",
    });
  });

  it("rejects an empty name", () => {
    expect(createProjectSchema.safeParse({ name: "   " }).success).toBe(false);
  });

  it("rejects unknown fields", () => {
    expect(
      createProjectSchema.safeParse({ name: "Demo", ownerId: "someone" })
        .success,
    ).toBe(false);
  });

  it("accepts a missing description", () => {
    expect(createProjectSchema.safeParse({ name: "Demo" }).success).toBe(true);
  });
});

describe("updateProjectSchema", () => {
  it("accepts a partial update", () => {
    expect(updateProjectSchema.safeParse({ name: "Renamed" }).success).toBe(
      true,
    );
  });

  it("rejects an empty update", () => {
    expect(updateProjectSchema.safeParse({}).success).toBe(false);
  });

  it("allows clearing the description with null", () => {
    expect(updateProjectSchema.safeParse({ description: null }).success).toBe(
      true,
    );
  });
});
