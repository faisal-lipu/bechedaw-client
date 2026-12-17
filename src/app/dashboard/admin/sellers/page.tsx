"use client";

import { useEffect, useState } from "react";
import { Ban, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { PaginatedResponse, SellerApplication, UserProfile } from "@/types/marketplace";

interface EnrichedSeller extends UserProfile {
  listingsCount?: number;
  ordersCount?: number;
  totalSales?: number;
}

export default function AdminSellersPage() {
  const [sellers, setSellers] = useState<EnrichedSeller[]>([]);
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [banTarget, setBanTarget] = useState<EnrichedSeller | null>(null);

  const loadData = () => {
    const qs = statusFilter ? `?sellerStatus=${statusFilter}` : "";
    Promise.all([
      apiFetch<PaginatedResponse<EnrichedSeller>>(`/admin/sellers${qs}`, { authRequired: true }),
      apiFetch<SellerApplication[]>("/seller-applications", { authRequired: true }),
    ])
      .then(([sellerRes, appRes]) => {
        setSellers(sellerRes.items || []);
        setApplications(appRes || []);
      })
      .catch((err) => toast.error((err as Error).message || "Failed to load sellers."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleSellerStatus = async (sellerId: string, sellerStatus: "approved" | "rejected") => {
    setBusyId(sellerId);
    try {
      await apiFetch(`/admin/sellers/${sellerId}/status`, {
        method: "PATCH",
        authRequired: true,
        body: JSON.stringify({ sellerStatus }),
      });
      toast.success(`Seller ${sellerStatus} successfully.`);
      loadData();
    } catch (err) {
      toast.error((err as Error).message || "Failed to update seller status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmBan = async () => {
    if (!banTarget) return;
    setBusyId(banTarget.id);
    try {
      await apiFetch(`/admin/sellers/${banTarget.id}/status`, {
        method: "PATCH",
        authRequired: true,
        body: JSON.stringify({ isBanned: !banTarget.isBanned }),
      });
      toast.success(banTarget.isBanned ? "Seller unsuspended" : "Seller suspended");
      setBanTarget(null);
      loadData();
    } catch (err) {
      toast.error((err as Error).message || "Failed to update seller suspension.");
    } finally {
      setBusyId(null);
    }
  };

  const handleReviewApplication = async (appId: string, status: "approved" | "rejected") => {
    setBusyId(appId);
    try {
      await apiFetch(`/seller-applications/${appId}/review`, {
        method: "PATCH",
        authRequired: true,
        body: JSON.stringify({ status }),
      });
      toast.success(`Application ${status}!`);
      loadData();
    } catch (err) {
      toast.error((err as Error).message || "Could not review application.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardShell allowedRoles={["admin"]} title="Manage Sellers & Applications">
      <Tabs defaultValue="sellers" className="space-y-5">
        <TabsList className="rounded-xl">
          <TabsTrigger value="sellers" className="rounded-lg">
            Seller Accounts ({sellers.length})
          </TabsTrigger>
          <TabsTrigger value="applications" className="rounded-lg">
            Upgrade Applications ({applications.filter((a) => a.status === "pending").length} pending)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sellers" className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {["", "pending", "approved", "rejected"].map((status) => (
              <Button
                key={status || "all"}
                size="sm"
                variant={statusFilter === status ? "default" : "outline"}
                onClick={() => setStatusFilter(status)}
                className="rounded-xl capitalize"
              >
                {status || "All Sellers"}
              </Button>
            ))}
          </div>

          {loading ? (
            <Skeleton className="h-64 w-full rounded-2xl" />
          ) : sellers.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No sellers found.</p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-border bg-card">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3.5">Seller &amp; Store</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Listings / Sales</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {sellers.map((s) => (
                    <tr key={s.id} className="hover:bg-muted/25">
                      <td className="px-5 py-4">
                        <p className="font-heading font-bold">{s.businessName || s.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {s.name} &bull; {s.email}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          <StatusBadge status={s.sellerStatus || "pending"} />
                          {s.isBanned && <StatusBadge status="rejected" />}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs">
                        <p>{s.listingsCount ?? 0} listings</p>
                        <p className="font-semibold text-primary">
                          {formatBDT(s.totalSales ?? 0)} ({s.ordersCount ?? 0} orders)
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap justify-end gap-2">
                          {s.sellerStatus !== "approved" && (
                            <Button
                              size="sm"
                              disabled={busyId === s.id}
                              onClick={() => void handleSellerStatus(s.id, "approved")}
                              className="rounded-lg"
                            >
                              <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                              Approve
                            </Button>
                          )}
                          {s.sellerStatus === "pending" && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={busyId === s.id}
                              onClick={() => void handleSellerStatus(s.id, "rejected")}
                              className="rounded-lg text-destructive"
                            >
                              <XCircle className="mr-1 h-3.5 w-3.5" />
                              Reject
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant={s.isBanned ? "outline" : "destructive"}
                            onClick={() => setBanTarget(s)}
                            className="rounded-lg"
                          >
                            <Ban className="mr-1 h-3.5 w-3.5" />
                            {s.isBanned ? "Unsuspend" : "Suspend"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="applications" className="space-y-4">
          {applications.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No seller upgrade applications yet.
            </p>
          ) : (
            <div className="grid gap-4">
              {applications.map((app) => (
                <Card key={app._id} className="rounded-2xl border-border/80">
                  <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-heading font-bold">{app.businessName}</h3>
                        <StatusBadge status={app.status} />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Applicant: {app.applicant?.name || app.userId} ({app.applicant?.email}) &bull;{" "}
                        {formatDate(app.createdAt)}
                      </p>
                      <p className="text-xs text-foreground">{app.businessDescription}</p>
                      <p className="text-xs font-mono text-muted-foreground">
                        NID/Doc: {app.nidOrDocument}
                      </p>
                    </div>

                    {app.status === "pending" && (
                      <div className="flex gap-2 shrink-0">
                        <Button
                          size="sm"
                          disabled={busyId === app._id}
                          onClick={() => void handleReviewApplication(app._id, "approved")}
                          className="rounded-xl"
                        >
                          <CheckCircle2 className="mr-1.5 h-4 w-4" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyId === app._id}
                          onClick={() => void handleReviewApplication(app._id, "rejected")}
                          className="rounded-xl text-destructive"
                        >
                          <XCircle className="mr-1.5 h-4 w-4" />
                          Reject
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={Boolean(banTarget)}
        onOpenChange={(open) => !open && setBanTarget(null)}
        title={banTarget?.isBanned ? "Unsuspend Seller?" : "Suspend Seller?"}
        description={`Confirm ${banTarget?.isBanned ? "restoring" : "suspending"} seller account for ${banTarget?.businessName || banTarget?.name}.`}
        confirmLabel={banTarget?.isBanned ? "Unsuspend" : "Suspend"}
        variant={banTarget?.isBanned ? "default" : "destructive"}
        loading={busyId === banTarget?.id}
        onConfirm={handleConfirmBan}
      />
    </DashboardShell>
  );
}
