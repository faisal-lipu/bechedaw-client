"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Search, Sparkles, Trash2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { Listing, PaginatedResponse } from "@/types/marketplace";

export default function AdminListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null);

  const loadListings = () => {
    const params = new URLSearchParams({ limit: "50", status: statusFilter });
    if (search.trim()) params.set("search", search.trim());

    apiFetch<PaginatedResponse<Listing>>(`/admin/listings?${params.toString()}`, {
      authRequired: true,
    })
      .then((res) => setListings(res.items || []))
      .catch((err) => toast.error((err as Error).message || "Failed to load listings."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadListings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleReviewStatus = async (id: string, status: "approved" | "rejected") => {
    setBusyId(id);
    try {
      await apiFetch(`/admin/listings/${id}/status`, {
        method: "PATCH",
        authRequired: true,
        body: JSON.stringify({ status }),
      });
      toast.success(`Listing ${status}!`);
      loadListings();
    } catch (err) {
      toast.error((err as Error).message || "Failed to update listing status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleFeature = async (item: Listing) => {
    setBusyId(item._id);
    try {
      await apiFetch(`/admin/listings/${item._id}/feature`, {
        method: "PATCH",
        authRequired: true,
        body: JSON.stringify({ isFeatured: !item.isFeatured }),
      });
      toast.success(item.isFeatured ? "Unfeatured listing" : "Featured listing!");
      loadListings();
    } catch (err) {
      toast.error((err as Error).message || "Could not toggle featured state.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget._id);
    try {
      await apiFetch(`/admin/listings/${deleteTarget._id}`, {
        method: "DELETE",
        authRequired: true,
      });
      toast.success("Listing removed.");
      setDeleteTarget(null);
      loadListings();
    } catch (err) {
      toast.error((err as Error).message || "Could not remove listing.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardShell allowedRoles={["admin"]} title="Manage Listings">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {["all", "pending", "approved", "sold", "rejected"].map((s) => (
              <Button
                key={s}
                size="sm"
                variant={statusFilter === s ? "default" : "outline"}
                onClick={() => setStatusFilter(s)}
                className="rounded-xl capitalize"
              >
                {s}
              </Button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadListings();
            }}
            className="flex gap-2"
          >
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 rounded-xl pl-9"
              />
            </div>
            <Button type="submit" size="sm" className="h-9 rounded-xl">
              Search
            </Button>
          </form>
        </div>

        {loading ? (
          <Skeleton className="h-64 w-full rounded-2xl" />
        ) : listings.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">No listings found.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Listing</th>
                  <th className="px-4 py-3.5">Seller</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {listings.map((item) => (
                  <tr key={item._id} className="hover:bg-muted/25">
                    <td className="px-5 py-4">
                      <p className="font-heading font-bold line-clamp-1 max-w-[240px]">
                        {item.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.category?.name || "Category"} &bull; {item.location}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-xs">
                      {item.seller?.businessName || item.seller?.name || "Seller"}
                    </td>
                    <td className="px-4 py-4 font-bold text-primary">{formatBDT(item.price)}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1.5">
                        <StatusBadge status={item.status} />
                        {item.isFeatured && (
                          <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap justify-end gap-2">
                        {item.status === "pending" && (
                          <>
                            <Button
                              size="sm"
                              disabled={busyId === item._id}
                              onClick={() => void handleReviewStatus(item._id, "approved")}
                              className="rounded-lg"
                            >
                              <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={busyId === item._id}
                              onClick={() => void handleReviewStatus(item._id, "rejected")}
                              className="rounded-lg text-destructive"
                            >
                              <XCircle className="mr-1 h-3.5 w-3.5" />
                              Reject
                            </Button>
                          </>
                        )}
                        {["approved", "active"].includes(item.status) && (
                          <Button
                            size="sm"
                            variant={item.isFeatured ? "secondary" : "outline"}
                            disabled={busyId === item._id}
                            onClick={() => void handleToggleFeature(item)}
                            className="rounded-lg"
                          >
                            <Sparkles className="mr-1 h-3.5 w-3.5" />
                            {item.isFeatured ? "Unfeature" : "Feature"}
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDeleteTarget(item)}
                          className="rounded-lg text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Remove Listing?"
        description={`Remove "${deleteTarget?.title}" from the marketplace?`}
        confirmLabel="Remove"
        loading={busyId === deleteTarget?._id}
        onConfirm={handleDelete}
      />
    </DashboardShell>
  );
}
