import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: ReactNode;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("@clerk/nextjs", () => ({
  SignIn: (props: {
    appearance?: unknown;
    signUpUrl?: string;
    fallbackRedirectUrl?: string;
  }) => (
    <div
      data-testid="clerk-sign-in"
      data-sign-up-url={props.signUpUrl}
      data-fallback-redirect-url={props.fallbackRedirectUrl}
      data-has-appearance={String(Boolean(props.appearance))}
    />
  ),
  SignUp: (props: {
    appearance?: unknown;
    signInUrl?: string;
    fallbackRedirectUrl?: string;
  }) => (
    <div
      data-testid="clerk-sign-up"
      data-sign-in-url={props.signInUrl}
      data-fallback-redirect-url={props.fallbackRedirectUrl}
      data-has-appearance={String(Boolean(props.appearance))}
    />
  ),
}));

import { clerkAppearance } from "@/features/auth/clerk-appearance";
import SignInPage from "@/app/(auth)/sign-in/[[...sign-in]]/page";
import SignUpPage from "@/app/(auth)/sign-up/[[...sign-up]]/page";

describe("SignInPage", () => {
  it("renders the branded Clerk sign-in and sign-up link", () => {
    render(<SignInPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Sign in to TaskFlow" }),
    ).toBeInTheDocument();

    const signIn = screen.getByTestId("clerk-sign-in");
    expect(signIn).toHaveAttribute("data-sign-up-url", "/sign-up");
    expect(signIn).toHaveAttribute("data-fallback-redirect-url", "/dashboard");
    expect(signIn).toHaveAttribute("data-has-appearance", "true");

    expect(
      screen.getByRole("link", { name: "Create an account" }),
    ).toHaveAttribute("href", "/sign-up");
  });
});

describe("SignUpPage", () => {
  it("renders the branded Clerk sign-up and sign-in link", () => {
    render(<SignUpPage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Create a TaskFlow account",
      }),
    ).toBeInTheDocument();

    const signUp = screen.getByTestId("clerk-sign-up");
    expect(signUp).toHaveAttribute("data-sign-in-url", "/sign-in");
    expect(signUp).toHaveAttribute("data-fallback-redirect-url", "/dashboard");
    expect(signUp).toHaveAttribute("data-has-appearance", "true");

    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/sign-in",
    );
  });
});

describe("clerkAppearance", () => {
  it("uses the shared design tokens", () => {
    expect(clerkAppearance.variables.colorPrimary).toBe("var(--color-primary)");
    expect(clerkAppearance.elements.formButtonPrimary).toContain("bg-primary");
  });
});
