"use client";

import { useEffect, useState } from "react";
import { CreditCard } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { PaginatedResponse } from "@/types/marketplace";

interface TransactionRow {
  _id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  method: string;
  status: string;
  createdAt: string;
  listingTitle?: string;
  buyer?: { name?: string; email?: string };
  seller?: { name?: string; businessName?: string };
}

export default function AdminTransactionsPage() {
  const [items, setItems] = useState<TransactionRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const qs = statusFilter !== "all" ? `?status=${statusFilter}&limit=50` : "?limit=50";
    apiFetch<PaginatedResponse<TransactionRow>>(`/admin/transactions${qs}`, {
      authRequired: true,
    })
      .then((res) => setItems(res.items || []))
      .catch((err) => toast.error((err as Error).message || "Failed to load transactions."))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  const paidSum = items
    .filter((t) => t.status === "paid")
    .reduce((acc, t) => acc + Number(t.amount || 0), 0);

  return (
    <DashboardShell allowedRoles={["admin"]} title="Payment Transactions">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {["all", "paid", "pending", "failed", "refunded"].map((s) => (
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

          <Card className="rounded-xl border-emerald-200 bg-emerald-50/70">
            <CardContent className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-emerald-900">
              <CreditCard className="h-4 w-4 text-emerald-700" />
              Paid Volume Shown: <strong>{formatBDT(paidSum)}</strong>
            </CardContent>
          </Card>
        </div>

        {loading ? (
          <Skeleton className="h-64 w-full rounded-2xl" />
        ) : items.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">No transactions recorded.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Transaction ID</th>
                  <th className="px-4 py-3.5">Order / Item</th>
                  <th className="px-4 py-3.5">Buyer &rarr; Seller</th>
                  <th className="px-4 py-3.5">Method</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((t) => (
                  <tr key={t._id} className="hover:bg-muted/25">
                    <td className="px-5 py-4 font-mono text-xs font-semibold">
                      {t.transactionId}
                    </td>
                    <td className="px-4 py-4 text-xs">
                      <p className="font-semibold">{t.listingTitle || "Marketplace Item"}</p>
                      <p className="font-mono text-muted-foreground">#{String(t.orderId).slice(-8)}</p>
                    </td>
                    <td className="px-4 py-4 text-xs">
                      <p>{t.buyer?.name || "Buyer"}</p>
                      <p className="text-muted-foreground">
                        &rarr; {t.seller?.businessName || t.seller?.name || "Seller"}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-xs uppercase font-medium">{t.method}</td>
                    <td className="px-4 py-4 font-bold text-primary">{formatBDT(t.amount)}</td>
                    <td className="px-4 py-4">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="px-5 py-4 text-xs text-muted-foreground">
                      {formatDate(t.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
