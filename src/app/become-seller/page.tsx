"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, Loader2, ShieldCheck, Store, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { SellerApplication } from "@/types/marketplace";

export default function BecomeSellerPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [application, setApplication] = useState<SellerApplication | null>(null);
  const [fetchedForUserId, setFetchedForUserId] = useState<string | null>(null);
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [nidOrDocument, setNidOrDocument] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (authLoading || !user) return;

    if (user.role === "seller" && user.sellerStatus === "approved") {
      router.replace("/dashboard/seller");
      return;
    }

    let active = true;
    apiFetch<SellerApplication | null>("/seller-applications/me", { authRequired: true })
      .then((res) => {
        if (active) setApplication(res);
      })
      .catch(() => {
        if (active) setApplication(null);
      })
      .finally(() => {
        if (active) setFetchedForUserId(user.id);
      });

    return () => {
      active = false;
    };
  }, [user, authLoading, router]);

  const loadingApp = Boolean(
    user && !(user.role === "seller" && user.sellerStatus === "approved") && fetchedForUserId !== user.id,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (businessName.trim().length < 2) {
      toast.error("Business name must be at least 2 characters.");
      return;
    }
    if (businessDescription.trim().length < 10) {
      toast.error("Business description must be at least 10 characters.");
      return;
    }
    if (nidOrDocument.trim().length < 4) {
      toast.error("Please enter your NID number or verification document URL.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await apiFetch<SellerApplication>("/seller-applications", {
        method: "POST",
        authRequired: true,
        body: JSON.stringify({
          businessName: businessName.trim(),
          businessDescription: businessDescription.trim(),
          nidOrDocument: nidOrDocument.trim(),
        }),
      });
      setApplication(created);
      toast.success("Seller application submitted! Admin will review it shortly.");
    } catch (error) {
      toast.error((error as Error).message || "Failed to submit seller application.");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loadingApp) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <Card className="rounded-2xl p-6">
          <CardContent className="space-y-4 pt-4">
            <Store className="mx-auto h-12 w-12 text-primary" />
            <h1 className="font-heading text-2xl font-extrabold">Become a Verified Seller</h1>
            <p className="text-sm text-muted-foreground">
              Sign in to upgrade your buyer account to a seller account, or register directly as a
              seller.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link
                href="/login?redirect=/become-seller"
                className={cn(buttonVariants(), "rounded-xl")}
              >
                Sign In
              </Link>
              <Link
                href="/register?role=sell"
                className={cn(buttonVariants({ variant: "outline" }), "rounded-xl")}
              >
                Register as Seller
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (user.role === "admin") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <Card className="rounded-2xl p-6">
          <CardContent className="space-y-3 pt-4">
            <ShieldCheck className="mx-auto h-10 w-10 text-primary" />
            <h2 className="font-heading text-xl font-bold">Admin Account</h2>
            <p className="text-sm text-muted-foreground">
              Administrators manage seller approvals from the Admin Dashboard.
            </p>
            <Link href="/dashboard/admin/sellers" className={cn(buttonVariants(), "rounded-xl")}>
              Go to Manage Sellers
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="mb-8 space-y-2 text-center">
        <h1 className="font-heading text-3xl font-extrabold tracking-tight">
          Become a Verified Seller
        </h1>
        <p className="text-sm text-muted-foreground">
          Submit your store details and verification ID. Once approved by an admin, you can list
          items and manage sales.
        </p>
      </div>

      {application?.status === "pending" && (
        <Card className="mb-6 rounded-2xl border-amber-200 bg-amber-50/70">
          <CardContent className="flex items-start gap-4 p-6">
            <Clock className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
            <div className="space-y-1">
              <h2 className="font-heading text-lg font-bold text-amber-950">
                Application Under Review
              </h2>
              <p className="text-sm text-amber-900">
                Your application for <strong>{application.businessName}</strong> was submitted on{" "}
                {formatDate(application.createdAt)} and is awaiting admin approval.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {application?.status === "approved" && (
        <Card className="mb-6 rounded-2xl border-emerald-200 bg-emerald-50/70">
          <CardContent className="flex items-start gap-4 p-6">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
            <div className="space-y-2">
              <h2 className="font-heading text-lg font-bold text-emerald-950">
                Application Approved!
              </h2>
              <p className="text-sm text-emerald-900">
                Your seller privileges are active. Visit your Seller Dashboard to publish listings.
              </p>
              <Link href="/dashboard/seller" className={cn(buttonVariants(), "rounded-xl")}>
                Open Seller Dashboard
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {application?.status === "rejected" && (
        <Card className="mb-6 rounded-2xl border-destructive/30 bg-destructive/10">
          <CardContent className="flex items-start gap-4 p-6">
            <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-destructive" />
            <div className="space-y-1">
              <h2 className="font-heading text-lg font-bold text-destructive">
                Previous Application Rejected
              </h2>
              <p className="text-sm text-muted-foreground">
                Your previous request for <strong>{application.businessName}</strong> was not
                approved. You may update your information and submit a new application below.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {(!application || application.status === "rejected") && user.sellerStatus !== "pending" && (
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardHeader>
            <CardTitle className="font-heading text-xl font-bold">
              Seller Verification Form
            </CardTitle>
            <CardDescription>
              All seller applications are verified to keep Bechedaw.com safe from scams.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="biz-name" className="text-sm font-medium">
                  Business / Store Name
                </label>
                <Input
                  id="biz-name"
                  placeholder="e.g., Dhaka Tech Exchange"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                  className="h-10 rounded-xl"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="biz-desc" className="text-sm font-medium">
                  Business Description
                </label>
                <Textarea
                  id="biz-desc"
                  rows={4}
                  placeholder="Describe the types of pre-owned goods you sell and your operating area..."
                  value={businessDescription}
                  onChange={(e) => setBusinessDescription(e.target.value)}
                  required
                  className="rounded-xl"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="nid-doc" className="text-sm font-medium">
                  National ID (NID) Number or Verification Document URL
                </label>
                <Input
                  id="nid-doc"
                  placeholder="e.g., NID-1995123456789 or https://..."
                  value={nidOrDocument}
                  onChange={(e) => setNidOrDocument(e.target.value)}
                  required
                  className="h-10 rounded-xl"
                />
              </div>

              <Button type="submit" disabled={submitting} className="h-11 w-full rounded-xl font-semibold">
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting Application...
                  </>
                ) : (
                  "Submit Seller Application"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
