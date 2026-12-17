"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CreditCard, Heart, ShoppingBag, Star } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface UserAnalytics {
  summary: {
    totalOrders: number;
    totalSpent: number;
    deliveredOrders: number;
    wishlistCount: number;
  };
  recentOrders: Array<{
    _id: string;
    amount: number;
    status: string;
    paymentStatus: string;
    createdAt: string;
    listingTitle: string;
  }>;
  recentReviews: Array<{
    _id: string;
    rating: number;
    comment: string;
    createdAt: string;
    listingTitle?: string;
  }>;
  monthlySpend: Array<{
    month: string;
    amount: number;
    orders: number;
  }>;
}

export default function UserDashboardPage() {
  const [data, setData] = useState<UserAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<UserAnalytics>("/analytics/user", { authRequired: true })
      .then((res) => setData(res))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell allowedRoles={["user"]} title="Buyer Dashboard Overview">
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
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card className="rounded-2xl border-border/80">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Total Orders</p>
                  <p className="font-heading mt-1 text-2xl font-extrabold">
                    {data?.summary.totalOrders ?? 0}
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <ShoppingBag className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/80">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Total Spent</p>
                  <p className="font-heading mt-1 text-2xl font-extrabold text-primary">
                    {formatBDT(data?.summary.totalSpent ?? 0)}
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <CreditCard className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/80">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Wishlist Items</p>
                  <p className="font-heading mt-1 text-2xl font-extrabold">
                    {data?.summary.wishlistCount ?? 0}
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                  <Heart className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/80">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Delivered Orders</p>
                  <p className="font-heading mt-1 text-2xl font-extrabold">
                    {data?.summary.deliveredOrders ?? 0}
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Star className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-2xl border-border/80">
            <CardHeader>
              <CardTitle className="font-heading text-base font-bold">
                Monthly Spending Trend
              </CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              {!data?.monthlySpend?.length ? (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  Complete a paid order to view your monthly spending chart.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.monthlySpend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="amount" fill="#0f766e" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="rounded-2xl border-border/80">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-heading text-base font-bold">Recent Orders</CardTitle>
                <Link
                  href="/dashboard/user/orders"
                  className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "rounded-lg")}
                >
                  View All
                </Link>
              </CardHeader>
              <CardContent>
                {!data?.recentOrders?.length ? (
                  <p className="text-sm text-muted-foreground">No orders placed yet.</p>
                ) : (
                  <div className="space-y-3">
                    {data.recentOrders.map((order) => (
                      <Link
                        key={order._id}
                        href={`/dashboard/user/orders/${order._id}`}
                        className="flex items-center justify-between rounded-xl border border-border/70 p-3 hover:bg-muted/40"
                      >
                        <div className="min-w-0 pr-3">
                          <p className="truncate text-sm font-semibold">{order.listingTitle}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(order.createdAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-sm font-bold text-primary">
                            {formatBDT(order.amount)}
                          </span>
                          <StatusBadge status={order.status} />
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/80">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-heading text-base font-bold">Recent Reviews</CardTitle>
                <Link
                  href="/dashboard/user/reviews"
                  className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "rounded-lg")}
                >
                  Manage
                </Link>
              </CardHeader>
              <CardContent>
                {!data?.recentReviews?.length ? (
                  <p className="text-sm text-muted-foreground">
                    You have not submitted any reviews yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {data.recentReviews.map((review) => (
                      <div key={review._id} className="rounded-xl border border-border/70 p-3 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold truncate">
                            {review.listingTitle || "Completed Order"}
                          </span>
                          <span className="text-xs font-bold text-amber-600">
                            {review.rating} ★
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {review.comment}
                        </p>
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
