"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Edit, Eye, Package, PlusCircle, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Listing, PaginatedResponse } from "@/types/marketplace";

export default function SellerListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadListings = () => {
    apiFetch<PaginatedResponse<Listing>>("/listings/seller/me?limit=50", { authRequired: true })
      .then((res) => setListings(res.items || []))
      .catch((err) => toast.error((err as Error).message || "Failed to load listings."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadListings();
  }, []);

  const handleTogglePromote = async (item: Listing) => {
    setBusyId(item._id);
    try {
      await apiFetch(`/listings/${item._id}/feature`, {
        method: "PATCH",
        authRequired: true,
        body: JSON.stringify({ isFeatured: !item.isFeatured }),
      });
      toast.success(
        item.isFeatured ? "Removed from featured promotion" : "Listing promoted as featured!",
      );
      loadListings();
    } catch (err) {
      toast.error((err as Error).message || "Could not update featured status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget._id);
    try {
      await apiFetch(`/listings/${deleteTarget._id}`, { method: "DELETE", authRequired: true });
      toast.success("Listing removed.");
      setDeleteTarget(null);
      loadListings();
    } catch (err) {
      toast.error((err as Error).message || "Could not delete listing.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardShell allowedRoles={["seller"]} requireApprovedSeller title="My Listings">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Total Inventory: <strong className="text-foreground">{listings.length}</strong> items
          </p>
          <Link
            href="/dashboard/seller/listings/create"
            className={cn(buttonVariants(), "rounded-xl font-semibold")}
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Listing
          </Link>
        </div>

        {loading ? (
          <Skeleton className="h-64 w-full rounded-2xl" />
        ) : listings.length === 0 ? (
          <Card className="rounded-2xl border-dashed py-14 text-center">
            <CardContent className="space-y-3">
              <Package className="mx-auto h-10 w-10 text-muted-foreground" />
              <p className="font-heading text-lg font-bold">No listings created yet</p>
              <Link
                href="/dashboard/seller/listings/create"
                className={cn(buttonVariants(), "rounded-xl")}
              >
                Publish Your First Item
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Views</th>
                  <th className="px-4 py-3.5">Created</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {listings.map((item) => (
                  <tr key={item._id} className="hover:bg-muted/25">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Link href={`/listings/${item._id}`} className="shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.images?.[0] || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200"}
                            alt={item.title}
                            className="h-11 w-11 rounded-lg object-cover border border-border transition-opacity hover:opacity-85"
                          />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            href={`/listings/${item._id}`}
                            className="font-heading block font-bold truncate max-w-[230px] hover:text-primary hover:underline"
                          >
                            {item.title}
                          </Link>
                          <p className="text-xs text-muted-foreground">{item.location}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 font-bold text-primary">{formatBDT(item.price)}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1.5">
                        <StatusBadge status={item.status} />
                        {item.isFeatured && (
                          <span className="inline-flex items-center rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            <Sparkles className="mr-0.5 h-2.5 w-2.5" />
                            Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" />
                        {item.views || 0}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        {["approved", "active"].includes(item.status) && (
                          <Button
                            size="sm"
                            variant={item.isFeatured ? "secondary" : "outline"}
                            disabled={busyId === item._id}
                            onClick={() => void handleTogglePromote(item)}
                            className="rounded-lg"
                          >
                            <Sparkles className="mr-1 h-3.5 w-3.5" />
                            {item.isFeatured ? "Unfeature" : "Promote"}
                          </Button>
                        )}
                        {item.status !== "sold" && (
                          <Link
                            href={`/dashboard/seller/listings/${item._id}/edit`}
                            className={cn(
                              buttonVariants({ variant: "outline", size: "sm" }),
                              "rounded-lg",
                            )}
                          >
                            <Edit className="mr-1 h-3.5 w-3.5" />
                            Edit
                          </Link>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busyId === item._id}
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
        title="Delete Listing?"
        description={`Remove "${deleteTarget?.title}" from your active inventory? Historical order records will stay preserved.`}
        confirmLabel="Delete Listing"
        loading={busyId === deleteTarget?._id}
        onConfirm={handleConfirmDelete}
      />
    </DashboardShell>
  );
}
