import { describe, expect, it } from "vitest";

import { cn } from "@/lib/utils";

describe("cn", () => {
  it("merges conflicting Tailwind utilities", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });

  it("drops falsey values", () => {
    expect(cn("text-sm", false, null, undefined, "font-semibold")).toBe(
      "text-sm font-semibold",
    );
  });
});
