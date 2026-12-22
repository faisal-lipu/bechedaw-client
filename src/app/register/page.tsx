"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, ShoppingBag, Store, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/auth-client";

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { hydrateUserFromAuth, refreshUser } = useAuth();

  const initialRole = searchParams.get("role") === "sell" ? "sell" : "buy";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [accountType, setAccountType] = useState<"buy" | "sell">(initialRole);
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const hasMinLen = password.length >= 6;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (name.trim().length < 2) {
      setErrorMsg("Full name must be at least 2 characters.");
      return;
    }

    if (!email.trim().includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    if (!hasMinLen || !hasUpper || !hasLower) {
      setErrorMsg(
        "Password must be at least 6 characters long and contain both uppercase and lowercase letters.",
      );
      return;
    }

    if (accountType === "sell" && businessName.trim().length < 2) {
      setErrorMsg("Please provide your store or business name to register as a seller.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        ...(profileImage.trim() ? { image: profileImage.trim() } : {}),
        accountType,
        ...(accountType === "sell"
          ? {
              businessName: businessName.trim(),
              businessDescription: businessDescription.trim(),
            }
          : {}),
      };

      const { data, error } = await authClient.signUp.email(
        payload as Parameters<typeof authClient.signUp.email>[0],
      );

      if (error) {
        const msg = error.message || "Registration failed. Email may already be in use.";
        setErrorMsg(msg);
        toast.error(msg);
        return;
      }

      const authUser = data?.user as unknown as Record<string, unknown> | undefined;
      if (authUser) {
        hydrateUserFromAuth(authUser);
        void refreshUser();
      } else {
        await refreshUser();
      }

      if (accountType === "sell") {
        toast.success(
          "Seller account created with Pending status! An admin will review and approve your account.",
        );
        router.push("/dashboard/seller");
      } else {
        toast.success("Welcome to Bechedaw.com! Your buyer account is active.");
        router.push("/dashboard/user");
      }
    } catch {
      setErrorMsg("Could not complete registration. Please try again.");
      toast.error("Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[85vh] max-w-lg items-center px-4 py-12">
      <Card className="w-full rounded-2xl border-border/80 shadow-md">
        <CardHeader className="space-y-1.5 text-center">
          <CardTitle className="font-heading text-2xl font-extrabold">
            Create Your Bechedaw.com Account
          </CardTitle>
          <CardDescription>
            Choose whether you want to buy verified deals or apply to sell products.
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
              <span className="text-sm font-medium">I want to:</span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setAccountType("buy")}
                  className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-all ${
                    accountType === "buy"
                      ? "border-primary bg-primary/8 ring-2 ring-primary/20"
                      : "border-border hover:bg-muted/60"
                  }`}
                >
                  <ShoppingBag className="h-5 w-5 text-primary shrink-0" />
                  <div>
                    <p className="text-sm font-bold">Buy</p>
                    <p className="text-[11px] text-muted-foreground">Active immediately</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setAccountType("sell")}
                  className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-all ${
                    accountType === "sell"
                      ? "border-primary bg-primary/8 ring-2 ring-primary/20"
                      : "border-border hover:bg-muted/60"
                  }`}
                >
                  <Store className="h-5 w-5 text-amber-600 shrink-0" />
                  <div>
                    <p className="text-sm font-bold">I want to Sell</p>
                    <p className="text-[11px] text-muted-foreground">Requires admin approval</p>
                  </div>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="name" className="text-sm font-medium">
                Full Name
              </label>
              <Input
                id="name"
                placeholder="e.g., Rafiqul Islam"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="text-sm font-medium">
                Email Address
              </label>
              <Input
                id="reg-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profileImage" className="text-sm font-medium">
                Profile Image URL <span className="text-xs text-muted-foreground">(optional)</span>
              </label>
              <Input
                id="profileImage"
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={profileImage}
                onChange={(e) => setProfileImage(e.target.value)}
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-password" className="text-sm font-medium">
                Password
              </label>
              <div className="relative">
                <Input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Min 6 chars, upper & lowercase"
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
              <div className="flex flex-wrap gap-3 pt-1 text-[11px]">
                <span className={hasMinLen ? "text-emerald-700 font-medium" : "text-muted-foreground"}>
                  • 6+ characters
                </span>
                <span className={hasUpper ? "text-emerald-700 font-medium" : "text-muted-foreground"}>
                  • 1 uppercase letter
                </span>
                <span className={hasLower ? "text-emerald-700 font-medium" : "text-muted-foreground"}>
                  • 1 lowercase letter
                </span>
              </div>
            </div>

            {accountType === "sell" && (
              <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
                <p className="text-xs font-semibold text-amber-900">
                  Seller Details (Reviewed by Admin before listing access)
                </p>
                <div className="space-y-1.5">
                  <label htmlFor="businessName" className="text-xs font-medium">
                    Store / Business Name
                  </label>
                  <Input
                    id="businessName"
                    placeholder="e.g., Dhaka Gadget Hub"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    required
                    className="h-9 rounded-lg bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="businessDescription" className="text-xs font-medium">
                    What do you plan to sell?
                  </label>
                  <Textarea
                    id="businessDescription"
                    rows={2}
                    placeholder="Briefly describe your items and location..."
                    value={businessDescription}
                    onChange={(e) => setBusinessDescription(e.target.value)}
                    className="rounded-lg bg-white"
                  />
                </div>
              </div>
            )}

            <Button type="submit" disabled={submitting} className="h-11 w-full rounded-xl font-semibold">
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-4 w-4" />
                  {accountType === "sell" ? "Register as Seller" : "Create Buyer Account"}
                </>
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-muted-foreground">Loading...</div>}>
      <RegisterFormContent />
    </Suspense>
  );
}
