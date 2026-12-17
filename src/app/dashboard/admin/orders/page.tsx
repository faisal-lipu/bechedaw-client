"use client";

import { useEffect, useState } from "react";
import { Eye, RotateCcw, Search } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { OrderItem, PaginatedResponse } from "@/types/marketplace";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const [detailOrder, setDetailOrder] = useState<OrderItem | null>(null);
  const [refundTarget, setRefundTarget] = useState<OrderItem | null>(null);
  const [refunding, setRefunding] = useState(false);

  const loadOrders = () => {
    const params = new URLSearchParams({
      limit: "50",
      status: statusFilter,
      paymentStatus: paymentFilter,
    });
    if (search.trim()) params.set("search", search.trim());

    apiFetch<PaginatedResponse<OrderItem>>(`/admin/orders?${params.toString()}`, {
      authRequired: true,
    })
      .then((res) => setOrders(res.items || []))
      .catch((err) => toast.error((err as Error).message || "Failed to load orders."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, paymentFilter]);

  const handleRefund = async () => {
    if (!refundTarget) return;
    setRefunding(true);
    try {
      await apiFetch(`/admin/orders/${refundTarget._id}/refund`, {
        method: "PATCH",
        authRequired: true,
      });
      toast.success("Order refunded and listing restored.");
      setRefundTarget(null);
      loadOrders();
    } catch (err) {
      toast.error((err as Error).message || "Refund failed.");
    } finally {
      setRefunding(false);
    }
  };

  return (
    <DashboardShell allowedRoles={["admin"]} title="Manage Orders">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-xl border border-input bg-card px-3 text-xs font-medium"
            >
              <option value="all">All Order Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
              <option value="refunded">Refunded</option>
            </select>

            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="h-9 rounded-xl border border-input bg-card px-3 text-xs font-medium"
            >
              <option value="all">All Payment Statuses</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadOrders();
            }}
            className="flex gap-2"
          >
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Order ID, buyer, or item..."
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
        ) : orders.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">No orders found.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Order &amp; Item</th>
                  <th className="px-4 py-3.5">Buyer &rarr; Seller</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((o) => (
                  <tr key={o._id} className="hover:bg-muted/25">
                    <td className="px-5 py-4">
                      <p className="font-heading font-bold line-clamp-1 max-w-[200px]">
                        {o.listing?.title || o.listingSnapshot?.title}
                      </p>
                      <p className="font-mono text-xs text-muted-foreground">
                        #{o._id.slice(-8)} &bull; {formatDate(o.createdAt)}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-xs">
                      <p className="font-semibold">{o.buyer?.name || "Buyer"}</p>
                      <p className="text-muted-foreground">
                        &rarr; {o.seller?.businessName || o.seller?.name || "Seller"}
                      </p>
                    </td>
                    <td className="px-4 py-4 font-bold text-primary">{formatBDT(o.amount)}</td>
                    <td className="px-4 py-4">
                      <StatusBadge status={o.paymentStatus} />
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setDetailOrder(o)}
                          className="rounded-lg"
                        >
                          <Eye className="mr-1 h-3.5 w-3.5" />
                          View
                        </Button>
                        {o.paymentStatus === "paid" && o.status !== "refunded" && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => setRefundTarget(o)}
                            className="rounded-lg"
                          >
                            <RotateCcw className="mr-1 h-3.5 w-3.5" />
                            Refund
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
      </div>

      <Dialog open={Boolean(detailOrder)} onOpenChange={(open) => !open && setDetailOrder(null)}>
        <DialogContent className="sm:max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-bold">
              Order #{detailOrder?._id.slice(-8)}
            </DialogTitle>
          </DialogHeader>
          {detailOrder && (
            <div className="space-y-3 text-xs">
              <p>
                <strong>Item:</strong>{" "}
                {detailOrder.listing?.title || detailOrder.listingSnapshot?.title}
              </p>
              <p>
                <strong>Amount:</strong> {formatBDT(detailOrder.amount)}
              </p>
              <p>
                <strong>Buyer:</strong> {detailOrder.buyer?.name} ({detailOrder.buyer?.email})
              </p>
              <p>
                <strong>Seller:</strong>{" "}
                {detailOrder.seller?.businessName || detailOrder.seller?.name}
              </p>
              <p>
                <strong>Shipping:</strong> {detailOrder.shippingAddress.fullName},{" "}
                {detailOrder.shippingAddress.street}, {detailOrder.shippingAddress.city} (
                {detailOrder.shippingAddress.phone})
              </p>
              {detailOrder.payment?.transactionId && (
                <p>
                  <strong>Transaction ID:</strong>{" "}
                  <span className="font-mono">{detailOrder.payment.transactionId}</span>
                </p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(refundTarget)}
        onOpenChange={(open) => !open && setRefundTarget(null)}
        title="Process Order Refund?"
        description={`Mark order #${refundTarget?._id.slice(-8)} (${formatBDT(refundTarget?.amount || 0)}) as refunded and restore the listing?`}
        confirmLabel="Confirm Refund"
        loading={refunding}
        onConfirm={handleRefund}
      />
    </DashboardShell>
  );
}
