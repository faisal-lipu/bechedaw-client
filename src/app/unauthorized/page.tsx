"use client";

import Link from "next/link";
import { ShieldAlert, Home, LayoutDashboard, LogIn } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function UnauthorizedPage() {
  const { user } = useAuth();

  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "seller"
        ? "/dashboard/seller"
        : "/dashboard/user";

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <ShieldAlert className="h-10 w-10" />
      </div>
      <p className="mt-6 text-sm font-bold uppercase tracking-widest text-destructive">
        Access Restricted
      </p>
      <h1 className="font-heading mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
        Unauthorized Access
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        You do not have the required permissions or verified role to view this page.{" "}
        {user
          ? "Return to your own dashboard or explore the marketplace."
          : "Sign in with an authorized account or return to the marketplace."}
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {user ? (
          <Link href={dashboardHref} className={cn(buttonVariants({ size: "lg" }), "rounded-xl px-6")}>
            <LayoutDashboard className="mr-2 h-4 w-4" />
            Go to My Dashboard
          </Link>
        ) : (
          <Link
            href="/login"
            className={cn(buttonVariants({ size: "lg" }), "rounded-xl px-6")}
          >
            <LogIn className="mr-2 h-4 w-4" />
            Sign In
          </Link>
        )}
        <Link
          href="/"
          className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-xl px-6")}
        >
          <Home className="mr-2 h-4 w-4" />
          Return Home
        </Link>
      </div>
    </div>
  );
}
