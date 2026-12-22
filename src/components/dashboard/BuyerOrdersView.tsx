"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  Download,
  ExternalLink,
  Loader2,
  ShoppingBag,
  Star,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { initiateOrderPayment } from "@/lib/payment";
import { downloadOrderReceipt } from "@/lib/receipt";
import { cn } from "@/lib/utils";
import type { OrderItem } from "@/types/marketplace";

interface BuyerOrdersViewProps {
  orderDetailsBasePath: string;
}

export function BuyerOrdersView({ orderDetailsBasePath }: BuyerOrdersViewProps) {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [cancelTarget, setCancelTarget] = useState<OrderItem | null>(null);
  const [reviewTarget, setReviewTarget] = useState<OrderItem | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadOrders = () => {
    apiFetch<OrderItem[]>("/orders/buyer/me", { authRequired: true })
      .then((res) => setOrders(res || []))
      .catch((err) => toast.error((err as Error).message || "Failed to load orders."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handlePayNow = async (orderId: string) => {
    setBusyId(orderId);
    try {
      const { session } = await initiateOrderPayment(orderId);
      window.location.href = session.gatewayUrl;
    } catch (err) {
      toast.error((err as Error).message || "Could not start payment session.");
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkDelivered = async (orderId: string) => {
    setBusyId(orderId);
    try {
      await apiFetch(`/orders/${orderId}/deliver`, { method: "PATCH", authRequired: true });
      toast.success("Order marked as delivered! You can now leave a review.");
      loadOrders();
    } catch (err) {
      toast.error((err as Error).message || "Could not mark order as delivered.");
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    const targetId = cancelTarget._id;
    setBusyId(targetId);
    try {
      await apiFetch(`/orders/${targetId}/cancel`, {
        method: "PATCH",
        authRequired: true,
      });
      setOrders((prev) =>
        prev.map((o) => (o._id === targetId ? { ...o, status: "cancelled" } : o)),
      );
      toast.success("Order cancelled.");
      setCancelTarget(null);
      loadOrders();
    } catch (err) {
      toast.error((err as Error).message || "Could not cancel order.");
    } finally {
      setBusyId(null);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    if (comment.trim().length < 5) {
      toast.error("Please enter at least 5 characters for your review.");
      return;
    }

    setSubmittingReview(true);
    try {
      await apiFetch("/reviews", {
        method: "POST",
        authRequired: true,
        body: JSON.stringify({
          orderId: reviewTarget._id,
          rating,
          comment: comment.trim(),
        }),
      });
      toast.success("Thank you! Your verified review has been published.");
      setReviewTarget(null);
      setComment("");
      setRating(5);
      loadOrders();
    } catch (err) {
      toast.error((err as Error).message || "Could not submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <Card className="rounded-2xl border-dashed py-14 text-center">
        <CardContent className="space-y-3">
          <ShoppingBag className="mx-auto h-10 w-10 text-muted-foreground" />
          <p className="font-heading text-lg font-bold">No orders placed yet</p>
          <p className="text-sm text-muted-foreground">
            Explore verified pre-owned listings and place your first protected order.
          </p>
          <Link href="/listings" className={cn(buttonVariants(), "rounded-xl")}>
            Browse Listings
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="hidden overflow-x-auto rounded-2xl border border-border bg-card lg:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-5 py-3.5">Order &amp; Item</th>
              <th className="px-4 py-3.5 whitespace-nowrap">Date</th>
              <th className="px-4 py-3.5 whitespace-nowrap">Amount</th>
              <th className="px-4 py-3.5 whitespace-nowrap">Payment</th>
              <th className="px-4 py-3.5 whitespace-nowrap">Order Status</th>
              <th className="px-5 py-3.5 text-right whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {orders.map((order) => (
              <tr key={order._id} className="hover:bg-muted/25">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    {order.listing?._id ? (
                      <Link href={`/listings/${order.listing._id}`} className="shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={
                            order.listing?.images?.[0] ||
                            order.listingSnapshot?.image ||
                            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200"
                          }
                          alt={order.listing?.title || order.listingSnapshot?.title || "Listing"}
                          className="h-11 w-11 rounded-lg object-cover border border-border transition-opacity hover:opacity-85"
                        />
                      </Link>
                    ) : (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={
                          order.listing?.images?.[0] ||
                          order.listingSnapshot?.image ||
                          "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200"
                        }
                        alt={order.listing?.title || order.listingSnapshot?.title || "Listing"}
                        className="h-11 w-11 rounded-lg object-cover border border-border shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      {order.listing?._id ? (
                        <Link
                          href={`/listings/${order.listing._id}`}
                          className="font-heading block font-bold text-foreground line-clamp-1 hover:text-primary hover:underline"
                        >
                          {order.listing?.title || order.listingSnapshot?.title || "Listing"}
                        </Link>
                      ) : (
                        <p className="font-heading font-bold text-foreground line-clamp-1">
                          {order.listing?.title || order.listingSnapshot?.title || "Listing"}
                        </p>
                      )}
                      <p className="font-mono text-xs text-muted-foreground">#{order._id.slice(-8)}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 text-xs text-muted-foreground whitespace-nowrap">
                  {formatDate(order.createdAt)}
                </td>
                <td className="px-4 py-4 font-bold text-primary whitespace-nowrap">
                  {formatBDT(order.amount)}
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <StatusBadge status={order.paymentStatus} />
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <StatusBadge status={order.status} />
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <div className="flex flex-nowrap items-center justify-end gap-1.5">
                    <Link
                      href={`${orderDetailsBasePath}/${order._id}`}
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }), "rounded-lg")}
                    >
                      <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                      Details
                    </Link>

                    {order.paymentStatus === "paid" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => downloadOrderReceipt(order)}
                        className="rounded-lg"
                      >
                        <Download className="mr-1.5 h-3.5 w-3.5" />
                        Receipt
                      </Button>
                    )}

                    {order.status === "pending" && order.paymentStatus !== "paid" && (
                      <>
                        <Button
                          size="sm"
                          disabled={busyId === order._id}
                          onClick={() => void handlePayNow(order._id)}
                          className="rounded-lg"
                        >
                          <CreditCard className="mr-1.5 h-3.5 w-3.5" />
                          Pay
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busyId === order._id}
                          onClick={() => setCancelTarget(order)}
                          aria-label="Cancel order"
                          title="Cancel order"
                          className="rounded-lg px-2 text-destructive hover:text-destructive"
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </>
                    )}

                    {order.status === "shipped" && order.paymentStatus === "paid" && (
                      <Button
                        size="sm"
                        disabled={busyId === order._id}
                        onClick={() => void handleMarkDelivered(order._id)}
                        className="rounded-lg"
                      >
                        <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                        Delivered
                      </Button>
                    )}

                    {order.status === "delivered" && !order.review && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setReviewTarget(order)}
                        className="rounded-lg"
                      >
                        <Star className="mr-1.5 h-3.5 w-3.5 text-amber-500" />
                        Review
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="grid gap-4 lg:hidden">
        {orders.map((order) => (
          <Card key={order._id} className="rounded-2xl border-border/80">
            <CardContent className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  {order.listing?._id ? (
                    <Link href={`/listings/${order.listing._id}`} className="shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          order.listing?.images?.[0] ||
                          order.listingSnapshot?.image ||
                          "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200"
                        }
                        alt={order.listing?.title || order.listingSnapshot?.title || "Listing"}
                        className="h-11 w-11 rounded-lg object-cover border border-border"
                      />
                    </Link>
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={
                        order.listing?.images?.[0] ||
                        order.listingSnapshot?.image ||
                        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200"
                      }
                      alt={order.listing?.title || order.listingSnapshot?.title || "Listing"}
                      className="h-11 w-11 rounded-lg object-cover border border-border shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    {order.listing?._id ? (
                      <Link
                        href={`/listings/${order.listing._id}`}
                        className="font-heading block font-bold truncate hover:text-primary hover:underline"
                      >
                        {order.listing?.title || order.listingSnapshot?.title || "Listing"}
                      </Link>
                    ) : (
                      <p className="font-heading font-bold truncate">
                        {order.listing?.title || order.listingSnapshot?.title || "Listing"}
                      </p>
                    )}
                    <p className="font-mono text-xs text-muted-foreground">
                      #{order._id.slice(-8)} &bull; {formatDate(order.createdAt)}
                    </p>
                  </div>
                </div>
                <span className="font-heading shrink-0 font-extrabold text-primary">
                  {formatBDT(order.amount)}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <StatusBadge status={order.paymentStatus} />
                <StatusBadge status={order.status} />
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href={`${orderDetailsBasePath}/${order._id}`}
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }), "rounded-lg")}
                >
                  Details
                </Link>
                {order.paymentStatus === "paid" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => downloadOrderReceipt(order)}
                    className="rounded-lg"
                  >
                    Receipt
                  </Button>
                )}
                {order.status === "pending" && order.paymentStatus !== "paid" && (
                  <Button
                    size="sm"
                    disabled={busyId === order._id}
                    onClick={() => void handlePayNow(order._id)}
                    className="rounded-lg"
                  >
                    Pay Now
                  </Button>
                )}
                {order.status === "shipped" && order.paymentStatus === "paid" && (
                  <Button
                    size="sm"
                    disabled={busyId === order._id}
                    onClick={() => void handleMarkDelivered(order._id)}
                    className="rounded-lg"
                  >
                    Mark Delivered
                  </Button>
                )}
                {order.status === "delivered" && !order.review && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setReviewTarget(order)}
                    className="rounded-lg"
                  >
                    Leave Review
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        title="Cancel Pending Order?"
        description="Are you sure you want to cancel this unpaid order? You can still place a new order later if the listing remains available."
        confirmLabel="Cancel Order"
        loading={busyId === cancelTarget?._id}
        onConfirm={handleConfirmCancel}
      />

      <Dialog open={Boolean(reviewTarget)} onOpenChange={(open) => !open && setReviewTarget(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-bold">Leave a Review</DialogTitle>
            <DialogDescription>
              Share your honest experience with{" "}
              <strong>{reviewTarget?.listing?.title || "this purchase"}</strong>.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div className="space-y-1.5">
              <span className="text-sm font-medium">Rating</span>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="rounded-lg p-1 transition-transform hover:scale-110"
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
            </div>

            <div className="space-y-1.5">
              <label htmlFor="review-comment" className="text-sm font-medium">
                Comment
              </label>
              <Textarea
                id="review-comment"
                rows={3}
                placeholder="How was the item condition and seller communication?"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
                className="rounded-xl"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setReviewTarget(null)}
                className="rounded-xl"
              >
                Close
              </Button>
              <Button type="submit" disabled={submittingReview} className="rounded-xl">
                {submittingReview && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit Review
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
