import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, UserPlus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Create account",
};

export default function SignUpPage() {
  return (
    <Card className="w-full">
      <CardHeader className="items-center text-center">
        <span className="mb-2 flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <UserPlus className="size-5" aria-hidden="true" />
        </span>
        <CardTitle>Create a TaskFlow account</CardTitle>
        <CardDescription>
          The Clerk sign-up form is wired up in S3 and styled in S8.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="rounded-lg border border-dashed border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
          This placeholder keeps the sign-up route valid while the Clerk
          foundation lands.
        </p>
        <Link
          href="/"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          <ArrowLeft aria-hidden="true" />
          Back home
        </Link>
      </CardContent>
    </Card>
  );
}
