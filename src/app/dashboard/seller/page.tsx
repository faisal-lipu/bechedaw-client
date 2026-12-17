"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, CreditCard, Package, PlusCircle, ShoppingBag, Star } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { useAuth } from "@/components/providers/AuthProvider";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface SellerAnalytics {
  listings: {
    total: number;
    active: number;
    pending: number;
    sold: number;
    rejected: number;
    totalViews: number;
  };
  orders: {
    totalOrders: number;
    totalRevenue: number;
    pendingShipments: number;
  };
  rating: {
    averageRating: number;
    totalReviews: number;
  };
  monthlyRevenue: Array<{ month: string; revenue: number; orders: number }>;
  recentOrders: Array<{
    _id: string;
    amount: number;
    status: string;
    paymentStatus: string;
    createdAt: string;
    buyerName?: string;
    listingTitle: string;
  }>;
}

export default function SellerDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<SellerAnalytics | null>(null);
  const [fetchedForUserId, setFetchedForUserId] = useState<string | null>(null);

  useEffect(() => {
    if (!user || user.role !== "seller" || user.sellerStatus !== "approved") {
      return;
    }

    let active = true;
    apiFetch<SellerAnalytics>("/analytics/seller", { authRequired: true })
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setData(null);
      })
      .finally(() => {
        if (active) setFetchedForUserId(user.id);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const loading = Boolean(
    user && user.role === "seller" && user.sellerStatus === "approved" && fetchedForUserId !== user.id,
  );

  return (
    <DashboardShell
      allowedRoles={["seller"]}
      requireApprovedSeller
      title="Seller Dashboard Overview"
    >
      {loading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Store: <strong className="text-foreground">{user?.businessName || user?.name}</strong>{" "}
              &bull; Rating:{" "}
              <strong className="text-amber-600">
                {data?.rating.averageRating ? `${data.rating.averageRating} ★` : "New"}
              </strong>{" "}
              ({data?.rating.totalReviews ?? 0} reviews)
            </p>
            <Link
              href="/dashboard/seller/listings/create"
              className={cn(buttonVariants(), "rounded-xl font-semibold")}
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Create New Listing
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card className="rounded-2xl border-border/80">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Total Listings</p>
                  <p className="font-heading mt-1 text-2xl font-extrabold">
                    {data?.listings.total ?? 0}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {data?.listings.active ?? 0} active &bull; {data?.listings.pending ?? 0} pending
                    &bull; {data?.listings.sold ?? 0} sold
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Package className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/80">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Orders Received</p>
                  <p className="font-heading mt-1 text-2xl font-extrabold">
                    {data?.orders.totalOrders ?? 0}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {data?.listings.totalViews ?? 0} total listing views
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                  <ShoppingBag className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/80">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Total Sales Revenue</p>
                  <p className="font-heading mt-1 text-2xl font-extrabold text-primary">
                    {formatBDT(data?.orders.totalRevenue ?? 0)}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">Verified paid orders</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <CreditCard className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/80">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Pending Shipments</p>
                  <p className="font-heading mt-1 text-2xl font-extrabold text-amber-600">
                    {data?.orders.pendingShipments ?? 0}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">Paid &amp; awaiting ship</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Clock className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="rounded-2xl border-border/80 lg:col-span-7">
              <CardHeader>
                <CardTitle className="font-heading text-base font-bold">
                  Monthly Sales Revenue
                </CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                {!data?.monthlyRevenue?.length ? (
                  <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                    Revenue trends will appear here once buyers complete paid orders.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.monthlyRevenue}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="month" fontSize={12} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#0f766e"
                        fill="#0f766e"
                        fillOpacity={0.18}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/80 lg:col-span-5">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-heading text-base font-bold">Recent Sales</CardTitle>
                <Link
                  href="/dashboard/seller/sales"
                  className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "rounded-lg")}
                >
                  Manage All
                </Link>
              </CardHeader>
              <CardContent>
                {!data?.recentOrders?.length ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center text-sm text-muted-foreground">
                    <Star className="mb-2 h-7 w-7 text-muted-foreground/50" />
                    No sales orders received yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {data.recentOrders.map((order) => (
                      <div
                        key={order._id}
                        className="flex items-center justify-between rounded-xl border border-border/70 p-3"
                      >
                        <div className="min-w-0 pr-3">
                          <p className="truncate text-sm font-semibold">{order.listingTitle}</p>
                          <p className="text-xs text-muted-foreground">
                            {order.buyerName || "Buyer"} &bull; {formatDate(order.createdAt)}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className="text-xs font-bold text-primary">
                            {formatBDT(order.amount)}
                          </span>
                          <StatusBadge status={order.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
