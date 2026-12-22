"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Star } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { ReviewItem } from "@/types/marketplace";

interface PendingReviewOrder {
  _id: string;
  amount: number;
  createdAt: string;
  listingSnapshot?: { title?: string };
}

export default function UserReviewsPage() {
  const [submitted, setSubmitted] = useState<ReviewItem[]>([]);
  const [pendingOrders, setPendingOrders] = useState<PendingReviewOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = () => {
    apiFetch<{ submittedReviews: ReviewItem[]; pendingReviewOrders: PendingReviewOrder[] }>(
      "/reviews/my",
      { authRequired: true },
    )
      .then((res) => {
        setSubmitted(res.submittedReviews || []);
        setPendingOrders(res.pendingReviewOrders || []);
        if (res.pendingReviewOrders?.length && !selectedOrderId) {
          setSelectedOrderId(res.pendingReviewOrders[0]._id);
        }
      })
      .catch(() => {
        setSubmitted([]);
        setPendingOrders([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderId) return;
    if (comment.trim().length < 5) {
      toast.error("Please enter at least 5 characters.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch("/reviews", {
        method: "POST",
        authRequired: true,
        body: JSON.stringify({ orderId: selectedOrderId, rating, comment: comment.trim() }),
      });
      toast.success("Review submitted!");
      setComment("");
      setRating(5);
      setSelectedOrderId("");
      loadReviews();
    } catch (err) {
      toast.error((err as Error).message || "Could not submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell allowedRoles={["user"]} title="My Reviews">
      {loading ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : (
        <div className="space-y-6">
          {pendingOrders.length > 0 && (
            <Card className="rounded-2xl border-primary/30 bg-primary/5">
              <CardHeader>
                <CardTitle className="font-heading text-lg font-bold">
                  Delivered Orders Ready for Review ({pendingOrders.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Select Delivered Order</label>
                    <select
                      value={selectedOrderId}
                      onChange={(e) => setSelectedOrderId(e.target.value)}
                      className="h-10 w-full rounded-xl border border-input bg-card px-3 text-sm"
                    >
                      {pendingOrders.map((o) => (
                        <option key={o._id} value={o._id}>
                          {o.listingSnapshot?.title || `Order #${o._id.slice(-8)}`} —{" "}
                          {formatBDT(o.amount)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={`h-6 w-6 ${
                            star <= rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-muted-foreground/40"
                          }`}
                        />
                      </button>
                    ))}
                  </div>

                  <Textarea
                    rows={3}
                    placeholder="Share your feedback on product quality and seller reliability..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                    className="rounded-xl bg-card"
                  />

                  <Button type="submit" disabled={submitting} className="rounded-xl">
                    {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Submit Review
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          <Card className="rounded-2xl border-border/80">
            <CardHeader>
              <CardTitle className="font-heading text-lg font-bold">
                Submitted Reviews ({submitted.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {submitted.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No reviews submitted yet. Mark a shipped order as delivered to leave a review.
                </p>
              ) : (
                <div className="space-y-3">
                  {submitted.map((r) => (
                    <div key={r._id} className="rounded-xl border border-border/70 p-4 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {r.listing?._id ? (
                            <Link href={`/listings/${r.listing._id}`} className="shrink-0">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={
                                  r.listing.images?.[0] ||
                                  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200"
                                }
                                alt={r.listing.title || "Marketplace Item"}
                                className="h-12 w-12 rounded-lg object-cover border border-border transition-opacity hover:opacity-85"
                              />
                            </Link>
                          ) : (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={
                                r.listing?.images?.[0] ||
                                "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200"
                              }
                              alt={r.listing?.title || "Marketplace Item"}
                              className="h-12 w-12 rounded-lg object-cover border border-border shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            {r.listing?._id ? (
                              <Link
                                href={`/listings/${r.listing._id}`}
                                className="font-heading block font-bold truncate hover:text-primary hover:underline"
                              >
                                {r.listing.title || "Marketplace Item"}
                              </Link>
                            ) : (
                              <p className="font-heading font-bold truncate">
                                {r.listing?.title || "Marketplace Item"}
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground">
                              Seller: {r.seller?.businessName || r.seller?.name || "Seller"} &bull;{" "}
                              {formatDate(r.createdAt)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-0.5 text-amber-500">
                          {Array.from({ length: r.rating }).map((_, idx) => (
                            <Star key={idx} className="h-4 w-4 fill-current" />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-foreground">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}
