"use client";

import { useEffect, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { PaginatedResponse, ReviewItem } from "@/types/marketplace";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<ReviewItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadReviews = () => {
    apiFetch<PaginatedResponse<ReviewItem>>("/admin/reviews?limit=50", { authRequired: true })
      .then((res) => setReviews(res.items || []))
      .catch((err) => toast.error((err as Error).message || "Failed to load reviews."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/admin/reviews/${deleteTarget._id}`, {
        method: "DELETE",
        authRequired: true,
      });
      toast.success("Review removed.");
      setDeleteTarget(null);
      loadReviews();
    } catch (err) {
      toast.error((err as Error).message || "Could not delete review.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardShell allowedRoles={["admin"]} title="Manage Reviews">
      {loading ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : reviews.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">No reviews found.</p>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <Card key={r._id} className="rounded-2xl border-border/80">
              <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-heading font-bold">
                      {r.listing?.title || "Listing"}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </span>
                  </div>
                  <p className="text-sm text-foreground">{r.comment}</p>
                  <p className="text-xs text-muted-foreground">
                    By {r.reviewer?.name || "Buyer"} &bull; Seller:{" "}
                    {r.seller?.businessName || r.seller?.name || "Seller"} &bull;{" "}
                    {formatDate(r.createdAt)}
                  </p>
                </div>

                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => setDeleteTarget(r)}
                  className="shrink-0 rounded-xl"
                >
                  <Trash2 className="mr-1.5 h-4 w-4" />
                  Remove
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Remove Review?"
        description="Permanently delete this abusive or fraudulent review?"
        confirmLabel="Remove Review"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </DashboardShell>
  );
}
