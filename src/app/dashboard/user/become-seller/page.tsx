"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { SellerApplication } from "@/types/marketplace";

export default function UserBecomeSellerPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [application, setApplication] = useState<SellerApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [nidOrDocument, setNidOrDocument] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.role === "seller" && user.sellerStatus === "approved") {
      router.replace("/dashboard/seller");
      return;
    }

    apiFetch<SellerApplication | null>("/seller-applications/me", { authRequired: true })
      .then((res) => {
        setApplication(res);
        if (res?.status === "approved") {
          router.replace("/dashboard/seller");
        }
      })
      .catch(() => setApplication(null))
      .finally(() => setLoading(false));
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      toast.success("Seller application submitted for admin review!");
    } catch (err) {
      toast.error((err as Error).message || "Failed to submit application.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell allowedRoles={["user", "seller"]} title="Become a Seller">
      <div className="mx-auto max-w-2xl space-y-6">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {application?.status === "pending" && (
              <Card className="rounded-2xl border-amber-200 bg-amber-50/70">
                <CardContent className="flex items-start gap-4 p-6">
                  <Clock className="h-6 w-6 shrink-0 text-amber-600" />
                  <div>
                    <h2 className="font-heading text-lg font-bold text-amber-950">
                      Application Pending Review
                    </h2>
                    <p className="mt-1 text-sm text-amber-900">
                      Submitted for <strong>{application.businessName}</strong> on{" "}
                      {formatDate(application.createdAt)}. You will be notified once an admin
                      reviews it.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {application?.status === "approved" && (
              <Card className="rounded-2xl border-emerald-200 bg-emerald-50/70">
                <CardContent className="flex items-start gap-4 p-6">
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
                  <div>
                    <h2 className="font-heading text-lg font-bold text-emerald-950">
                      Approved! Redirecting to Seller Dashboard...
                    </h2>
                  </div>
                </CardContent>
              </Card>
            )}

            {application?.status === "rejected" && (
              <Card className="rounded-2xl border-destructive/30 bg-destructive/10">
                <CardContent className="flex items-start gap-4 p-6">
                  <XCircle className="h-6 w-6 shrink-0 text-destructive" />
                  <div>
                    <h2 className="font-heading text-lg font-bold text-destructive">
                      Application Rejected
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Your previous request for <strong>{application.businessName}</strong> was
                      rejected. You may revise your details and reapply below.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {(!application || application.status === "rejected") && (
              <Card className="rounded-2xl border-border/80">
                <CardHeader>
                  <CardTitle className="font-heading text-xl font-bold">
                    Apply for Seller Verification
                  </CardTitle>
                  <CardDescription>
                    Provide your store information and NID/document to start selling on
                    Bechedaw.com.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium">Business / Store Name</label>
                      <Input
                        placeholder="e.g., Dhaka Tech Vault"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        required
                        className="h-10 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium">Business Description</label>
                      <Textarea
                        rows={4}
                        placeholder="Tell admins what items you plan to list..."
                        value={businessDescription}
                        onChange={(e) => setBusinessDescription(e.target.value)}
                        required
                        className="rounded-xl"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium">NID Number or Document URL</label>
                      <Input
                        placeholder="NID-1995XXXXXXXXX or https://..."
                        value={nidOrDocument}
                        onChange={(e) => setNidOrDocument(e.target.value)}
                        required
                        className="h-10 rounded-xl"
                      />
                    </div>
                    <Button type="submit" disabled={submitting} className="h-11 rounded-xl px-6">
                      {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Submit Application
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </DashboardShell>
  );
}
