import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Button } from "@/components/ui/button";

describe("Button", () => {
  it("renders its label and handles clicks", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<Button onClick={onClick}>Create project</Button>);

    const button = screen.getByRole("button", { name: "Create project" });
    expect(button).toBeVisible();

    await user.click(button);

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not fire when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <Button disabled onClick={onClick}>
        Delete project
      </Button>,
    );

    await user.click(screen.getByRole("button", { name: "Delete project" }));

    expect(onClick).not.toHaveBeenCalled();
  });
});
