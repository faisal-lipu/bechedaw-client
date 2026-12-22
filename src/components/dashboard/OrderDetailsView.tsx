"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Download,
  Loader2,
  MapPin,
  Package,
  Star,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { initiateOrderPayment } from "@/lib/payment";
import { downloadOrderReceipt } from "@/lib/receipt";
import { cn } from "@/lib/utils";
import type { OrderItem } from "@/types/marketplace";

interface OrderDetailsViewProps {
  orderId: string;
  backHref: string;
}

const TIMELINE_STEPS = [
  { key: "pending", label: "Order Placed", icon: Package },
  { key: "confirmed", label: "Payment Confirmed", icon: CreditCard },
  { key: "shipped", label: "Shipped by Seller", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
];

export function OrderDetailsView({ orderId, backHref }: OrderDetailsViewProps) {
  const [order, setOrder] = useState<OrderItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadOrder = () => {
    if (!orderId) return;
    apiFetch<OrderItem>(`/orders/${orderId}`, { authRequired: true })
      .then((res) => setOrder(res))
      .catch((err) => toast.error((err as Error).message || "Could not load order details."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const handleMarkDelivered = async () => {
    if (!order) return;
    setBusy(true);
    try {
      await apiFetch(`/orders/${order._id}/deliver`, { method: "PATCH", authRequired: true });
      toast.success("Order marked as delivered!");
      loadOrder();
    } catch (err) {
      toast.error((err as Error).message || "Failed to update order.");
    } finally {
      setBusy(false);
    }
  };

  const handlePayNow = async () => {
    if (!order) return;
    setBusy(true);
    try {
      const { session } = await initiateOrderPayment(order._id);
      window.location.href = session.gatewayUrl;
    } catch (err) {
      toast.error((err as Error).message || "Payment initialization failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    if (comment.trim().length < 5) {
      toast.error("Please enter at least 5 characters.");
      return;
    }
    setSubmittingReview(true);
    try {
      await apiFetch("/reviews", {
        method: "POST",
        authRequired: true,
        body: JSON.stringify({ orderId: order._id, rating, comment: comment.trim() }),
      });
      toast.success("Review submitted!");
      loadOrder();
    } catch (err) {
      toast.error((err as Error).message || "Could not submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-44 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <Card className="rounded-2xl p-8 text-center">
        <p className="font-heading text-lg font-bold">Order not found</p>
        <Link href={backHref} className={cn(buttonVariants(), "mt-4 rounded-xl")}>
          Back to Orders
        </Link>
      </Card>
    );
  }

  const currentIdx = TIMELINE_STEPS.findIndex((s) => s.key === order.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Orders
        </Link>

        <div className="flex flex-wrap gap-2">
          {order.paymentStatus === "paid" && (
            <Button
              variant="outline"
              onClick={() => downloadOrderReceipt(order)}
              className="rounded-xl"
            >
              <Download className="mr-2 h-4 w-4" />
              Download PDF Receipt
            </Button>
          )}
          {order.status === "pending" && order.paymentStatus !== "paid" && (
            <Button disabled={busy} onClick={handlePayNow} className="rounded-xl">
              <CreditCard className="mr-2 h-4 w-4" />
              Pay Now
            </Button>
          )}
          {order.status === "shipped" && order.paymentStatus === "paid" && (
            <Button disabled={busy} onClick={handleMarkDelivered} className="rounded-xl">
              {busy ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="mr-2 h-4 w-4" />
              )}
              Mark as Delivered
            </Button>
          )}
        </div>
      </div>

      {/* Order Timeline */}
      <Card className="rounded-2xl border-border/80">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="font-heading text-lg font-bold">
                Order #{order._id.slice(-8)}
              </CardTitle>
              <p className="text-xs text-muted-foreground">Placed on {formatDate(order.createdAt)}</p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={order.paymentStatus} />
              <StatusBadge status={order.status} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {order.status === "cancelled" || order.status === "refunded" ? (
            <div className="rounded-xl border border-border bg-muted/40 p-4 text-sm font-medium">
              This order was marked as <strong className="uppercase">{order.status}</strong>.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-4">
              {TIMELINE_STEPS.map((step, idx) => {
                const Icon = step.icon;
                const reached = currentIdx >= idx;
                return (
                  <div
                    key={step.key}
                    className={`flex items-center gap-3 rounded-xl border p-3.5 ${
                      reached
                        ? "border-primary/40 bg-primary/8 text-foreground"
                        : "border-border/60 bg-muted/30 text-muted-foreground"
                    }`}
                  >
                    <Icon className={`h-5 w-5 shrink-0 ${reached ? "text-primary" : ""}`} />
                    <span className="text-xs font-semibold">{step.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="rounded-2xl border-border/80 lg:col-span-7">
          <CardHeader>
            <CardTitle className="font-heading text-base font-bold">Item &amp; Shipping</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex gap-4">
              {order.listing?._id ? (
                <Link href={`/listings/${order.listing._id}`} className="shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      order.listing?.images?.[0] ||
                      order.listingSnapshot?.image ||
                      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400"
                    }
                    alt={order.listing?.title || "Item"}
                    className="h-20 w-20 rounded-xl object-cover border border-border transition-opacity hover:opacity-85"
                  />
                </Link>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={
                    order.listing?.images?.[0] ||
                    order.listingSnapshot?.image ||
                    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400"
                  }
                  alt={order.listing?.title || "Item"}
                  className="h-20 w-20 rounded-xl object-cover border border-border shrink-0"
                />
              )}
              <div className="space-y-1">
                {order.listing?._id ? (
                  <Link
                    href={`/listings/${order.listing._id}`}
                    className="font-heading block font-bold hover:text-primary hover:underline"
                  >
                    {order.listing?.title || order.listingSnapshot?.title}
                  </Link>
                ) : (
                  <p className="font-heading font-bold">
                    {order.listing?.title || order.listingSnapshot?.title}
                  </p>
                )}
                <p className="font-heading text-lg font-extrabold text-primary">
                  {formatBDT(order.amount)}
                </p>
                <p className="text-xs text-muted-foreground capitalize">
                  Condition: {order.listing?.condition || order.listingSnapshot?.condition || "used"}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border/70 bg-muted/30 p-4 text-xs space-y-1.5">
              <p className="font-semibold text-foreground flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                Shipping Address
              </p>
              <p>{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.phone}</p>
              <p>
                {order.shippingAddress.street}, {order.shippingAddress.city}{" "}
                {order.shippingAddress.postalCode}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/80 lg:col-span-5">
          <CardHeader>
            <CardTitle className="font-heading text-base font-bold">Seller &amp; Payment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Seller</p>
              <p className="font-bold">
                {order.seller?.businessName || order.seller?.name || "Verified Seller"}
              </p>
              {order.seller?.phone && (
                <p className="text-xs text-muted-foreground">Phone: {order.seller.phone}</p>
              )}
            </div>

            <div className="border-t border-border/70 pt-3 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment Status</span>
                <StatusBadge status={order.paymentStatus} />
              </div>
              {order.payment?.transactionId && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Transaction ID</span>
                  <span className="font-mono font-semibold">{order.payment.transactionId}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Review Section */}
      {order.status === "delivered" && (
        <Card className="rounded-2xl border-border/80">
          <CardHeader>
            <CardTitle className="font-heading text-lg font-bold">
              {order.review ? "Your Review" : "Leave a Review"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {order.review ? (
              <div className="space-y-2">
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: order.review.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-foreground">{order.review.comment}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4 max-w-xl">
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
                  placeholder="Write your review for the seller and item..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                  className="rounded-xl"
                />
                <Button type="submit" disabled={submittingReview} className="rounded-xl">
                  {submittingReview && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Submit Review
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
