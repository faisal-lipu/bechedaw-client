"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, LogIn, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

const DEMO_ACCOUNTS = [
  { label: "Buyer", email: "buyer@bechedaw.com", pass: "Buyer123" },
  { label: "Seller", email: "seller@bechedaw.com", pass: "Seller123" },
  { label: "Admin", email: "admin@bechedaw.com", pass: "Admin123" },
];

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { hydrateUserFromAuth, refreshUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const redirectTo = searchParams.get("redirect");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email.trim() || !password) {
      setErrorMsg("Please enter both your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (error) {
        const msg = error.message || "Invalid email or password.";
        setErrorMsg(msg);
        toast.error(msg);
        return;
      }

      const authUser = data?.user as unknown as Record<string, unknown> | undefined;
      const profile = authUser
        ? hydrateUserFromAuth(authUser)
        : await refreshUser();

      if (authUser) {
        void refreshUser();
      }

      toast.success(`Welcome back${profile?.name ? `, ${profile.name}` : ""}!`);

      const roleDashboard =
        profile?.role === "admin"
          ? "/dashboard/admin"
          : profile?.role === "seller"
            ? "/dashboard/seller"
            : "/dashboard/user";

      const isMismatchedDashboardRedirect =
        redirectTo &&
        ((redirectTo.startsWith("/dashboard/admin") && profile?.role !== "admin") ||
          (redirectTo.startsWith("/dashboard/seller") && profile?.role !== "seller") ||
          (redirectTo.startsWith("/dashboard/user") && profile?.role !== "user"));

      if (redirectTo && redirectTo.startsWith("/") && !isMismatchedDashboardRedirect) {
        router.push(redirectTo);
      } else {
        router.push(roleDashboard);
      }
    } catch {
      setErrorMsg("Unable to sign in right now. Please try again.");
      toast.error("Sign in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: window.location.origin,
      });
    } catch {
      toast.error("Google sign-in is not enabled in this environment.");
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md items-center px-4 py-12">
      <Card className="w-full rounded-2xl border-border/80 shadow-md">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <CardTitle className="font-heading text-2xl font-extrabold">
            Sign in to Bechedaw.com
          </CardTitle>
          <CardDescription>
            Access your marketplace orders, wishlist, or seller inventory.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {errorMsg && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-medium">
                Email Address
              </label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="text-sm font-medium">
                Password
              </label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-10 rounded-xl pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" disabled={submitting} className="h-11 w-full rounded-xl font-semibold">
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="mr-2 h-4 w-4" />
                  Sign In
                </>
              )}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleGoogleSignIn}
            className="h-10 w-full rounded-xl font-medium"
          >
            Continue with Google
          </Button>

          <div className="rounded-xl border border-border/80 bg-muted/40 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Quick Fill Demo Credentials
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((demo) => (
                <button
                  key={demo.label}
                  type="button"
                  onClick={() => {
                    setEmail(demo.email);
                    setPassword(demo.pass);
                    setErrorMsg("");
                  }}
                  className="rounded-lg border border-border bg-card px-2 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  {demo.label}
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-sm text-muted-foreground">
            New to Bechedaw.com?{" "}
            <Link href="/register" className="font-semibold text-primary hover:underline">
              Create an account
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-muted-foreground">Loading...</div>}>
      <LoginFormContent />
    </Suspense>
  );
}
