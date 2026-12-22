"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Download, Star, Store, Truck } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { downloadOrderReceipt } from "@/lib/receipt";
import type { OrderItem } from "@/types/marketplace";

export default function SellerSalesPage() {
  const [sales, setSales] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadSales = () => {
    apiFetch<OrderItem[]>("/orders/seller/me", { authRequired: true })
      .then((res) => setSales(res || []))
      .catch((err) => toast.error((err as Error).message || "Failed to load sales orders."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSales();
  }, []);

  const handleAction = async (orderId: string, action: "ship" | "deliver") => {
    setBusyId(orderId);
    try {
      await apiFetch(`/orders/${orderId}/${action}`, { method: "PATCH", authRequired: true });
      toast.success(
        action === "ship" ? "Order marked as shipped!" : "Order marked as delivered!",
      );
      loadSales();
    } catch (err) {
      toast.error((err as Error).message || "Failed to update order status.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardShell allowedRoles={["seller"]} requireApprovedSeller title="My Sales">
      {loading ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : sales.length === 0 ? (
        <Card className="rounded-2xl border-dashed py-14 text-center">
          <CardContent className="space-y-2">
            <Store className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="font-heading text-lg font-bold">No sales orders received yet</p>
            <p className="text-sm text-muted-foreground">
              Once buyers purchase your approved listings, orders will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5">Order &amp; Item</th>
                <th className="px-4 py-3.5">Buyer &amp; Shipping</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sales.map((order) => (
                <tr key={order._id} className="hover:bg-muted/25">
                  <td className="px-5 py-4 space-y-1">
                    {order.listing?._id ? (
                      <Link
                        href={`/listings/${order.listing._id}`}
                        className="font-heading font-bold hover:text-primary hover:underline"
                      >
                        {order.listing?.title || order.listingSnapshot?.title}
                      </Link>
                    ) : (
                      <p className="font-heading font-bold">
                        {order.listing?.title || order.listingSnapshot?.title}
                      </p>
                    )}
                    <p className="font-mono text-xs text-muted-foreground">
                      #{order._id.slice(-8)} &bull; {formatDate(order.createdAt)}
                    </p>
                    {order.review && (
                      <div className="mt-1 inline-flex max-w-xs flex-col rounded-lg border border-amber-200 bg-amber-50/70 px-2.5 py-1.5 text-xs text-amber-950">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                          Buyer Review: {order.review.rating}/5
                        </span>
                        <span className="text-[11px] text-amber-900/90 line-clamp-2">
                          &ldquo;{order.review.comment}&rdquo;
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-4 text-xs">
                    <p className="font-semibold text-foreground">
                      {order.buyer?.name || order.shippingAddress.fullName}
                    </p>
                    <p className="text-muted-foreground">
                      {order.shippingAddress.street}, {order.shippingAddress.city}
                    </p>
                    <p className="text-muted-foreground">{order.shippingAddress.phone}</p>
                  </td>
                  <td className="px-4 py-4 font-bold text-primary">{formatBDT(order.amount)}</td>
                  <td className="px-4 py-4">
                    <StatusBadge status={order.paymentStatus} />
                  </td>
                  <td className="px-4 py-4">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap justify-end gap-2">
                      {order.paymentStatus === "paid" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => downloadOrderReceipt(order)}
                          className="rounded-lg"
                        >
                          <Download className="mr-1 h-3.5 w-3.5" />
                          Receipt
                        </Button>
                      )}
                      {order.paymentStatus === "paid" && order.status === "confirmed" && (
                        <Button
                          size="sm"
                          disabled={busyId === order._id}
                          onClick={() => void handleAction(order._id, "ship")}
                          className="rounded-lg"
                        >
                          <Truck className="mr-1.5 h-3.5 w-3.5" />
                          Mark Shipped
                        </Button>
                      )}
                      {order.paymentStatus === "paid" &&
                        ["confirmed", "shipped"].includes(order.status) && (
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={busyId === order._id}
                            onClick={() => void handleAction(order._id, "deliver")}
                            className="rounded-lg"
                          >
                            <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                            Mark Delivered
                          </Button>
                        )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
}
