import { SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { clerkAppearance } from "@/features/auth/clerk-appearance";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function SignInPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center lg:text-left">
        <Badge variant="outline">Welcome back</Badge>
        <h1 className="sr-only">Sign in to TaskFlow</h1>
        <p className="text-sm text-muted-foreground">
          Sign in to pick up your projects and task board.
        </p>
      </div>

      <SignIn
        appearance={clerkAppearance}
        signUpUrl="/sign-up"
        fallbackRedirectUrl="/dashboard"
      />

      <p className="text-center text-sm text-muted-foreground">
        New to TaskFlow?{" "}
        <Link
          href="/sign-up"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
